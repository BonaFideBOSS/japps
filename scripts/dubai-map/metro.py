"""Metro: twin-track centre lines, heights, piers and stations as one small file.

Reads the raw segments, so it does not depend on the road stages except for the
heights of the flyovers the viaduct has to clear (cache/roads2.npz).
"""
import collections
import heapq
import json

import numpy as np
import shapely
from scipy import ndimage as ndi

from common import *

TOP = Y0 + NY * BLOCK
rows, geo = load("segment", ["id", "subtype", "class", "names", "rail_flags", "road_flags", "level_rules", "connectors", "geometry"])

# --- track graph ---------------------------------------------------------------------------
Edge = collections.namedtuple("Edge", "a b xy tunnel up")
edges, where = [], {}
for r, q in zip(rows, geo):
    palm = r["class"] == "monorail" and "Palm" in english(r["names"])
    if r["subtype"] != "rail" or r["class"] != "subway" and not palm or q.geom_type != "LineString":
        continue
    c = shapely.get_coordinates(q)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
    spans = lambda rules, key: [((v.get("between") or (0, 1))[0] or 0, (v.get("between") or (0, 1))[1] or 1, v[key]) for v in rules or []]
    level = spans(r["level_rules"], "value")
    # Tunnels come as such or as covered track; station halls on viaducts are covered too.
    under = [(a, b) for a, b, v in spans(r["rail_flags"], "values") if {"is_tunnel", "is_covered"} & set(v) and "is_bridge" not in v]
    con = {round(v["at"], 7): v["connector_id"] for v in r["connectors"] or []}
    for v in {round(v, 7) for a, b in under for v in (a, b)}:
        if all(abs(v - u) * d[-1] > 1 for u in con):
            con[v] = f"{r['id']}@{v}"
    con = sorted(con.items())
    for (s, a), (t, b) in zip(con[:-1], con[1:]):
        if (t - s) * d[-1] < 0.05:
            continue
        k = (d > s * d[-1] + 0.01) & (d < t * d[-1] - 0.01)
        end = [[np.interp(v * d[-1], d, c[:, i]) for i in (0, 1)] for v in (s, t)]
        xy = np.vstack([end[:1], c[k], end[1:]])
        m = (s + t) / 2
        where[a], where[b] = xy[0], xy[-1]
        edges.append(Edge(a, b, xy, any(p <= m <= q for p, q in under), max([v for p, q, v in level if p <= m <= q] or [0])))
print("track pieces", len(edges), "km", round(sum(np.hypot(*np.diff(e.xy, axis=0).T).sum() for e in edges) / 1000, 1))


# --- the two running tracks of every line ----------------------------------------------------
size = np.array([np.hypot(*np.diff(e.xy, axis=0).T).sum() for e in edges])
near = collections.defaultdict(list)
for k, e in enumerate(edges):
    near[e.a].append((k, e.b))
    near[e.b].append((k, e.a))


def leaving(k, node):
    c = edges[k].xy if edges[k].a == node else edges[k].xy[::-1]
    v = c[min(1, len(c) - 1)] - c[0]
    return v / (np.hypot(*v) + 1e-9)


def route(start, end, dear=()):
    """Shortest way for a train, which cannot turn on the spot."""
    best, back, heap = {}, {}, []
    for k, o in near[start]:
        heapq.heappush(heap, (size[k] * (9 if k in dear else 1), k, o, None))
    while heap:
        cost, k, o, before = heapq.heappop(heap)
        if (k, o) in best:
            continue
        best[k, o], back[k, o] = cost, before
        if o == end:
            path, at = [], (k, o)
            while at:
                path.append(at)
                at = back[at]
            return path[::-1]
        for j, n in near[o]:
            if j != k and (j, n) not in best and leaving(j, o) @ -leaving(k, o) > 0.7:
                heapq.heappush(heap, (cost + size[j] * (9 if j in dear else 1), j, n, (k, o)))
    raise ValueError("no way")


def track(path):
    xy, low = [], []
    for k, o in path:
        c = edges[k].xy if edges[k].b == o else edges[k].xy[::-1]
        xy.append(c[1 if xy else 0:])
        low.append(np.full(len(xy[-1]), edges[k].tunnel))
    return np.vstack(xy), np.concatenate(low)


def closest(lat, lon):
    p = np.array(PROJ(lon, lat))
    return min((n for n in near), key=lambda n: np.hypot(*(where[n] - p)))


LINES = {"red": ((25.2310, 55.3925), (24.9755, 55.0898)), "expo": ((25.0600, 55.1290), (24.9560, 55.1410)),
         "green": ((25.2540, 55.4025), (25.2170, 55.3400)), "palm": ((25.0982, 55.1557), (25.1332, 55.1185))}
STEP = 4.0
every = np.array([shapely.linestrings(e.xy) for e in edges])
tree = shapely.STRtree(every)


def resample(xy, *extra):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(xy, axis=0).T))]
    s = np.linspace(0, d[-1], int(d[-1] / STEP) + 1)
    out = np.column_stack([np.interp(s, d, xy[:, i]) for i in (0, 1)])
    return s, out, [v[np.clip(np.searchsorted(d, s), 0, len(d) - 1)] for v in extra]


def normals(xy):
    t = np.gradient(xy, axis=0)
    t /= np.hypot(*t.T)[:, None] + 1e-9
    return np.column_stack([-t[:, 1], t[:, 0]])


def partner(xy, own, reach=24):
    """Signed distance to the other running track at every point; it changes gently."""
    n = normals(xy)
    rays = shapely.linestrings(np.stack([xy - n * reach, xy + n * reach], 1))
    i, j = tree.query(rays, predicate="intersects")
    ok = ~np.isin(j, list(own))
    i, j = i[ok], j[ok]
    hit = shapely.get_parts(shapely.intersection(rays[i], every[j]), return_index=True)
    at, i = shapely.centroid(hit[0]), i[hit[1]]
    off = (shapely.get_x(at) - xy[i, 0]) * n[i, 0] + (shapely.get_y(at) - xy[i, 1]) * n[i, 1]
    found = [[] for _ in xy]
    for k, o in zip(i, off):
        if abs(o) > 1.8:
            found[k].append(o)
    # Dearest is a jump to another track; a gap costs a little at every step.
    states, back = {None: 0.0}, []
    for f in found:
        new, link = {}, {}
        for o in [None, *f]:
            best = min(states, key=lambda p: states[p] + (0 if p is None or o is None else min(abs(o - p), 6) * 8))
            link[o] = best
            new[o] = states[best] + (0 if best is None or o is None else min(abs(o - best), 6) * 8) + (4 if o is None else abs(o) * 0.02)
        back.append(link)
        states = new
    at, out = min(states, key=states.get), []
    for link in back[::-1]:
        out.append(np.nan if at is None else at)
        at = link[at]
    return np.array(out[::-1])


# --- ground, streets and flyovers -------------------------------------------------------------
ground = terrain_at

R = np.load(CACHE / "roads2.npz")
RP, RS, RK, RW = R["pts"], R["start"], R["kind"], R["width"].mean(1)
street = np.flatnonzero((RK <= 9) | (RK == 21))
lane = shapely.linestrings(RP[:, :2], indices=np.repeat(np.arange(len(RK)), np.diff(RS)))[street]
ltree = shapely.STRtree(lane)
swept = shapely.buffer(lane, RW[street] / 2 + 0.6, cap_style="flat", quad_segs=2)
stree = shapely.STRtree(swept)


flat = np.maximum.reduceat(np.abs(RP[:, 2]), RS[:-1]) < 0.02


def deck_at(k, p):
    """Height of road k above the terrain next to point p."""
    if flat[k]:
        return 0.0
    q = RP[RS[k]:RS[k + 1]]
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]
    return float(np.interp(shapely.line_locate_point(shapely.linestrings(q[:, :2]), shapely.points(p)), d, q[:, 2]))


