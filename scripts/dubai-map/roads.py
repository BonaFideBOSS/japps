"""Stage 5: roads, paths and rails with widths, junction trims and bridge ramps."""
import collections
import heapq

import numpy as np
import shapely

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
LINK_WIDTH = 7.2

rows, g = load("segment")
print("segments", len(rows))
emirate = dubai()


def spans(rules, key):
    for r in rules or []:
        a, b = r.get("between") or (0, 1)
        yield a or 0, 1 if b is None else b, r[key]


seg = []
for r, line in zip(rows, g):
    if r["subtype"] == "water" or line.geom_type != "LineString":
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
    tunnels = [(a, b) for a, b, v in flags if v & {"is_tunnel"}]
    bridges = [(a, b) for a, b, v in flags if v & {"is_bridge"}]
    for a, b in bridges:  # a bridge without a mapped level is one level up
        if not any(la < b and lb > a and lv for la, lb, lv in levels):
            levels.append((a, b, 1))
    for a, b in tunnels:
        if not any(la < b and lb > a and lv for la, lb, lv in levels):
            levels.append((a, b, -1))
    oneway = any(q["access_type"] == "denied" and (q.get("when") or {}).get("heading") == "backward"
                 and not (q.get("when") or {}).get("mode") for q in r["access_restrictions"] or [])
    w = LINK_WIDTH if "is_link" in every and kind <= 4 else WIDTH[kind][0 if oneway else 1]
    for a, b, v in spans(r["width_rules"], "value"):
        w = float(np.clip(v, 2, 30))
    seg.append(dict(line=line, kind=kind, link="is_link" in every, oneway=oneway, w=w,
                    build="is_under_construction" in every, zebra=r["subclass"] == "crosswalk",
                    steps=r["class"] == "steps", levels=levels, tunnels=tunnels,
                    con=[(q["connector_id"], q["at"]) for q in r["connectors"] or []], name=english(r["names"])))
print("kept", len(seg))
lines = np.array([s["line"] for s in seg])
kinds = np.array([s["kind"] for s in seg])
width = np.array([s["w"] for s in seg])

# --- clamp widths so neighbouring carriageways do not overlap --------------
drive = np.flatnonzero(kinds <= 8)
dl = lines[drive]
tree = shapely.STRtree(dl)
length = shapely.length(dl)
gap = np.full((len(drive), 2), 99.0)
for f in (0.25, 0.5, 0.75):
    p = shapely.line_interpolate_point(dl, length * f)
    q = shapely.line_interpolate_point(dl, np.minimum(length * f + 2, length))
    q0 = shapely.line_interpolate_point(dl, np.maximum(length * f - 2, 0))
    px, py = shapely.get_x(p), shapely.get_y(p)
    dx, dy = shapely.get_x(q) - shapely.get_x(q0), shapely.get_y(q) - shapely.get_y(q0)
    m = np.hypot(dx, dy) + 1e-9
    dx, dy = dx / m, dy / m
    for side, sg in enumerate((1, -1)):
        ray = shapely.linestrings(np.stack([np.column_stack([px - sg * dy * .3, py + sg * dx * .3]),
                                            np.column_stack([px - sg * dy * 24, py + sg * dx * 24])], 1))
        i, j = tree.query(ray, predicate="intersects")
        ok = i != j
        i, j = i[ok], j[ok]
        hit = shapely.intersection(ray[i], dl[j])
        ok = shapely.get_type_id(hit) == 0
        i, j, hit = i[ok], j[ok], hit[ok]
        s = shapely.line_locate_point(dl[j], hit)
        a = shapely.line_interpolate_point(dl[j], np.maximum(s - 2, 0))
        b = shapely.line_interpolate_point(dl[j], np.minimum(s + 2, length[j]))
        ex, ey = shapely.get_x(b) - shapely.get_x(a), shapely.get_y(b) - shapely.get_y(a)
        cos = np.abs(ex * dx[i] + ey * dy[i]) / (np.hypot(ex, ey) + 1e-9)
        ok = cos > 0.95
        i, j = i[ok], j[ok]
        d = np.hypot(shapely.get_x(hit[ok]) - px[i], shapely.get_y(hit[ok]) - py[i])
        share = d * width[drive][i] / (width[drive][i] + width[drive][j])
        np.minimum.at(gap[:, side], i, share)
lim = np.maximum(gap.min(1) * 2 * 0.97, 3.4)
print("widths narrowed", (lim < width[drive]).sum())
width[drive] = np.minimum(width[drive], np.where(length > 12, lim, 99))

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
w_end = np.column_stack([width, width])
trim = np.zeros((len(seg), 2))
for v in node.values():
    if len(v) == 2:
        (i, e, a), (j, f, b) = v
        if kinds[i] == kinds[j] and abs(np.cos(a) + np.cos(b)) + abs(np.sin(a) + np.sin(b)) < 0.7:
            w_end[i, e] = w_end[j, f] = (width[i] + width[j]) / 2
    elif len(v) > 2:
        for i, e, a in v:
            for j, f, b in v:
                s = abs(np.sin(a - b))
                if j != i and s > 0.35 and kinds[j] <= max(kinds[i], 6):
                    trim[i, e] = max(trim[i, e], width[j] / 2 / s + 1.2)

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
            # Where a ramp lands inside this stretch, add the landing points.
            sg = 1 if a + b > 0 else -1
            A, B = abs(a), abs(b)
            ts = [A / r, L - B / r] if A / r + B / r < L else [(A - B) / (2 * r) + L / 2]
            for t in ts:
                if 1 < t < L - 1:
                    h = sg * max(A - r * t, B - r * (L - t), 0)
                    q = c[k] + (c[k + 1] - c[k]) * t / L
                    pts.append((q[0], q[1], h, 0))
        pts.append((c[k + 1, 0], c[k + 1, 1], b, lev[k + 1] * 1 + tun[k + 1] * 2))
    p = np.array(pts)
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
    start.append(start[-1] + len(p))
names = sorted({s["name"] for s in seg})
lookup = {n: i for i, n in enumerate(names)}
flag = np.array([s["oneway"] * 1 + s["link"] * 2 + s["build"] * 4 + s["zebra"] * 8 + s["steps"] * 16 for s in seg])
np.savez(CACHE / "roads.npz", pts=np.vstack(P), start=np.array(start), kind=kinds, width=w_end, trim=trim, flag=flag,
         name=np.array([lookup[s["name"]] for s in seg]), names=np.array(names))
print("points", start[-1], "names", len(names), "km", round(shapely.length(lines[kinds <= 8]).sum() / 1000))
