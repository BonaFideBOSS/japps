"""Greenery and outdoor furniture placed by rule from land use, used by tiles.py.

Each item is x, y, kind, turn in radians and size. Kinds match foliage.ts and
props.ts in the game: plants from 40, furniture from 50."""
import numpy as np
import shapely
from scipy import ndimage as ndi

from common import *

TOP = Y0 + NY * BLOCK
PALM, GHAF, FLOWERS, BALL = 1, 40, 47, 44
PARASOL, GOAL, HOOP, PLAY, GRAVE, SHADE, FLAG = 50, 51, 52, 53, 54, 55, 56


def vegetation():
    """Greenness index of every 8 m pixel, kept small in memory."""
    nir, red = (np.load(CACHE / f"s2_{b}.npy", mmap_mode="r") for b in ("B08", "B04"))
    out = np.empty(red.shape, np.float16)
    for i in range(0, len(out), 500):
        a, b = nir[i:i + 500].astype(np.float32), red[i:i + 500].astype(np.float32)
        out[i:i + 500] = (a - b) / (a + b + 1)
    return out


def scatter(ndvi, chance, rng):
    """Random pixels, each picked with the chance its greenness gives."""
    v, u = [], []
    for i in range(0, len(ndvi), 500):
        q = ndvi[i:i + 500].astype(np.float32)
        a, b = np.nonzero(rng.random(q.shape, np.float32) < chance(q))
        v.append(a + i)
        u.append(b)
    return np.concatenate(v), np.concatenate(u)


def greenness(ndvi, pts, start):
    """How green the surroundings of each road look from space, 0 to 255."""
    small = ndi.uniform_filter(ndvi[::2, ::2].astype(np.float32), 3)
    v = small[((TOP - pts[:, 1]) / 16).astype(int).clip(0, small.shape[0] - 1), ((pts[:, 0] - X0) / 16).astype(int).clip(0, small.shape[1] - 1)]
    mean = np.add.reduceat(v, start[:-1]) / np.diff(start)
    return (np.clip((mean - 0.09) / 0.2, 0, 1) * 255).astype(int)


def frame(q):
    """Centre, half length, half width and angle of the long side."""
    c = shapely.get_coordinates(shapely.oriented_envelope(q))
    a, b = c[1] - c[0], c[2] - c[1]
    if np.hypot(*a) < np.hypot(*b):
        a, b = b, a
    return c[:4].mean(0), np.hypot(*a) / 2, np.hypot(*b) / 2, np.arctan2(a[1], a[0])


def lattice(q, dx, dy, inset):
    m, l, w, t = frame(q)
    u, v = np.meshgrid(np.arange(-l + inset, l - inset + 0.01, dx), np.arange(-w + inset, w - inset + 0.01, dy))
    u, v = u.ravel(), v.ravel()
    p = m + np.column_stack([u * np.cos(t) - v * np.sin(t), u * np.sin(t) + v * np.cos(t)])
    return p[shapely.contains_xy(shapely.buffer(q, -inset * 0.5), p[:, 0], p[:, 1])], t


def tracks(polygons, kinds, ndvi, x0, top):
    """Tracks as they are: the map gives most as a closed line, so as an area filled from edge to edge.

    A running track keeps its lanes and gets a lawn inside, a path round a park its few metres, and a race
    course turf or sand as the satellite shows it."""
    done = []
    for q, k in zip(polygons, kinds):
        if k != 16 or q.geom_type != "Polygon":
            done.append((q, k))
            continue
        q = shapely.make_valid(q)
        box = shapely.get_coordinates(shapely.minimum_rotated_rectangle(q))
        long, wide = sorted((np.hypot(*(box[1] - box[0])), np.hypot(*(box[2] - box[1]))), reverse=True)
        filled = shapely.get_num_interior_rings(shapely.get_parts(q)).sum() == 0 and q.buffer(-5).area > 0.4 * q.area
        if q.area > 3e4 and (long > 1.8 * wide or not filled):
            core = q.buffer(-25) if filled else shapely.Polygon()
            for part in (q.difference(core), core):
                if part.is_empty:
                    continue
                a, b, c, d = part.bounds
                x, y = np.meshgrid(np.arange(a, c, 8), np.arange(b, d, 8))
                on = shapely.contains_xy(part, x, y)
                r, s = ((top - y[on]) / 8).astype(int), ((x[on] - x0) / 8).astype(int)
                on = (r >= 0) & (r < ndvi.shape[0]) & (s >= 0) & (s < ndvi.shape[1])
                v = ndvi[r[on], s[on]]
                if len(v) and np.median(v.astype(np.float32)) > 0.22:
                    done.append((part, 1))
        elif filled:
            lanes = 9.8 if 9e3 < q.area < 2e4 and long > 1.7 * wide else 3.5
            core = q.buffer(-lanes)
            done.append((q.difference(core), 16))
            if lanes > 5:
                done.append((core, 1))
        else:
            done.append((q, k))
    return [q for q, _ in done], [k for _, k in done]


