"""Stage 5: roads, paths and rails with lanes, widths, smooth curves and bridge ramps."""
import collections
import heapq
import json

import numpy as np
import shapely

import decks
import lanelines
import lanes as known
import roadsides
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
# Paved strips beside the lanes of main roads.
LANE, SHOULDER = 3.65, {0: 3.8, 1: 2.2, 2: 1.1, 3: 0.9, 4: 0.7}
TIGHT = 2.8  # the narrowest lane that is still drawn where mapped carriageways lie too close


def paved(s):
    """Width of a road by its lanes and class, before its neighbours are looked at."""
    if s.get("set"):
        return s["set"]
    f, b = s["lanes"][:2]
    n, k = f + b, s["kind"]
    if s.get("strips"):
        return n * LANE + sum(s["strips"])
    if s["link"] and k <= 4:
        return n * LANE + 1.6
    if k <= 4:
        return n * LANE + (SHOULDER[k] if s["oneway"] else 1.2)
    if s["oneway"]:
        return max(n * 3.3 + 0.4, 5.5) if k < 8 else max(n * 3.0, WIDTH[k][0])
    return WIDTH[k][1] if n < 3 else n * 3.3 + 0.6


# Mapped levels that pictures contradict: the promenade of the Palm's crescent and the
# crest of Hatta Dam lie on the ground, the souk bridge of Madinat is a low hump, and the
# lane below the deck of Cluster D is level with the street, as in every other cluster.
LEVEL = {"1cea0890": 0, "e2e839ea": 0, "ecdfe130": 0, "6f773976": 0.25, "d9cc6457": 0.25}
rows, g = load("segment", ["id", "subtype", "class", "subclass", "names", "road_flags", "rail_flags", "level_rules", "width_rules",
                           "access_restrictions", "connectors", "sources", "geometry"])
print("segments", len(rows))
emirate = dubai()


def spans(rules, key):
    for r in rules or []:
        a, b = r.get("between") or (0, 1)
        yield a or 0, 1 if b is None else b, r[key]


seg = []
osm = known.Ways()


def finished(ways):
    """Whether OpenStreetMap has all these ways in use by now, without a note of works or with their asphalt laid."""
    tags = [osm.of[w][3] for w in ways if w in osm.of]
    return len(tags) == len(ways) and all("construction" not in v or v.get("surface") in ("asphalt", "paved", "concrete", "paving_stones") for v in tags)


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
    if r["id"][:8] in LEVEL:
        levels = [(0, 1, LEVEL[r["id"][:8]])]
        tunnels = tunnels if levels[0][2] else []
    # One way for all traffic, on the whole road or a part of it.
    single = [tuple(q.get("between") or (0, 1)) for q in r["access_restrictions"] or [] if q["access_type"] == "denied"
              and (q.get("when") or {}).get("heading") == "backward" and not (q.get("when") or {}).get("mode")]
    base = dict(row=at_row, span=(0.0, 1.0), lanes=None, line=line, kind=kind, link="is_link" in every, oneway=bool(single), w=0.0,
                build="is_under_construction" in every and not finished(ways), zebra=r["subclass"] == "crosswalk",
                steps=r["class"] == "steps", blocks=bool(ways & sites.BLOCKS), levels=levels, tunnels=tunnels, open=None,
                con=[(q["connector_id"], q["at"]) for q in r["connectors"] or []], name=english(r["names"]))
    if kind > 8 or line.length < 0.5:
        base["w"] = WIDTH[kind][0 if base["oneway"] else 1]
        base["lanes"] = (1, 0 if base["oneway"] else 1, (), (), known.USUAL) if kind <= 8 else None
        seg.append(base)
        continue
    # Cut where the direction, the lanes or their arrows change.
    made = [(*(q["between"] or (0, 1)), q["record_id"]) for q in r["sources"] or [] if not q["property"]]
    edge = sorted({0.0, 1.0, *(float(np.clip(v, 0, 1)) for q in made + single for v in q[:2])})
    part = []
    for a, b in zip(edge[:-1], edge[1:]):
        if (b - a) * line.length < 1.5 and part:
            part[-1][1] = b
            continue
        m = (a + b) / 2
        one = any(x <= m <= y for x, y in single)
        got = osm.tags(next((q[2] for q in made if q[0] <= m <= q[1]), ""), known.cut(line, a, b), kind, one)
        ramp = any(x <= m <= y and "is_link" in v for x, y, v in flags)
        if part and part[-1][2:] == [one, got, ramp]:
            part[-1][1] = b
        else:
            part.append([a, b, one, got, ramp])
    cuts, blocked = sites.paved_part(ways, line)
    for q, (_, _, one, got, ramp) in zip(known.divide(base, [q[1] for q in part[:-1]]), part):
        for v in known.divide(q, [(f - q["span"][0]) / (q["span"][1] - q["span"][0]) for f in cuts if q["span"][0] + 0.01 < f < q["span"][1] - 0.01]):
            seg.append({**v, "oneway": one, "lanes": got, "link": ramp, "set": next((sites.WIDTHS[w] for w in ways & set(sites.WIDTHS)), None),
                        "blocks": blocked(sum(v["span"]) / 2) if blocked else v["blocks"]})
