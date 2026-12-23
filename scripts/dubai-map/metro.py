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
nodes = ndi.uniform_filter(np.load(CACHE / "ground25.npy"), 2)[::2, ::2].round(1)  # as blocks.py


def ground(p):
    """The terrain just as the game draws it, see heightAt in grid.ts."""
    u, v = (np.atleast_2d(p)[:, 0] - X0) / 50, (TOP - np.atleast_2d(p)[:, 1]) / 50
    i, j = np.floor(u).astype(int), np.floor(v).astype(int)
    fx, fz = u - i, v - j
    a, b, c, d = nodes[j, i], nodes[j, i + 1], nodes[j + 1, i], nodes[j + 1, i + 1]
    return np.where(fx > fz, a + fx * (b - a) + fz * (d - b), a + fz * (c - a) + fx * (d - c))


R = np.load(CACHE / "roads2.npz")
RP, RS, RK, RW = R["pts"], R["start"], R["kind"], R["width"].mean(1)
street = np.flatnonzero((RK <= 9) | (RK == 21))
lane = shapely.linestrings(RP[:, :2], indices=np.repeat(np.arange(len(RK)), np.diff(RS)))[street]
ltree = shapely.STRtree(lane)
swept = shapely.buffer(lane, RW[street] / 2 + 0.6, cap_style="flat", quad_segs=2)
stree = shapely.STRtree(swept)


def deck_at(k, p):
    """Height of road k above the terrain next to point p."""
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
        if 1 < z < 6.4 * max([*mine, 2]) + 1:  # some flyovers pass over the metro instead
            want[i] = max(want[i], ground(xy[i])[0] + z + 7.2)
    s = np.arange(len(xy)) * STEP
    for at in stops:
        k = np.abs(s - at) < 80
        want[k] = want[k].max()
    if fixed is not None:
        k = ~np.isnan(fixed)
        want[k] = fixed[k]
    h = cone(want, 0.03)
    for at in stops:  # platforms are level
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
STOPS = json.loads((Path(__file__).parent / "metro-stations.json").read_text())["stations"]
for v in STOPS:
    v["at"] = np.array(PROJ(v["lon"], v["lat"]))
brow, bgeo = load("building", ["id", "names", "class", "subtype", "geometry"])
btree = shapely.STRtree(bgeo)
barea = shapely.area(bgeo)
FULL = {"leaf": (118.0, 29.0), "wide": (112.0, 37.0), "long": (142.0, 38.0), "hall": (92.0, 27.0), "expo": (128.0, 60.0), "mono": (56.0, 17.0)}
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
    line[name]["h"] = heights(mid, low, [v["s"] for v in own], fixed, OVER.get(name, RAIL))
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
    flat = not e.up and not e.tunnel
    if e.tunnel or flat or size[k] < 25:
        continue
    s, xy, _ = resample(e.xy)
    p = shapely.points(xy)
    d, h = np.array([beside_main(v, 60) for v in p]).T
    if np.median(d) < 5.2 or (d < 5.2).mean() > 0.6:
        continue
    single.append(dict(e=e, s=s, xy=xy, d=d, h=np.where(d < 16, h, np.nan)))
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
        if z > 1 and z / 6.4 > v["e"].up + 0.3:
            roof[i] = min(roof[i], max(g + z - 6.4, g + 0.1))
        elif z > 1 and v["d"][i] > 16:
            floor[i] = max(floor[i], g + z + 6.4)
    v["h"] = np.minimum(np.maximum(v["h"], cone(floor, 0.045)), -cone(-roof, 0.045))
single = [v for v in single if not np.isnan(v["h"]).any() and (v["h"] - ground(v["xy"])).max() > 2.5]
for v in single:
    v["xy"], v["h"] = soft(v["xy"], 10), soft(v["h"], 16)
print("single tracks", [(round(v["s"][-1]), [round(float(q), 1) for q in (v["h"] - ground(v["xy"]))[[0, -1]]]) for v in single])


# --- piers ------------------------------------------------------------------------------------------
def free(p, reach, below):
    """No carriageway within reach that runs under a deck at this height."""
    p = np.asarray(p)
    for j in stree.query(shapely.points(p), predicate="dwithin", distance=reach):
        if deck_at(street[j], p) < below:
            return False
    return True


