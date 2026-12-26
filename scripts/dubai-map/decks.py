"""Raised parking decks of Jumeirah Lakes Towers.

Its clusters follow one plan: three towers around a roundabout on a deck one
storey above the street, a ramp up to it between two parking halls, two small
car parks by the lake and podiums with shops around the towers. The outline of
every deck, its stairs, colours and roofed rows are in jlt-cluster-plans.json
(from the owner's plan of the car parks); this module finds where each one lies
and how it is turned. `roads.py` asks it to lead the
mapped lanes of every way in to the lanes of the model (`approach`), the other
map stages cut streets, kerbs, lamps and planting away beneath the decks, and
the game models what stands there instead (deck-data.ts, written by running this
file).
"""
import json
import pickle
import re
import sys

import numpy as np
import shapely
from shapely.affinity import affine_transform
from shapely.ops import substring

import facts
import lanes
import signs
from common import *

TOP = Y0 + NY * BLOCK
CLUSTERS = "ABCDEFGHIJKLMNOPQRSTUVWXY"  # Z has no deck: a building site for years
# Bearing of each way in, as a turn about the vertical axis: the best fit to its four mapped lanes, car parks and towers.
TURN = dict(A=-130.8, B=-128.2, C=-128.2, D=-128, E=-127.6, F=137.4, G=138.4, H=49, I=48.8, J=49.5, K=48.8, L=49.6, M=49.4, N=48.7, O=-130.3, P=-130,
            Q=-130.1, R=-131.2, S=-130.6, T=-130.1, U=-130.8, V=49.1, W=48.9, X=178.4, Y=19.8)
RAMP = 28  # where the ramp reaches the deck, metres from the middle of the roundabout
WAY = 6.9  # half the ramp between its walls, as in decks.ts
FAR = 6.0  # the model paves the four lanes this far beyond the foot of the ramp
SINGLE = 4.3  # width of each lane of the ramp, between its red strips
LONG = dict(I=80.0)  # Cluster I is deeper; its ramp is taken to be as long as that of D, measured along street photos (35 to 45 m)
MOUTHS = dict(I=[-10.0, 11.9])  # lanes into the storey below, through the front wall: ends of the ways 1088105749 and 1088105748
SPLAY = 24.0  # the mapped lanes find their own way again this far beyond the foot


def big(g):
    return max(shapely.get_parts(g), key=lambda q: q.area)


_plans = None


def plans():
    """What jlt-cluster-plans.json knows about every cluster, by letter."""
    global _plans
    if _plans is None:
        _plans = json.loads((Path(__file__).parent / "jlt-cluster-plans.json").read_text())
    return _plans


def outline(name):
    """Edge of a deck in its own metres."""
    return shapely.Polygon(np.reshape(plans()["clusters"][name]["ring"], (-1, 2))).buffer(0)


def bay_rows(name, s, half, outer, front, aisle):
    """Bays over one hall as the mapped lanes leave room for them, row by row: x, z, turn and the row's letter."""
    out = []
    line = lambda a, b: np.arange((b - a) % 2.5 / 2 + a + 1.25, b, 2.5)
    if name == "I":  # five double rows on the left, three and a half on the right, one along each outer wall
        for z in (39.9, 57.4, 74.3, 91.4, 108.4):
            k = "m" if z < 100 else "n"
            for x in line(8.6 if z < 100 else 16.5, outer - 14 if s < 0 or z < 60 else 33.0):
                out += [(x, z - 2.5, 0, k), (x, z + 2.5, 180, k)]
        out += [(x, front - 4.6, 0, "r") for x in line(17, (outer if s < 0 else 47.5) - 9)]
        out += [(outer - 4.2, z, 90, "o") for z in line(33, front - 9 if s < 0 else 69.5)]
        if s > 0:
            out += [(44.0, z, 90, "r") for z in line(76, front - 9)]
        return [(s * x, z, t if t in (0, 180) else (90 if s > 0 else 270), k) for x, z, t, k in out]
    inner = aisle - 5.5  # noses towards the ramp
    out += [(inner, z, 270, "l") for z in line(36.6, front - 7.6)]
    out += [(aisle - 4.4 - 2.5 * k, 32.0, 0, "c") for k in range(3)]
    middle = [(34.75, "f"), (52.9 if front > 71 else 52.4, "m")]
    for z, k in middle:
        for x in line(aisle + 5.6, outer - 1.1):
            out += [(x, z - 2.5, 0, k), (x, z + 2.5, 180, k)]
    out += [(x, front - 4.7, 0, "r") for x in line(aisle + 0.4, outer - 1.1)]
    return [(s * x, z, t if t in (0, 180) else (270 if s > 0 else 90), k) for x, z, t, k in out]


BAY = 6.0  # metres from column to column of the shop arcades


def tenants():
    """Shops, restaurants and services with their place: those mapped by people first, then the others, best known first."""
    global _tenants
    if _tenants is None:
        rows, at = load("place", ["names", "basic_category", "confidence", "operating_status", "taxonomy", "geometry"])
        keep = [k for k, r in enumerate(rows) if signs.trade(r) and (r["confidence"] or 0) > 0.55 and r["operating_status"] not in ("permanently_closed", "closed")]
        jlt = shapely.box(*PROJ(55.125, 25.055), *PROJ(55.16, 25.085))
        keep = sorted((k for k in keep if jlt.contains(at[k])), key=lambda k: -rows[k]["confidence"])
        names, spots = [], []
        near = [(re.sub(r"\s*[-–(,|/].*$", "", english(rows[k]["names"])).strip(), signs.trade(rows[k]), at[k]) for k in keep]
        for name, trade, spot in [*((n, t, shapely.Point(x, -z)) for x, z, n, t in plans()["shops"]), *near]:
            if re.fullmatch(r"[A-Za-z0-9À-ž][\w&'’. +!-]{2,23}", name) and not any(signs.same(name, n) and spot.distance(q) < 90 for (n, _), q in zip(names, spots)):
                names.append((name, trade))
                spots.append(spot)
        _tenants = names, np.array(spots)
    return _tenants


_tenants = None


def fill(lines, world):
    """Who trades in each bay along lines of shop fronts; `lines` are (points in the deck's metres, extra distance)."""
    names, at = tenants()
    bays = []
    for i, (line, far) in enumerate(lines):
        g = shapely.LineString(line)
        count = int(round((g.length - 0.8) / BAY)) if g.length > 4.5 else 0
        for k in range(count):
            bays.append((i, k, far, world(g.interpolate((k + 0.5) / count, normalized=True))))
    free, own = np.ones(len(bays), bool), {}
    spots, extra = np.array([b[3] for b in bays]), np.array([b[2] for b in bays])
    for k in np.flatnonzero(shapely.dwithin(at, shapely.union_all(spots), 26)):
        d = shapely.distance(spots, at[k]) + extra + 99 * ~free
        b = int(d.argmin())
        if d[b] < 30 and names[k][0].lower() not in {n[0].lower() for n in own.values()}:
            own[b], free[b] = names[k], False
    out = [[] for _ in lines]
    for b, (i, *_) in enumerate(bays):
        out[i] += own.get(b, ("", 0))
    return out