def roundabouts(pts, start, kind, flag, width, buildings=()):
    """Islands of ring junctions: polygon inside the carriageway. A block with streets round it is none."""
    ok = np.flatnonzero((flag & 1 > 0) & (kind >= 1) & (kind <= 6) & (np.abs(np.maximum.reduceat(np.abs(pts[:, 2]), start[:-1])) < 0.1))
    lines = shapely.linestrings(pts[:, :2], indices=np.repeat(np.arange(len(start) - 1), np.diff(start)))
    rings = shapely.get_parts(shapely.polygonize(shapely.get_parts(shapely.node(shapely.multilinestrings(lines[ok])))))
    area, edge = shapely.area(rings), shapely.length(rings)
    rings = rings[(area > 90) & (area < 9000) & (4 * np.pi * area / edge ** 2 > 0.86)]
    half = np.median(width[ok]) / 2 + 0.6
    inner = shapely.buffer(rings, -half)
    inner = inner[shapely.area(inner) > 12]
    if len(buildings):
        i, b = shapely.STRtree(buildings).query(inner, predicate="intersects")
        built = np.bincount(i, shapely.area(shapely.intersection(inner[i], shapely.make_valid(buildings[b]))), len(inner))
        inner = inner[built < 0.25 * shapely.area(inner)]
    return inner