print("roads", len(seg), "km by source", {k: round(v / 1000) for k, v in osm.count.items()})
del rows, g, osm
print("usual lanes", known.fill(seg))
decks.approach(seg, paved)


# --- junctions ---------------------------------------------------------------
def joints(seg):
    """Arms of every junction, roads round a roundabout, and which roads run on into which."""
    kinds = np.array([s["kind"] for s in seg])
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
    return node, ring, through


def side_of(big, small, opening):
    """How many of the extra lanes of a one-way road lie on its left, from its arrows."""
    more, turn = big["lanes"][0] - small["lanes"][0], big["lanes"][2]
    right = opening is False or big["kind"] <= 1 or big["link"]
    if turn:
        kept = [sum(q in (1, 4, 5) for q in turn[l:l + small["lanes"][0]]) for l in range(more + 1)]
        if len(set(kept)) > 1:
            return max(range(more + 1), key=lambda l: (kept[l], -l if right else l))
    return 0 if right else more


# A lane more or less: at a plain joint it opens over a taper; at a ramp the through lanes run on
# straight and the outer ones become the ramp, as they do on the ground. See lanelines.py.
node, ring, through = joints(seg)
busy = collections.Counter(c for s in seg if s["kind"] < 7 for c, _ in s["con"])
tapers, over, tally = lanelines.plan(seg, through, ring, node, side_of, busy)
seg = lanelines.split(seg, tapers, over, known.divide)
print("lane changes", dict(tally), "roads", len(seg))
node, ring, through = joints(seg)
# The look of its sides, see roadsides.py, tells how wide the shoulders are.
ahead = np.full((len(seg), 2, 2), -1)
for (i, e), o in through.items():
    ahead[i, e] = o
looks, _ = roadsides.assign([s["name"] for s in seg], np.array([s["kind"] for s in seg]), np.array([s["link"] for s in seg]), np.array([s["line"] for s in seg]), ahead)
modelled = shapely.union_all([sites.cleared(), sites.own(), *sites.rings("plain")])
shapely.prepare(modelled)
for s, n in zip(seg, looks):
    if s["kind"] <= 8:
        s["strips"] = None if shapely.intersects(modelled, s["line"]) else roadsides.strips(n, s["kind"], s["link"], s["oneway"])
        s["w"] = paved(s)
lines = np.array([s["line"] for s in seg])
kinds = np.array([s["kind"] for s in seg])
width = np.array([s["w"] for s in seg])
single = np.array([s["oneway"] for s in seg])
lanes = np.array([sum(s["lanes"][:2]) if s["kind"] <= 8 else 0 for s in seg])
trust = np.array([s["lanes"][4] if s["kind"] <= 8 else 0 for s in seg])

# --- clamp widths so neighbouring carriageways do not overlap --------------
drive = np.flatnonzero(kinds <= 8)
dl = lines[drive]
tree = shapely.STRtree(dl)
length = shapely.length(dl)
gap = np.full((len(drive), 2), 99.0)
isl = np.array([s["link"] for s in seg])[drive]
touch = [{c for c, _ in seg[i]["con"]} for i in drive]


