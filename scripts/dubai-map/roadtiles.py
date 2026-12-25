"""Packs the road pieces and far-view street parts of stages 6 and 7 for tiles.py."""
import collections
import functools
import pickle
import zlib

import numpy as np

import areas
import communities
import decks
import roadsides
import sites
from common import *

TOP = Y0 + NY * BLOCK


def split(p, size):
    """Cut a polyline where it crosses the tile grid."""
    out, cur = [], [p[0]]
    for a, b in zip(p[:-1], p[1:]):
        ts = set()
        for ax, off, sg in ((0, X0, 1), (1, TOP, -1)):
            u, v = (a[ax] - off) * sg / size, (b[ax] - off) * sg / size
            lo, hi = sorted((u, v))
            for m in range(int(np.floor(lo)) + 1, int(np.floor(hi)) + 1):
                ts.add((m - u) / (v - u))
        for s in sorted(ts):
            if 1e-6 < s < 1 - 1e-6:
                q = a + (b - a) * s
                q[3] = min(a[3], b[3]) if a[3] != b[3] else a[3]
                cur.append(q)
                out.append(np.array(cur))
                cur = [q]
        cur.append(b)
    out.append(np.array(cur))
    # A point right beside a cut would turn it askew once it is rounded, see street.py.
    near = [np.minimum(*(np.hypot(*(q[:, :2] - e).T) for e in (q[0, :2], q[-1, :2]))) < 0.3 for q in out]
    return [q[~n | (np.arange(len(q)) % (len(q) - 1) == 0)] if len(q) > 2 else q for q, n in zip(out, near)]


def thin(p, slack=0.5):
    """Indices of the inner points that a line needs to stay within `slack` metres."""
    keep, last = [], 0
    for k in range(1, len(p) - 1):
        u, v, q = p[last], p[k + 1], p[last + 1:k + 1]
        n = v - u
        t = ((q - u) @ n / (n @ n + 1e-9)).clip(0, 1)
        if np.linalg.norm(q - u - t[:, None] * n, axis=1).max() > slack:
            keep.append(k)
            last = k
    return np.array(keep, int) - 1


def delta(chunks, dtype="<i2"):
    if not chunks:
        return np.zeros(0, dtype)
    steps = np.vstack([np.vstack([c[:1], np.diff(c, axis=0)]) for c in chunks])
    if np.abs(steps).max() > np.iinfo(dtype).max:  # clipped, the rest of the line would lie somewhere else
        raise ValueError(f"a line takes a step of {np.abs(steps).max()} units, more than {dtype} can hold")
    return steps.astype(dtype).ravel()


class Streets:
    """Finds where the ramps and railings of raised footpaths would block a street."""

    def __init__(self, pts, start, kind, width):
        piece = np.repeat(np.arange(len(kind)), np.diff(start))
        a = np.flatnonzero((piece[:-1] == piece[1:]) & (kind[piece[:-1]] <= 7))
        self.a, self.d = pts[a, :3], pts[a + 1, :3] - pts[a, :3]
        self.half = width[piece[a]].max(1) / 2 + 0.3
        self.tree = shapely.STRtree(shapely.linestrings(np.stack([self.a[:, :2], pts[a + 1, :2]], 1)))

    def clear(self, line):
        """The parts of a line (x, y, z, …) that keep off the asphalt or pass well above it."""
        at = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(line[:, :2], axis=0).T))])
        s = np.unique(np.concatenate([at, np.arange(0, at[-1], 1.0)]))
        p = np.column_stack([np.interp(s, at, line[:, c]) for c in range(line.shape[1])])
        if p.shape[1] > 3:  # flags do not blend
            p[:, 3] = line[(np.searchsorted(at, s, "right") - 1).clip(0, len(line) - 1), 3]
        k, r = self.tree.query(shapely.points(p[:, :2]), predicate="dwithin", distance=16)
        u = p[k, :3] - self.a[r]
        d = self.d[r]
        t = ((u[:, :2] * d[:, :2]).sum(1) / ((d[:, :2] ** 2).sum(1) + 1e-9)).clip(0, 1)
        off = u - d * t[:, None]
        bad = np.zeros(len(p), bool)
        bad[k[(np.hypot(off[:, 0], off[:, 1]) < self.half[r]) & (np.abs(off[:, 2]) < 3.6)]] = True
        if not bad.any():
            return [line]
        own = np.isin(s, at)
        out = []
        for g in np.split(np.arange(len(p)), np.flatnonzero(np.diff(bad)) + 1):
            if not bad[g[0]] and s[g[-1]] - s[g[0]] > 1.5:
                g = g[own[g] | (g == g[0]) | (g == g[-1])]
                out.append(p[g])
        return out


