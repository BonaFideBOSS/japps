"""How a building sits on its plot: doubled outlines, asphalt below it, the sun behind it and its street side."""
import collections

import numpy as np
import shapely

from common import *


def streets(top, bottom=0):
    """Centre lines of streets up to a road class, with their widths."""
    R = np.load(CACHE / "roads2.npz")
    start = R["start"]
    line = shapely.linestrings(R["pts"][:, :2], indices=np.repeat(np.arange(len(start) - 1), np.diff(start)))
    ok = (R["kind"] >= bottom) & (R["kind"] <= top)
    return line[ok], R["width"][ok].max(1)


def sunlit(g, height, guessed):
    """The most a building can measure, from the satellite picture: no shadow reaches ground that lies in the sun.

    On 13 December 2026 the sun stood 39 degrees high and shadows ran towards 339 degrees. Five lines behind
    every building tell where its shadow ends: at the first 20 m of bright ground. Where not even the first
    metres of open ground are dark it has three storeys at most. Of 3,600 mapped buildings above 22 m one of
    these signs speaks against 6 %, of 2,700 guessed ones against 31 %.
    """
    out = np.full(len(g), 999.0)
    pick = np.flatnonzero(guessed & (height > 11) & (shapely.area(g) > 250))
    ahead, across = (np.array([np.sin(a), np.cos(a)]) for a in np.radians((339.4, 69.4)))
    far = np.arange(10, 321, 5.0)
    start = np.zeros((len(pick), 5, 2))
    for n, k in enumerate(pick):
        c = shapely.get_coordinates(g[k])
        a, b = c @ ahead, c @ across
        for m, t in enumerate(np.quantile([b.min(), b.max()], np.linspace(0.25, 0.75, 5))):
            q = shapely.get_coordinates(shapely.intersection(g[k], shapely.LineString([across * t + ahead * (a.min() - 5), across * t + ahead * (a.max() + 5)])))
            start[n, m] = across * t + ahead * ((q @ ahead).max() if len(q) else a.max())
    at = (start[:, :, None] + ahead * far[:, None]).reshape(-1, 2)
    nir = np.load(CACHE / "s2_B08.npy", mmap_mode="r")
    u, v = (at[:, 0] - X0) / 8 - 0.5, (Y0 + NY * BLOCK - at[:, 1]) / 8 - 0.5
    i, j = np.floor(u).astype(int), np.floor(v).astype(int)
    light = sum(nir[j + y, i + x] * np.abs(1 - x - (u - i)) * np.abs(1 - y - (v - j)) for y in (0, 1) for x in (0, 1))
    # A roof in the sun may stand on a tall building itself.
    roof, built = np.zeros(len(at)), np.zeros(len(at), bool)
    a, b = shapely.STRtree(g).query(shapely.points(at), predicate="within")
    other = b != pick[a // (5 * len(far))]
    np.maximum.at(roof, a[other], height[b[other]])
    built[a[other]] = True
    light, roof, built = (q.reshape(len(pick), 5, -1) for q in (light, roof, built))
    sunny = np.logical_and.reduce([light[:, :, n:len(far) - 3 + n] > 1600 for n in range(4)])
    out[pick] = np.where(sunny, far[:-3] * np.tan(np.radians(39)) + roof[:, :, :-3], 999).min(2).max(1)
    near = np.ma.array(light[:, :, :4], mask=built[:, :, :4])
    pale = (np.ma.median(near, 1).min(1).filled(0) > 1300) & (near.count((1, 2)) >= 12)
    out[pick[pale]] = np.minimum(out[pick[pale]], 10)
    return out


def believable(g, H):
    """Heights without the guesses that cannot be true, and how tall each building may be made at most."""
    height, guessed = H["height"], ~H["known"]
    # Of mapped buildings on less than 400 square metres 97 in 100 have three storeys at most.
    small = np.where(guessed, np.interp(H["area"], [60, 150, 400, 401], [5, 9, 20, 999]), 999)
    height = np.minimum(height, small)
    most = sunlit(g, height, guessed) + 3
    # Shadows of low buildings are too short for a picture with pixels of ten metres.
    height = np.where((height > 22) & (height > 1.4 * (most - 3)), most, height)
    return height, np.minimum(np.maximum(most, height), small)


def asphalt(kinds, room=0.0):
    """Ground of roads of some kinds and `room` metres beside them, but for bridges and tunnels: those leave space above or below."""
    R = np.load(CACHE / "roads2.npz")
    p = R["pts"]
    road = np.repeat(np.arange(len(R["start"]) - 1), np.diff(R["start"]))
    level = (np.abs(p[:, 2]) < 1) & np.isin(R["kind"], list(kinds))[road]
    run = np.cumsum(np.r_[True, (road[1:] != road[:-1]) | (level[1:] != level[:-1])])
    level &= np.bincount(run)[run] > 1
    _, first, run = np.unique(run[level], return_index=True, return_inverse=True)
    return shapely.buffer(shapely.linestrings(p[level, :2], indices=run), R["width"][road[level][first]].max(1) / 2 + room, cap_style="flat")


def on_streets(g, small, plain):
    """Buildings that stand on the asphalt: rows to drop, and the outlines of others without that strip.

    Only `small` buildings are looked at, whose place nobody measured. Boxes, and what lies there for the
    most part, are drawn wrongly or gone, unless a name or a class tells of them (not `plain`).
    """
    few = np.flatnonzero(small)
    ground = asphalt(range(8))
    i, j = shapely.STRtree(ground).query(g[few], predicate="intersects")
    order = np.argsort(i, kind="stable")
    i, j = i[order], j[order]
    drop, rest = set(), {}
    for js in np.split(np.arange(len(i)), np.flatnonzero(np.diff(i)) + 1):
        k = few[i[js[0]]]
        whole = shapely.make_valid(g[k])
        left = shapely.difference(whole, shapely.union_all(ground[j[js]]))
        share = 1 - left.area / max(whole.area, 0.1)
        if plain[k] and share > (1 / 3 if whole.area < 100 else 1 / 2):
            drop.add(int(k))
        elif share > 0.04:
            left = max((q for q in shapely.get_parts(left) if q.geom_type == "Polygon"), key=lambda q: q.area, default=None)
            left = left and shapely.simplify(left, 0.5)  # a bent kerb makes no bent wall
            if left and left.area > 0.3 * whole.area:
                rest[int(k)] = left
    return drop, rest


def flush(built):
    """Two walls in one plane flicker: rows to drop because they lie inside another solid, and the
    outlines of towers that stand flush with their podium, a hand smaller than they are mapped."""
    top, base = np.array([b[2] for b in built]), np.array([b[1] for b in built])
    g = shapely.buffer(np.array([b[0] for b in built]), 0)
    area = shapely.area(g)
    tall = np.flatnonzero((top - base > 6) & (area > 25))
    a, b = shapely.STRtree(g[tall]).query(g[tall], predicate="intersects")
    a, b = tall[a], tall[b]
    higher = (top[a] > top[b]) | (top[a] == top[b]) & ((area[a] < area[b]) | (area[a] == area[b]) & (a > b))
    a, b = a[higher], b[higher]  # a is the taller one, or the smaller one of two that are as tall
    both = shapely.area(shapely.intersection(g[a], g[b]))
    ok = (both > 0.3 * np.minimum(area[a], area[b])) & (np.minimum(top[a], top[b]) - np.maximum(base[a], base[b]) > 1)
    a, b, both = a[ok], b[ok], both[ok]
    # The lower one lies inside of the taller one, or the smaller one of two that are as tall.
    drop = set(b[(both > 0.97 * area[b]) & (base[a] <= base[b] + 1)].tolist())
    drop |= set(a[(both > 0.97 * area[a]) & (top[a] < top[b] + 0.3) & (base[b] <= base[a] + 1)].tolist()) - drop
    left = ~np.isin(a, list(drop)) & ~np.isin(b, list(drop))
    a, b = a[left], b[left]
    walls = shapely.length(shapely.intersection(shapely.boundary(g[a]), shapely.buffer(shapely.boundary(g[b]), 0.06)))
    step, smaller = collections.Counter(), {}
    for k in np.lexsort((-area[a], top[a])):  # a tower on a tower on a podium stands back twice
        if walls[k] > 1.5:
            step[a[k]] = max(step[a[k]], step[b[k]] + 1)
    for k, n in step.items():
        q = shapely.buffer(g[k], -0.3 * n, join_style="mitre")
        if q.area > 0.6 * area[k]:
            smaller[int(k)] = max(shapely.get_parts(q), key=lambda v: v.area)
    return drop, smaller


def stacked(rows, g, height, known):
    """Outlines on top of each other: rows to drop, and lower heights for podiums.

    A mapped block often holds the outlines of the towers standing on it. The
    block is then only their base, however tall it was estimated to be.
    """
    drawn = np.array([(r["sources"][0]["dataset"] if r["sources"] else "") != "OpenStreetMap" for r in rows])
    whole = shapely.buffer(g, 0)
    area = shapely.area(whole)
    a, b = shapely.STRtree(whole).query(whole, predicate="intersects")
    keep = area[a] < area[b]
    a, b = a[keep], b[keep]  # a is the smaller one
    cover = shapely.area(shapely.intersection(whole[a], whole[b])) / np.maximum(area[a], 1)
    drop, podium = set(), {}
    for i, j in zip(a[cover > 0.6], b[cover > 0.6]):
        if area[i] < 0.75 * area[j] and not known[j] and area[j] > 1500 and area[i] > 250 and height[i] > 20 and height[j] > 20:
            podium[j] = min(podium.get(j, 24), 16 + (int(area[j]) % 3) * 4, 0.6 * height[i])
    for i, j, c in zip(a[cover > 0.6], b[cover > 0.6], cover[cover > 0.6]):
        if drawn[i] != drawn[j]:
            drop.add(i if drawn[i] else j)
        elif height[i] <= podium.get(j, height[j]) + 0.5 and c > 0.85:
            drop.add(i)
    return drop, podium


def fronts(shape):
    """One byte per building: direction of its street, 0 for none.

    It counts clockwise from east in map view (z south) in 1/254 turns after a 1.
    """
    centre = shapely.centroid(shape)
    front = np.zeros(len(shape), int)
    for top, reach in ((8, 40), (6, 60)):  # real streets win over car parks
        line, _ = streets(top)
        i, j = shapely.STRtree(line).query_nearest(shape, max_distance=reach, all_matches=False)
        c = shapely.get_coordinates(shapely.shortest_line(centre[i], line[j])).reshape(-1, 2, 2)
        d = c[:, 1] - c[:, 0]
        front[i] = 1 + np.round((np.arctan2(-d[:, 1], d[:, 0]) % (2 * np.pi)) / (2 * np.pi) * 254)
    return front
