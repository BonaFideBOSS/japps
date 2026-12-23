"""Stage 6: junctions, crossings, signals and lane markings.

Cuts the roads of stage 5 into painted pieces (cache/street.npz) and keeps
what the next stage needs to build kerbs and furniture (cache/street_net.pkl).
"""
import collections
import gc
import pickle
import time

import numpy as np
import shapely

import decks
from common import *

T0 = time.time()


def log(*a):
    print(round(time.time() - T0), "s", *a, flush=True)


R = dict(np.load(CACHE / "roads2.npz"))
kind, flag, width, lanes = R["kind"].astype(int), R["flag"].astype(int), R["width"], R["lanes"].astype(int)
start, pts, through, row = R["start"], R["pts"], R["through"], R["row"]
reach_of = R["span"]  # the part of its source road that each road covers
# Every roundabout is one way round, also where the map does not say so.
_round = R["ring"] & (R["pair"][:, 1] > 0)
R["pair"][_round] = np.column_stack([R["pair"][_round].sum(1), np.zeros(_round.sum(), int)])
N = len(kind)
XY = [pts[start[i]:start[i + 1], :2] for i in range(N)]
S = [np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))] for c in XY]
LEN = np.array([s[-1] for s in S])
LN = shapely.linestrings(pts[:, :2], indices=np.repeat(np.arange(N), np.diff(start)))
table = pq.read_table(WORK / "data/d_segment.parquet", columns=["connectors", "road_surface", "geometry"])
src = project(shapely.from_wkb(table["geometry"].to_numpy(zero_copy_only=False)))
surface = table["road_surface"].to_pylist()
joints = table["connectors"].to_pylist()
del table
link = (flag & 2) > 0
oneway = (flag & 1) > 0
for i in np.flatnonzero(kind <= 8):
    if {s["value"] for s in surface[row[i]] or []} & {"unpaved", "gravel", "dirt"}:
        flag[i] |= 4
D = (kind <= 8) & ((flag & 4) == 0) & (LEN > 0.3)
rank = kind + 0.5 * link
flat = np.maximum.reduceat(np.abs(pts[:, 2]), start[:-1]) < 0.02
log("roads", N, "paved", D.sum())


def at(i, s):
    """Position and unit direction at distance s along road i."""
    c, d = XY[i], S[i]
    k = int(np.clip(np.searchsorted(d, s, "right") - 1, 0, len(d) - 2))
    u = (c[k + 1] - c[k]) / (d[k + 1] - d[k] or 1e-9)
    return c[k] + u * (s - d[k]), u


def wide(i, s):
    return width[i, 0] + (width[i, 1] - width[i, 0]) * np.clip(s / LEN[i], 0, 1)


def grid_at(i, s):
    """First lane from the right-hand edge and lane width at distance s along road i."""
    a, b = R["layout"][i]
    return a + (b - a) * np.clip(s / LEN[i], 0, 1)


# --- junctions --------------------------------------------------------------------
cid, ci, ca = [], [], []
for i in np.flatnonzero(D):
    for c in joints[row[i]] or []:
        if reach_of[i, 0] - 1e-6 <= c["at"] <= reach_of[i, 1] + 1e-6:
            cid.append(c["connector_id"])
            ci.append(i)
            ca.append(c["at"])
del joints, surface
ci, ca = np.array(ci), np.array(ca)
cp = decks.settle(shapely.line_interpolate_point(src[row[ci]], ca, normalized=True))
cs = np.where(ca <= reach_of[ci, 0] + 1e-4, 0, np.where(ca >= reach_of[ci, 1] - 1e-4, LEN[ci], shapely.line_locate_point(LN[ci], cp)))
del src
arms = collections.defaultdict(list)
for c, i, s in zip(cid, ci, cs):
    if s < LEN[i] - 0.2:
        arms[c].append((int(i), float(s), 1))
    if s > 0.2:
        arms[c].append((int(i), float(s), -1))
where = dict(zip(cid, map(tuple, shapely.get_coordinates(cp))))
nodes = {c: v for c, v in arms.items() if len(v) > 2}


def heading(i, s, d):
    p, _ = at(i, s)
    q, _ = at(i, np.clip(s + d * 5, 0, LEN[i]))
    return np.arctan2(*(q - p)[::-1])