def signature(start):
    """Tells one build of the roads from another."""
    return zlib.crc32(start.tobytes())


def unmarked(pts, start, kind, lanes, flag):
    """Local two-way streets inside the estate of one developer: no line down the middle, unless it is mapped."""
    out = (kind == 5) & (lanes <= 2) & (flag & 1 == 0)
    pick = np.flatnonzero(out)
    middle = pts[(start[pick] + start[pick + 1]) // 2, :2]
    book = communities.Book(areas.outlines())
    card = book.at(middle[:, 0], middle[:, 1], "houses")
    out[pick] = [c >= 0 and bool(book.cards[c].get("series")) for c in card]
    painted = [w[4] for w in pickle.load(open(CACHE / "osm_ways.pkl", "rb"))[0] if w[3].get("lane_markings") == "yes"]
    lines = project(np.array([shapely.LineString([n[1:3] for n in w]) for w in painted]))
    out[pick[shapely.STRtree(lines).query(shapely.points(middle), predicate="dwithin", distance=4)[0]]] = False
    return out


def late(M):
    """Roads that a site has come to draw itself or pave since `roads.py` ran, by their number in roads2.npz."""
    source = pq.read_table(WORK / "data/d_segment.parquet", columns=["sources", "id"])
    row, first = M["row"], M["pts"][M["start"][:-1], :2]
    middles = np.array([[s["origin"][0], -s["origin"][1]] for s in sites.SITES], float)
    near = np.flatnonzero((row >= 0) & (np.hypot(*(first[:, None] - middles).transpose(2, 0, 1)).min(1) < 2500))
    hidden, paved = set(), set()
    for i in near:
        k = int(row[i])
        ways = sites.made_of(source["sources"][k].as_py(), source["id"][k].as_py())
        if ways <= sites.WAYS:
            hidden.add(int(i))
        elif ways & sites.BLOCKS and M["kind"][i] <= 8:
            paved.add(int(i))
    return hidden, paved


def footpath(line, bridged, low):
    """The parts of a footpath that stay: raised ones go where a model has the bridge, and lie low over ponds.

    The map only says that a path passes over something, which counts as 7 m."""
    if line[:, 2].max() < 0.25 or not shapely.intersects(shapely.union(bridged, low), shapely.linestrings(line[:, :2])):
        return [line]
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(line[:, :2], axis=0).T))]
    t = np.unique(np.r_[s, np.arange(0, s[-1], 0.5)])
    p = np.column_stack([np.interp(t, s, line[:, k]) for k in range(line.shape[1])])
    p[:, 3] = line[(np.searchsorted(s, t, "right") - 1).clip(0, len(line) - 1), 3]
    pond = shapely.contains_xy(low, p[:, :2])
    p[pond, 2] = p[pond, 2].clip(None, 0.5)
    stays = ~(shapely.contains_xy(bridged, p[:, :2]) & (p[:, 2] > 0.25))
    own = np.isin(t, s)
    out = []
    for g in np.split(np.arange(len(p)), np.flatnonzero(np.diff(stays)) + 1):
        if stays[g[0]] and t[g[-1]] - t[g[0]] > 0.8:
            out.append(p[g[own[g] | (g == g[0]) | (g == g[-1])]])
    return out


