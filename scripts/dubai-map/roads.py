"""Stage 5: roads, paths and rails with lanes, widths, smooth curves and bridge ramps."""
import collections
import heapq

import numpy as np
import shapely

import sites
from common import *

ROAD = {"motorway": 0, "trunk": 1, "primary": 2, "secondary": 3, "tertiary": 4, "residential": 5,
        "living_street": 5, "unclassified": 6, "service": 7, "unknown": 7, "track": 9, "footway": 10,
        "steps": 10, "path": 10, "pedestrian": 10, "cycleway": 11, "bridleway": 12}
MINOR = {"parking_aisle", "driveway", "alley"}
RAIL = {"subway": 20, "standard_gauge": 20, "tram": 21, "monorail": 22, "narrow_gauge": 23, "unknown": 23}
# Typical paved width per class: (one-way carriageway, two-way road), metres.
WIDTH = {0: (18.5, 22), 1: (15, 18), 2: (11.5, 15), 3: (10.5, 13), 4: (8.5, 11), 5: (7, 7.5), 6: (7, 8),
         7: (5.5, 6.5), 8: (5, 5.5), 9: (4.5, 4.5), 10: (2.6, 2.6), 11: (3.2, 3.2), 12: (2.5, 2.5),
         20: (4.6, 4.6), 21: (3.4, 3.4), 22: (6, 6), 23: (4, 4)}
# Lanes per class where no neighbouring bridge tells, and paved strip beside them.
LANES = {0: 5, 1: 4, 2: 3, 3: 3, 4: 2}
LINK_LANES = {0: 2, 1: 2, 2: 2, 3: 1, 4: 1}
LANE, SHOULDER = 3.65, {0: 3.8, 1: 2.2, 2: 1.1, 3: 0.9, 4: 0.7}

rows, g = load("segment", ["id", "subtype", "class", "subclass", "names", "road_flags", "rail_flags", "level_rules", "width_rules",
                           "access_restrictions", "connectors", "sources", "geometry"])
print("segments", len(rows))
emirate = dubai()


def spans(rules, key):
    for r in rules or []:
        a, b = r.get("between") or (0, 1)
        yield a or 0, 1 if b is None else b, r[key]


seg = []
for at_row, (r, line) in enumerate(zip(rows, g)):
    if r["subtype"] == "water" or line.geom_type != "LineString":
        continue
    ways = sites.made_of(r["sources"], r["id"])
    if ways <= sites.WAYS:  # paths that the model of a site draws itself
        continue
    rail = r["subtype"] == "rail"
    if rail and r["class"] not in RAIL:
        continue
    kind = RAIL[r["class"]] if rail else ROAD.get(r["class"], 7)
    flags = [(a, b, set(v or [])) for a, b, v in spans(r["road_flags"] or r["rail_flags"], "values")]
    every = set().union(*[v for *_, v in flags]) if flags else set()
    if "is_abandoned" in every or ("is_indoor" in every and kind >= 10):
        continue
    if r["subclass"] in MINOR:
        kind = 8
    levels = list(spans(r["level_rules"], "value"))
    # Without a mapped level it is a passage below a building, level with the street.
    tunnels = [(a, b) for a, b, v in flags if v & {"is_tunnel"} and any(la < b and lb > a and lv for la, lb, lv in levels)]
    bridges = [(a, b) for a, b, v in flags if v & {"is_bridge"}]
    for a, b in bridges:  # a bridge without a mapped level is one level up
        if not any(la < b and lb > a and lv for la, lb, lv in levels):
            levels.append((a, b, 1))
    oneway = any(q["access_type"] == "denied" and (q.get("when") or {}).get("heading") == "backward"
                 and not (q.get("when") or {}).get("mode") for q in r["access_restrictions"] or [])
    link = "is_link" in every and kind <= 4
    lanes = (LINK_LANES if link else LANES)[kind] if kind <= 4 and (oneway or link) else 0
    w = lanes * LANE + (1.6 if link else SHOULDER[kind]) if lanes else WIDTH[kind][0 if oneway else 1]
    for a, b, v in spans(r["width_rules"], "value"):
        w = float(np.clip(v, 2, 30))
    seg.append(dict(row=at_row, lanes=lanes, line=line, kind=kind, link="is_link" in every, oneway=oneway, w=w,
                    build="is_under_construction" in every, zebra=r["subclass"] == "crosswalk",
                    steps=r["class"] == "steps", blocks=bool(ways & sites.BLOCKS), levels=levels, tunnels=tunnels,
                    con=[(q["connector_id"], q["at"]) for q in r["connectors"] or []], name=english(r["names"])))