def lakefront(edge, solid):
    """Chains of the deck's edge by the lake, where an arcade of shops runs under its rim."""
    p = np.array(shapely.geometry.polygon.orient(edge, 1).exterior.coords)[:-1]
    n = len(p)
    ok = []
    for i in range(n):
        a, b = p[i], p[(i + 1) % n]
        m, t = (a + b) / 2, (b - a) / max(np.hypot(*(b - a)), 1e-6)
        ok.append(m[1] < -24 and abs(m[0]) < 70 and not (abs(t[1]) < 0.05 and m[1] > -30) and not solid.intersects(shapely.Point(m + np.array([t[1], -t[0]]) * 2.5)))
    if not any(ok):
        return []
    first = next((i for i in range(n) if ok[i] and not ok[i - 1]), 0)
    out, run = [], []
    for k in range(n):
        i = (first + k) % n
        if ok[i]:
            run = run or [p[i]]
            run.append(p[(i + 1) % n])
        elif run:
            out.append(run)
            run = []
    if run:
        out.append(run)
    return [np.array(q) for q in out if shapely.LineString(q).length > 9]


def podiums(name, edge, towers, clear):
    """Walls of the shop floors around the towers as polygons: left, by the lake, right. The towers themselves stand free of them."""
    out = []
    looks = plans()["clusters"][name]
    for i, s in ((0, -1), (2, 1)):
        if ("left" if s < 0 else "right") in looks.get("plots", []):
            continue
        own = [t for t in towers if t.centroid.x * s > 28 and t.centroid.y > -30]
        face = min([min(abs(v) for v in t.bounds[::2]) for t in own] or [30.0])
        deep = shapely.box(min(s * (face + 2.5), s * 90), -25.5, max(s * (face + 2.5), s * 90), 28 if name == "I" else 21.0)
        g = shapely.intersection(shapely.intersection(edge, deep), edge.buffer(-0.02))
        out.append((i, shapely.difference(g, shapely.union_all([t.buffer(0.05, join_style="mitre") for t in own])) if own else g))
    back = [t for t in towers if t.centroid.y < -30 or abs(t.centroid.x) < 28]
    if name != "M":  # its lakeside plot is empty
        wing = shapely.intersection(edge.buffer(-4, join_style="mitre"), shapely.box(-90, -120, 90, -51.0))
        front = max([t.bounds[3] for t in back] or [-40.0])
        g = shapely.difference(big(wing), shapely.union_all([t.buffer(0.05, join_style="mitre") for t in back]))
        out.append((1, g))
    rings = []
    for i, g in sorted(out, key=lambda q: q[0]):
        for q in shapely.get_parts(shapely.difference(g, clear)):
            if q.area > 45:
                q = shapely.remove_repeated_points(shapely.Polygon(q.exterior).simplify(0.2), 0.3)
                rings.append((i, q, looks["high"][i]))
    return rings


def axes(turn):
    """The deck's own x and z as three.js turns them: x = (cos, -sin), z = (sin, cos) of world x and south."""
    return np.array([np.cos(turn), np.sin(turn)]), np.array([np.sin(turn), -np.cos(turn)])


def into(f):
    """Functions from map metres to a deck's own axes and back, for shapes."""
    c, (lx, lz) = np.array(f["at"]), axes(f["turn"])
    return (lambda g: affine_transform(g, [lx[0], lx[1], lz[0], lz[1], -lx @ c, -lz @ c]),
            lambda g: affine_transform(g, [lx[0], lz[0], lx[1], lz[1], *c]))