def pier(s, xy, h, at, half):
    """Middle pier, or two columns and a beam where a street runs right below."""
    p = np.array([np.interp(at, s, xy[:, i]) for i in (0, 1)])
    q = np.array([np.interp(at + 2, s, xy[:, i]) for i in (0, 1)])
    u = (q - p) / (np.hypot(*(q - p)) + 1e-9)
    n = np.array([-u[1], u[0]])
    top = float(np.interp(at, s, h))
    turn = float(np.arctan2(u[1], u[0]))
    if free(p, 1.2, top - 2):
        return p, turn, top, 0, 0
    if half > 3:
        for a in (6.4, 7.4, 8.6, 10, 11.5, 13):
            for b in (6.4, 7.4, 8.6, 10, 11.5, 13):
                if free(p + n * a, 1.0, top - 2) and free(p - n * b, 1.0, top - 2):
                    return p, turn, top, a, b
    return None


def stand(s, xy, h, skip, half):
    out, at = [], 14.0
    rel = h - ground(xy)
    while at < s[-1] - 6:
        r = float(np.interp(at, s, rel))
        if r < 4.2 or any(a < at < b for a, b in skip):
            at += 4
            continue
        found = None
        # First without a beam, near the usual span, then with one.
        for want in (0, 1):
            for shift in (0, 3, -3, 6, -6, 9, -9, 12):
                v = at + shift
                if not 4 < v < s[-1] - 4 or np.interp(v, s, rel) < 4 or any(a < v < b for a, b in skip):
                    continue
                c = pier(s, xy, h, v, half)
                if c and bool(c[3]) == bool(want):
                    found = c, v
                    break
            if found:
                break
        if found:
            out.append(found[0])
            at = found[1] + SPAN
        else:
            at += 14
    return out


HALLS = {"mono": 26, "leaf": 59, "wide": 56, "long": 70, "hall": 44, "expo": 64}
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
print("piers", len(piers), "with a beam", sum(q[3] > 0 for q in piers))


# --- stations ------------------------------------------------------------------------------------------
def frame(at, turn):
    c, s = np.cos(turn), np.sin(turn)
    return lambda q: np.column_stack([(q[:, 0] - at[0]) * c + (q[:, 1] - at[1]) * s, (q[:, 1] - at[1]) * c - (q[:, 0] - at[0]) * s])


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
    if v["kind"] in FULL:
        site["size"] = FULL[v["kind"]]
        site["floor"] = site["rail"] - 4.3
        body = block(at, turn, site["size"][0] + 4, site["size"][1] + 4)
        site["body"] = body
        for b in btree.query(body, predicate="intersects"):
            inside = shapely.area(shapely.intersection(bgeo[b], body))
            if inside > 0.5 * min(barea[b], shapely.area(body)) or b == v["outline"]:
                drop.add(int(b))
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
used, tubes, pods = set(), [], []


def joined(k, reach):
    return [int(j) for j in wtree.query(walk_at[k], predicate="dwithin", distance=reach) if j != k]


def shut(p):
    """The large building a footbridge runs into, if any."""
    return any(barea[b] > 700 and b not in drop for b in btree.query(shapely.points(p), predicate="dwithin", distance=4))


for site in sites:
    if "body" not in site:
        continue
    reach = 900 if site["code"] == 25 and site["line"] == "red" else 330
    todo = [int(j) for j in wtree.query(shapely.buffer(site["body"], 14), predicate="intersects") if not walk[j]["steps"]]
    mine = set()
    while todo:
        j = todo.pop()
        if j in mine or j in used or shapely.distance(walk_at[j], shapely.points(site["at"])) > reach:
            continue
        mine.add(j)
        todo += [i for i in joined(j, 1.0) if not walk[i]["steps"]]
    used |= mine
    if not mine:
        continue
    inner = shapely.buffer(site["body"], -3)
    net = shapely.line_merge(shapely.union_all(shapely.difference(walk_at[list(mine)], inner)))
    parts = [q for q in shapely.get_parts(net) if q.geom_type == "LineString" and q.length > 5]
    ends = collections.Counter(tuple(np.round(c, 1)) for q in parts for c in (q.coords[0], q.coords[-1]))
    site["tubes"] = [shapely.get_coordinates(shapely.simplify(q, 0.4)) for q in parts]
    for q in parts:
        c = shapely.get_coordinates(q)
        for e, o in ((c[0], c[1]), (c[-1], c[-2])):
            if ends[tuple(np.round(e, 1))] > 1 or shapely.distance(site["body"], shapely.points(e)) < 4 or shut(e):
                continue
            turn = float(np.arctan2(*(e - o)[::-1]))
            box = [b for b in btree.query(shapely.points(e), predicate="dwithin", distance=13) if 45 < barea[b] < 620]
            stairs = [j for j in wtree.query(shapely.points(e), predicate="dwithin", distance=2.5) if walk[j]["steps"]]
            used.update(int(j) for j in stairs)
            if box:
                b = min(box, key=lambda k: shapely.distance(bgeo[k], shapely.points(e)))
                drop.add(int(b))
                pods.append(dict(kind="box", ring=shapely.get_coordinates(shapely.minimum_rotated_rectangle(bgeo[b]))[:4], site=site))
            elif stairs:
                j = max(stairs, key=lambda k: walk_at[k].length)
                a, b = walk[j]["ends"]
                a, b = (a, b) if np.hypot(*(a - e)) < np.hypot(*(b - e)) else (b, a)
                L = float(np.clip(np.hypot(*(b - a)), 12, 34))
                u = (b - a) / (np.hypot(*(b - a)) + 1e-9)
                pods.append(dict(kind="egg", at=a + u * (L / 2 - 3), turn=float(np.arctan2(*u[::-1])), size=(L + 6, 9.0), site=site))
            else:
                pods.append(dict(kind="egg", at=e + (e - o) / (np.hypot(*(e - o)) + 1e-9) * 7, turn=turn, size=(20.0, 9.5), site=site))