def storey(k, f):
    """Mapped level of road drive[k] at a fraction of its length."""
    return max((v for a, b, v in seg[drive[k]]["levels"] if a - 1e-6 <= f <= b + 1e-6), key=abs, default=0)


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
        # Neither do roads that pass above or below, nor tunnels under a street.
        ok = np.array([touch[a].isdisjoint(touch[b]) for a, b in zip(i, j)], bool)
        i, j = i[ok], j[ok]
        hit = shapely.intersection(ray[i], dl[j])
        ok = shapely.get_type_id(hit) == 0
        i, j, hit = i[ok], j[ok], hit[ok]
        s = shapely.line_locate_point(dl[j], hit)
        ok = np.array([storey(a, f) == storey(b, t) for a, b, t in zip(i, j, s / length[j])], bool)
        i, j, hit, s = i[ok], j[ok], hit[ok], s[ok]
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
# Mapped lanes stay, if need be narrower; where even that does not fit, the place is noted for review.
count = np.maximum(lanes[drive], 1)
highway = np.array([s["kind"] <= 1 and s["oneway"] for s in seg])  # their lanes run on, mapped or not
floor = np.where((trust[drive] >= known.SPLIT) | highway[drive], count * TIGHT + 0.5, 3.4)
cap = np.full(len(seg), 99.0)
cap[drive] = np.where((length > 12) & ~np.array(["keep" in seg[i] for i in drive]), np.maximum(lim, floor), 99)
width = np.minimum(width, cap)
review = [dict(way=int(seg[i]["row"]), at=[round(float(v), 1) for v in seg[i]["line"].interpolate(0.5, normalized=True).coords[0]], lanes=int(lanes[i]),
               fits=round(float(l), 1), needs=round(float(f), 1), length=round(float(seg[i]["line"].length)))
          for i, l, f, q in zip(drive, lim, floor, length) if trust[i] >= known.SPLIT and q > 12 and l < f]
json.dump(review, open(CACHE / "lane-review.json", "w"))
print("mapped lanes that do not fit between the mapped neighbours", len(review), "km", round(sum(q["length"] for q in review) / 1000, 1))
# Estimated lanes give way to the space there is.
less = (trust < known.SPLIT) & ~highway & (kinds <= 8) & (lanes > 1) & (width < lanes * 2.9 + 0.3)
for i in np.flatnonzero(less):
    s, n = seg[i], max(int((width[i] - 0.3) / 2.9), 1)
    s["lanes"] = (n, 0, (), (), s["lanes"][4]) if s["oneway"] else (1, 1 if width[i] > 5.2 else 0, (), (), s["lanes"][4])
    lanes[i] = sum(s["lanes"][:2])
print("estimated lanes taken back", less.sum())

# Even out widths along a road, so that its edges run on without steps.
alike = lambda i, j: kinds[i] == kinds[j] and seg[i]["link"] == seg[j]["link"] and lanes[i] == lanes[j]
for _ in range(6):
    new = width.copy()
    for (i, e), (j, f) in through.items():
        if alike(i, j):
            new[i] += (width[j] - width[i]) * 0.25
    width = np.minimum(new, np.maximum(cap, 3.4))
w_end = np.column_stack([width, width])
for (i, e), (j, f) in through.items():
    if alike(i, j) and abs(width[i] - width[j]) < 5:
        w_end[i, e] = (width[i] + width[j]) / 2
# Where the first lane begins at both ends, and how wide lanes are there.
right, lane = known.grid(kinds[:, None], single[:, None], w_end, lanes[:, None], np.array([s.get("strips") or (0, 0) for s in seg]))
layout = np.stack([right, lane], 2)
for i, s in enumerate(seg):
    if not s["open"]:
        continue
    e, on_right, on_left = s["open"]
    j, f = through.get((i, e), (None, 0))
    n = lanes[i] - on_right - on_left
    if j is None or lanes[j] != n:
        continue
    m, w, W = layout[j, f, 0], layout[j, f, 1], w_end[j, f]
    if e == f:  # drawn the other way round
        m = W - m - n * w
    w_end[i, e] = W
    layout[i, e] = m - on_right * w, w
# Every piece moves aside until its lanes meet those of the next one.
lanelines.even(seg, through, layout, lanes)
own_places = {i for i, s in enumerate(seg) if s["kind"] <= 4 and shapely.intersects(modelled, s["line"])}
lanelines.apart(seg, through, w_end, own_places)
for i, (a, b) in enumerate(lanelines.settle(seg, through, w_end, layout, lanes, own_places)):
    if max(abs(a), abs(b)) > 0.03:
        seg[i]["line"] = lanelines.shift(seg[i]["line"], a, b, shapely)