def roundabout(lines, zone):
    """Middle and radius of the circle that most road points lie on, all the way round."""
    p = shapely.get_coordinates(shapely.segmentize(lines, 1.0))
    p = p[shapely.contains_xy(zone.buffer(20), p)]
    rng, best = np.random.default_rng(1), (0,)
    for _ in range(6000):
        a = p[rng.integers(len(p), size=3)]
        m = 2 * (a[1:] - a[0])
        if abs(np.linalg.det(m)) < 20:
            continue
        c = np.linalg.solve(m, (a[1:] ** 2).sum(1) - (a[0] ** 2).sum())
        r = np.hypot(*(a[0] - c))
        if not 15.5 < r < 20.5:
            continue
        v = p[np.abs(np.hypot(*(p - c).T) - r) < 0.8] - c
        arcs = len(set((np.degrees(np.arctan2(*v.T)) // 10).tolist()))
        if arcs > best[0] or arcs == best[0] and len(v) > best[3]:
            best = (arcs, c, r, len(v))
    return best[1], best[2]


def beside(hall, solid):
    """A hall that ends before a tall building at its outer side."""
    if not shapely.intersects(hall, solid):
        return hall
    x0, z0, x1, z1 = hall.bounds
    a, _, b, _ = shapely.intersection(hall, solid).bounds
    return shapely.intersection(hall, shapely.box(x0, z0, a, z1) if x0 + x1 > 0 else shapely.box(b, z0, x1, z1))


def long_deck(f):
    """Cluster I: a wide ramp between the last rows of its car park, whose two mapped lanes need no bending."""
    front = shapely.get_coordinates(outline(f["name"]))[:, 1].max()
    edge = outline(f["name"])
    halls = []
    for s in (-1, 1):
        side = shapely.intersection(edge, shapely.box(min(s * 7.4, s * 90), 28, max(s * 7.4, s * 90), 200))
        halls.append(shapely.remove_repeated_points(side, 0.2))
    z = np.arange(44, 160, 0.5)
    at = np.tile([MOUTHS[f["name"]][0], -3.0, 3.0, MOUTHS[f["name"]][1]], (len(z), 1))
    f.update(half=[7.4, 7.4], halls=halls, loops=[shapely.box(-61, -42, -30, -20), shapely.box(18, -53, 48, -24)], aisles=[63.0, 65.5], gates=[[], []], roads=[], ramps=[],
             foot=float(front - 0.4), end=float(front + 2.2), ends=[float(front + 1.4)] * 4, tracks=dict(rows=z, at=at, shift=np.zeros_like(at)))
    return f


def frames(lines, wide, kind):
    """How every deck lies: its middle and turn, the width and length of its way in, and its mapped lanes.

    `tracks` holds where the four mapped lanes run on both sides of the ramp's foot (metres
    along x, one row per half metre) and how far each is moved sideways to meet the model.
    """
    ir, ig = load("infrastructure", ["class", "geometry"])
    lots = np.array([big(q) for r, q in zip(ir, ig) if r["class"] == "parking" and q.geom_type.endswith("Polygon")])
    ptree, ltree = shapely.STRtree(lots), shapely.STRtree(lines)
    out = []
    for name, zone in sorted(zones().items()):
        near = zone.centroid.buffer(150)
        ids = ltree.query(near, predicate="intersects")
        c, r = roundabout(lines[ids[np.isin(kind[ids], (7, 8))]], zone)
        f = dict(name=name, at=[float(v) for v in c], ring=float(r), turn=float(np.radians(TURN[name])))
        if name in LONG:
            out.append(long_deck(f))
            continue
        local, _ = into(f)
        here = shapely.Point(c)
        flat = [local(lots[k]) for k in ptree.query(here, predicate="dwithin", distance=75) if lots[k].area > 300 and here.distance(lots[k].centroid) < 90]
        lots_of, loops, half = [], [], []
        for s in (-1, 1):
            v = [q for q in flat if q.centroid.x * s > 12 and q.centroid.y > 28 and q.bounds[3] < 92 and q.area > 900]
            x = sorted((s * 15, s * 62))
            lots_of.append(max(v, key=lambda q: q.area) if v else shapely.box(x[0], 28, x[1], 73))
            # The car parks are drawn roughly: the lane beside the ramp is 6 to 7.5 m wide.
            half.append(float(np.clip(min(abs(v) for v in lots_of[-1].bounds[::2]), 13, 14.4)))
            v = [q for q in flat if q.centroid.x * s > 12 and q.centroid.y < -12 and q.area > 300]
            x = sorted((s * 24, s * 50))
            loops.append(min(v, key=lambda q: q.distance(shapely.Point(0, 0))) if v else shapely.box(x[0], -54, x[1], -24))
        # Where the mapped roads cross lines of constant z: x, how steeply, which road.
        c = shapely.get_coordinates([local(q) for q in lines[ids]])
        n = shapely.get_num_points(lines[ids])
        own = np.repeat(ids, n)
        a, b, own = c[:-1], c[1:], own[:-1]
        ok = np.ones(len(a), bool)
        ok[np.cumsum(n)[:-1] - 1] = False
        a, b, own = a[ok], b[ok], own[ok]

        def cross(v):
            hit = (a[:, 1] <= v) != (b[:, 1] <= v)
            d = b[hit] - a[hit]
            lean = d[:, 0] / d[:, 1]
            u = a[hit, 0] + lean * (v - a[hit, 1])
            keep = (np.abs(lean) < 2) & (np.abs(u) < 34) & (kind[own[hit]] >= 7) & (kind[own[hit]] <= 8)
            return u[keep], lean[keep], own[hit][keep]

        rows = np.arange(44, 116, 0.5)
        middle = 24
        x, l, _ = cross(rows[middle])
        first = [m for m in np.argsort(x) if abs(x[m]) < 20]
        assert len(first) == 4, f"{name}: {len(first)} lanes beside the ramp"
        track, roads = np.full((len(rows), 4), np.nan), set()
        for step in (-1, 1):
            at, tilt, going = x[first].copy(), l[first].copy(), np.ones(4, bool)
            for k in range(middle, -1 if step < 0 else len(rows), step):
                u, lean, i = cross(rows[k])
                for j in np.flatnonzero(going):
                    guess = at[j] + tilt[j] * 0.5 * step * (k != middle)
                    m = np.abs(u - guess).argmin() if len(u) else 0
                    if not len(u) or abs(u[m] - guess) > 1.4:
                        going[j] = False
                        continue
                    at[j], tilt[j], track[k, j] = u[m], lean[m], u[m]
                    roads.add(int(i[m]))
                for j in range(3):  # two lanes that have become one
                    if going[j] and going[j + 1] and abs(at[j] - at[j + 1]) < 0.4:
                        going[j] = going[j + 1] = False
        f["roads"] = sorted(roads)
        ends = [float(rows[np.flatnonzero(~np.isnan(track[:, j]))[-1]]) for j in range(4)]
        f["ramps"] = sorted({int(i[np.abs(u - track[k, j]).argmin()]) for k in range(middle, len(rows)) for u, _, i in [cross(rows[k])] for j in (1, 2) if len(u) and rows[k] < ends[j] - 6})
        # Streets across the way in and in front of the halls; the stubs into the halls are none.
        level = (np.abs(b[:, 1] - a[:, 1]) < 0.7 * np.abs(b[:, 0] - a[:, 0])) & (shapely.length(lines[own]) > 14)

        def street(x0, x1, beyond):
            """Near edge between two places along x of the first street that lies `beyond` a line."""
            near = 200.0
            far = level & (np.minimum(a[:, 1], b[:, 1]) > beyond)
            for p, q, i in zip(a[far], b[far], own[far]):
                for x in np.linspace(x0, x1, 9):
                    if min(p[0], q[0]) <= x <= max(p[0], q[0]):
                        near = min(near, p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]) - wide[i] / 2)
            return near

        edge = street(-half[0], half[1], 66)
        halls, edge_of = [], outline(name)
        for q, s, h in zip(lots_of, (-1, 1), half):
            v = (a + b)[:, 1] / 2
            u = (a + b)[:, 0] / 2
            last = v[level & (kind[own] >= 7) & (u * s > h + 6) & (u * s < 60) & (v > 50) & (v < 70)].max(initial=60)  # lane before the last row of bays
            side = shapely.intersection(edge_of, shapely.box(min(0, s * 90), 40, max(0, s * 90), 90))
            outer, front = max(abs(v) for v in side.bounds[::2]), side.bounds[3]
            halls.append(shapely.box(min(s * h, s * outer), 26, max(s * h, s * outer), min(front, street(s * h, s * outer, last + 5) - 2.5)))
        front = max(q.bounds[3] for q in halls)
        # The ramp ends before the street, with room for its lanes to swing out to where they meet.
        f["foot"] = float(np.clip(min(np.clip(front, 68, 84), edge - FAR - 0.5, max(min(ends) - 11, 68)), 62, 84))
        f["end"] = max(f["foot"] + FAR, front + 1)
        # A street right in front takes up all four lanes at once.
        if edge < f["end"] + 3:
            ahead = street(-4, 4, 66)
            f["end"], f["open"] = float(ahead if ahead < edge + 1.5 else edge), True
        # The lane between the bays of each hall that runs beside the ramp.
        aisles = [[abs(u) for v in range(36, 57) for u, l, _ in zip(*cross(v)) if 17 < u * s < 36 and abs(l) < 0.35] for s in (-1, 1)]
        aisles = [float(np.clip(np.median(v) if v else h + 9, h + 8.6, h + 12.5)) for v, h in zip(aisles, half)]
        # Two ways into each hall from the lane below: short stubs on the map.
        gates = []
        stub = (np.abs(b[:, 1] - a[:, 1]) < 0.5 * np.abs(b[:, 0] - a[:, 0])) & (shapely.length(lines[own]) < 14)
        for s, h, q in zip((-1, 1), half, halls):
            u, v = (a + b).T / 2
            v = np.sort(v[stub & (u * s > 8) & (u * s < h + 8) & (v > 38) & (v < 72)])
            last = min(shapely.intersection(q, shapely.LineString([(s * (h + 0.1), 0), (s * (h + 0.1), 130)])).bounds[3], f["foot"] - 2) - 4.6
            first = float(np.clip(v[0] if len(v) else 48, 44, 50))
            gates.append([first, float(np.clip(v[-1] if len(v) > 1 else 65, first + 9, last))])
        f.update(half=half, halls=halls, loops=loops, aisles=aisles, gates=gates)
        aim = np.array([-(WAY + half[0]) / 2, -3, 3, (WAY + half[1]) / 2])
        shift = np.zeros_like(track)
        for j in range(4):
            seen = ~np.isnan(track[:, j])
            track[:, j] = np.interp(rows, rows[seen], track[seen, j])
            last = min(ends[j], f["foot"] + SPLAY)
            t = np.clip((rows - f["foot"] - 3) / max(last - f["foot"] - 3, 1), 0, 1)
            shift[:, j] = (aim[j] - track[:, j]) * (1 - t * t * (3 - 2 * t)) * np.clip((rows - 44) / 8, 0, 1)
        f["ends"] = ends
        f["tracks"] = dict(rows=rows, at=track, shift=shift)
        out.append(f)
    return out


def bend(f, xy):
    """Move points in the forecourt of one deck so that its mapped lanes meet the lanes of the model."""
    c, (lx, lz) = np.array(f["at"]), axes(f["turn"])
    d = xy[:, :2] - c
    u, v = d @ lx, d @ lz
    rows, at, shift = (np.array(f["tracks"][k]) for k in ("rows", "at", "shift"))
    out = xy.copy()
    for k in np.flatnonzero((v > rows[0]) & (v < rows[-1]) & (np.abs(u) < 45)):
        x, by = ([np.interp(v[k], rows, q[:, j]) for j in range(4)] for q in (at, shift))
        x, by = np.array(x), np.array(by)
        for j in range(1, 4):  # lanes that have met move as one
            x[j] = max(x[j], x[j - 1] + 1e-3)
        out[k, :2] += lx * np.interp(u[k], [x[0] - 9, *x, x[3] + 9], [0, *by, 0])
    return out


_frames = None


def known():
    """The frames that roads.py measured last."""
    global _frames
    if _frames is None:
        _frames = pickle.load(open(CACHE / "deck_frames.pkl", "rb"))
    return _frames


def settle(g):
    """Mapped shapes (or an array of points) as they lie once the ways in are bent."""
    points = isinstance(g, np.ndarray) and g.dtype != object
    g = g.copy()
    for f in known():
        if points:
            near = np.hypot(*(g[:, :2] - f["at"]).T) < 130
            g[near] = bend(f, g[near])
        else:
            near = np.flatnonzero(shapely.dwithin(g, shapely.Point(f["at"]), 122))
            g[near] = shapely.transform(g[near], lambda p: bend(f, p))
    return g


def lanes_beyond(f, last=None):
    """The middle lines of the four lanes from the foot of a ramp to the street, in map metres."""
    t = f["tracks"]
    rows, x = np.array(t["rows"]), np.array(t["at"]) + np.array(t["shift"])
    out = []
    for j in range(4):
        k = (rows >= f["foot"] - 1) & (rows <= min(f["ends"][j], last or 200))
        out.append(shapely.LineString(np.column_stack([x[k, j], rows[k]])))
    return into(f)[1](shapely.MultiLineString(out))


def landings():
    """Where the streets have to lie level because the lanes of a deck run into them."""
    return shapely.union_all([into(f)[1](shapely.box(-18, 44, 18, max(f["ends"]) + 4)) for f in known()])


def forecourts():
    """The ground between the ramps and the street, with the islands that part their lanes."""
    g = shapely.union_all([shapely.convex_hull(lanes_beyond(f)).buffer(4) for f in known()])
    shapely.prepare(g)
    return g


def mouths():
    """The lanes of all ways in, a few cars' lengths out from the paving of the model."""
    g = shapely.union_all([lanes_beyond(f, f["end"] + 14).buffer(4.5) for f in known()])
    shapely.prepare(g)
    return g


def curved(c, d, t, before, after):
    """Points at distances t along a line, rounded through its vertices c without swinging out of long straights."""
    if before is None:
        before = 2 * c[0] - c[1]
    if after is None:
        after = 2 * c[-1] - c[-2]
    p = np.vstack([before, c, after])
    k = np.clip(np.searchsorted(d, t, "right") - 1, 0, len(c) - 2)
    a, b, e, f = p[k], p[k + 1], p[k + 2], p[k + 3]
    far = lambda u, v: np.maximum(np.sqrt(np.hypot(*(v - u).T)), 1e-3)[:, None]
    t1 = far(a, b)
    t2 = t1 + far(b, e)
    t3 = t2 + far(e, f)
    x = t1 + (t2 - t1) * ((t - d[k]) / (d[k + 1] - d[k]))[:, None]
    u, v, w = a + (b - a) * x / t1, b + (e - b) * (x - t1) / (t2 - t1), e + (f - e) * (x - t2) / (t3 - t2)
    u, v = u + (v - u) * x / t2, v + (w - v) * (x - t1) / (t3 - t1)
    return u + (v - u) * (x - t1) / (t2 - t1)


def approach(seg, paved):
    """Lead the lanes of every way in to those of the model; `seg` are the roads of roads.py."""
    global _frames
    lines = np.array([s["line"] for s in seg])
    kind = np.array([s["kind"] for s in seg])
    here = np.flatnonzero((kind <= 8) & shapely.intersects(lines, shapely.union_all(list(zones().values())).buffer(150)))
    _frames = frames(lines[here], np.array([paved(seg[i]) for i in here]), kind[here])
    for f in _frames:
        f["roads"], f["ramps"] = ([int(here[i]) for i in f[k]] for k in ("roads", "ramps"))
        for i in f["roads"]:  # one lane each, wherever the map does not count more
            s = seg[i]
            if s["oneway"] and s["lanes"][4] < lanes.SPLIT:
                s.update(lanes=(1, 0, (), (), s["lanes"][4]), set=SINGLE if i in f["ramps"] else 5.5)
            s["keep"] = True  # drawn as it is, see roads.py
    pickle.dump(_frames, open(CACHE / "deck_frames.pkl", "wb"))
    moved = 0
    for f in _frames:
        zone = into(f)[1](shapely.box(-45, 44, 45, f["foot"] + SPLAY))
        # Vertices next to both ends of every lane, so that curves run on from piece to piece.
        tips = [(i, e, shapely.get_coordinates(lines[i])[[0, 1] if e == 0 else [-1, -2]]) for i in f["roads"] for e in (0, 1)]
        for i in np.flatnonzero((kind <= 12) & shapely.intersects(lines, zone)):
            s, L, lane = seg[i], seg[i]["line"].length, i in f["roads"]
            c = shapely.get_coordinates(s["line"])
            d = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
            tied = np.array([v for _, v in s["con"]] + [v for q in s["levels"] + s["tunnels"] for v in q[:2]] or [0.0]) * L
            t = np.unique(np.r_[d, tied, np.arange(0, L, 1.5)])
            t = t[np.r_[True, np.diff(t) > 1e-6]]
            p = curved(c, d, t, *(next((v[1] for j, _, v in tips if j != i and np.hypot(*(v[0] - at)) < 0.05), None) for at in (c[0], c[-1]))) if lane \
                else np.column_stack([np.interp(t, d, c[:, 0]), np.interp(t, d, c[:, 1])])
            q = bend(f, p)
            if not lane and np.abs(p - q).max() < 0.02:
                continue
            e = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))] / np.hypot(*np.diff(q, axis=0).T).sum()
            to = lambda v: float(np.interp(v * L, t, e))
            keep = shapely.get_coordinates(shapely.simplify(shapely.linestrings(q), 0.03))
            s.update(line=shapely.linestrings(keep), con=[(k, to(v)) for k, v in s["con"]], levels=[(to(a), to(b), v) for a, b, v in s["levels"]],
                     tunnels=[(to(a), to(b)) for a, b in s["tunnels"]])
            moved += 1
    print("roads led to the decks of the lakes", moved)