RAIL, UNDER, SLOPE = 11.0, -14.0, 0.044  # top of rail over the street, in tunnels, and the usual ramp
PORTAL = -6.4  # where the tunnel roof begins
OVER = {"palm": 8.6}  # the monorail on the Palm runs lower than the metro
HALF = 2.15  # between the middle of the viaduct and a track
SPAN = 32.0


def soft(v, sigma):
    """Gaussian along the line that does not cut corners as much as a plain one."""
    g = lambda q: ndi.gaussian_filter1d(q, sigma / STEP, axis=0, mode="nearest")
    ramp = np.linspace(0, 1, len(v)).reshape(-1, *[1] * (v.ndim - 1))
    flat = v[0] + (v[-1] - v[0]) * ramp  # keeps both ends where they are
    q = v - flat
    a = g(q)
    return a + g(q - a) + flat


def cone(h, slope):
    """Lowest line above h that is nowhere steeper than slope."""
    fall = slope * STEP
    h = h.copy()
    for i in range(1, len(h)):
        h[i] = max(h[i], h[i - 1] - fall)
    for i in range(len(h) - 2, -1, -1):
        h[i] = max(h[i], h[i + 1] - fall)
    return h


def heights(xy, low, stops, fixed=None, over=RAIL):
    """Top of rail, absolute: over streets and flyovers, down ramps and through tunnels."""
    g = soft(ground(xy), 90)
    want = g + over
    for i, j in zip(*ltree.query(shapely.points(xy), predicate="dwithin", distance=9)):
        z = deck_at(street[j], xy[i])
        mine = [edges[k].up for k in tree.query(shapely.points(xy[i]), predicate="dwithin", distance=9)]
        if 1 < z < DECK * max([*mine, 2]) + 1:  # some flyovers pass over the metro instead
            want[i] = max(want[i], ground(xy[i])[0] + z + 7.2)
    s = np.arange(len(xy)) * STEP
    for at, high in stops:  # some are higher, so that their footbridges pass over a flyover
        k = np.abs(s - at) < 80
        want[k] = max(want[k].max(), np.interp(at, s, g) + high)
    if fixed is not None:
        k = ~np.isnan(fixed)
        want[k] = fixed[k]
    h = cone(want, 0.03)
    for at, _ in stops:  # platforms are level
        k = np.abs(s - at) < 80
        if not low[k].any():
            h[k] = h[k].max()
    h = cone(h, 0.03)
    ends = np.flatnonzero(np.diff(low.astype(int)))
    if len(ends):
        for e in ends:
            h = np.where(low, h, np.minimum(h, g[e] + PORTAL + SLOPE * np.abs(s - s[e])))
        away = np.min([np.abs(s - s[e]) for e in ends], 0)
        h = np.where(low, np.maximum(g + UNDER, g + PORTAL - SLOPE * away), h)
    return soft(h, 26)


# --- lines ----------------------------------------------------------------------------------------
TABLE = json.loads((Path(__file__).parent / "metro-stations.json").read_text())
STOPS = TABLE["stations"]
for v in STOPS:
    v["at"] = np.array(PROJ(v["lon"], v["lat"]))
brow, bgeo = load("building", ["id", "names", "class", "subtype", "geometry"])
btree = shapely.STRtree(bgeo)
barea = shapely.area(bgeo)
FULL = {"leaf": (118.0, 29.0), "wide": (112.0, 37.0), "long": (168.0, 38.0), "hall": (92.0, 27.0), "inter": (87.0, 25.0), "expo": (128.0, 60.0), "mono": (56.0, 17.0)}
drop = set()  # outlines that are parts of the metro
named = {r["id"][:8]: k for k, r in enumerate(brow)}
for v in STOPS:  # where a station's own outline is mapped, it says best where the station is
    near_it = btree.query(shapely.points(v["at"]), predicate="dwithin", distance=30)
    near_it = [k for k in near_it if v["kind"] in FULL and 1700 < barea[k] < 12000 and (
        "transport" in str(brow[k]["subtype"]) or barea[k] < 3600 and english(brow[k]["names"])
        or shapely.minimum_rotated_rectangle(bgeo[k]).length > 220 and barea[k] < 3600)]
    v["outline"] = named[v["outline"]] if v.get("outline") in named else min(near_it, key=lambda k: shapely.distance(bgeo[k].centroid, shapely.points(v["at"])), default=None)
    if v["outline"] is not None and v["kind"] != "expo":
        v["at"] = np.array(bgeo[v["outline"]].centroid.coords[0])
line = {}
for name, (p, q) in LINES.items():
    way = route(closest(*p), closest(*q))
    xy, low = track(way)
    s, xy, (low,) = resample(xy, low)
    own, most = {k for k, _ in way}, 14
    off = partner(xy, own)
    if name == "expo":  # just before Expo City the tracks part and run on viaducts of their own
        off, most = np.where(s > 11500, partner(xy, own, 48), off), np.where(s > 11500, 48, 14)
    ok = ~np.isnan(off)
    off = np.where(np.abs(off) < most, off, 0)
    off = np.interp(s, s[ok], off[ok])
    # The mapped pair wobbles between one and ten metres apart; the real one keeps its distance.
    mid = soft(xy + normals(xy) * off[:, None] / 2, 34)
    s, mid, (low, apart) = resample(mid, low[:len(mid)], soft(np.abs(off), 40))
    if name == "green":  # the crossing east of Salah Al Din runs over the tunnel, not through its ramp
        a, b = PROJ(55.3248, 25.2703)[0], PROJ(55.32755, 25.2703)[0]
        low = low | (mid[:, 0] > a) & (mid[:, 0] < b) & (mid[:, 1] > 8000)
    own = [v for v in STOPS if v["line"] == name]
    for v in own:
        k = int(np.hypot(*(mid - v["at"]).T).argmin())
        v["s"], v["k"], v["away"] = s[k], k, float(np.hypot(*(mid[k] - v["at"])))
    split = (apart > 8.5) & ~low if name == "expo" else np.zeros(len(s), bool)
    line[name] = dict(s=s, xy=mid, low=low, apart=apart, split=split)
    fixed = None
    if name == "expo":  # leaves the Red Line on its level
        red = shapely.linestrings(line["red"]["xy"])
        d = shapely.line_locate_point(red, shapely.points(mid))
        gap = shapely.distance(red, shapely.points(mid))
        fixed = np.where(gap < 24, np.interp(d, line["red"]["s"], line["red"]["h"]), np.nan)
        line[name]["from"] = int(np.argmax(gap > 6))
    line[name]["h"] = heights(mid, low, [(v["s"], v.get("over", 0)) for v in own], fixed, OVER.get(name, RAIL))
    rel = line[name]["h"] - ground(mid)
    print(name, round(s[-1]), "m, rail over ground", np.percentile(rel[~low], [0, 5, 50, 95, 100]).round(1),
          "steepest", (np.abs(np.diff(line[name]["h"])).max() / STEP).round(3), "stations", [(v["name"], round(v["away"])) for v in own if v["away"] > 8])


# --- sidings and the ways into the depots: single tracks -----------------------------------------
main = {n: shapely.linestrings(v["xy"]) for n, v in line.items()}


def beside_main(p, reach):
    """Rail height of the nearest running line, and how far away it is."""
    best = (np.inf, 0.0)
    for n, v in line.items():
        d = shapely.distance(main[n], p)
        if d < min(best[0], reach):
            best = (d, float(np.interp(shapely.line_locate_point(main[n], p), v["s"], v["h"])))
    return best


single = []
for k, e in enumerate(edges):
    if e.tunnel or not e.up or size[k] < 25:
        continue
    s, xy, _ = resample(e.xy)
    p = shapely.points(xy)
    d, h = np.array([beside_main(v, 60) for v in p]).T
    if np.median(d) < 5.2 or (d < 5.2).mean() > 0.6 or shapely.distance(main["palm"], p).max() < 12:
        continue
    # On the level of the running line beside it, and of the platforms at a station.
    halt = np.min([np.hypot(*(xy - v["at"]).T) for v in STOPS if v["kind"] in FULL], 0) < 110
    single.append(dict(e=e, s=s, xy=xy, d=d, h=np.where((d < 16) | halt & (d < 45), h, np.nan)))