print("kept", len(seg))
del rows, g
lines = np.array([s["line"] for s in seg])
kinds = np.array([s["kind"] for s in seg])
width = np.array([s["w"] for s in seg])

# --- lane counts from mapped bridges --------------------------------------------
# Only bridges carry a lane count in the source; the road before and after a
# bridge keeps the same number of lanes.
brow, bg = load("infrastructure", ["class", "source_tags", "geometry"])
known = {}
stree = shapely.STRtree(lines)
for r, q in zip(brow, bg):
    if r["class"] != "bridge" or q.geom_type != "LineString":
        continue
    v = dict(r["source_tags"] or []).get("lanes", "")
    if not v.isdigit() or q.length < 3:
        continue
    m, m2 = q.interpolate(0.5, normalized=True), q.interpolate(min(0.5 + 2 / q.length, 1), normalized=True)
    for i in stree.query(m, predicate="dwithin", distance=1.0):
        if seg[i]["lanes"] and shapely.distance(lines[i], m2) < 1:
            known[int(i)] = int(v)
group_of = collections.defaultdict(list)
for i, v in known.items():
    s = seg[i]
    if s["name"] and not s["link"]:
        group_of[s["name"], s["kind"]].append((*lines[i].interpolate(0.5, normalized=True).coords[0], v))
lanes = np.array([s["lanes"] for s in seg])
for i, s in enumerate(seg):
    v = known.get(i)
    near = group_of.get((s["name"], s["kind"])) if s["lanes"] and not s["link"] else None
    if v is None and near:
        q = np.array(near)
        d = np.hypot(q[:, 0] - (c := s["line"].coords[0])[0], q[:, 1] - c[1])
        if d.min() < 4000:
            v = int(np.round(np.median(q[np.argsort(d)[:3], 2])))
    if v and s["lanes"]:
        lanes[i] = min(v, 8)
        width[i] += (lanes[i] - s["lanes"]) * LANE
print("lanes from bridges", len(known), "changed", sum(lanes[i] != s["lanes"] for i, s in enumerate(seg)))

# --- clamp widths so neighbouring carriageways do not overlap --------------
drive = np.flatnonzero(kinds <= 8)
dl = lines[drive]
tree = shapely.STRtree(dl)
length = shapely.length(dl)
gap = np.full((len(drive), 2), 99.0)
isl = np.array([s["link"] for s in seg])[drive]
touch = [{c for c, _ in seg[i]["con"]} for i in drive]
for f in (0.1, 0.3, 0.5, 0.7, 0.9):
    p = shapely.line_interpolate_point(dl, length * f)
    q = shapely.line_interpolate_point(dl, np.minimum(length * f + 2, length))
    q0 = shapely.line_interpolate_point(dl, np.maximum(length * f - 2, 0))
    px, py = shapely.get_x(p), shapely.get_y(p)
    dx, dy = shapely.get_x(q) - shapely.get_x(q0), shapely.get_y(q) - shapely.get_y(q0)
    m = np.hypot(dx, dy) + 1e-9
    dx, dy = dx / m, dy / m
    for side, sg in enumerate((1, -1)):
        ray = shapely.linestrings(np.stack([np.column_stack([px - sg * dy * .3, py + sg * dx * .3]),
                                            np.column_stack([px - sg * dy * 26, py + sg * dx * 26])], 1))
        i, j = tree.query(ray, predicate="intersects")
        # Roads that part or join keep their width; only true neighbours count.
        ok = (i != j) & ~(isl[j] & ~isl[i])
        i, j = i[ok], j[ok]
        ok = np.array([touch[a].isdisjoint(touch[b]) for a, b in zip(i, j)], bool)
        i, j = i[ok], j[ok]
        hit = shapely.intersection(ray[i], dl[j])
        ok = shapely.get_type_id(hit) == 0
        i, j, hit = i[ok], j[ok], hit[ok]
        s = shapely.line_locate_point(dl[j], hit)
        a = shapely.line_interpolate_point(dl[j], np.maximum(s - 2, 0))
        b = shapely.line_interpolate_point(dl[j], np.minimum(s + 2, length[j]))
        ex, ey = shapely.get_x(b) - shapely.get_x(a), shapely.get_y(b) - shapely.get_y(a)
        cos = np.abs(ex * dx[i] + ey * dy[i]) / (np.hypot(ex, ey) + 1e-9)
        ok = cos > 0.97
        i, j = i[ok], j[ok]
        d = np.hypot(shapely.get_x(hit[ok]) - px[i], shapely.get_y(hit[ok]) - py[i])
        # A 1.6 m median stays between the two.
        share = (d - 1.6) * width[drive][i] / (width[drive][i] + width[drive][j])
        np.minimum.at(gap[:, side], i, share)