ang = {c: [heading(*a) for a in v] for c, v in nodes.items()}
# The ring of a roundabout is always the main road.
ring = R["ring"]


def passable(a, b):
    """Two one-way roads that both arrive or both leave are no through road."""
    return not (oneway[a[0]] and oneway[b[0]] and a[2] == b[2])


pair = {}  # arms that run straight through, the main road first
for c, v in nodes.items():
    best = sorted((rank[v[x][0]] + rank[v[y][0]] + np.cos(ang[c][x] - ang[c][y]) * 0.6 - 9 * (ring[v[x][0]] and ring[v[y][0]]), x, y)
                  for x in range(len(v)) for y in range(x + 1, len(v)) if passable(v[x], v[y]) and ring[v[x][0]] == ring[v[y][0]] and np.cos(ang[c][x] - ang[c][y]) < (-0.2 if ring[v[x][0]] else -0.75))
    out, used = [], set()
    for _, x, y in best:
        if not {x, y} & used:
            used |= {x, y}
            out.append((x, y))
    pair[c] = out
on = collections.defaultdict(list)
for c, v in nodes.items():
    for i, s, d in v:
        on[i].append((s, c))
log("junctions", len(nodes))

# --- signals, crossings and signs from the map ------------------------------------
irow, ig = load("infrastructure", ["class", "source_tags", "geometry"])
icls = np.array([r["class"] or "" for r in irow])
itype = shapely.get_type_id(ig)
ig[itype == 0] = decks.settle(ig[itype == 0])
tags = lambda k: dict(irow[k]["source_tags"] or [])
di = np.flatnonzero(D)
dtree = shapely.STRtree(LN[di])


def snap(cls, reach):
    """Mapped points of one class and the road each belongs to."""
    k = np.flatnonzero((icls == cls) & (itype == 0))
    a, b = dtree.query_nearest(ig[k], max_distance=reach, all_matches=False)
    i = di[b]
    return list(zip(k[a].tolist(), i.tolist(), shapely.line_locate_point(LN[i], ig[k[a]]).tolist()))


blank = collections.defaultdict(list)
stops = collections.defaultdict(list)  # (s, 1 forward / -1 backward, dashed)
zebra = collections.defaultdict(list)  # (s, half depth, with signals)
box = set()
signals = []
for k, i, s in snap("traffic_signals", 4):
    d = -1 if tags(k).get("traffic_signals:direction") == "backward" else 1
    gone, j, a, dd, hit, path = 0, i, s, d, None, []
    for _ in range(6):
        ahead = sorted((abs(q - a), c) for q, c in on[j] if (q - a) * dd > -0.5 and abs(q - a) < 70 - gone)
        if ahead:
            path.append((j, *sorted((a, a + dd * ahead[0][0]))))
            hit = ahead[0][1]
            break
        end = LEN[j] if dd > 0 else 0
        gone += abs(end - a)
        o = through[j, 1 if dd > 0 else 0]
        if gone > 70 or o[0] < 0 or not D[o[0]]:
            break
        path.append((j, *sorted((a, end))))
        j, dd = int(o[0]), 1 if o[1] == 0 else -1
        a = 0 if dd > 0 else LEN[j]
    if hit:
        for j, a, b in path:
            blank[j].append((a, b))
        box.add(hit)
        signals.append([i, s, d, hit])
log("signals", len(signals), "at junctions", len(box))
for k, i, s in snap("crossing", 1.5):
    t = tags(k)
    if t.get("crossing") == "unmarked" or t.get("crossing:markings") == "no" or kind[i] == 8:
        continue
    h = 1.4 if kind[i] >= 7 else 1.9
    s = float(np.clip(s, h + 0.05, max(LEN[i] - h - 0.05, h)))
    if LEN[i] > 2 * h + 1 and all(abs(q[0] - s) > 2 * h + 0.6 for q in zebra[i]):
        zebra[i].append((s, h, "signals" in t.get("crossing", "") or t.get("crossing:signals") == "yes"))


def behind(i, s, d):
    """Move a stop line back so that it never lies on a crossing."""
    for q, h, _ in sorted(zebra.get(i, []), key=lambda z: -d * z[0]):
        if -(h + 1.2) < (s - q) * d < h + 5:
            s = q - d * (h + 1.2)
    return s