# Heights spread from the running line and fall towards the depots.
know = {}
for _ in range(12):
    for v in single:
        for node, i in ((v["e"].a, 0), (v["e"].b, -1)):
            if not np.isnan(v["h"][i]):
                know[node] = max(know.get(node, -99), v["h"][i])
    for v in single:
        g = ground(v["xy"])
        src = [(s0, h0) for s0, h0 in zip(v["s"], v["h"]) if not np.isnan(h0)]
        src += [(v["s"][i], know[n]) for n, i in ((v["e"].a, 0), (v["e"].b, -1)) if n in know]
        if src:
            a = np.array(src)
            low = np.max(a[None, :, 1] - 0.035 * np.abs(v["s"][:, None] - a[None, :, 0]), 1)
            v["h"] = np.where(np.isnan(v["h"]), np.maximum(low, g + 0.1), v["h"])
for v in single:  # over the streets their level says they cross, under the others
    floor, roof = np.full(len(v["s"]), -99.0), np.full(len(v["s"]), 99.0)
    for i, j in zip(*ltree.query(shapely.points(v["xy"]), predicate="dwithin", distance=6)):
        z, g = deck_at(street[j], v["xy"][i]), ground(v["xy"][i])[0]
        if z > 1 and z / DECK > v["e"].up + 0.3:
            roof[i] = min(roof[i], max(g + z - DECK, g + 0.1))
        elif z > 1 and v["d"][i] > 16:
            floor[i] = max(floor[i], g + z + DECK)
    v["h"] = np.minimum(np.maximum(v["h"], cone(floor, 0.045)), -cone(-roof, 0.045))
single = [v for v in single if not np.isnan(v["h"]).any() and (v["h"] - ground(v["xy"])).max() > 2.5]
for v in single:
    v["xy"], v["h"] = soft(v["xy"], 10), soft(v["h"], 16)
print("single tracks", [(round(v["s"][-1]), [round(float(q), 1) for q in (v["h"] - ground(v["xy"]))[[0, -1]]]) for v in single])


# --- piers ------------------------------------------------------------------------------------------
houses = np.array([r["class"] not in ("carport", "roof") for r in brow]) & (barea > 12)
houses[[v["outline"] for v in STOPS if v["outline"] is not None]] = False
houses = [bgeo[houses], shapely.STRtree(bgeo[houses])]


def room(p, n, off, below):
    """Metres from places beside the line to the nearest carriageway or house; negative inside one."""
    at = p + n * off[:, None]
    q, far = shapely.points(at), np.full(len(off), 9.0)
    reach = shapely.linestrings(at[[0, -1]])
    for j in ltree.query(reach, predicate="dwithin", distance=18):
        w = RW[street[j]] / 2
        if shapely.distance(lane[j], reach) < w + 3 and -3 < deck_at(street[j], p) < below:
            far = np.minimum(far, shapely.distance(lane[j], q) - w)
    for j in houses[1].query(reach, predicate="intersects"):
        far = np.minimum(far, np.where(shapely.intersects(houses[0][j], q), -9, shapely.distance(houses[0][j], q)))
    return far


OFF = np.round(np.arange(-16, 16.1, 0.4), 1)
MID = np.abs(OFF) < 1.3


def pier(s, xy, h, at, half):
    """Ways to stand here as (cost, pier): one column near the middle, or two and a beam over a street."""
    p = np.array([np.interp(at, s, xy[:, i]) for i in (0, 1)])
    q = np.array([np.interp(at + 2, s, xy[:, i]) for i in (0, 1)])
    u = (q - p) / (np.hypot(*(q - p)) + 1e-9)
    n = np.array([-u[1], u[0]])
    top, turn = float(np.interp(at, s, h)), float(np.arctan2(u[1], u[0]))
    below = top - ground(p)[0] - 2
    far = room(p, n, OFF, below)
    out = []
    # Medians are narrow: a column may touch their kerbs, but it stands off the lanes.
    k = np.flatnonzero(MID)
    price = np.abs(OFF[k]) * 1.5 + np.maximum(1.8 - far[k], 0) * 5
    i = k[price.argmin()]
    out.append((price.min(), far[i], (p + n * OFF[i], turn, top, 0, 0)))
    side = np.abs(OFF) > half + 1.4
    for a in np.flatnonzero(side & (OFF > 0) & (far > 0.9)):
        for b in np.flatnonzero(side & (OFF < 0) & (far > 0.9))[::-1]:
            out.append((7 + (OFF[a] - OFF[b] - 2 * half) * 0.4 + max(1.5 - far[a], 0) + max(1.5 - far[b], 0), 1.0, (p, turn, top, float(OFF[a]), float(-OFF[b]))))
            break
    return out


def stand(s, xy, h, skip, half):
    out, at = [], 14.0
    rel = h - ground(xy)
    while at < s[-1] - 6:
        r = float(np.interp(at, s, rel))
        if r < 4.2 or any(a < at < b for a, b in skip):
            at += 4
            continue
        # The cheapest way near the usual span; further off only where nothing else is clear.
        best = (np.inf, None, 0)
        for shifts, least in (((0,), 1.8), ((3, -3, 6, -6, 9, -9, 12), 0.5), (range(-14, 23, 2), 0.1), (range(-14, 23, 2), -99)):
            for shift in shifts:
                v = at + shift
                if not 4 < v < s[-1] - 4 or np.interp(v, s, rel) < 4 or any(a < v < b for a, b in skip):
                    continue
                for price, far, c in pier(s, xy, h, v, half):
                    if far >= least and price + abs(shift) * 0.2 < best[0]:
                        best = price + abs(shift) * 0.2, c, v
            if best[1]:
                break
        if best[1] is None:
            at += 6
            continue
        if least < 0:
            tight.append((*np.round(best[1][0]), round(best[0], 1)))
        out.append(best[1])
        at = best[2] + SPAN
    return out


tight = []
HALLS = {"mono": 26, "leaf": 59, "wide": 56, "long": 86, "hall": 44, "inter": 44, "expo": 64}
piers = []
for n, v in line.items():
    v["skip"] = [(q["s"] - HALLS[q["kind"]] + 12, q["s"] + HALLS[q["kind"]] - 12) for q in STOPS if q["line"] == n and q["kind"] in HALLS]
    f = v.get("from", 0)
    runs = np.flatnonzero(np.diff(np.r_[False, v["split"], False].astype(int))).reshape(-1, 2)
    v["skip2"] = v["skip"] + [(v["s"][a], v["s"][b - 1]) for a, b in runs if b - a >= 20]
    of_line = stand(v["s"][f:] - v["s"][f], v["xy"][f:], v["h"][f:], [(a - v["s"][f], b - v["s"][f]) for a, b in v["skip2"]], 4.7)
    piers += [(*q, int(n == "palm")) for q in of_line]
for n, v in line.items():  # tracks that part from each other
    for r in np.split(np.arange(len(v["s"])), np.flatnonzero(np.diff(v["split"].astype(int))) + 1):
        if not v["split"][r[0]] or len(r) < 20:
            v["split"][r] = False
            continue
        r = np.arange(max(r[0] - 2, 0), min(r[-1] + 3, len(v["s"])))
        for sd in (1, -1):
            xy = v["xy"][r] + normals(v["xy"][r]) * (sd * np.maximum(v["apart"][r], 4.3) / 2)[:, None]
            single.append(dict(s=v["s"][r] - v["s"][r[0]], xy=xy, h=v["h"][r], skip=[(a - v["s"][r[0]], b - v["s"][r[0]]) for a, b in v["skip"]]))