lanelines.mouths(seg, through, node, w_end, layout, lanes, own_places)
lines = np.array([s["line"] for s in seg])
print("through pairs", len(through) // 2)

# --- bridges and tunnels -------------------------------------------------------
def height_of(level, kind):
    if kind >= 20:
        return 5.5 + 3.3 * min(level, 3) if level > 0 else 6.5 * level
    # The level of a street only says which one is on top; rise() finds out how high it must be.
    return DECK * min(level, 1) if level > 0 else 6.2 * max(level, -2)


RUN = lambda kind: 0.03 if kind >= 20 else 0.055 if kind <= 9 else 0.13
STEEP = lambda kind: 0.14 if kind in (7, 8) else 0.09 if kind <= 9 else 0.06 if kind >= 20 else RUN(kind)  # without room to climb gently


def crossings():
    """Where a road, footbridge or railway passes over a street: both and how far along each, 0 to 1.
    Trams that cross at street level are among them, marked by the last value."""
    over = [i for i, s in enumerate(seg) if s["kind"] == 21 or s["kind"] in (*range(13), 20, 22) and any(v > 0 for _, _, v in s["levels"])]
    under = np.array([i for i, s in enumerate(seg) if s["kind"] <= 8])
    tree = shapely.STRtree([seg[i]["line"] for i in under])
    level = lambda i, at: max([v for a, b, v in seg[i]["levels"] if a <= at <= b], default=0, key=abs)
    for i in over:
        for j in under[tree.query(seg[i]["line"], predicate="crosses")]:
            for x in shapely.get_parts(shapely.intersection(seg[i]["line"], seg[j]["line"])):
                if x.geom_type == "Point":
                    p, q = (float(shapely.line_locate_point(seg[k]["line"], x, normalized=True)) for k in (i, j))
                    if level(i, p) > max(level(j, q), 0) or seg[i]["kind"] == 21 and level(i, p) == level(j, q) == 0:
                        yield i, j, p, q, level(i, p) == 0


over_under = list(crossings())
passes = collections.defaultdict(set)  # both get a point there
for i, j, p, q, _ in over_under:
    passes[i].add(p)
    passes[j].add(q)
polys, adj, src, ident = [], collections.defaultdict(list), {}, {}
calm, dug, high, arms, tied = set(), {}, {}, collections.Counter(), set()  # street nodes above ground; lowest class of tunnel; roads that meet
flat = decks.landings()  # level ground where the lanes of a deck come out
shapely.prepare(flat)
nid = 0
for i, s in enumerate(seg):
    c = shapely.get_coordinates(s["line"])
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
    total = d[-1] or 1
    at = d / total
    cuts = sorted({round(v, 9) for a, b, _ in s["levels"] for v in (a, b)} | {v for t in s["tunnels"] for v in t}
                  | {v for _, v in s["con"]} | passes[i]
                  | ({shapely.line_locate_point(s["line"], shapely.Point(p)) / total for p in shapely.get_coordinates(shapely.intersection(s["line"], flat.boundary))}
                     if s["kind"] <= 6 and shapely.intersects(flat, s["line"]) else set()))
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
    under = np.zeros(len(at), bool)
    for a, b, v in s["levels"]:
        if v:
            m = (at >= a - eps) & (at <= b + eps)
            lev |= m
            for q in ids[m] if v > 0 else ():
                high[q] = min(high.get(q, 9), s["kind"])
            if v < 0:
                under |= m
                for q in ids[m]:
                    dug[q] = min(dug.get(q, 9), s["kind"])
            for q in ids[m]:
                h = height_of(v, s["kind"])
                if abs(h) > abs(src.get(q, 0)):
                    src[q] = h
    for a, b in s["tunnels"]:
        tun |= (at >= a - eps) & (at <= b + eps)
    if s["kind"] <= 6:
        calm.update(ids[~under].tolist())
        for cid, v in s["con"]:
            q = ident[cid, group]
            arms[q] += 2 if 0 < v < 1 else 1
            if s["link"] or s["kind"] <= 1:
                tied.add(q)
    polys.append((c, ids, lev, tun))
    if s["kind"] != 9:
        L = np.hypot(*np.diff(c, axis=0).T)
        for k in range(len(L)):
            falls = L[k] * RUN(s["kind"]), L[k] * STEEP(s["kind"])
            adj[ids[k]].append((ids[k + 1], falls))
            adj[ids[k + 1]].append((ids[k], falls))


def spread(sign, steep=False, start=None):
    """Height of every node that a ramp from a bridge or tunnel reaches, falling gently or as steeply as ramps can."""
    best = {}
    heap = [(-abs(h), q) for q, h in (src if start is None else start).items() if h * sign > 0]
    heapq.heapify(heap)
    while heap:
        h, q = heapq.heappop(heap)
        h = -h
        if best.get(q, 0) >= h:
            continue
        best[q] = h
        for o, fall in adj[q]:
            v = h - fall[steep]
            if v > max(best.get(o, 0), 0.05) and src.get(o, 0) * sign >= 0:
                heapq.heappush(heap, (-v, o))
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


def landings():
    """Ground level where the lanes of the decks at the lakes come out: a flyover starts to rise only beyond."""
    xy, ids = (np.concatenate([p[k] for s, p in zip(seg, polys) if s["kind"] <= 8]) for k in (0, 1))
    return {int(q): 0.0 for q in ids[shapely.contains_xy(flat.buffer(0.2), xy)] if q not in src}


def hold(cap):
    """How high nodes may lie around those that must stay low, climbing from there as steeply as allowed."""
    most = dict(cap)
    heap = [(h, q) for q, h in cap.items()]
    heapq.heapify(heap)
    while heap:
        h, q = heapq.heappop(heap)
        for o, fall in adj[q] if h <= most[q] else ():
            v = h + fall[1]
            if v < min(most.get(o, 99), 4 * DECK):
                most[o] = v
                heapq.heappush(heap, (v, o))
    return most


def settle(sign, cap, start=None):
    """Heights along all ramps, where the nodes in `cap` stay as low as the steepest ramp allows."""
    reach, least, held = spread(sign, False, start), spread(sign, True, start), set()
    for q, h in hold({q: max(h, least.get(q, 0)) for q, h in cap.items() if q in reach}).items():
        h = max(h, least.get(q, 0))
        if h < reach.get(q, 0):
            reach[q] = h
            held.add(q)
    return reach, least, held


# A ramp down to a garage begins at the edge of the street and never pulls the street down with it.
level_ = dict.fromkeys(calm, 0.0)
shallow = hold(level_)
garages = {q: -min(-src[q], shallow.get(q, 99)) for q, k in dug.items() if k >= 7 and src.get(q, 0) < 0}
for q, h in garages.items():
    src[q] = h
    if h > -0.05:
        del src[q]
# Crossroads lie at street level; ramps to bridges and tunnels start beyond them where they can.
grounded = {q for q, n in arms.items() if n >= 3 and q not in tied and q not in src}
down, _, sunk = settle(-1, dict.fromkeys(grounded, 0.0), {q: h for q, h in src.items() if q not in garages})
below, _, held = settle(-1, level_, {q: h for q, h in garages.items() if q in src})
for q, h in below.items():
    if h > down.get(q, 0):
        down[q] = h
        sunk.discard(q)
        if q in held:
            sunk.add(q)
# Nor do ramps up to car parks and footbridges lift a street.
by_street = spread(1, False, {q: h for q, h in src.items() if h > 0 and high.get(q, 9) <= 6})
unmoved = {q for q in calm if q not in src and by_street.get(q, 0) < 0.3}
print("nodes of garage tunnels", len(garages), "crossroads", len(grounded))


def rise(rounds=40):
    """Makes room below bridges. A street that climbs to a bridge of its own does so only after it has passed
    under; where that would be too steep, the bridge above it goes higher."""
    found = []
    level_with = set()  # trams and the streets they cross
    for i, j, p, q, flush in over_under:
        u, v = (int(polys[k][1][np.abs(along[k] - at).argmin()]) for k, at in ((i, p), (j, q)))
        if flush:
            level_with |= {u, v} - src.keys()
        elif u != v and u in src and (u, v) not in same:
            found.append((u, v))
    cap, lifted = {**dict.fromkeys(grounded | unmoved | level_with, 0.0), **landings()}, {}
    for n in range(rounds + 1):
        up, least, held = settle(1, cap)
        z = lambda q: ease(up[q], DECK) if q in up else -ease(down.get(q, 0), 6.2)
        low = [v for v in ((ROOM - z(u) + z(v), u, v) for u, v in found) if v[0] > 0.05]
        if n in (0, rounds) or not low:
            print("bridges", len(found), "too low", len(low), "after", n, "rounds; streets held down", len(held),
                  "bridges lifted", len(lifted), "at most by", round(max(lifted.values(), default=0), 1))
        if not low or n == rounds:
            for v, a, b in low:
                print("  still low by", round(v, 1), "at", where[a], "heights", round(z(a), 1), round(z(b), 1))
            return up, held, [(a, b) for _, a, b in low]
        lift = {}
        for v, a, b in low:
            if up.get(b, 0) > least.get(b, 0) + 0.02:
                cap[b] = min(cap.get(b, 99), max(up[b] - v * 1.1, least.get(b, 0)))
            else:
                lift[a] = max(lift.get(a, 0), v)
        for q, v in lift.items():
            src[q] = min(src[q] + v, 4 * DECK)
            lifted[q] = lifted.get(q, 0) + v


ROOM = 1.5 + 4.5  # girder and headroom
along = {k: shapely.line_locate_point(seg[k]["line"], shapely.points(polys[k][0]), normalized=True) for v in over_under for k in v[:2]}
where = {int(q): PROJ(*xy, inverse=True)[::-1] for i in {v[0] for v in over_under} for q, xy in zip(polys[i][1], polys[i][0])}
# Where two roads pass over each other within a few metres, ramps are steeper than elsewhere, or none would fit.
mapped, spot = dict(src), {int(q): xy for c, ids, _, _ in polys for q, xy in zip(ids, c)}
same = set()  # a ramp that winds over its own start in a car park
for attempt in range(4):
    up, held, knots = rise()
    if not knots:
        break
    if attempt == 1:
        same.update(knots)
    src.clear()
    src.update(mapped)
    middle = shapely.STRtree(shapely.points([spot[q] for q, _ in knots]))
    ids = np.array(list(adj))
    around = set(ids[np.unique(middle.query(shapely.points([spot[q] for q in ids]), predicate="dwithin", distance=130)[0])].tolist())
    for q in around:
        adj[q] = [(o, (fall[0], fall[1] * 1.4 if o in around else fall[1])) for o, fall in adj[q]]
held |= sunk
from_streets = spread(1, False, {q: h for q, h in src.items() if h > 0 and high.get(q, 9) <= 6})
pulled = [q for q in calm if up.get(q, 0) > 0.6 and from_streets.get(q, 0) < 0.3]
print("street nodes lifted by service bridges only", len(pulled), [(round(up[q], 1), tuple(np.round(PROJ(*spot[q], inverse=True)[::-1], 5).tolist())) for q in sorted(pulled, key=lambda q: -up[q])[::max(len(pulled) // 14, 1)]])
tall = sorted(((round(h, 1), tuple(np.round(PROJ(*spot[q], inverse=True)[::-1], 4))) for q, h in src.items() if h > 2.5 * DECK), reverse=True)
print("nodes above", 2.5 * DECK, "m:", len(tall), tall[:12])
print("elevated nodes", len(up), "sunken", len(down))


def thinned(p, slack):
    """A road without the points that add nothing, in plan or in profile."""
    w = np.column_stack([p[:, 0], p[:, 1], p[:, 2] * 2 + p[:, 3] * 40])
    keep = [0]
    for k in range(1, len(p) - 1):
        u, v, q = w[keep[-1]], w[k + 1], w[keep[-1] + 1:k + 1]
        n = v - u
        t = ((q - u) @ n / (n @ n + 1e-9)).clip(0, 1)
        if np.linalg.norm(q - u - t[:, None] * n, axis=1).max() > slack:
            keep.append(k)
    return p[[*keep, len(p) - 1]]


P, start = [], [0]
for s, (c, ids, lev, tun) in zip(seg, polys):
    z = np.array([up.get(q, 0) if up.get(q, 0) >= down.get(q, 0) else -down[q] for q in ids])
    if s["kind"] in (7, 8):
        tun = tun & (z < -5.3)  # open to the sky until there is room for a ceiling
    pts = [(c[0, 0], c[0, 1], z[0], lev[0] * 1 + tun[0] * 2)]
    r = RUN(s["kind"])
    for k in range(len(c) - 1):
        L = np.hypot(*(c[k + 1] - c[k]))
        a, b = z[k], z[k + 1]
        even = held & {ids[k], ids[k + 1]}  # up from where it must stay low in one steady slope
        if (a or b) and not (lev[k] and lev[k + 1]) and L > 4 and a * b >= 0 and s["kind"] != 9 and not even:
            # Where a ramp lands inside this stretch, add points around the bends.
            sg = 1 if a + b > 0 else -1
            A, B = abs(a), abs(b)
            H = DECK if sg > 0 else 6.2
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
        p[:, 2] = [ease(v, DECK if v > 0 else 6.2) for v in p[:, 2]]
    P.append(p if "keep" in s else thinned(p, 0.18))
print("points before smoothing", sum(map(len, P)))


# --- curves -----------------------------------------------------------------------
def courses(p, before, after):
    """Length and direction of all pieces of a road and of the next ones at both ends, and the tangent at every point:
    that of the circle through it and both neighbours."""
    q = p[:, :2]
    d = np.diff(np.vstack([before if before is not None else q[0] * 2 - q[1], q, after if after is not None else q[-1] * 2 - q[-2]]), axis=0)
    ln = np.hypot(*d.T) + 1e-9
    u = d / ln[:, None]
    tan = u[:-1] * ln[1:, None] + u[1:] * ln[:-1, None]
    return ln, u, tan / (np.hypot(*tan.T)[:, None] + 1e-9)


def pinned(p, before, after, most=120.0, aside=1.5):
    """The same road with a point on every long straight where the bend beside it ends. `smooth` lays a curve through all
    points; without these a straight of 2 km beside a short piece swings out by 16 m. A bend reaches one and a half
    times as far as the shorter piece, `most` metres, or until the curve would lie `aside` metres off."""
    ln, u, tan = courses(p, before, after)
    out = [p[:1]]
    for k, l in enumerate(ln[1:-1]):
        way = u[k + 1]
        a, b = (min(1.5 * max(ln[n], 5.0), most, aside / (0.148 * abs(v[0] * way[1] - v[1] * way[0]) + 1e-6)) for n, v in ((k, tan[k]), (k + 2, tan[k + 1])))
        at = np.array([t for t, short in ((a / l, a), (1 - b / l, b)) if short < 0.45 * l])
        if len(at):
            q = p[k] + (p[k + 1] - p[k]) * at[:, None]
            q[:, 3] = p[k, 3] if p[k, 3] == p[k + 1, 3] else 0
            out.append(q)
        out.append(p[k + 1:k + 2])
    return np.vstack(out)


def smooth(p, before, after, kind):
    """Spline through the mapped points; sharp bends get a small radius."""
    n = len(p)
    ln, u, tan = courses(p, before, after)
    turn = np.degrees(np.arctan2(u[:-1, 0] * u[1:, 1] - u[:-1, 1] * u[1:, 0], (u[:-1] * u[1:]).sum(1)))
    if np.abs(turn).max() < (1.2 if kind <= 4 else 2.5):
        return p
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
curved = ~np.isin(kinds, (9, 10, 12)) & ~np.array(["keep" in s for s in seg])


def beyond(i, e):
    """The next point of the road that carries on at end e of road i, as if it began right here: `shift` has moved
    the ends sideways, each by its own amount."""
    j, f = through.get((i, e), (None, 0))
    if j is None:
        return None
    q = P[j][:, :2] if f == 0 else P[j][::-1, :2]
    return q[1] - q[0] + P[i][0 if e == 0 else -1, :2]


P = [pinned(p, beyond(i, 0), beyond(i, 1)) if curved[i] else p for i, p in enumerate(P)]
P = [thinned(distinct(smooth(p, beyond(i, 0), beyond(i, 1), kinds[i]), 0.12), 0.015) if curved[i] else p for i, p in enumerate(P)]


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
pair = np.array([s["lanes"][:2] if s["kind"] <= 8 else (0, 0) for s in seg])
turn = np.zeros((len(seg), 2, 15), np.uint8)  # arrows per lane from the left, forward and backward
for i, s in enumerate(seg):
    for d in (0, 1):
        t = s["lanes"][2 + d] if s["kind"] <= 8 else ()
        turn[i, d, :len(t)] = t
# `layout`: first lane from the right-hand edge and lane width at both ends; `span`: part of the source road.
np.savez(CACHE / "roads2.npz", pair=pair, trust=trust, turn=turn, layout=layout, span=np.array([s["span"] for s in seg]), pts=np.vstack(P), start=start, kind=kinds, width=w_end, lanes=lanes, flag=flag,
         row=np.array([s["row"] for s in seg]), through=link_to, ring=ring, side=looks,
         name=np.array([lookup[s["name"]] for s in seg]), names=np.array(names))
print("points", start[-1], "names", len(names), "km", round(shapely.length(lines[kinds <= 8]).sum() / 1000))