for g in signals:
    i, s, d, _ = g
    e = behind(i, s, d)
    if 0.5 < e < LEN[i] - 0.05:
        blank[i].append(tuple(sorted((e, s))))
        g[1] = e
        if all(abs(q[0] - e) > 4 for q in stops[i]):
            stops[i].append((e, d, False))
signs = []
for cls in ("stop", "give_way"):
    for k, i, s in snap(cls, 3):
        d = -1 if tags(k).get("direction") == "backward" else 1
        s = behind(i, s, d)
        if 1 < s < LEN[i] - 0.05:
            stops[i].append((s, d, cls == "give_way"))
            signs.append((i, s, d, cls))
log("crossings", sum(map(len, zebra.values())))

# --- how far every side road stays unpainted ------------------------------------------
reach = np.r_[np.arange(0.5, 12, 1), np.arange(12, 40, 2), np.arange(40, 101, 4)]
todo, against = [], []
for c, v in nodes.items():
    mate = {}
    for x, y in pair[c]:
        mate[x], mate[y] = y, x
    main = pair[c][0] if pair[c] else ()
    for x, (i, s, d) in enumerate(v):
        over = set()
        for y, (j, t, e) in enumerate(v):
            if y == x or mate.get(x) == y or (j == i and abs(t - s) < 0.1):
                continue
            a, b = rank[i], rank[j]
            if c in box or b < a or (a == b and (y in main or x not in main)):
                over.add(j)
                o = through[j, 1 if e > 0 else 0]
                for _ in range(3):
                    if o[0] < 0 or not D[o[0]]:
                        break
                    over.add(int(o[0]))
                    o = through[o[0], 1 - o[1]]
        over.discard(i)
        if over:
            todo.append((c, x, i, s, d, 0.0))
            against.append(sorted(over))
trim = {}
for _ in range(4):
    if not todo:
        break
    more, more_against = [], []
    for lo in range(0, len(todo), 20000):
        work, rivals = todo[lo:lo + 20000], against[lo:lo + 20000]
        ai, a_s, a_d = (np.array([t[q] for t in work]) for q in (2, 3, 4))
        far = np.where(a_d > 0, LEN[ai] - a_s, a_s)
        here = a_s[:, None] + a_d[:, None] * np.minimum(reach[None, :], far[:, None])
        p0, p1, p2 = (shapely.get_coordinates(shapely.line_interpolate_point(LN[ai][:, None], np.clip(here + o, 0, LEN[ai][:, None]))).reshape(*here.shape, 2)
                      for o in (0, 0.4, -0.4))
        u = p1 - p2
        u /= np.linalg.norm(u, axis=2)[:, :, None] + 1e-9
        half = (width[ai].mean(1) / 2 - 0.25)[:, None, None]
        a = np.repeat(np.arange(len(work)), [len(o) for o in rivals])
        j = np.array([q for o in rivals for q in o])
        wet = np.zeros(here.shape, bool)
        for sg in (1, -1, 0):
            q = shapely.points(p0 + sg * half * np.stack([u[..., 1], -u[..., 0]], 2))
            np.logical_or.at(wet, a, shapely.distance(q[a], LN[j][:, None]) < (width[j].mean(1) / 2 - 0.1)[:, None])
        dry = np.where(wet.all(1), len(reach), (~wet).argmax(1))
        for k, (c, x, i, s, d, base) in enumerate(work):
            t = reach[dry[k] - 1] + 0.6 if dry[k] else 0.0
            if t >= far[k] - 0.4:
                t = far[k]
                o = through[i, 1 if d > 0 else 0]
                if o[0] >= 0 and D[o[0]] and base + t < 110:
                    q = int(o[0])
                    more.append((c, x, q, 0.0 if o[1] == 0 else LEN[q], 1 if o[1] == 0 else -1, base + t))
                    more_against.append([w for w in rivals[k] if w != q])
            if t:
                blank[i].append(tuple(sorted((s, s + d * t))))
            trim[c, x] = max(trim.get((c, x), 0), base + t)
    keep = [k for k, o in enumerate(more_against) if o]
    todo, against = [more[k] for k in keep], [more_against[k] for k in keep]