for v in single:
    piers += [(*q, 0) for q in stand(v["s"], v["xy"], v["h"], v.get("skip", []), 2.5)]
print("piers", len(piers), "with a beam", sum(q[3] > 0 for q in piers), "standing in a street", tight)


# --- stations ------------------------------------------------------------------------------------------
def block(at, turn, length, width):
    """Rectangle centred on a point, its long side along turn."""
    u = np.array([np.cos(turn), np.sin(turn)])
    n = np.array([-u[1], u[0]])
    a, b = length / 2, width / 2
    return shapely.polygons([at + u * i * a + n * j * b for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])


sites = []
for v in STOPS:
    l = line[v["line"]]
    k = v["k"]
    p, q = l["xy"][max(k - 12, 0)], l["xy"][min(k + 12, len(l["xy"]) - 1)]
    turn = float(np.arctan2(*(q - p)[::-1]))
    at = l["xy"][k] if v["kind"] != "under" else v["at"]
    site = dict(name=v["name"], code=v["code"], line=v["line"], kind=v["kind"], at=at, turn=turn, rail=float(l["h"][k]), ground=float(ground(at)[0]))
    site["look"] = v.get("look", {})
    site["shown"] = v.get("tubes") != "own"  # the airport's stations draw their own bridges
    if v["kind"] in FULL:
        site["size"] = FULL[v["kind"]]
        body = block(at, turn, site["size"][0] + 4, site["size"][1] + 4)
        site["body"] = body
        for b in btree.query(body, predicate="intersects"):
            inside = shapely.area(shapely.intersection(bgeo[b], body))
            # A stop inside a large building does not replace that building.
            if inside > 0.5 * barea[b] or barea[b] < 3 * shapely.area(body) and (inside > 0.5 * shapely.area(body) or b == v["outline"]):
                drop.add(int(b))
        site["plot"] = body
        if site["look"]:  # the louvred walls run on beyond the shell, which may stand beside the line
            aside = at + np.array([np.sin(turn), -np.cos(turn)]) * site["look"].get("shift", 0)
            site["plot"] = shapely.union_all([body, block(aside, turn, site["size"][0] + 4, site["size"][1] + 4), block(aside, turn, 150, 24)])
    sites.append(site)

# --- footbridges -----------------------------------------------------------------------------------------
FOOT = {"footway", "pedestrian", "path", "steps"}
walk, walk_at = [], []
for i, (r, q) in enumerate(zip(rows, geo)):
    if r["subtype"] != "road" or r["class"] not in FOOT or q.geom_type != "LineString":
        continue
    flags = {f for v in r["road_flags"] or [] for f in v["values"]}
    up = "is_bridge" in flags or any(v["value"] > 0 for v in r["level_rules"] or [])
    if r["class"] == "steps" or up:
        walk.append(dict(row=i, steps=r["class"] == "steps", ends=(np.array(q.coords[0]), np.array(q.coords[-1]))))
        walk_at.append(q)
walk_at = np.array(walk_at)
wtree = shapely.STRtree(walk_at)
used, pods = set(), []
HEAD, DROP = 3.5, 5.0  # inside height of a footbridge, and its floor below the rail
tall = np.load(CACHE / "heights.npz")["height"] if (CACHE / "heights.npz").exists() else np.full(len(brow), 12.0)


def joined(k, reach):
    return [int(j) for j in wtree.query(walk_at[k], predicate="dwithin", distance=reach) if j != k]


def unit(v):
    return v / (np.hypot(*v) + 1e-9)


def toward(e, area):
    return np.array(shapely.shortest_line(shapely.points(e), area).coords[-1])


def boxed(k):
    """Centre, heading, length and width of an outline; the heading points at its broader end."""
    q = bgeo[k]
    ring = shapely.get_coordinates(shapely.minimum_rotated_rectangle(q))
    a, b = ring[1] - ring[0], ring[2] - ring[1]
    if np.hypot(*a) < np.hypot(*b):
        a, b = b, a
    mid = ring[:4].mean(0)
    turn = np.arctan2(a[1], a[0])
    if (np.array(q.centroid.coords[0]) - mid) @ a < 0:
        turn += np.pi
    return mid, float(turn), float(np.hypot(*a)), float(np.hypot(*b))


# What a tower must not stand on: viaducts, their piers and the shells of the stations.
solid = [shapely.buffer(shapely.linestrings(v["xy"][r]), 5.4) for v in line.values()
         for r in np.split(np.arange(len(v["low"])), np.flatnonzero(np.diff(v["low"].astype(int))) + 1) if not v["low"][r[0]] and len(r) > 1]
solid += [shapely.buffer(shapely.linestrings(v["xy"]), 3.2) for v in single]
solid += [shapely.points(p + np.array([-np.sin(t), np.cos(t)]) * o).buffer(1.6, 3) for p, t, _, a, b, _ in piers for o in ((a, -b) if a else (0,))]
solid += [block(q["at"], q["turn"], q["size"][0], q["size"][1] * 0.94) for q in sites if "body" in q]
solid += [block(q["at"], q["turn"], 150, 22) for q in sites if q["look"]]
otree = shapely.STRtree(solid)


def clash(body, spare=()):
    """Square metres of a tower that lie on streets, houses, viaducts, stations and other towers."""
    out = 0.0
    c = shapely.get_coordinates(body.centroid)[0]
    for j in stree.query(body, predicate="intersects"):
        if deck_at(street[j], c) > -2:
            out += shapely.area(shapely.intersection(body, swept[j]))
    for b in btree.query(body, predicate="intersects"):
        if int(b) not in drop and int(b) not in spare:
            out += shapely.area(shapely.intersection(body, bgeo[b]))
    for j in otree.query(body, predicate="intersects"):
        out += shapely.area(shapely.intersection(body, solid[j]))
    return out + sum(shapely.area(shapely.intersection(body, foot(o))) for o in pods if np.hypot(*(o["at"] - c)) < 60)


def foot(pod):
    return block(pod["at"], pod["turn"], *pod["size"])


def heart(pod):
    """Where a footbridge can end inside a tower; a golden one is high only at its back."""
    l, w = pod["size"]
    u = np.array([np.cos(pod["turn"]), np.sin(pod["turn"])])
    return block(pod["at"] - u * l * 0.2, pod["turn"], l * 0.3, max(w - 7, 1)) if pod["kind"] == "egg" else block(pod["at"], pod["turn"], max(l - 4, 1), max(w - 4, 1))


SPOTS = sorted(((a, o) for a in range(-12, 15, 2) for o in range(-10, 11)), key=lambda q: abs(q[0]) * 0.35 + abs(q[1]) * 0.5)


def place(e, choices, site, reach=10, limit=0.5):
    """The best clear spot for a tower near the end of a footbridge, its doors at the far end."""
    best = None
    for cost, kind, u, back, l, w in sorted(choices, key=lambda q: q[0]):
        n = np.array([-u[1], u[0]])
        for along, off in SPOTS:
            price = cost + abs(along) * 0.35 + abs(off) * 0.5
            if best and price >= best[0]:
                break
            c = e + u * (l / 2 - back + along) + n * off
            pod = dict(kind=kind, at=c, turn=float(np.arctan2(u[1], u[0])), size=(l, w), site=site)
            body = foot(pod)
            if shapely.distance(body, shapely.points(e)) > reach:
                continue
            bad = clash(body)
            if bad > limit:
                continue
            # People need room in front of the doors.
            door = shapely.points(c + u * (l / 2 + 4))
            if any(int(b) not in drop for b in btree.query(door, predicate="intersects")):
                price += 5
            price += bad * 2
            if best is None or price < best[0]:
                best = price, pod
    return best and best[1]


# Plots of the entrances, and the smallest one that still counts as more than a lift.
GATES, SMALL = {k: tuple(v) for k, v in TABLE["gates"].items()}, 112
GOLDEN = ("archPod", "halfShell")