lim = np.maximum(gap.min(1) * 2, 3.4)
print("widths narrowed", (lim < width[drive]).sum())
width[drive] = np.minimum(width[drive], np.where(length > 12, lim, 99))
fit = np.array([(width[i] - (1.0 if s["link"] else 0.5)) / 3.1 for i, s in enumerate(seg)])
lanes = np.where(lanes > 0, np.minimum(lanes, np.maximum(fit.astype(int), 1)), 0)

# --- junctions ---------------------------------------------------------------
node = collections.defaultdict(list)
for i, s in enumerate(seg):
    if s["kind"] <= 9:
        c = shapely.get_coordinates(s["line"])
        for (cid, at) in s["con"]:
            if at <= 0.0001 or at >= 0.9999:
                e = 0 if at < 0.5 else 1
                d = c[1] - c[0] if e == 0 else c[-2] - c[-1]
                node[cid].append((i, e, np.arctan2(d[1], d[0])))
# Small round blocks between streets are roundabouts: walk around every block,
# always turning into the next road on the left.
arm_of = {}
for cid, v in node.items():
    v = sorted([a for a in v if kinds[a[0]] <= 8 and seg[a[0]]["line"].length > 0.3], key=lambda a: a[2])
    for x, (i, e, a) in enumerate(v):
        arm_of[i, e] = v[x - 1][:2]  # the next arm clockwise
ring = np.zeros(len(seg), bool)
seen = set()
for first in arm_of:
    # Travel along road i from end e; the block lies on the left.
    walk, at, far = [], first, 0.0
    while at not in seen and at in arm_of and len(walk) < 40 and far < 420:
        i, e = at
        seen.add(at)
        walk.append(at)
        far += seg[i]["line"].length
        at = arm_of.get((i, 1 - e))
        if at == first:
            break
    if at != first or not 25 < far < 420 or len({i for i, _ in walk}) < len(walk):
        continue
    c = np.vstack([shapely.get_coordinates(seg[i]["line"])[:: 1 if e == 0 else -1] for i, e in walk])
    q = shapely.Polygon(c) if len(c) > 7 else None
    if q is not None and q.exterior.is_ccw and 4 * np.pi * q.area / q.length ** 2 > 0.86 and (far < 260 or any(seg[i]["oneway"] for i, _ in walk)):
        ring[[i for i, _ in walk]] = True
print("roads around roundabouts", ring.sum())
# Straightest pairs carry the road through a junction.
through = {}
for v in node.values():
    pairs = sorted((np.cos(a - b) + (0.4 if kinds[i] != kinds[j] else 0) + (0.3 if seg[i]["link"] != seg[j]["link"] else 0)
                    + 0.05 * (kinds[i] + kinds[j]) - 3 * (ring[i] and ring[j]), x, y)
                   for x, (i, e, a) in enumerate(v) for y, (j, f, b) in enumerate(v) if x < y and ring[i] == ring[j] and np.cos(a - b) < (-0.2 if ring[i] else -0.8)
                   and not (seg[i]["oneway"] and seg[j]["oneway"] and e == f))
    used = set()
    for _, x, y in pairs:
        if x not in used and y not in used:
            used |= {x, y}
            through[v[x][:2]], through[v[y][:2]] = v[y][:2], v[x][:2]
# Even out widths along a road, so that its edges run on without steps.
cap = np.full(len(seg), 99.0)
cap[drive] = np.where(length > 12, lim, 99)
for _ in range(6):
    new = width.copy()
    for (i, e), (j, f) in through.items():
        if kinds[i] == kinds[j] and seg[i]["link"] == seg[j]["link"]:
            new[i] += (width[j] - width[i]) * 0.25
    width = np.minimum(new, np.maximum(cap, 3.4))
w_end = np.column_stack([width, width])
for (i, e), (j, f) in through.items():
    if kinds[i] == kinds[j] and seg[i]["link"] == seg[j]["link"] and len(node) and abs(width[i] - width[j]) < 5:
        w_end[i, e] = (width[i] + width[j]) / 2