log("junction trims", len(trim))

# --- give-way lines, gaps in edge lines, kerb radii --------------------------------------
gaps = collections.defaultdict(list)
corner = {}
for c, v in nodes.items():
    main = pair[c][0] if pair[c] else ()
    k2 = sorted(rank[i] for i, *_ in v)[2]
    corner[c] = 10.0 if k2 < 4 else 8.0 if k2 < 5 else 5.5 if k2 < 7 else 3.6 if k2 < 8 else 2.2
    for x, (i, s, d) in enumerate(v):
        t = trim.get((c, x), 0)
        if x in main or c in box or kind[i] > 6 or not t:
            continue
        big = max(width[j].mean() for y, (j, *_) in enumerate(v) if y != x)
        if (d < 0 or not oneway[i]) and t < big * 1.1 + 3 and t < LEN[i] - 4:
            e = behind(i, s + d * (t + 0.3), -d)
            if 1 < e < LEN[i] - 1 and all(abs(q[0] - e) > 6 for q in stops[i]):
                blank[i].append(tuple(sorted((s, e))))
                stops[i].append((e, -d, True))
    if len(main) == 2 and c not in box:
        for x in main:
            i, s, d = v[x]
            if kind[i] > 4:
                continue
            _, u = at(i, s)
            for y, (j, t, e) in enumerate(v):
                if y in main:
                    continue
                side = 1 if np.cos(ang[c][y]) * u[1] - np.sin(ang[c][y]) * u[0] > 0 else 2  # 1 = right-hand side
                r = width[j].mean() / 2 / max(abs(np.sin(ang[c][y] - ang[c][x])), 0.25) + corner[c] * 0.6
                gaps[i].append((min(s, s + d * r), max(s, s + d * r), side))

# --- distance along connected roads, so that dashes and lamps keep their rhythm -----------
run = np.full(N, np.nan)
for i in np.flatnonzero(kind <= 8):
    if not np.isnan(run[i]):
        continue
    run[i] = 0
    for e in (1, 0):
        # `pos` counts outwards from the first road; dashes are symmetric.
        j, end, pos = int(i), e, LEN[i] if e else 0.0
        while through[j, end, 0] >= 0 and np.isnan(run[through[j, end, 0]]):
            k, o = map(int, through[j, end])
            sign = 1 if e else -1
            run[k] = pos if o == 0 else -(pos + LEN[k])
            pos += LEN[k]
            j, end = k, 1 - o
run = np.nan_to_num(run)

# --- cut the roads into painted pieces ----------------------------------------------------------
PP, PM = [], []


def part(i, a, b):
    s, c = S[i], pts[start[i]:start[i + 1]]
    k = (s > a + 1e-6) & (s < b - 1e-6)
    tips = []
    for v, o in ((a, 1), (b, 0)):
        n = int(np.clip(np.searchsorted(s, v + (1e-6 if o else -1e-6)), 1, len(s) - 1))
        t = np.clip((v - s[n - 1]) / (s[n] - s[n - 1] or 1), 0, 1)
        q = c[n - 1] + (c[n] - c[n - 1]) * t
        q[3] = c[n - 1, 3] if t < 1e-6 else c[n, 3] if t > 1 - 1e-6 else min(c[n - 1, 3], c[n, 3])
        tips.append(q)
    return np.vstack([tips[:1], c[k], tips[1:]])


# Metro and tram tracks come in pairs that share one deck.
rail = np.flatnonzero(np.isin(kind, (20, 22)))
rail_tree = shapely.STRtree(LN[rail])
beside = {}
for i in rail:
    p, u = at(i, LEN[i] / 2)
    for k in rail_tree.query(shapely.points(p), predicate="dwithin", distance=6.5):
        j = rail[k]
        s = shapely.line_locate_point(LN[j], shapely.points(p))
        q, v = at(j, s)
        if j != i and abs(u @ v) > 0.96 and np.hypot(*(q - p)) > 2.5 and (np.abs(XY[j][0] - q).sum() > 0.1 and np.abs(XY[j][-1] - q).sum() > 0.1):
            beside[int(i)] = (1 if u[0] * (q - p)[1] - u[1] * (q - p)[0] > 0 else 2, np.hypot(*(q - p)) / 2)