def nudge(pod):
    """Moves a mapped outline off the streets, whose widths are estimates, or makes it a little narrower."""
    if clash(foot(pod)) < 2:
        return pod
    u = np.array([np.cos(pod["turn"]), np.sin(pod["turn"])])
    n = np.array([-u[1], u[0]])
    best = None
    for f in (1, 0.88, 0.76, 0.64):
        for g in (1, 0.92, 0.84, 0.7):
            if pod["size"][0] * pod["size"][1] >= SMALL > pod["size"][0] * pod["size"][1] * f * g:
                continue
            for off in np.arange(-7, 7.1, 0.5):
                for along in range(-8, 9, 2):
                    price = abs(off) + abs(along) * 0.7 + (1 - f) * 22 + (1 - g) * 22
                    if best and price >= best[0]:
                        continue
                    o = dict(pod, at=pod["at"] + n * off + u * along, size=(pod["size"][0] * g, pod["size"][1] * f))
                    if o["size"][1] > 4.6 and clash(foot(o)) < 1:
                        best = price, o
    if best is None:
        print("mapped outline on a street", pod["site"]["name"], ll(pod["at"]))
    return best[1] if best else pod


def plots(gate, ways):
    """Ways to lay out an entrance: full size first, then as small as the street leaves room for."""
    kind, l, w = gate if isinstance(gate, list) else (gate, *GATES[gate])
    out = []
    for f in (1, 0.93, 0.86, 0.79, 0.72, 0.65):
        for g in (1, 0.88, 0.76):
            a, b = round(l * f, 1), round(w * f * g, 1)
            if a * b >= SMALL and b > 5.5:
                look = "egg" if kind in GOLDEN else "box"
                out += [(c + (1 - f) * 24 + (1 - g) * 16, look, u, a * 0.24 if look == "egg" else 4, a, b) for c, u in ways]
    return out


def lift(e, u):
    """Small tower of lifts and stairs, for where nothing longer fits."""
    v = np.array([-u[1], u[0]])
    return [(i * 0.5 + (8.4 - l) * 2, "box", d, 2, l, w) for l, w in ((8.4, 7.2), (6.4, 5.6)) for i, d in enumerate((u, v, -v, -u))]


def bridge(site, stop):
    """The mapped footbridges of a station with an entrance, a hall or a building at every end."""
    reach = 900 if site["code"] == 25 and site["line"] == "red" else 330
    todo = [int(j) for j in wtree.query(shapely.buffer(site["body"], 14), predicate="intersects") if not walk[j]["steps"]]
    mine = set()
    while todo:
        j = todo.pop()
        if j in mine or j in used or shapely.distance(walk_at[j], shapely.points(site["at"])) > reach:
            continue
        mine.add(j)
        todo += [i for i in joined(j, 1.0) if not walk[i]["steps"]]
    used.update(mine)
    mid_, turn, (l, w) = site["at"], site["turn"], site["size"]
    core = block(mid_, turn, l * 0.94 if site["kind"] != "mono" else 50, 17 if site["kind"] != "mono" else 9)
    hall = shapely.buffer(site["body"], -3)
    lines = [walk_at[j] for j in mine]
    for x, y in stop.get("bridges", ()):  # a bridge that the map leaves out
        e = np.array(PROJ(y, x))
        lines.append(shapely.linestrings([e, toward(e, core)]))
    if not lines:
        return
    net = shapely.line_merge(shapely.union_all(shapely.difference(np.array(lines), hall)))
    parts = [shapely.get_coordinates(shapely.simplify(q, 0.4)) for q in shapely.get_parts(net) if q.geom_type == "LineString" and q.length > 1.5]
    near = shapely.unary_union([shapely.linestrings(c) for c in parts])
    stairs = [int(j) for j in wtree.query(near, predicate="dwithin", distance=2.5) if walk[j]["steps"] and j not in used and shapely.distance(walk_at[j], hall) > 1]
    used.update(int(j) for j in wtree.query(shapely.union(near, site["body"]), predicate="dwithin", distance=2.5) if walk[j]["steps"])
    right = np.array([np.sin(turn), -np.cos(turn)])
    # The main entrances that each side is known to have.
    slots = {k: list(site["look"].get(k, ())) for k in ("left", "right")}
    side = lambda p: "right" if (p - mid_) @ right > 0 else "left"
    mains, joints = [], []

    def shorten(i, k, measure=False):
        """Takes a bridge back to where its last entrance branches off, or away altogether; or tells by how much."""
        c = parts[i] if k else parts[i][::-1]
        way = shapely.linestrings(c)
        at = [(float(shapely.line_locate_point(way, shapely.points(p))), q) for p, q in joints if shapely.distance(way, shapely.points(p)) < 0.6]
        if measure and not at:
            return way.length
        if not at:
            parts[i] = None
            return
        s, q = max(at, key=lambda v: v[0])
        if measure:
            return way.length - s
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
        here = np.array([np.interp(s, d, c[:, j]) for j in (0, 1)])
        c = np.vstack([c[d < s - 0.3], here])
        for j, o in enumerate(parts):  # the branch and the bridge become one
            if o is not None and j != i and len(o) == 2 and np.hypot(*(o[0] - here)) < 0.6 and np.hypot(*(o[1] - q)) < 0.1:
                parts[j], c = None, np.vstack([c, q])
        parts[i] = c if len(c) > 1 else None

    def free_ends():
        count = collections.Counter(tuple(np.round(c, 1)) for q in parts for c in (q[0], q[-1]))
        return [(i, k) for i, q in enumerate(parts) for k in (0, -1) if count[tuple(np.round(q[k], 1))] == 1]

    def extend(i, k, p):
        if np.hypot(*(p - parts[i][k])) > 0.3:
            parts[i] = np.vstack([p, parts[i]]) if k == 0 else np.vstack([parts[i], p])

    def join(p, pod):
        """Leads the bridge on into a tower, from its end or from beside it."""
        inside = heart(pod)
        q = toward(p, inside)
        joints.append((p, q))
        if np.hypot(*(p - q)) < 0.3:
            return
        for i, k in free_ends():
            if np.hypot(*(parts[i][k] - p)) < 1:
                back = parts[i][1 if k == 0 else -2] - parts[i][k]
                if unit(back) @ unit(q - p) < 0.7:
                    return extend(i, k, q)
                if np.hypot(*back) > np.hypot(*(q - p)) + 1:  # the tower stands a little short of the end
                    parts[i][k] = q
                    return
        parts.append(np.array([p, q]))

    def settle(p, pod):
        pods.append(pod)
        join(p, pod)
        return pod

    todo = []
    for i, k in free_ends():
        e, o = parts[i][k], parts[i][1 if k == 0 else -2]
        if shapely.distance(hall, shapely.points(e)) < 0.5:
            extend(i, k, toward(e, core))
        else:
            todo.append((e.copy(), unit(e - o)))

    # Outlines at the ends: large ones are entrances, small ones lifts.
    boxes = {}
    for e, u in todo:
        hits = [(shapely.distance(bgeo[b], shapely.points(e)), int(b)) for b in btree.query(shapely.points(e), predicate="dwithin", distance=13)
                if 45 < barea[b] < 620 and int(b) not in drop and shapely.distance(bgeo[b], site["body"]) > 1]
        if hits:
            boxes.setdefault(min(hits)[1], []).append((e, u))
    lifts = []
    for b, arrive in boxes.items():
        mid, way, l, w = boxed(b)
        drop.add(b)
        e, u = arrive[0]
        along = np.array([np.cos(way), np.sin(way)])
        inner = [j for j in stairs if shapely.length(shapely.intersection(walk_at[j], shapely.buffer(bgeo[b], 2))) > 5]
        if inner:  # the stairs tell where its doors are
            c = max(walk[inner[0]]["ends"], key=lambda c: np.hypot(*(c - e)))
            way += np.pi if (c - e) @ along < 0 else 0
        elif (e - mid) @ along > 0:
            way += np.pi
        pod = nudge(dict(kind="box", at=mid, turn=float(way), size=(l, w), site=site, mapped=True))
        mid = pod["at"]
        if l * w < SMALL:
            lifts.append((pod, arrive))
            continue
        gate = slots[side(mid)].pop(0) if slots[side(mid)] else None
        if (gate[0] if isinstance(gate, list) else gate) in GOLDEN:
            pod["kind"] = "egg"
        line_ = near
        p = toward(mid, line_) if shapely.distance(line_, bgeo[b]) + 1 < shapely.distance(shapely.points(e), bgeo[b]) else e
        settle(p, pod)
        mains.append(pod)
        for e, _ in arrive:
            if shapely.distance(foot(pod), shapely.points(e)) > 0 and np.hypot(*(e - p)) > 1:
                join(e, pod)

    # Mapped stairs next, the longest first.
    flights = []
    for j in sorted(stairs, key=lambda j: -walk_at[j].length):
        if any(shapely.distance(foot(q), walk_at[j]) < 9 for q in mains if q.get("mapped")) or any(shapely.distance(o, walk_at[j]) < (2.5 if walk_at[j].length > 10 else 15) for o in flights):
            continue
        if any(barea[b] > 620 and int(b) not in drop for b in btree.query(walk_at[j].centroid, predicate="intersects")):
            continue
        a, b = walk[j]["ends"]
        a, b = (a, b) if shapely.distance(near, shapely.points(a)) < shapely.distance(near, shapely.points(b)) else (b, a)
        if not slots[side(a)] or np.hypot(*(a - mid_)) > 260:
            continue
        u = unit(b - a)
        n = np.array([-u[1], u[0]])
        pod = place(a, plots(slots[side(a)][0], ((0, u), (9, -u), (12, n), (12, -n))), site)
        if not pod:
            print("no room for an entrance over the stairs", site["name"], ll(a))
            continue
        flights.append(walk_at[j])
        slots[side(a)].pop(0)
        settle(a, pod)
        mains.append(pod)
    for pod, arrive in lifts:  # those that the entrance does not swallow
        if all(shapely.distance(foot(pod), foot(q)) > 0.3 for q in mains):
            line_ = near
            e = arrive[0][0]
            settle(toward(pod["at"], line_) if shapely.distance(line_, foot(pod)) + 1 < shapely.distance(shapely.points(e), foot(pod)) else e, pod)
        else:
            print("lift inside an entrance", site["name"], ll(pod["at"]))

    # Whatever still ends in the air: the hall beside it, a building, an entrance, or nothing at all.
    for e, u in sorted(todo, key=lambda q: np.hypot(*(q[0] - mid_))):
        for i, k in free_ends():
            if np.hypot(*(parts[i][k] - e)) < 0.2:
                break
        else:
            continue
        mates = [q for q in pods if q.get("site") is site]
        if any(shapely.distance(foot(q), shapely.points(e)) < 0.01 for q in mates):
            continue
        q = toward(e, core)
        if np.hypot(*(q - e)) < 21 and u @ unit(q - e) > -0.3 and not any(np.hypot(*(o["at"] - e)) < 32 for o in mates):
            extend(i, k, q)
            continue
        big = [named[b] for b in stop.get("into", ())] or [b for b in btree.query(shapely.points(e), predicate="dwithin", distance=12) if barea[b] > 620 and int(b) not in drop and tall[b] > site["rail"] - DROP - site["ground"] + 1]
        big = [b for b in big if shapely.distance(bgeo[b], shapely.points(e)) < 4 or u @ unit(toward(e, bgeo[b]) - e) > 0.5]
        if big:
            b = min(big, key=lambda b: shapely.distance(bgeo[b], shapely.points(e)))
            inside = shapely.buffer(bgeo[b], -2.5)
            extend(i, k, toward(e, inside if not inside.is_empty else bgeo[b]))
            continue
        n = np.array([-u[1], u[0]])
        long = shorten(i, k, True)
        pod = None
        if slots[side(e)] and np.hypot(*(e - mid_)) < 260 and not any(np.hypot(*(o["at"] - e)) < 26 for o in mains):
            pod = place(e, plots(slots[side(e)][0], ((0, u), (2, n), (2, -n), (9, -u))), site)
            if pod:
                slots[side(e)].pop(0)
                mains.append(pod)
        if not pod and (long > 45 or not site["look"]):
            pod = place(e, lift(e, u), site)
        if pod:
            settle(e, pod)
        else:
            shorten(i, k)
            spare.append((site["name"], ll(e), round(float(long))))
        parts[:] = [q for q in parts if q is not None]
    if any(slots.values()):
        print("entrance without a place", site["line"], site["code"], site["name"], {k: v for k, v in slots.items() if v})
    if "cut" in stop:  # another model takes over from here
        zone = shapely.polygons(stop["cut"])
        rest = [shapely.difference(shapely.linestrings(c), zone) for c in parts]
        parts = [shapely.get_coordinates(q) for r in rest for q in shapely.get_parts(r) if q.length > 1]
    site["tubes"] = parts
    # Small outlines right below a bridge are its stairs and lifts.
    under = shapely.buffer(shapely.union_all([shapely.linestrings(c) for c in parts]), 3.4)
    for b in btree.query(under, predicate="intersects"):
        if barea[b] < 150 and int(b) not in drop and (
                shapely.area(shapely.intersection(under, bgeo[b])) > 0.2 * barea[b] or shapely.distance(bgeo[b], site["body"]) < 8):
            drop.add(int(b))
            print("outline below a bridge", site["name"], brow[b]["id"][:8], round(barea[b]))