print("through pairs", len(through) // 2)

# --- bridges and tunnels -------------------------------------------------------
def height_of(level, kind):
    if kind >= 20:
        return 5.5 + 3.3 * min(level, 3) if level > 0 else 6.5 * level
    return 6.4 * min(level, 4) if level > 0 else 6.2 * max(level, -2)


RUN = lambda kind: 0.03 if kind >= 20 else 0.055 if kind <= 9 else 0.13
polys, adj, src, ident = [], collections.defaultdict(list), {}, {}
nid = 0
for i, s in enumerate(seg):
    c = shapely.get_coordinates(s["line"])
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
    total = d[-1] or 1
    at = d / total
    cuts = sorted({round(v, 9) for a, b, _ in s["levels"] for v in (a, b)} | {v for t in s["tunnels"] for v in t}
                  | {at_ for _, at_ in s["con"]})
    cuts = [v for v in cuts if np.abs(at - v).min() * total > 0.3]
    if cuts:
        full = np.sort(np.r_[at, cuts])
        c = np.column_stack([np.interp(full, at, c[:, 0]), np.interp(full, at, c[:, 1])])
        at = full
    ids = np.arange(nid, nid + len(at))
    nid += len(at)
    group = "rail" if s["kind"] >= 20 else "foot" if s["kind"] >= 10 else "road"
    for cid, v in s["con"]:
        k = int(np.abs(at - v).argmin())
        key = (cid, group)
        if key in ident:
            ids[k] = ident[key]
        else:
            ident[key] = ids[k]
    tun = np.zeros(len(at), bool)
    lev = np.zeros(len(at), bool)
    eps = 0.4 / total
    for a, b, v in s["levels"]:
        if v:
            m = (at >= a - eps) & (at <= b + eps)
            lev |= m
            for q in ids[m]:
                h = height_of(v, s["kind"])
                if abs(h) > abs(src.get(q, 0)):
                    src[q] = h
    for a, b in s["tunnels"]:
        tun |= (at >= a - eps) & (at <= b + eps)
    polys.append((c, ids, lev, tun))
    if s["kind"] != 9:
        L = np.hypot(*np.diff(c, axis=0).T)
        r = RUN(s["kind"])
        for k in range(len(L)):
            adj[ids[k]].append((ids[k + 1], L[k] * r))
            adj[ids[k + 1]].append((ids[k], L[k] * r))


def spread(sign):
    best = {}
    heap = [(-abs(h), q) for q, h in src.items() if h * sign > 0]
    heapq.heapify(heap)
    while heap:
        h, q = heapq.heappop(heap)
        h = -h
        if best.get(q, 0) >= h:
            continue
        best[q] = h
        for o, fall in adj[q]:
            if h - fall > max(best.get(o, 0), 0.05) and src.get(o, 0) * sign >= 0:
                heapq.heappush(heap, (-(h - fall), o))
    return best


def ease(h, H):
    """Round the foot and the crest of every ramp; full levels stay level."""
    n, t = divmod(abs(h) / H, 1)
    e = 0.17
    k = 1 / (1 - e)
    if t < e:
        t = t * t * k / (2 * e)
    elif t > 1 - e:
        t = 1 - (1 - t) ** 2 * k / (2 * e)
    else:
        t = k * (t - e / 2)
    return np.sign(h) * (n + t) * H


up, down = spread(1), spread(-1)
print("elevated nodes", len(up), "sunken", len(down))
P, start = [], [0]
for s, (c, ids, lev, tun) in zip(seg, polys):
    z = np.array([up.get(q, 0) if up.get(q, 0) >= down.get(q, 0) else -down[q] for q in ids])
    pts = [(c[0, 0], c[0, 1], z[0], lev[0] * 1 + tun[0] * 2)]
    r = RUN(s["kind"])
    for k in range(len(c) - 1):
        L = np.hypot(*(c[k + 1] - c[k]))
        a, b = z[k], z[k + 1]
        if (a or b) and not (lev[k] and lev[k + 1]) and L > 4 and a * b >= 0 and s["kind"] != 9:
            # Where a ramp lands inside this stretch, add points around the bends.
            sg = 1 if a + b > 0 else -1
            A, B = abs(a), abs(b)
            H = 6.4 if sg > 0 else 6.2
            prof = lambda t: max(A - r * t, B - r * (L - t), 0)
            ts = {A / r, L - B / r} if A / r + B / r < L else {(A - B) / (2 * r) + L / 2}
            if s["kind"] <= 12:
                for v in (0.08, 0.17, 0.4, 0.6, 0.83, 0.92, 1, 1.08, 1.17, 1.83, 1.92):
                    ts |= {(A - v * H) / r, L - (B - v * H) / r}
            last = 0
            for t in sorted(ts):
                if last + 1 < t < L - 1:
                    last = t
                    h = sg * prof(t)
                    q = c[k] + (c[k + 1] - c[k]) * t / L
                    pts.append((q[0], q[1], h, 0))
        pts.append((c[k + 1, 0], c[k + 1, 1], b, lev[k + 1] * 1 + tun[k + 1] * 2))
    p = np.array(pts)
    if s["kind"] <= 12:
        p[:, 2] = [ease(v, 6.4 if v > 0 else 6.2) for v in p[:, 2]]
    # Drop points that add nothing, in plan or in profile.
    if len(p) > 2:
        w = np.column_stack([p[:, 0], p[:, 1], p[:, 2] * 2 + p[:, 3] * 40])
        keep = [0]
        for k in range(1, len(p) - 1):
            u, v, q = w[keep[-1]], w[k + 1], w[keep[-1] + 1:k + 1]
            n = v - u
            t = ((q - u) @ n / (n @ n + 1e-9)).clip(0, 1)
            if np.linalg.norm(q - u - t[:, None] * n, axis=1).max() > 0.18:
                keep.append(k)
        keep.append(len(p) - 1)
        p = p[keep]
    P.append(p)
print("points before smoothing", sum(map(len, P)))


# --- curves -----------------------------------------------------------------------
def smooth(p, before, after, kind):
    """Spline through the mapped points; sharp bends get a small radius."""
    n = len(p)
    q = p[:, :2]
    ext = np.vstack([before if before is not None else q[0] * 2 - q[1], q, after if after is not None else q[-1] * 2 - q[-2]])
    d = np.diff(ext, axis=0)
    ln = np.hypot(*d.T) + 1e-9
    u = d / ln[:, None]
    turn = np.degrees(np.arctan2(u[:-1, 0] * u[1:, 1] - u[:-1, 1] * u[1:, 0], (u[:-1] * u[1:]).sum(1)))
    if np.abs(turn).max() < (1.2 if kind <= 4 else 2.5):
        return p
    # Tangent at each vertex: the circle through it and both neighbours.
    tan = u[:-1] * ln[1:, None] + u[1:] * ln[:-1, None]
    tan /= np.hypot(*tan.T)[:, None] + 1e-9
    sharp = np.abs(turn) > 48
    # Both roads at a joint leave it along the same line, so their edges meet.
    p = [*p]
    for e, o, at in ((-1, after, len(p) - 1), (0, before, 1)):  # the end first, as inserting shifts the rest
        if o is not None and abs(turn[e]) > (0.6 if kind <= 4 else 2) and not sharp[e] and ln[1 if e == 0 else -2] > 5:
            c = p[e].copy()
            c[:2] += tan[e] * (1.6 if e == 0 else -1.6)
            if p[e][2] == p[at if e == 0 else at - 1][2]:
                p.insert(at, c)
    if len(p) != n:
        return smooth(np.array(p), before, after, kind)
    p = np.array(p)
    out = [p[:1]]
    for k in range(n - 1):
        L = ln[k + 1]
        a, b, ta, tb = p[k], p[k + 1], tan[k], tan[k + 1]
        if sharp[k]:
            ta = u[k + 1]
        if sharp[k + 1]:
            tb = u[k + 1]
        bend = np.degrees(np.arccos(np.clip(max(min(ta @ u[k + 1], tb @ u[k + 1]), -1), -1, 1)))
        # Pieces short enough to stay within 4 to 7 cm of the true curve.
        m = int(min(np.ceil(np.sqrt(L * np.radians(bend) / 8 / (0.04 if kind <= 4 else 0.07))), np.ceil(bend / 3), L / 1.6, 10))
        lo, hi = 0.0, 1.0
        # Round a hard corner inside this road, never at its ends.
        if sharp[k] and k > 0:
            lo = min(5.0 / L, 0.4)
        if sharp[k + 1] and k + 1 < n - 1:
            hi = 1 - min(5.0 / L, 0.4)
        if lo or hi < 1:
            t = np.array([lo, hi])
            s = a + (b - a) * t[:, None]
            if lo:
                v, w0 = p[k], out[-1][-1]
                for f in (0.2, 0.4, 0.6, 0.8):
                    c = w0 * (1 - f) ** 2 + v * 2 * f * (1 - f) + s[0] * f * f
                    c[3] = v[3]
                    out.append(c[None])
                out.append(s[:1])
            if hi < 1:
                out.append(s[1:])
                continue
        elif m > 1:
            t = np.linspace(0, 1, m + 1)[1:-1, None]
            s = a + (b - a) * t
            h = lambda t: (2 * t ** 3 - 3 * t ** 2 + 1, t ** 3 - 2 * t ** 2 + t, -2 * t ** 3 + 3 * t ** 2, t ** 3 - t ** 2)
            h0, h1, h2, h3 = h(t)
            s[:, :2] = h0 * a[:2] + h1 * ta * L + h2 * b[:2] + h3 * tb * L
            s[:, 3] = a[3] if a[3] == b[3] else 0
            out.append(s)
        out.append(p[k + 1:k + 2])
    return np.vstack(out)


def distinct(p, least):
    """Merge points that nearly coincide; the ends stay where they are."""
    keep = [0]
    for k in range(1, len(p)):
        if np.hypot(*(p[k, :2] - p[keep[-1], :2])) >= least:
            keep.append(k)
        elif k == len(p) - 1:
            if len(keep) > 1:
                keep[-1] = k
            else:
                keep.append(k)
    return p[keep]


P = [distinct(p, 0.3) for p in P]
Q = []
for i, p in enumerate(P):
    if kinds[i] in (9, 10, 12):
        Q.append(p)
        continue
    near = []
    for e in (0, 1):
        o = through.get((i, e))
        near.append(None if o is None else P[o[0]][1, :2] if o[1] == 0 else P[o[0]][-2, :2])
    Q.append(distinct(smooth(p, *near, kinds[i]), 0.12))
P = Q


def clear_streets(P):
    """A footpath that climbs stays on the ground until it has crossed the street."""
    street = np.flatnonzero((kinds <= 8) & np.array([np.abs(p[:, 2]).max() < 0.05 for p in P]))
    body = shapely.buffer([shapely.linestrings(P[i][:, :2]) for i in street], w_end[street].mean(1) / 2 + 0.6, cap_style="flat", quad_segs=2)
    tree, moved = shapely.STRtree(body), 0
    for i in np.flatnonzero(np.isin(kinds, (9, 10, 11))):
        p = P[i]
        if p[:, 2].max() < 0.05 or p[:, 2].min() > 4.2:
            continue
        hit = tree.query(shapely.linestrings(p[:, :2]), predicate="intersects")
        if not len(hit):
            continue
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(p[:, :2], axis=0).T))]
        t = np.unique(np.r_[s, np.arange(0, s[-1], 0.75)])
        q = np.column_stack([np.interp(t, s, p[:, k]) for k in range(4)])
        q[:, 3] = p[np.clip(np.searchsorted(s, t, "right") - 1, 0, len(p) - 1), 3]
        low = shapely.contains_xy(shapely.union_all(body[hit]), q[:, :2]) & (q[:, 2] < 4.2) & (q[:, 2] > 0.02)
        if not low.any():
            continue
        # Fixed heights: level on the street, untouched well above it and at the ends.
        z = np.where(low, 0, q[:, 2])
        fixed = low | (q[:, 2] >= 4.2) | (q[:, 2] <= 0.02)
        fixed[[0, -1]] = True
        q[:, 2] = np.interp(t, t[fixed], z[fixed])
        keep = fixed | np.isin(t, s)
        P[i] = distinct(q[keep], 0.12)
        moved += 1
    print("paths kept off the streets", moved)


clear_streets(P)
start = np.r_[0, np.cumsum([len(p) for p in P])]
names = sorted({s["name"] for s in seg})
lookup = {n: i for i, n in enumerate(names)}
flag = np.array([s["oneway"] * 1 + s["link"] * 2 + s["build"] * 4 + s["zebra"] * 8 + s["steps"] * 16 + s["blocks"] * 128 for s in seg])
link_to = np.full((len(seg), 2, 2), -1)
for (i, e), o in through.items():
    link_to[i, e] = o
# `row` points back into the source; `through` is the next road and which end of it.
np.savez(CACHE / "roads2.npz", pts=np.vstack(P), start=start, kind=kinds, width=w_end, lanes=lanes, flag=flag,
         row=np.array([s["row"] for s in seg]), through=link_to, ring=ring,
         name=np.array([lookup[s["name"]] for s in seg]), names=np.array(names))
print("points", start[-1], "names", len(names), "km", round(shapely.length(lines[kinds <= 8]).sum() / 1000))