def passages(pts, start, kind, width, lanes, layout, pick):
    """Where one road runs above another, by piece: [(from, to, bit)] in metres along it. A raised road that stands on
    walls becomes a bridge there (1), a cutting below a road on the ground gets a cover (2). `pick`: pieces to look at."""
    own = np.repeat(np.arange(len(kind)), np.diff(start))
    a = np.flatnonzero((own[:-1] == own[1:]) & (pick & ~np.isin(kind, (9, 12)))[own[:-1]])
    p, q = pts[a, :3], pts[a + 1, :3]
    # Only what lies near something raised or sunken, in squares of 40 m.
    cells = lambda m: [np.floor((p[m, :2] + (q[m, :2] - p[m, :2]) * t) / 40).astype(np.int64) for t in np.linspace(0, 1, 9)]
    code = lambda c: c[:, 0] * 1000003 + c[:, 1]
    high = np.maximum(np.abs(p[:, 2]), np.abs(q[:, 2])) > 1.5
    near = np.unique(np.concatenate([code(c + (i, j)) for c in cells(high) for i in (-1, 0, 1) for j in (-1, 0, 1)]))
    a = a[np.any([np.isin(code(c), near) for c in cells(slice(None))], axis=0)]
    # Steps of 3 m.
    long = np.hypot(*(pts[a + 1, :2] - pts[a, :2]).T)
    n = np.maximum(np.ceil(long / 3).astype(int), 1)
    of, k = np.repeat(a, n), np.arange(n.sum()) - np.repeat(np.r_[0, np.cumsum(n)[:-1]], n)
    lo, hi = (pts[of, :3] + (pts[of + 1, :3] - pts[of, :3]) * (t / np.repeat(n, n))[:, None] for t in (k, k + 1))
    i, both = own[of], pts[of, 3].astype(int) & pts[of + 1, 3].astype(int)
    z, half, foot, rail = (lo[:, 2] + hi[:, 2]) / 2, width[i].mean(1) / 2, (kind[i] >= 10) & (kind[i] < 20), kind[i] >= 20
    line = shapely.linestrings(np.stack([lo[:, :2], hi[:, :2]], 1))
    body = shapely.buffer(line, half, cap_style="flat")
    walled = (z > 0.3) & ~rail & (both & 5 == 0) & (np.minimum(lo[:, 2], hi[:, 2]) <= 5.6)
    ground = np.abs(z) <= 0.3
    tree = shapely.STRtree(body)
    up, down = tree.query(body, predicate="intersects")
    m = (i[up] != i[down]) & (walled[up] | ground[up] & (z[down] < -2.4) & (both[down] & 2 == 0))
    up, down = up[m], down[m]
    room = z[up] - z[down] > np.where(foot[down], 2.9, np.where(rail[down], 4.6, 3.6))
    up, down = up[room], down[room]
    u = (hi - lo)[:, :2] / (np.hypot(*(hi - lo)[:, :2].T)[:, None] + 1e-9)
    aside = np.abs((u[up] * u[down]).sum(1)) > 0.94
    # A ramp beside a road may stand on its shoulder: only lanes below ask for a bridge.
    c = (lo + hi)[:, :2] / 2
    off = (c[up] - c[down])[:, 0] * u[down][:, 1] - (c[up] - c[down])[:, 1] * u[down][:, 0]  # to the right of the lower road
    first, lane = layout[i[down]].reshape(-1, 2, 2).mean(1).T
    right = half[down] - first
    m = ~aside | (np.abs(off) - half[up] - 0.42 < np.where(off > 0, right, lane * lanes[i[down]] - right) - 0.3)
    up, down = up[m], down[m]
    at = np.r_[0, np.cumsum(np.hypot(*np.diff(pts[:, :2], axis=0).T))]
    begin = at[start[:-1]][i]
    s0 = at[of] + np.repeat(long, n) * k / np.repeat(n, n) - begin
    s1 = s0 + np.hypot(*(hi - lo)[:, :2].T)
    out = collections.defaultdict(list)
    bridge = np.unique(up[walled[up]])
    for v in bridge:
        out[int(i[v])].append((s0[v] - 1.5, s1[v] + 1.5, 1))
    # The cover also carries the pavements of the road above.
    side = np.zeros(len(i))
    w = ground[up]
    np.maximum.at(side, down[w], np.where(foot[up[w]], 0.6, 2.4))
    for v in np.unique(down[w]):
        out[int(i[v])].append((s0[v] - side[v], s1[v] + side[v], 2))
    return {i: spans(v) for i, v in out.items()}