spare = []


def ll(p):
    return "%.5f,%.5f" % PROJ(*p, inverse=True)[::-1]


for v in STOPS:
    for kind, items in v.get("parts", {}).items():
        for q in items:
            if kind == "place":
                look, dx, dy, deg, a, b = q
                pods.append(dict(kind=look, at=v["at"] + [dx, dy], turn=np.radians(deg), size=(a, b), name=v["name"]))
                if look in ("lift", "stair"):  # beside a footbridge, whose floor they reach
                    pods[-1]["of"] = v
            else:
                q, about = q if isinstance(q, list) else (q, 0)  # some outlines are entered from the narrow end
                drop.add(named[q])
                if kind != "drop":
                    mid, turn, a, b = boxed(named[q])
                    turn += np.radians(about)
                    pods.append(dict(kind=kind, at=mid, turn=turn, size=(a, b), name=v["name"]))

for q, v in zip(sites, STOPS):
    if "body" in q and q["kind"] not in ("long", "expo", "inter"):  # those bring their own
        bridge(q, v)
for p in pods:
    if v := p.pop("of", None):
        p["site"] = next(q for q in sites if q["line"] == v["line"] and q["code"] == v["code"])
print("stubs left out", spare)
print("footbridges", sum(len(q.get("tubes", ())) for q in sites), "km", round(sum(np.hypot(*np.diff(c, axis=0).T).sum() for q in sites for c in q.get("tubes", ())) / 1000, 1),
      "pods", collections.Counter(p["kind"] for p in pods))

# Floors of the footbridges: their roofs pass below every viaduct that they cross.
UNDERSIDE = 1.35
decks_ = [(shapely.linestrings(v["xy"]), v["s"], v["h"], 4.9) for v in line.values()] + [(shapely.linestrings(v["xy"]), v["s"], v["h"], 2.8) for v in single]
for q in sites:
    if "body" not in q:
        continue
    q["floor"] = q["rail"] - (4.3 if q["kind"] == "mono" else DROP)
    for c in q.get("tubes", ()):
        way = shapely.linestrings(c)
        for l, s, h, half in decks_:
            over = shapely.intersection(way, shapely.buffer(l, half + 2.8))
            if not over.is_empty and q["kind"] != "mono":
                at = shapely.line_locate_point(l, shapely.points(shapely.get_coordinates(over)))
                q["floor"] = min(q["floor"], float(np.interp(at, s, h).min()) - UNDERSIDE - HEAD - 0.15)
    print(q["line"], q["code"], q["name"], q["kind"], "rail over ground", round(q["rail"] - q["ground"], 1), "floor below rail", round(q["rail"] - q["floor"], 2),
          "bridges", [round(float(np.hypot(*np.diff(c, axis=0).T).sum())) for c in q.get("tubes", ())], "towers", [p["kind"] for p in pods if p.get("site") is q])