def furnish(land_use, land, buildings, ndvi, sdf, rings, roads):
    """Everything placed by rule, as rows of x, y, kind, turn, size."""
    rng = np.random.default_rng(11)
    out = []
    tree = shapely.STRtree(buildings)
    lines = shapely.STRtree(roads)

    def clear(p, reach, road=1.5):
        q = shapely.points(p)
        bad = np.zeros(len(q), bool)
        bad[tree.query(q, predicate="dwithin", distance=reach)[0]] = True
        bad[lines.query(q, predicate="dwithin", distance=road)[0]] = True
        return ~bad

    def add(p, kind, turn, size=1.0):
        n = len(p)
        out.append(np.column_stack([p, np.full(n, kind), np.broadcast_to(turn, n), np.broadcast_to(size, n)]))

    for r, q in zip(*land_use):
        c = r["class"]
        if q.geom_type != "Polygon" or c not in ("orchard", "pitch", "playground", "cemetery", "grave_yard", "green"):
            continue
        a = q.area
        if c == "orchard" and 400 < a < 400000:
            p, t = lattice(q, 8.5, 8.5, 4)
            p = p[clear(p, 3, 5)][:4000]
            add(p + rng.normal(0, 0.25, p.shape), PALM, rng.random(len(p)) * 6, 0.62 + rng.random(len(p)) * 0.3)
        elif c == "pitch" and a > 260:
            m, l, w, t = frame(q)
            if a / (4 * l * w) < 0.8 or l > 75:
                continue
            axis = np.array([np.cos(t), np.sin(t)])
            big = a > 1500
            # The goal mouth looks along +z of the model, back to midfield.
            for s in (1, -1):
                add((m + axis * s * (l - (1.5 if big else 1)))[None], GOAL if big else HOOP, t + (-np.pi / 2 if s > 0 else np.pi / 2),
                    1.0 if a > 3500 else 0.75 if big else 1.0)
        elif c == "playground" and a > 60:
            add(np.array([[q.representative_point().x, q.representative_point().y]]), PLAY, rng.random() * 6, min(max(a / 400, 0.7), 1.1))
        elif c in ("cemetery", "grave_yard"):
            p, t = lattice(q, 1.7, 3.2, 6)
            p = p[clear(p, 4, 5)][:3000]
            p = p[rng.random(len(p)) < 0.85]
            add(p, GRAVE, t, 0.85 + rng.random(len(p)) * 0.3)
        elif c == "green":
            add(np.array([[q.centroid.x, q.centroid.y]]), FLAG, rng.random() * 6)

    # Two rows of parasols and loungers along the served parts of a beach.
    rows, geoms = land
    beach = [q for r, q in zip(rows, geoms) if r["class"] == "beach" and q.geom_type.endswith("Polygon")]
    for q in beach:
        x0, y0, x1, y1 = q.bounds
        i0, i1 = int((TOP - y1) / 5), int((TOP - y0) / 5) + 1
        j0, j1 = int((x0 - X0) / 5), int((x1 - X0) / 5) + 1
        s = ndi.gaussian_filter((np.asarray(sdf[i0:i1, j0:j1], float) - 128) / 3.17, 1.2)
        if min(s.shape) < 4:
            continue
        gy, gx = np.gradient(s)
        taken = set()
        for near in (-13, -20, -27):
            i, j = np.nonzero(np.abs(s - near) < 2.6)
            for a, b in zip(i, j):
                g = np.array([gx[a, b], -gy[a, b]])
                n = np.hypot(*g)
                if n < 0.4:
                    continue
                p = np.array([X0 + (j0 + b + 0.5) * 5, TOP - (i0 + a + 0.5) * 5]) + g / n * (near - s[a, b]) * -1 * -1
                # Resorts serve stretches of about 150 m, with gaps between.
                if np.sin(p[0] * 0.017 + np.sin(p[1] * 0.011) * 3) < 0.05:
                    continue
                key = (int(p[0] // 5.2), int(p[1] // 5.2))
                if any((key[0] + u, key[1] + v) in taken for u in (-1, 0, 1) for v in (-1, 0, 1)):
                    continue
                if not q.contains(shapely.Point(p)):
                    continue
                taken.add(key)
                add(p[None], PARASOL, np.arctan2(g[0], -g[1]))
    beach_done = sum(len(o) for o in out)

    for q in rings:
        c, r = q.centroid, (q.area / np.pi) ** 0.5
        if r > 3:
            n = int(2 * np.pi * (r - 1) / 2)
            a = np.arange(n) / n * 2 * np.pi
            add(np.column_stack([c.x + np.cos(a) * (r - 1), c.y + np.sin(a) * (r - 1)]), FLOWERS, a + np.pi / 2)
        if r > 4.5:
            n = max(int(r / 1.6), 3)
            a = np.arange(n) / n * 2 * np.pi
            add(np.column_stack([c.x + np.cos(a) * r * 0.55, c.y + np.sin(a) * r * 0.55]), PALM, a, 0.9)
        else:
            add(np.array([[c.x, c.y]]), PALM, 1.0, 0.9)

    # Ghaf trees scattered through the desert.
    v, u = scatter(ndvi, lambda q: ((q > 0.165) & (q <= 0.3)) * 0.045, rng)
    p = np.column_stack([X0 + (u + rng.random(len(u))) * 8, TOP - (v + rng.random(len(v))) * 8])
    p = p[clear(p, 25, 9)]
    add(p[rng.permutation(len(p))[:90000]], GHAF, 0, 0.55 + rng.random(min(len(p), 90000)) * 0.55)
    out = np.vstack(out)
    print("placed", len(out), "beach and sports", beach_done, "roundabouts", len(rings), "ghaf", min(len(p), 90000))
    return out


def canopies(parking, buildings, spots):
    """Fabric shades over two bays at a time along the outer rows of open car parks."""
    a = spots[:, 4]
    nose = np.column_stack([np.sin(a), -np.cos(a)])
    middle = spots[:, 1:3] + nose * 2.4
    out = []
    near = shapely.STRtree(shapely.points(middle))
    tree = shapely.STRtree(buildings)
    for k, q in enumerate(parking):
        if not 700 < q.area < 14000 or (k * 7919) % 100 > 45:
            continue
        i = np.sort(near.query(q, predicate="contains"))
        i = i[shapely.distance(shapely.boundary(q), shapely.points(middle[i] + nose[i] * 2.4)) < 2.5]
        n = 0
        while n + 1 < len(i):
            x, y = i[n], i[n + 1]
            if abs(np.hypot(*(middle[x] - middle[y])) - 2.5) > 0.2 or nose[x] @ nose[y] < 0.995:
                n += 1
                continue
            # The post stands between the noses of two cars.
            out.append((*(middle[x] + middle[y]) / 2, SHADE, a[x] + np.pi, 1))
            n += 2
    out = np.array(out).reshape(-1, 5)
    bad = np.zeros(len(out), bool)
    bad[tree.query(shapely.points(out[:, :2]), predicate="dwithin", distance=3.2)[0]] = True
    return out[~bad]