for i in range(N):
    if LEN[i] < 0.05 or (kind[i] in (10, 11, 12) and flat[i]):
        continue  # level paths are fitted between the streets by the next stage
    if not D[i]:
        PP.append(pts[start[i]:start[i + 1]])
        side, half = beside.get(i, (0, 0))
        PM.append((i, kind[i], flag[i], *width[i], half, 0, side, *R["layout"][i].ravel()))
        continue
    clean = lambda v: float(np.clip(v, 0, LEN[i]))
    bl = [(clean(a), clean(b)) for a, b in blank.get(i, ())]
    ze = [(clean(q - h), clean(q + h)) for q, h, _ in zebra.get(i, ())]
    st = [(clean(q), d, m) for q, d, m in stops.get(i, ())]
    gp = [(clean(a), clean(b), sd) for a, b, sd in gaps.get(i, ())]
    cut = sorted({0.0, float(LEN[i])} | {v for a, b, *_ in bl + ze + gp for v in (a, b)} | {q for q, *_ in st})
    keep = [0.0]
    for v in cut[1:]:
        if v - keep[-1] > 0.12:
            keep.append(v)
    if len(keep) == 1:
        keep.append(0)
    keep[-1] = float(LEN[i])
    look = []
    for a, b in zip(keep[:-1], keep[1:]):
        m = (a + b) / 2
        f, x = int(flag[i]) & 0x87 | bool(R["ring"][i]), 0  # lanes of a roundabout are parted in white
        if any(p <= m <= q for p, q in ze):
            f |= 8
        elif any(p <= m <= q for p, q in bl):
            x |= 1
        for p, q, sd in gp:
            if p <= m <= q:
                x |= 2 * sd
        look.append([a, b, f, x])
    for q, d, dash in st:
        for l in look:
            if not (l[3] & 1 or l[2] & 8) and abs(l[1 if d > 0 else 0] - q) < 0.2:
                l[2] |= (16 if d > 0 else 32) | (64 if dash else 0)
    joined = [look[0]]
    for l in look[1:]:
        if l[2:] == joined[-1][2:] and not l[2] & 0x70:
            joined[-1][1] = l[1]
        else:
            joined.append(l)
    for a, b, f, x in joined:
        PP.append(part(i, a, b))
        PM.append((i, kind[i], f, wide(i, a), wide(i, b), (run[i] + a) % 9, lanes[i], x, *grid_at(i, a), *grid_at(i, b)))
log("pieces", len(PP), "of", N)
M = np.array(PM)
near = np.array([where[c] for c in nodes])
np.savez(CACHE / "street.npz", pts=np.vstack(PP), start=np.r_[0, np.cumsum([len(p) for p in PP])], road=M[:, 0].astype(int),
         kind=M[:, 1].astype(int), flag=M[:, 2].astype(int), width=M[:, 3:5], phase=M[:, 5], lanes=M[:, 6].astype(int),
         extra=M[:, 7].astype(int), layout=M[:, 8:12], pair=R["pair"][M[:, 0].astype(int)], trust=R["trust"][M[:, 0].astype(int)], name=R["name"][M[:, 0].astype(int)], names=R["names"])
order = list(nodes)
pickle.dump(dict(
    flag=flag, paved=D, run=run, stops=dict(stops), zebra=dict(zebra), blank=dict(blank), signals=signals, signs=signs,
    nodes=[[(i, s, d, ang[c][x], x in (pair[c][0] if pair[c] else ()), trim.get((c, x), 0)) for x, (i, s, d) in enumerate(nodes[c])] for c in order],
    at=near, box=np.array([c in box for c in order]), radius=np.array([corner[c] for c in order]),
    signal_node=[g[3] for g in signals], ids={c: k for k, c in enumerate(order)},
    loose=np.array([where[c] for c, v in arms.items() if len(v) == 2 and v[0][0] != v[1][0]
                    and tuple(through[v[0][0], 1 if v[0][2] < 0 else 0]) != (v[1][0], 1 if v[1][2] < 0 else 0)]).reshape(-1, 2),
), open(CACHE / "street_net.pkl", "wb"))
log("done")