def zones():
    """Outlines of the clusters by letter."""
    out = {}
    for r, g in zip(*load("land_use", ["names", "geometry"])):
        n = english(r["names"]) or ""
        if n.startswith("JLT Cluster ") and n[-1] in CLUSTERS:
            out[n[-1]] = g
    return out


def plan():
    R = np.load(CACHE / "roads2.npz")
    pts, start, kind = R["pts"], R["start"], R["kind"].astype(int)
    lines = shapely.linestrings(pts[:, :2], indices=np.repeat(np.arange(len(kind)), np.diff(start)))
    ltree = shapely.STRtree(lines)
    br, bg = load("building", ["id", "names", "geometry"])
    gone = np.array([facts.LOOK.get(r["id"][:8], {}).get("remove", False) for r in br])  # roofs over bays, taken for houses
    height = np.load(CACHE / "heights.npz")["height"]
    gone &= ~((shapely.area(bg) > 400) & (height > 60))  # towers that have a model of their own still stand here
    bg[gone] = shapely.Point(X0, Y0)
    btree = shapely.STRtree(bg)
    wg = load("water", ["geometry"])[1]
    wtree = shapely.STRtree(wg)
    decks = []
    for f in known():
        name, c, turn, r, half, foot, halls, loops = (f[k] for k in ("name", "at", "turn", "ring", "half", "foot", "halls", "loops"))
        c, (lx, lz), (local, world), here = np.array(c), axes(turn), into(f), shapely.Point(c)
        near = here.buffer(150)
        towers = [k for k in btree.query(here, predicate="dwithin", distance=62) if (bg[k].area > 680 or height[k] > 60 and bg[k].area > 400)
                  and here.distance(bg[k].centroid) < 75]
        body = [local(big(bg[k])) for k in towers]
        g, disc = outline(name), shapely.Point(0, 0).buffer(r + 5)
        long, plan_of = name in LONG, plans()["clusters"][name]
        for side in plan_of.get("plots", []):  # building plots that lie open, a storey below the deck
            g = shapely.difference(g, shapely.box(27, -22, 90, 21) if side == "right" else shapely.box(-90, -22, -27, 21))
        roads = [lines[i].buffer(R["width"][i].max() / 2 + 1.2) for i in ltree.query(near, predicate="intersects") if kind[i] <= 6]
        g = shapely.difference(g, local(shapely.union_all([*roads, *[q.buffer(1.5) for q in wg[wtree.query(near)]]])))
        others = [local(bg[k]).buffer(1.5) for k in btree.query(near) if height[k] > 14 and k not in towers]
        g = shapely.difference(big(g), shapely.union_all(others))
        g = big(g)
        # The halls keep their straight fronts and stand right beside the lanes; buildings of the map at their outer sides stay.
        solid = [local(bg[k]).buffer(1.2, join_style="mitre") for k in btree.query(near) if k not in towers]
        solid = shapely.union_all([q for q in solid if any(q.intersects(h) and abs(q.centroid.x) > max(map(abs, h.bounds[::2])) - 8 for h in halls)] or [shapely.Point()])
        halls = [beside(h, solid) for h in halls]
        # Nor do they run into the shops that stand in front of some of them.
        for k in btree.query(near):
            q = local(bg[k])
            for j, h in enumerate(halls):
                if k not in towers and q.centroid.y > 66 and q.area > 100 and shapely.dwithin(q, h, 1.5):
                    halls[j] = shapely.intersection(h, shapely.box(-90, 0, 90, q.bounds[1] - 1.5))
        end = f["end"]
        if f.get("open"):  # right up to the street, whose width is known by now
            on = lambda v: all(any(q.distance(lines[i]) < R["width"][i].mean() / 2 for i in ltree.query(q, predicate="dwithin", distance=12) if kind[i] <= 8)
                               for q in world(shapely.MultiPoint([(u, v) for u in (-3, 0, 3)])).geoms)
            # Where the lanes turn off before they meet it, they take over right after the foot.
            end = next((v for v in np.arange(end - 1, end + 4, 0.1) if on(v)), foot + FAR) + 0.6
        slot = shapely.box(-half[0], LONG.get(name, RAMP), half[1], foot + 30)
        if not long:  # the halls end where the street leaves them room
            keep = shapely.union_all([shapely.box(-90, -200, 90, 30), *halls])
            g = shapely.union_all([shapely.intersection(g, keep), *halls], grid_size=0.01)
        g = shapely.remove_repeated_points(big(shapely.difference(shapely.Polygon(big(g).exterior), slot)).simplify(0.3), 0.2)
        ramp = shapely.box(-half[0], LONG.get(name, RAMP) - 0.5, half[1], end)
        region = world(shapely.union_all([shapely.Polygon(g.exterior), ramp]))
        blocked = shapely.union_all([local(bg[k]).buffer(0.6) for k in btree.query(near)])
        walls = podiums(name, g, body, shapely.union_all([disc, *halls]) if not long else disc)
        blocked = shapely.union_all([blocked, *[q.buffer(0.3) for _, q, _ in walls]])
        room = g.buffer(-0.7, join_style="mitre")
        bays, roofed = [], []
        for s, h, q, a, own in zip((-1, 1), half, halls, f["aisles"], plan_of["roofs"]):
            for x, z, t, k in bay_rows(name, s, h, max(abs(v) for v in q.bounds[::2]), q.bounds[3], a):
                m = 1.25, 2.5
                if t in (90, 270):
                    m = m[::-1]
                box = shapely.box(x - m[0], z - m[1], x + m[0], z + m[1])
                if room.contains(box.buffer(-0.05)) and not shapely.intersects(blocked, box.buffer(-0.15)):
                    bays.append((round(float(x), 2), round(float(z), 2), t))
                    roofed.append((2 if "w" in own else 1) if k in own else 0)
        inside = g.buffer(-3.7, join_style="mitre")
        loops = [shapely.box(*shapely.intersection(q.envelope, inside).bounds) if q.intersects(inside) else q for q in loops]
        rear = [v for q in loops for v in lakeside(q, blocked, inside.buffer(0.9), r)]
        rnd = lambda q: [round(float(v), 1) for v in q]
        # Whether each kerbed strip beside the lanes, from left to right, runs on where the map's own streets begin.
        beyond = world(shapely.MultiPoint([(u, end + 1) for u in (0.5 - half[0], -6.6, 0, 6.6, half[1] - 0.5)])).geoms
        runs = [not any(kind[i] <= 8 and q.distance(lines[i]) < R["width"][i].mean() / 2 + 0.3 for i in ltree.query(q, predicate="dwithin", distance=12)) for q in beyond]
        # The street below is not quite level: how it rises along x and z, measured
        # from the middle, as a plane that nowhere dips under the terrain.
        spots = np.array([(u, v) for u in range(-60, 61, 6) for v in np.arange(RAMP, end + 1, 4.0)])
        rise = terrain_at(c + spots[:, :1] * lx + spots[:, 1:] * lz) - terrain_at(c)
        plane = np.column_stack([spots, np.ones(len(spots))])
        fit = np.linalg.lstsq(plane, rise, rcond=None)[0]
        fit[2] += max((rise - plane @ fit).max(), 0)
        solid = shapely.union_all([*(local(bg[k]) for k in btree.query(near) if k not in towers), *(local(shapely.buffer(q, 5)) for q in wg[wtree.query(near)]),
                                   *(local(lines[i].buffer(R["width"][i].max() / 2 + 0.6)) for i in ltree.query(near, predicate="intersects") if kind[i] <= 8)])
        chains = lakefront(g, solid)
        sides = []  # shop fronts on the deck: the podium walls that no tower, rim or slope is close to
        for i, q, high in walls:
            e = np.array(shapely.geometry.polygon.orient(q, 1).exterior.coords)
            for a, b in zip(e[:-1], e[1:]):
                l = np.hypot(*(b - a))
                out = np.array([b[1] - a[1], a[0] - b[0]]) / max(l, 1e-6)
                spot = shapely.Point((a + b) / 2 + out * 1.6)
                if l > 5 and g.buffer(-1.2).contains(spot) and not any(t.distance(spot) < 1.4 for t in body):
                    sides.append(np.array([a, b]))
        pieces = [(q[i:i + 2], 0.0) for q in chains for i in range(len(q) - 1)]
        names = fill([*pieces, *((q, 3.0) for q in sides)], world)
        shops, k = [], 0
        for q in chains:
            shops.append(dict(line=rnd(q.ravel()), tenants=names[k:k + len(q) - 1]))
            k += len(q) - 1
        fronts = [dict(wall=rnd(q.ravel()), tenants=v) for q, v in zip(sides, names[k:])]
        decks.append(dict(
            name=name, region=region, x=round(c[0] - X0, 1), z=round(TOP - c[1], 1), turn=round(turn, 4), ring=round(r, 1),
            half=rnd(half), foot=round(foot, 1), end=round(float(end), 1), runs=runs, aisles=rnd(f["aisles"]), gates=[rnd(q) for q in f["gates"]], rise=[round(float(v), 5) for v in fit], edge=rnd(np.array(g.exterior.coords)[:-1].ravel()),
            bays=[v for b in bays for v in b], halls=[rnd(q.bounds) for q in halls], lots=[rnd(q.bounds) for q in loops], shops=shops, fronts=fronts, roofed=roofed,
            podiums=[dict(at=i, high=high, ring=rnd(np.array(q.exterior.coords)[:-1].ravel())) for i, q, high in walls], stairs=plan_of["stairs"],
            look={k: plan_of[k] for k in ("wall", "base", "names", "arabic", "rear")}, **({"ramp": LONG[name], "mouths": MOUTHS[name]} if long else {}), rear=[v for b in rear for v in b],
            towers=[dict(name=english(br[k]["names"]) or "", box=rnd(q.bounds)) for k, q in zip(towers, body)]))
    return decks