# Tram stops: glazed platforms beside the tracks, straight from their outlines.
irow, igeo = load("infrastructure", ["class", "names", "geometry"])
trams = shapely.STRtree(np.array([q for r, q in zip(rows, geo) if r["class"] == "tram" and r["subtype"] == "rail"]))
for r, q in zip(irow, igeo):
    if r["class"] != "platform" or not 90 < shapely.area(q) < 480 or not len(trams.query(q, predicate="dwithin", distance=4)):
        continue
    ring = shapely.get_coordinates(shapely.minimum_rotated_rectangle(q))
    a, b = ring[1] - ring[0], ring[2] - ring[1]
    a, b = (a, b) if np.hypot(*a) > np.hypot(*b) else (b, a)
    if np.hypot(*a) < 25:
        continue
    pods.append(dict(kind="tram", at=ring[:4].mean(0), turn=float(np.arctan2(a[1], a[0])), size=(np.hypot(*a), min(np.hypot(*b), 7)), name=english(r["names"])))
# The second shelter at Marina Mall is not mapped; an unnamed platform in the depot is no stop.
pods.append(dict(kind="tram", at=np.array([-13355.7, -13376.9]), turn=0.86, size=(43.1, 6.3), name="Dubai Marina Mall"))
depot = np.array(PROJ(55.17674, 25.11546))
pods = [p for p in pods if p["kind"] != "tram" or np.hypot(*(p["at"] - depot)) > 40]
print("tram platforms", [(p["name"], round(p["size"][0]), round(p["size"][1], 1)) for p in pods if p["kind"] == "tram"])

# --- files -----------------------------------------------------------------------------------------------
def thin(p, slack=0.05, most=60):
    """Fewest points that keep plan and profile."""
    keep, last = [0], 0
    for i in range(1, len(p) - 1):
        u, v = p[last], p[i + 1]
        n = v - u
        q = p[last + 1:i + 1]
        t = ((q - u) @ n / (n @ n + 1e-9)).clip(0, 1)
        if np.linalg.norm(q - u - t[:, None] * n, axis=1).max() > slack or np.hypot(*n[:2]) > most:
            keep.append(i)
            last = i
    return [*keep, len(p) - 1]


def pack(xy, h, twin, kind):
    g = ground(xy)
    k = thin(np.column_stack([xy, h, g * 0.2]))
    return dict(twin=twin, line=kind, p=np.column_stack([xy[k, 0], -xy[k, 1], h[k], g[k]]).round(2).ravel().tolist())


out = dict(lines=[], portals=[], stations=[], pods=[], piers=[])
halls_ = shapely.union_all([foot(p) for p in pods if "size" in p] + [shapely.buffer(q["plot"], -2) for q in sites if "body" in q])
shapely.prepare(halls_)
cuts = []
for n, v in line.items():
    seen = ~v["low"] & ~v["split"]
    seen[:v.get("from", 0)] = False
    runs = np.split(np.arange(len(seen)), np.flatnonzero(np.diff(seen.astype(int))) + 1)
    for r in runs:
        if not seen[r[0]] or len(r) < 3:
            continue
        a, b = r[0], r[-1]
        grow = [max(a - 9, 0) if a and v["low"][a - 1] else a, min(b + 9, len(seen) - 1) if b + 1 < len(seen) and v["low"][b + 1] else b]
        q = slice(grow[0], grow[1] + 1)
        out["lines"].append(pack(v["xy"][q], v["h"][q], 2 if n == "palm" else 1, n))
        for e, o in ((a, a - 1), (b, b + 1)):
            if 0 <= o < len(seen) and v["low"][o]:
                u = v["xy"][o] - v["xy"][e]
                out["portals"].append([round(float(c), 2) for c in (*(v["xy"][o] * [1, -1]), v["h"][o], ground(v["xy"][o])[0], np.arctan2(u[1], u[0]))])
        # The open cut and the first metres of the tunnel, for the hole in the terrain.
        rel = v["h"][q] - ground(v["xy"][q])
        deep = np.flatnonzero(rel < 0.25)
        for d in np.split(deep, np.flatnonzero(np.diff(deep) > 1) + 1) if len(deep) else []:
            if len(d) > 2:
                low = v["low"][q][d]
                # Its floor hides below the bed of the metro's own trough.
                cuts.append(np.column_stack([v["xy"][q][d], np.minimum(rel[d] - 0.45, -0.03), low * 2]))
for v in single:
    out["lines"].append(pack(v["xy"], v["h"], 0, "side"))
for p, turn, top, a, b, beams in piers:
    out["piers"].append([round(float(c), 2) for c in (p[0], -p[1], top, ground(p)[0], turn, a, b, beams)])


def strips(q, step=4.0):
    """Where streets run below a station, in its own axes: along from and to, right from and to."""
    l, w = 156 if q["look"] else q["size"][0] + 8, 140 if q["kind"] == "expo" else 56 if q["look"].get("type") == "triple" else 32
    u = np.array([np.cos(q["turn"]), np.sin(q["turn"])])
    right = np.array([u[1], -u[0]])
    zone = block(q["at"], q["turn"], l, w)
    low = [swept[j] for j in stree.query(zone, predicate="intersects") if -1 < deck_at(street[j], q["at"]) < q["rail"] - q["ground"] - 2.5]
    if not low:
        return []
    low = shapely.union_all(low)
    out, open_ = [], {}
    for a in np.arange(-l / 2, l / 2 - 0.1, step):
        r = np.arange(-w / 2, w / 2 + 0.1, 0.5)
        c = (q["at"] + u * (a + step / 2))[None] + right * r[:, None]
        hit = shapely.intersects(low, shapely.linestrings(np.stack([c - u * step / 2, c + u * step / 2], 1)))
        runs = np.flatnonzero(np.diff(np.r_[False, hit, False].astype(int))).reshape(-1, 2)
        now = {}
        for i, j in runs:
            i, j = float(r[i]), float(r[j - 1])
            # Goes on with a strip that is nearly as wide.
            k = next((k for k in open_ if abs(k[0] - i) < 1.1 and abs(k[1] - j) < 1.1), None)
            if k:
                s = open_.pop(k)
                s[1], s[2], s[3] = float(a + step), min(s[2], i), max(s[3], j)
            else:
                s = [float(a), float(a + step), i, j]
                out.append(s)
            now[s[2], s[3]] = s
        open_ = now
    return [np.round(s, 1).tolist() for s in out]


for q in sites:
    d = dict(name=q["name"], code=q["code"], line=q["line"], kind=q["kind"], at=[round(float(c), 2) for c in (q["at"][0], -q["at"][1], q["rail"], q["ground"], q["turn"])])
    if "size" in q:
        d["size"] = q["size"]
        d["floor"] = round(q["floor"], 2)
        if clear := strips(q):
            d["clear"] = clear
        d["tubes"] = [np.column_stack([c[:, 0], -c[:, 1]]).round(2).ravel().tolist() for c in q.get("tubes", ()) if q["shown"]]
        d["posts"] = []
        for c in q.get("tubes", ()) if q["shown"] else ():
            s = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
            at = 0.0
            while at < s[-1] - 6:  # the last place in reach that is clear of the streets
                for v in np.arange(min(at + 34, s[-1] - 2), at + 8, -2):
                    p = np.array([np.interp(v, s, c[:, i]) for i in (0, 1)])
                    if room(p, np.array([1.0, 0]), np.array([0, 0.1]), q["floor"] - q["ground"] - 1)[0] > 1.1 and not shapely.dwithin(halls_, shapely.points(p), 1.5):
                        w = np.array([np.interp(v + 0.5, s, c[:, i]) for i in (0, 1)]) - np.array([np.interp(v - 0.5, s, c[:, i]) for i in (0, 1)])
                        d["posts"] += [round(float(x), 2) for x in (p[0], -p[1], ground(p)[0], np.arctan2(w[1], w[0]))]
                        break
                else:
                    v = at + 34
                at = float(v)
    out["stations"].append(d)