print("footbridges", sum(len(q.get("tubes", ())) for q in sites), "km", round(sum(np.hypot(*np.diff(c, axis=0).T).sum() for q in sites for c in q.get("tubes", ())) / 1000, 1),
      "pods", collections.Counter(p["kind"] for p in pods))
for q in sites:
    print(q["line"], q["code"], q["name"], q["kind"], "over", round(q["rail"] - q["ground"], 1), "bridges", [round(float(np.hypot(*np.diff(c, axis=0).T).sum())) for c in q.get("tubes", ())], "pods", [p["kind"] for p in pods if p["site"] is q])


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


for v in STOPS:
    for kind, items in v.get("parts", {}).items():
        for q in items:
            if kind == "place":
                look, dx, dy, deg, a, b = q
                pods.append(dict(kind=look, at=v["at"] + [dx, dy], turn=np.radians(deg), size=(a, b), name=v["name"]))
            elif kind == "free":  # beside the street, where nothing else is known
                l = line[v["line"]]
                spots = []
                for along in range(-100, 104, 8):
                    k = int(np.clip(v["k"] + along / STEP, 1, len(l["xy"]) - 2))
                    u = l["xy"][k + 1] - l["xy"][k - 1]
                    u /= np.hypot(*u)
                    for side in range(-60, 61, 4):
                        p = l["xy"][k] + np.array([-u[1], u[0]]) * side
                        turn = float(np.arctan2(u[1], u[0]))
                        body = block(p, turn, q[1] + 4, q[2] + 4)
                        clash = len(stree.query(body, predicate="intersects")) + sum(b not in drop for b in btree.query(body, predicate="intersects"))
                        if not clash and all(np.hypot(*(p - o["at"])) > 70 for o in pods if "at" in o):
                            spots.append((abs(side) + abs(abs(along) - 50) * 0.5, *p, turn))
                if spots:
                    _, x, y, turn = min(spots)
                    pods.append(dict(kind=q[0], at=np.array([x, y]), turn=turn, size=(q[1], q[2]), name=v["name"]))
            else:
                drop.add(named[q])
                if kind != "drop":
                    mid, turn, a, b = boxed(named[q])
                    pods.append(dict(kind=kind, at=mid, turn=turn, size=(a, b), name=v["name"]))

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
                cuts.append(np.column_stack([v["xy"][q][d], np.minimum(rel[d], -0.03), low * 2]))
for v in single:
    out["lines"].append(pack(v["xy"], v["h"], 0, "side"))
for p, turn, top, a, b, beams in piers:
    out["piers"].append([round(float(c), 2) for c in (p[0], -p[1], top, ground(p)[0], turn, a, b, beams)])