PALM, TREE, SHRUB, BALL, HEDGE, BLOSSOM = 1, 0, 13, 44, 45, 46


def planting(found):
    """Hedges, palms and bushes along the foot of the decks: [x, y, kind, turn, size]."""
    out = []
    for d in found:
        cx, cy, c, s = d["x"] + X0, TOP - d["z"], np.cos(d["turn"]), np.sin(d["turn"])
        put = lambda u, v, kind, turn=0.0, size=1.0: out.append((cx + u * c + v * s, cy + u * s - v * c, kind, d["turn"] + turn, size))
        for x0, _, x1, z1 in d["halls"]:
            for k, u in enumerate(np.arange(x0 + 2, x1 - 1, 2.0)):
                put(u, z1 + 2.6, HEDGE, 0, 0.8)
                if k % 5 == 2:
                    put(u, z1 + 4.6, TREE if k % 10 == 2 else PALM, k * 1.7, 0.8 + k % 3 * 0.12)
        e = np.array(d["edge"]).reshape(-1, 2)
        side = np.sign(sum(a[0] * b[1] - a[1] * b[0] for a, b in zip(e, np.roll(e, -1, 0))))
        walked = 0
        for a, b in zip(e, np.roll(e, -1, 0)):
            t = b - a
            l = np.hypot(*t)
            if l < 4 or (a[1] + b[1]) / 2 > 33:
                continue
            t /= l
            n = np.array([t[1], -t[0]]) * side
            mid = (a + b) / 2
            if any(min(np.hypot(*(mid - (p + q) / 2)) for p, q in zip(w[:-1], w[1:])) < 0.3 for w in (np.array(w["line"]).reshape(-1, 2) for w in d["shops"])):
                # Tubs and trees in front of the shops, out of the way of their doors.
                for k, m in enumerate(np.arange(3, l - 1, 6.0)):
                    put(*(a + t * m + n * 4.6), (BALL, SHRUB, TREE, BALL, BLOSSOM)[k % 5], k, 0.8)
                continue
            for m in np.arange(1.2, l - 1, 2.0):
                walked += 1
                if walked % 23 < 13:
                    put(*(a + t * m + n * 1.5), HEDGE, np.arctan2(-t[1], t[0]), 0.75)
                if walked % 4 == 0:
                    kind = (PALM, SHRUB, BLOSSOM, PALM, BALL)[walked // 4 % 5]
                    put(*(a + t * m + n * (3.2 if kind != PALM else 3.8)), kind, walked, 0.85 + walked % 3 * 0.1)
    # The strips in front of the McDonald's of Cluster M.
    at, front, right = np.array([-13616, -14719]), np.array([0.766, -0.643]), np.array([0.643, 0.766])
    for f in (18.5, 27.5):
        for r in np.arange(-22, 24, 2.0):
            out.append((*(at + front * f + right * r), HEDGE, np.arctan2(right[1], right[0]), 0.85))
    for r, f, kind in ((-15, 6, PALM), (-19, 9, PALM), (-17, 1, PALM), (-13, 23, BALL), (-4, 23.5, SHRUB), (4, 22.5, SHRUB), (13, 23, BLOSSOM),
                       (20, 23.5, PALM), (-22, 23, TREE)):
        out.append((*(at + front * f + right * r), kind, r, 1.0))
    return np.array(out)


def lakeside(lot, blocked, deck, ring):
    """Bays of a car park behind the ring: a one-way loop with cars outside it and one row inside."""
    x0, z0, x1, z1 = lot.bounds
    s = np.sign(x0 + x1)
    near, far = sorted((abs(x0), abs(x1)))
    far = min(far, near + 32)
    z0 = max(z0, z1 - 34)
    way_in = shapely.LineString([(s * ring * 0.7, -ring * 0.7), (s * (near + 8), z1 - 2.5), (s * (near + 8), z1 - 8)]).buffer(3.3)
    room = shapely.intersection(shapely.box(min(s * near, s * far) - 0.3, z0 - 0.3, max(s * near, s * far) + 0.3, z1 + 0.3), deck.buffer(-0.9))
    taken = shapely.union_all([blocked, way_in, shapely.Point(0, 0).buffer(ring + 6)])
    out = []

    def row(a, b, n):
        """Bays from a to b whose open ends lie on that line; n is where the noses point."""
        nonlocal taken
        a, b, n = np.array(a, float), np.array(b, float), np.array(n, float)
        l = np.hypot(*(b - a))
        if l < 5:
            return
        u, found = (b - a) / l, []
        for m in np.arange((l % 2.5) / 2 + 1.25, l, 2.5):
            p = a + u * m + n * 2.5
            q = shapely.Polygon([p - u * 1.25 - n * 2.5, p + u * 1.25 - n * 2.5, p + u * 1.25 + n * 2.5, p - u * 1.25 + n * 2.5])
            if room.contains(q) and not shapely.intersects(taken, q.buffer(-0.12, join_style="mitre")):
                found.append((q, p))
        if len(found) > 1:
            taken = shapely.union_all([taken, *[q for q, _ in found]])
            out.extend((round(float(p[0]), 2), round(float(p[1]), 2), int(round(np.degrees(np.arctan2(n[0], n[1])))) % 360) for _, p in found)

    row((s * (near + 5.2), z0 + 5.2), (s * (far - 5.2), z0 + 5.2), (0, -1))  # along the railing by the water
    row((s * (far - 5.2), z0 + 5.4), (s * (far - 5.2), z1), (s, 0))
    row((s * (near + 5.2), z0 + 5.4), (s * (near + 5.2), z1), (-s, 0))
    middle = (near + far) / 2
    deep = far - near - 10.4 - 11
    if deep >= 10:
        row((s * middle, z0 + 11), (s * middle, z1 - 5.8), (s, 0))
        row((s * middle, z0 + 11), (s * middle, z1 - 5.8), (-s, 0))
    elif deep > 3.5:
        row((s * (middle - 2.5), z0 + 11), (s * (middle - 2.5), z1 - 5.8), (s, 0))
    return out


def grounds(cover, shapes):
    """Paved land around the decks with strips of lawn along its streets, and what grows there."""
    near = shapely.buffer(cover, 135, quad_segs=3).buffer(-25, quad_segs=3)
    roads = np.load(CACHE / "roads2.npz")
    start, xy = roads["start"], roads["pts"]
    flat = (roads["kind"] <= 8) & (np.maximum.reduceat(np.abs(xy[:, 2]), start[:-1]) < 0.5)
    lines = shapely.linestrings(xy[:, :2], indices=np.repeat(np.arange(len(start) - 1), np.diff(start)))
    here = np.flatnonzero(flat & shapely.dwithin(near, lines, 30))
    wide = roads["width"].mean(1)[here] / 2
    street = roads["kind"][here] <= 7  # every street, not the lanes of car parks
    fast = roads["kind"][here] <= 3
    near = shapely.difference(near, shapely.union_all(shapely.buffer(lines[here][fast], wide[fast] + 0.3)))
    drive = shapely.union_all(shapely.buffer(lines[here], wide))
    built = load("building", ["geometry"])[1]
    built = shapely.union_all(built[shapely.intersects(near, built)])
    rows, ig = load("infrastructure", ["class", "geometry"])
    lot = [q for r, q in zip(rows, ig) if r["class"] == "parking" and q.geom_type.endswith("Polygon") and shapely.intersects(near, q)]
    water = load("water", ["class", "geometry"])[1]
    water = shapely.union_all([q for q in water[shapely.intersects(near, water)] if q.geom_type.endswith("Polygon")])
    near = shapely.union_all([q for q in shapely.get_parts(near) if shapely.intersects(q, cover)])
    paved = shapely.difference(near, shapely.union(water, cover))
    taken = shapely.union_all([drive.buffer(4.4), cover.buffer(5.5), built.buffer(3), water.buffer(3), *[q.buffer(1.5) for q in lot]])
    verge = shapely.union_all(shapely.buffer(lines[here][street], wide[street] + 9.6))
    lawn = shapely.intersection(shapely.difference(verge, taken), near).buffer(-0.9).buffer(0.9)
    lawn = shapely.union_all([q for q in shapely.get_parts(lawn) if q.area > 70])
    plants = []
    shapely.prepare(lawn)
    # A hedge along the far side of each lawn, trees and palms in the grass.
    for ring in shapely.get_parts(shapely.boundary(verge.buffer(-0.7))):
        c = shapely.get_coordinates(shapely.line_interpolate_point(ring, np.arange(1, ring.length, 2.0)))
        if len(c) < 8:
            continue
        t = np.roll(c, -1, 0) - c
        ok = shapely.contains_xy(lawn, c)
        for k in np.flatnonzero(ok):
            if k % 40 < 31 and np.hypot(*t[k]) > 1.5:
                plants.append((*c[k], HEDGE, np.arctan2(t[k][1], t[k][0]), 0.8))
    for ring in shapely.get_parts(shapely.boundary(verge.buffer(-3.2))):
        c = shapely.get_coordinates(shapely.line_interpolate_point(ring, np.arange(4, ring.length, 11.0)))
        for k in np.flatnonzero(shapely.contains_xy(lawn, c)):
            plants.append((*c[k], (PALM, TREE, PALM, BLOSSOM, TREE, SHRUB)[k % 6], k * 1.7, 0.85 + k % 4 * 0.1))
    # The promenade round the lakes; its edge and railing come from quays.py.
    blocked = shapely.union_all([cover.buffer(9.5), built.buffer(4), drive.buffer(1.5)])
    promenade = shapely.intersection(paved, shapely.union(water.buffer(24), cover.buffer(9)))
    promenade = shapely.difference(promenade, shapely.union_all([drive.buffer(2.5), *lot])).buffer(-0.8).buffer(0.8)
    # Beds between the shops and the water: hedges on both sides, trees and palms between them, gaps to walk through.
    lines_ = [shapely.boundary(water.buffer(r)) for r in (6.4, 8.2, 10.0)]
    beds = []
    shapely.prepare([near, blocked])
    for ring in shapely.get_parts(lines_[1]):
        start = 3.0
        while start < ring.length - 9:
            # The longest bed that fits here, or a step further.
            for long, deep in ((26, 2.5), (14, 2.5), (9, 1.6)):
                bed = substring(ring, start, min(start + long, ring.length)).buffer(deep)
                if shapely.contains(near, bed) and not shapely.intersects(blocked, bed):
                    break
            else:
                start += 4
                continue
            beds.append(bed)
            for k, m in enumerate(np.arange(start + 2, start + long - 0.5, 4.6)):
                p = ring.interpolate(m)
                plants.append((p.x, p.y, (PALM, TREE, PALM, SHRUB, PALM, BLOSSOM)[k % 6], m * 1.3, 0.9 + k % 3 * 0.12))
            start += long + 8
    beds = shapely.union_all(beds)
    shapely.prepare(beds)
    for ring in shapely.get_parts([lines_[0], lines_[2]]):
        c = shapely.get_coordinates(shapely.line_interpolate_point(ring, np.arange(1, ring.length, 2.0)))
        t = np.roll(c, -1, 0) - c
        plants += [(*c[k], HEDGE, np.arctan2(t[k][1], t[k][0]), 0.7) for k in np.flatnonzero(shapely.contains_xy(beds, c)) if np.hypot(*t[k]) > 1.5]
    shapes += [(19, paved), (20, promenade), (1, lawn), (1, beds), (-18, shapely.boundary(beds))]
    return plants


_region = None


def region():
    """Everything the decks and their ramps cover, in map metres."""
    global _region
    if _region is None:
        store = CACHE / "decks.json"
        _region = shapely.from_geojson(store.read_text())
        shapely.prepare(_region)
    return _region


def outside(line):
    """The parts of a level path [x, y, z, ...] that no deck covers."""
    r = region()
    if not shapely.intersects(r, shapely.linestrings(line[:, :2])):
        return [line]
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(line[:, :2], axis=0).T))]
    t = np.unique(np.r_[s, np.arange(0, s[-1], 0.5)])
    p = np.column_stack([np.interp(t, s, line[:, k]) for k in range(line.shape[1])])
    free = ~shapely.contains_xy(r, p[:, :2])
    own = np.isin(t, s)
    out = []
    for g in np.split(np.arange(len(p)), np.flatnonzero(np.diff(free)) + 1):
        if free[g[0]] and t[g[-1]] - t[g[0]] > 0.8:
            out.append(p[g[own[g] | (g == g[0]) | (g == g[-1])]])
    return out