def spans(ranges, gap=9.0):
    """Ranges of one kind joined where hardly anything lies between them."""
    out = []
    for bit in (1, 2):
        for a, b, _ in sorted(r for r in ranges if r[2] == bit):
            if out and out[-1][2] == bit and a - out[-1][1] < gap:
                out[-1][1] = max(out[-1][1], b)
            else:
                out.append([a, b, bit])
    return out


def marked(p, ranges):
    """A road with the bits of `passages` on its points; both ends of every range become points of it."""
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p[:, :2], axis=0).T))]
    ends = np.clip([v for a, b, _ in ranges for v in (a, b)], 0, s[-1])
    t = np.r_[s, [v for v in np.unique(ends) if np.abs(s - v).min() > 0.3]]
    order = np.argsort(t, kind="stable")
    t, old = t[order], np.r_[np.ones(len(s), bool), np.zeros(len(t) - len(s), bool)][order]
    k = np.clip(np.searchsorted(s, t, "right") - 1, 0, len(s) - 2)
    q = np.column_stack([np.interp(t, s, p[:, c]) for c in range(3)] + [p[k, 3].astype(int) & p[k + 1, 3].astype(int)])
    q[old] = p
    for a, b, bit in ranges:
        m = (t >= a - 0.31) & (t <= b + 0.31)
        q[m, 3] = q[m, 3].astype(int) | bit
    return q