for q in sites:
    d = dict(name=q["name"], code=q["code"], line=q["line"], kind=q["kind"], at=[round(float(c), 2) for c in (q["at"][0], -q["at"][1], q["rail"], q["ground"], q["turn"])])
    if "size" in q:
        d["size"] = q["size"]
        d["tubes"] = [np.column_stack([c[:, 0], -c[:, 1]]).round(2).ravel().tolist() for c in q.get("tubes", ())]
        d["posts"] = []
        for c in q.get("tubes", ()):
            s = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
            at = 0.0
            while at < s[-1] - 6:  # the last place in reach that is clear of the streets
                for v in np.arange(min(at + 34, s[-1] - 2), at + 8, -2):
                    p = np.array([np.interp(v, s, c[:, i]) for i in (0, 1)])
                    if free(p, 1.0, q["floor"] - q["ground"] - 1):
                        w = np.array([np.interp(v + 0.5, s, c[:, i]) for i in (0, 1)]) - np.array([np.interp(v - 0.5, s, c[:, i]) for i in (0, 1)])
                        d["posts"] += [round(float(x), 2) for x in (p[0], -p[1], ground(p)[0], np.arctan2(w[1], w[0]))]
                        break
                else:
                    v = at + 34
                at = float(v)
    out["stations"].append(d)
for p in pods:
    if "ring" in p:
        r = p["ring"]
        a, b = r[1] - r[0], r[2] - r[1]
        if np.hypot(*a) < np.hypot(*b):
            a, b = b, a
        p.update(at=r.mean(0), turn=float(np.arctan2(a[1], a[0])), size=(np.hypot(*a), np.hypot(*b)))
    if "site" in p:
        p["name"] = p["site"]["name"]
    out["pods"].append([p["kind"], p["name"], *[round(float(c), 2) for c in (p["at"][0], -p["at"][1], ground(p["at"])[0], p["turn"], *p["size"], p["site"]["floor"] if "site" in p else 0)]])
(PUBLIC / "metro.json").write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
print("metro.json", (PUBLIC / "metro.json").stat().st_size, "points", sum(len(v["p"]) // 4 for v in out["lines"]))

# --- take the metro out of the streets and the buildings ---------------------------------------------------
json.dump(sorted(brow[k]["id"] for k in drop), open(CACHE / "metro_drop.json", "w"))
bodies = [q["body"] for q in sites if "body" in q] + [block(p["at"], p["turn"], *p["size"]) for p in pods]
bodies += [shapely.points(p + np.array([-np.sin(t), np.cos(t)]) * o).buffer(1.6, 3) for p, t, _, a, b, _ in piers for o in ((a, -b) if a else (0,))]
bodies += [shapely.points(q["posts"][i], -q["posts"][i + 1]).buffer(1.2, 3) for q in out["stations"] for i in range(0, len(q.get("posts", ())), 4)]
halls = [q["body"] for q in sites if "body" in q] + [block(p["at"], p["turn"], *p["size"]) for p in pods if p["kind"] not in ("vent", "tram")]
paved = shapely.get_parts(shapely.union_all([shapely.buffer(q, 6, quad_segs=3) for q in halls]))
json.dump([[13, q] for q in shapely.to_wkt(paved, rounding_precision=1).tolist()], open(CACHE / "metro_grounds.json", "w"))
json.dump(shapely.to_wkt(np.array(bodies), rounding_precision=2).tolist(), open(CACHE / "metro_bodies.json", "w"))
gone = {i for i, r in enumerate(rows) if r["subtype"] == "rail" and (
    r["class"] == "subway" and (r["rail_flags"] or r["level_rules"]) or "Palm" in english(r["names"]) or "Blue Line" in english(r["names"]) and r["class"] != "monorail")}
gone |= {walk[j]["row"] for j in used}
R = dict(R)
keep = ~np.isin(R["row"], list(gone)) & (R["row"] >= 0)
place = np.where(keep, np.cumsum(keep) - 1, -1)
through = R["through"][keep]
other = through[..., 0]
through[np.where(other >= 0, place[other] < 0, False)] = -1
through[..., 0] = np.where(through[..., 0] >= 0, place[through[..., 0]], -1)
count = np.diff(RS)
pts = RP[np.repeat(keep, count)]
new = {k: R[k][keep] for k in R if k not in ("pts", "start", "names", "through")}
m = len(cuts)
fill = dict(kind=20, width=10.6, lanes=0, flag=0, row=-1, ring=0, name=int(np.flatnonzero(R["names"] == "")[0]))
for k, v in new.items():
    new[k] = np.concatenate([v, np.full((m, *v.shape[1:]), fill[k], v.dtype)])
np.savez(CACHE / "roads2.npz", pts=np.vstack([pts, *cuts]), start=np.r_[0, np.cumsum(np.r_[count[keep], [len(c) for c in cuts]])].astype(R["start"].dtype),
         through=np.concatenate([through, np.full((m, 2, 2), -1, through.dtype)]), names=R["names"], **new)
print("outlines", len(drop), "roads taken out", int((~keep).sum()), "cuts", [len(c) for c in cuts])