if __name__ == "__main__":
    found = plan()
    cover = shapely.union_all([d.pop("region") for d in found])
    (CACHE / "decks.json").write_text(shapely.to_geojson(cover))
    shapes = []
    plants = grounds(cover, shapes)
    np.save(CACHE / "deck_plants.npy", np.vstack([planting(found), plants]))
    (CACHE / "deck_grounds.json").write_text(json.dumps([(kind, shapely.to_wkt(q, 2)) for kind, q in shapes]))
    target = PUBLIC.parents[1] / "src/features/games/dubai-drive/deck-data.ts"
    target.write_text("// Written by scripts/dubai-map/decks.py from the map; metres.\n"
                      f"export const deckData = {json.dumps(found)} as const;\n")
    for d in found:
        print(d["name"], len(d["bays"]) // 3, "+", len(d["rear"]) // 3, "bays,", sum(len(t) // 2 for w in d["shops"] for t in w["tenants"]), "shops", "turn", round(np.degrees(d["turn"])), "ring", d["ring"], "half", d["half"], "foot", d["foot"], "end", d["end"], [t["name"] for t in d["towers"]])
    if len(sys.argv) > 1:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        fig, ax = plt.subplots(5, 5, figsize=(25, 26))
        for a, d in zip(ax.ravel(), found):
            e = np.array(d["edge"]).reshape(-1, 2)
            a.fill(*e.T, fc="#eee", ec="k")
            for q, col in [*((q, "b") for q in d["halls"]), *((q, "g") for q in d["lots"]), *((t["box"], "r") for t in d["towers"])]:
                a.plot([q[0], q[2], q[2], q[0], q[0]], [q[1], q[1], q[3], q[3], q[1]], col)
            for x, z, t in np.array(d["bays"] + d["rear"]).reshape(-1, 3):
                t = np.radians(t)
                u, n = np.array([np.cos(t), -np.sin(t)]) * 1.25, np.array([np.sin(t), np.cos(t)]) * 2.5
                a.add_patch(plt.Polygon([(x, z) - u - n, (x, z) + u - n, (x, z) + u + n, (x, z) - u + n], fc="#e99", ec="w", lw=0.4))
            a.add_patch(plt.Circle((0, 0), d["ring"], fill=False))
            for q in d["podiums"]:
                a.fill(*np.array(q["ring"]).reshape(-1, 2).T, fc="#fc8", ec="k", lw=0.5)
            for w in d["shops"]:
                a.plot(*np.array(w["line"]).reshape(-1, 2).T, "c-", lw=3)
            a.plot([-d["half"][0], -d["half"][0], d["half"][1], d["half"][1]], [RAMP, d["foot"], d["foot"], RAMP], "m")
            a.set_aspect("equal"); a.set_title(d["name"]); a.set_xlim(-100, 100); a.set_ylim(130, -100); a.grid(alpha=0.3)
        plt.tight_layout()
        plt.savefig(sys.argv[1], dpi=50)