for p in pods:
    if "site" in p:
        p["name"] = p["site"]["name"]
    out["pods"].append([p["kind"], p["name"], *[round(float(c), 2) for c in (p["at"][0], -p["at"][1], ground(p["at"])[0], p["turn"], *p["size"], p["site"]["floor"] if "site" in p else 0)]])
(PUBLIC / "metro.json").write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
print("metro.json", (PUBLIC / "metro.json").stat().st_size, "points", sum(len(v["p"]) // 4 for v in out["lines"]))

# --- take the metro out of the streets and the buildings ---------------------------------------------------
drop.add(named["cabf5e15"])  # a roof over the tram stop at Dubai Marina, part of the shelter
drop.add(named["cabf5e15"])  # the roof over the tram stop at Dubai Marina, part of the shelter
json.dump(sorted(brow[k]["id"] for k in drop), open(CACHE / "metro_drop.json", "w"))
# Stations with an outline that reaches out to their own entrances take all of it.
wide = [bgeo[v["outline"]] for v in STOPS if v["kind"] in ("long", "expo", "inter") and v["outline"] is not None]
bodies = [q["plot"] for q in sites if "body" in q] + [foot(p) for p in pods] + wide
bodies += [shapely.buffer(shapely.linestrings(c[c[:, 3] == 0, :2]), 6.4) for c in cuts if (c[:, 3] == 0).sum() > 1]
bodies += [shapely.points(p + np.array([-np.sin(t), np.cos(t)]) * o).buffer(1.6, 3) for p, t, _, a, b, _ in piers for o in ((a, -b) if a else (0,))]
bodies += [shapely.points(q["posts"][i], -q["posts"][i + 1]).buffer(1.2, 3) for q in out["stations"] for i in range(0, len(q.get("posts", ())), 4)]
halls = [q["plot"] for q in sites if "body" in q] + [foot(p) for p in pods if p["kind"] not in ("vent", "tram")] + wide
paved = shapely.get_parts(shapely.union_all([shapely.buffer(q, 6, quad_segs=3) for q in halls]))
json.dump([[13, q] for q in shapely.to_wkt(paved, rounding_precision=1).tolist()], open(CACHE / "metro_grounds.json", "w"))
json.dump(shapely.to_wkt(np.array(bodies), rounding_precision=2).tolist(), open(CACHE / "metro_bodies.json", "w"))
gone = {i for i, r in enumerate(rows) if r["subtype"] == "rail" and (
    r["class"] == "subway" and (r["rail_flags"] or r["level_rules"]) or "Palm" in english(r["names"]) or "Blue Line" in english(r["names"]) and r["class"] != "monorail")}
# Rows name rails and paths here; a drive road may share its row with others.
# Mapped footbridges and stairs go where the new ones stand, with whatever was mapped twice beside them.
lids = shapely.union_all([shapely.buffer(shapely.linestrings(c), 3) for q in sites for c in q.get("tubes", ())]
                         + [shapely.buffer(foot(p), 3) for p in pods if "site" in p] + [q["plot"] for q in sites if "body" in q])
shapely.prepare(lids)
used |= {int(j) for j in wtree.query(lids, predicate="intersects") if shapely.length(shapely.intersection(walk_at[j], lids)) > (2 if walk[j]["steps"] else 0.6 * walk_at[j].length)}
gone |= {walk[j]["row"] for j in used}
# Unnamed pieces of the Palm's beams, drawn by the monorail itself.
gone |= {i for i, r in enumerate(rows) if r["id"][:8] in ("602e4051", "ab146de6", "c751c63d")}
# Mapped paths and stairs that photographs do not show, or that run through a hall.
odd = {q for v in STOPS for q in v.get("paths", ())}
gone |= {i for i, r in enumerate(rows) if r["id"][:8] in odd}
R = dict(R)
RP = RP.copy()
# Ramps were spread along the paths in roads.py: without its bridge a path runs level again.
paths = np.flatnonzero((RK >= 9) & (RK <= 12) & ~np.isin(R["row"], list(gone)) & (np.maximum.reduceat(RP[:, 2], RS[:-1]) > 0.05))
raised = {int(k) for k in paths}
way = {k: RP[RS[k]:RS[k + 1]] for k in raised}
own = {walk[j]["row"] for j in range(len(walk)) if not walk[j]["steps"]}  # bridges in their own right
held = {k for k in raised if int(R["row"][k]) in own}
pl = shapely.linestrings(RP[:, :2], indices=np.repeat(np.arange(len(RK)), np.diff(RS)))
ks = np.array(sorted(raised))
ptree = shapely.STRtree(pl[ks])


def level_at(k, p):
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(way[k][:, :2], axis=0).T))]
    return float(np.interp(shapely.line_locate_point(pl[k], p), s, way[k][:, 2]))


todo = list(held)
while todo:
    k = todo.pop()
    for i in ptree.query(pl[k], predicate="dwithin", distance=0.5):
        o = int(ks[i])
        if o in held:
            continue
        p = shapely.points(shapely.get_coordinates(shapely.shortest_line(pl[k], pl[o]))[0])
        if level_at(k, p) > 0.05 and level_at(o, p) > 0.05:
            held.add(o)
            todo.append(o)
near_metro = shapely.buffer(lids, 250)
loose = [k for k in raised - held if shapely.intersects(near_metro, pl[k])]
for k in loose:
    RP[RS[k]:RS[k + 1], 2] = np.minimum(RP[RS[k]:RS[k + 1], 2], 0)
print("paths levelled again", len(loose), "still raised beside the metro",
      [(int(R["row"][k]), ll(way[k][way[k][:, 2].argmax(), :2]), round(float(way[k][:, 2].max()), 1)) for k in held
       if (q := way[k][way[k][:, 2] > 0.3]).size and shapely.intersects_xy(lids, q[:, 0], q[:, 1]).any()])
keep = ~np.isin(R["row"], list(gone)) & (R["row"] >= 0)
place = np.where(keep, np.cumsum(keep) - 1, -1)
through = R["through"][keep]
other = through[..., 0]
through[np.where(other >= 0, place[other] < 0, False)] = -1
through[..., 0] = np.where(through[..., 0] >= 0, place[through[..., 0]], -1)
count = np.diff(RS)
pts = RP[np.repeat(keep, count)]
m = len(cuts)
size_ = np.r_[count[keep], [len(c) for c in cuts]]
# Whatever roads.py knows of a road or of a point stays with it; the cuts only fill in what they need.
fill = dict(kind=20, width=10.6, row=-1, name=int(np.flatnonzero(R["names"] == "")[0]))
new = {}
for k, v in R.items():
    if k in ("pts", "start", "names", "through"):
        continue
    held_by = {len(RK): (keep, m), len(RP): (np.repeat(keep, count), sum(map(len, cuts)))}.get(v.shape[0] if v.ndim else -1)
    new[k] = v if held_by is None else np.concatenate([v[held_by[0]], np.full((held_by[1], *v.shape[1:]), fill.get(k, np.zeros((), v.dtype)), v.dtype)])
np.savez(CACHE / "roads2.npz", pts=np.vstack([pts, *cuts]), start=np.r_[0, np.cumsum(size_)].astype(R["start"].dtype),
         through=np.concatenate([through, np.full((m, 2, 2), -1, through.dtype)]), names=R["names"], **new)
print("outlines", len(drop), "roads taken out", int((~keep).sum()), "cuts", [len(c) for c in cuts])