def collect(want=None, green=None):
    """Arrays of every tile (or only those in `want`), and the road names they refer to.
    `green` tells how planted the surroundings of each road are."""
    R = np.load(CACHE / "street.npz")
    M = dict(np.load(CACHE / "roads2.npz"))  # read once, not for every piece
    pts, start = R["pts"], R["start"]
    kind, flag, width, phase, lanes, extra, name = (R[k] for k in ("kind", "flag", "width", "phase", "lanes", "extra", "name"))
    road, layout = R["road"], R["layout"]
    hidden, paved = late(M)
    bridged, low = shapely.union_all(sites.rings("bridged")), shapely.union_all(sites.rings("low"))
    flag = flag | np.where(np.isin(road, list(paved)), 128, 0).astype(flag.dtype)
    sides = np.column_stack([R["pair"][:, 0] + 16 * R["trust"] + 64 * R["layer"], R["pair"][:, 1]])
    far = pickle.load(open(CACHE / "street_tiles.pkl", "rb"))
    streets = Streets(pts, start, kind, width)
    d = collections.defaultdict(lambda: collections.defaultdict(list))
    border = dubai().buffer(120)
    shapely.prepare(border)

    def emit(t, q, k, f, w0, w1, ph, ln, nm, source, side=(0, 0), grid=(0, 0, 0, 0)):
        cx, cy = X0 + (t[0] + 0.5) * TILE, TOP - (t[1] + 0.5) * TILE
        c = np.column_stack([q[:, 0] - cx, cy - q[:, 1], q[:, 2]])
        coarse = np.round(c * 10)
        e = d[t]
        e["r_n"].append(len(q))
        e["r_xy"].append(coarse[:, :2].astype(np.int32))
        e["r_z"].append(coarse[:, 2])
        # Hundredths of a metre, so that curves stay smooth.
        e["r_xr"].append(np.round((c - coarse / 10) * 100) if k <= 8 or k >= 20 else np.zeros_like(c))
        e["r_f"].append(q[:, 3])
        e["r_a"].append((k, f, min(round(w0 * 8), 255), min(round(w1 * 8), 255), round((ph % 9) * 28) if k >= 20 else round((ph % 36) * 7), ln))
        e["r_l"].append(side)
        # A byte holds 31.9 m of asphalt: wider roads lose a little shoulder on both sides, their lanes stay in place.
        over = np.maximum(np.array([w0, w1]) - 255 / 8, 0) / 2
        e["r_g"].append(np.round((np.array(grid, float) - [over[0], 0, over[1], 0]) * 100))
        e["r_name"].append(nm)
        e["r_v"].append(0 if green is None else green[source])
        e["r_w"].append(grown(int(M["side"][source]), k))

    grown = functools.lru_cache(None)(lambda n, k: roadsides.LOOKS[n].growth(k) if n and k <= 5 else (0, 0, 0))  # planting after pictures
    extra = np.where(unmarked(pts, start, kind, lanes, flag), extra | 2, extra)  # on two-way streets: no line down the middle, see road-material.ts
    a, b = pts[start[:-1], :2], pts[start[1:] - 1, :2]
    inside = shapely.contains_xy(border, a) & shapely.contains_xy(border, b)
    ta = np.column_stack([np.floor((pts[:, 0] - X0) / TILE), np.floor((TOP - pts[:, 1]) / TILE)]).astype(int)
    lo, hi = np.minimum.reduceat(ta, start[:-1]), np.maximum.reduceat(ta, start[:-1])
    near = np.ones(len(kind), bool) if want is None else np.any([(lo <= np.add(t, 1)).all(1) & (hi >= np.subtract(t, 1)).all(1) for t in want], axis=0)
    below = passages(pts, start, kind, width, lanes, layout, near)
    for i in range(len(kind)):
        if int(road[i]) in hidden:
            continue
        if want is not None and not any(lo[i, 0] <= t[0] <= hi[i, 0] and lo[i, 1] <= t[1] <= hi[i, 1] for t in want):
            continue
        p = pts[start[i]:start[i + 1]]
        if i in below:
            p = marked(p, below[i])
        if not inside[i]:  # finer pieces make a cleaner cut at the border
            p = np.vstack([p[:1], *[u + (v - u) * np.linspace(0, 1, max(2, int(np.hypot(*(v - u)[:2]) / 60) + 1))[1:, None]
                                    for u, v in zip(p[:-1], p[1:])]])
            keep = np.flatnonzero(shapely.contains_xy(border, p[:, 0], p[:, 1]))
            if len(keep) < 2:
                continue
            p = p[keep[0]:keep[-1] + 1]
        s, total = 0.0, np.hypot(*np.diff(p[:, :2], axis=0).T).sum() or 1
        path = 9 <= kind[i] <= 13
        for q in [p] if (lo[i] == hi[i]).all() else split(p, TILE):
            L = np.hypot(*np.diff(q[:, :2], axis=0).T).sum()
            w = [width[i, 0] + (width[i, 1] - width[i, 0]) * v / total for v in (s, s + L)]
            g = np.concatenate([layout[i, :2] + (layout[i, 2:] - layout[i, :2]) * v / total for v in (s, s + L)])
            at = s
            s += L
            if L < 0.04:
                continue
            m = (q[len(q) // 2 - 1, :2] + q[len(q) // 2, :2]) / 2
            if not inside[i] and not shapely.contains_xy(border, *m):
                continue
            t = (int((m[0] - X0) // TILE), int((TOP - m[1]) // TILE))
            if want is None or t in want:
                rail = kind[i] >= 20
                ramp = 10 <= kind[i] <= 12 and np.abs(p[:, 2]).max() > 0.02
                parts = footpath(q, bridged, low) if path else [q]
                for v in [v for w_ in parts for v in (streets.clear(w_) if ramp else decks.outside(w_) if 4 <= kind[i] <= 12 else [w_])]:
                    emit(t, v, kind[i], flag[i], *w, phase[i] if rail else phase[i] + at, lanes[i] + extra[i] * 16, name[i], road[i], sides[i], g)
    # Footpaths name their road by its number, which every build of the roads gives anew.
    old = [t for t, v in far.items() if (want is None or t in want) and v.get("of") != signature(M["start"])]
    if old:
        raise SystemExit(f"{len(old)} tiles have streets of an older road network, renew them with street_tiles.py: " + " ".join(f"{i}_{j}" for i, j in old))
    for t, v in far.items():
        if want is not None and t not in want:
            continue
        for i, c in v["feet"]:
            if i in hidden:
                continue
            for q in split(np.column_stack([c, np.zeros((len(c), 2))]), TILE):
                m = (q[len(q) // 2 - 1, :2] + q[len(q) // 2, :2]) / 2
                if (int((m[0] - X0) // TILE), int((TOP - m[1]) // TILE)) == t:
                    emit(t, q, M["kind"][i], M["flag"][i], *M["width"][i], 0, 0, M["name"][i], i)
        rings = dict(v["rings"])
        if rings.get("e_n"):
            cx, cy = X0 + (t[0] + 0.5) * TILE, TOP - (t[1] + 0.5) * TILE
            kept = collections.defaultdict(list)
            for code, c, z in zip(rings["e_k"], rings["e_xy"], rings["e_z"]):
                line = np.column_stack([cx + c[:, 0] * 0.04, cy - c[:, 1] * 0.04, z / 100])
                if len(c) > 1:  # a step of `delta` holds 1310 m, a straight rail through the desert may be longer
                    line = shapely.get_coordinates(shapely.segmentize(shapely.linestrings(line), 1000), include_z=True)
                for p in streets.clear(line) if code == 3 and len(c) > 1 else [line]:
                    kept["e_k"].append(code)
                    kept["e_n"].append(len(p))
                    kept["e_xy"].append(np.round((p[:, :2] - [cx, cy]) / [0.04, -0.04]).astype(np.int32))
                    kept["e_z"].append(np.round(p[:, 2] * 100))
            rings.update(kept)
        d[t].update(rings)
    return {t: pack_tile(v) for t, v in d.items()}, R["names"]


def pack_tile(d):
    many = lambda k, ty: np.concatenate(d[k]).astype(ty) if d.get(k) else np.zeros(0, ty)
    flat = lambda k, ty: np.array(d.get(k, ())).astype(ty).ravel()
    out = dict(r_xy=delta(d.get("r_xy")), r_z=many("r_z", "<i2"), r_f=many("r_f", "u1"), r_xr=many("r_xr", "i1").ravel(),
               r_n=flat("r_n", "<u2"), r_a=flat("r_a", "u1"), r_name=flat("r_name", "<i4"), r_v=flat("r_v", "u1"), r_w=flat("r_w", "u1"), r_l=flat("r_l", "u1"), r_g=flat("r_g", "<i2"),
               f_xy=delta(d.get("f_xy")), f_n=flat("f_n", "<u2"), f_r=flat("f_r", "u1"),
               e_xy=delta(d.get("e_xy")), e_z=many("e_z", "<i2"), e_n=flat("e_n", "<u2"), e_k=flat("e_k", "u1"),
               u=flat("u", "<i4"), v=flat("v", "<i4"), gf=flat("gf", "<i4"), gp=flat("gp", "<i4"))
    return {k: v for k, v in out.items() if v.size}
