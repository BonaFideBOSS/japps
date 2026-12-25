"""Stage after street.py: the ground between the ramps of interchanges.

Aerial pictures show it mown and watered wherever the satellite sees green: lawn, beds of red petunias in
the shape of the island (a triangle in a wedge, an arc in a loop), groups of date palms. The Defence
interchange has pale discs instead of beds. Islands that look dry from space stay sand. Which islands are
green follows the satellite; the place and shape of single beds and palms is a rule, not the real one.
Writes cache/islands.json (painted ground) and cache/island_plants.npy for tiles.py.
"""
import json

import numpy as np
import shapely

import decks
import nature
import sites
from common import *
from roadsides import LOOKS

LAWN, BED, DISC = 21, 22, 23  # painted ground, shared with ground-paint.ts
TREE, PALM, HEDGE = 0, 1, 45  # plants, shared with foliage.ts
GREEN, HINT = 0.24, 0.17  # greenness from which an island is watered, and where pictures say so too
TOP = Y0 + NY * BLOCK
circle = lambda lat, lon, r: shapely.points(PROJ(lon, lat)).buffer(r)
DISCS = circle(25.2048, 55.2709, 430)


def faces(net, wide, link, kind):
    """Ground enclosed by roads next to ramps, whatever storey they are on."""
    ramps = shapely.union_all(shapely.buffer(net[link & (kind <= 3)], 60, quad_segs=2), grid_size=0.1)
    tree = shapely.STRtree(net)
    for number, zone in enumerate(shapely.get_parts(ramps)):
        near = tree.query(zone, predicate="intersects")
        near = near[kind[near] <= 6]
        body = shapely.union_all(shapely.buffer(net[near], wide[near] / 2 + 0.5, cap_style="square", quad_segs=3), grid_size=0.01)
        for p in shapely.get_parts(body):
            for ring in p.interiors:
                q = shapely.Polygon(ring)
                if 150 < q.area < 60000:
                    yield number, shapely.make_valid(q)


def margins(net, wide, kind, told, ndvi, houses):
    """Lawn between a highway and the street beside it, where aerial pictures show some and the satellite sees green:
    ground, shade trees in a row and a clipped hedge towards the street."""
    ground, plants = [], []
    tree, rng = shapely.STRtree(net), np.random.default_rng(5)
    for i in np.flatnonzero(told):
        L = shapely.length(net[i])
        s = np.arange(4.5, L, 9.0)
        if not len(s):
            continue
        p, a, b = (shapely.get_coordinates(shapely.line_interpolate_point(net[i], np.clip(s + d, 0, L))) for d in (0, -1, 1))
        u = (b - a) / (np.hypot(*(b - a).T)[:, None] + 1e-9)
        r = np.column_stack([u[:, 1], -u[:, 0]])
        near = tree.query(net[i], predicate="dwithin", distance=60)
        near = near[(near != i) & (kind[near] <= 8)]
        body = shapely.union_all(shapely.buffer(net[near], wide[near] / 2, cap_style="flat", quad_segs=2), grid_size=0.01)
        half = wide[i] / 2
        ray = shapely.linestrings(np.stack([p + r * (half + 1.0), p + r * (half + 34)], 1))
        stop = shapely.distance(shapely.points(p + r * (half + 1.0)), shapely.intersection(ray, body))
        far = np.where(np.isnan(stop), 0, stop)
        for (x, y), v, w, d in zip(p + r * (half + 1.0), r, u, far):
            if d < 3.5:
                continue
            q = np.array([x, y])
            reach = np.arange(2, d, 6)[:, None] * v + q
            g = ndvi[((TOP - reach[:, 1]) / 8).astype(int), ((reach[:, 0] - X0) / 8).astype(int)].astype(float)
            if g.max() < 0.13:
                continue
            c = np.array([q + v * 0.4 - w * 4.6, q + v * 0.4 + w * 4.6, q + v * (d - 0.9) + w * 4.6, q + v * (d - 0.9) - w * 4.6])
            strip = shapely.polygons(c)
            if len(houses.query(strip.buffer(1), predicate="intersects")):
                continue
            ground.append(strip)
            if d > 7:
                plants.append((*(q + v * (d * 0.62)), TREE, rng.random() * 6.28, 0.62 + 0.25 * rng.random()))
                plants += [(*(q + v * (d - 2.2) + w * k), HEDGE, float(np.arctan2(w[1], w[0])), 0.85) for k in (-3.6, -1.6, 0.4, 2.4)]
    lawn = shapely.union_all(ground, grid_size=0.01).buffer(1.2).buffer(-1.2) if ground else shapely.Polygon()
    return [(LAWN, v) for v in shapely.get_parts(lawn) if v.area > 40], plants


def beds(q, rng):
    """Flower beds and palms of one island."""
    a, l = q.area, q.length
    round_ = 4 * np.pi * a / l ** 2
    c = np.array(q.centroid.coords[0])
    flowers, palms = [], []
    if round_ > 0.72 and a > 700:
        # A loop: an arc of flowers along one side, palms along the other.
        turn = rng.random() * 2 * np.pi
        ring = shapely.difference(q.buffer(-7), q.buffer(-10.5))
        far = 2 * np.sqrt(a)
        sector = shapely.polygons([c, *[c + far * np.array([np.cos(turn + v), np.sin(turn + v)]) for v in np.linspace(-1.05, 1.05, 9)]])
        flowers += [v for v in shapely.get_parts(shapely.intersection(ring, sector)) if v.geom_type == "Polygon" and v.area > 20]
        inner = q.buffer(-5).exterior if q.buffer(-5).geom_type == "Polygon" and not q.buffer(-5).is_empty else None
        if inner is not None:
            for s in np.arange(0, inner.length, 7.5):
                p = np.array(inner.interpolate(s).coords[0])
                if np.cos(np.arctan2(*(p - c)[::-1]) - turn) < -0.1:
                    palms.append(p)
    elif a > 380:
        # A wedge: its own shape once more, smaller, in red; palms in a loose group at the broad end.
        core = max(shapely.get_parts(q.buffer(-5.5 if a > 1500 else -4)), key=lambda v: v.area, default=None)
        if core is not None and core.area > 45 and core.area < 6000 and rng.random() < 0.7:
            m = np.array(core.centroid.coords[0])
            s = min(0.8, (420 / core.area) ** 0.5)
            shape = shapely.simplify(core, 2.5)
            flowers.append(shapely.transform(shape, lambda v: m + (v - m) * s))
        deep = q.buffer(-4)
        for _ in range(int(min(a / 260, 26))):
            x0, y0, x1, y1 = deep.bounds if not deep.is_empty else (0, 0, 0, 0)
            p = rng.uniform([x0, y0], [x1, y1]) if x1 > x0 else None
            if p is not None and deep.contains(shapely.points(p)) and all(np.hypot(*(p - o)) > 5.5 for o in palms) and not any(v.buffer(1).contains(shapely.points(p)) for v in flowers):
                palms.append(p)
    return flowers, palms


def discs(q, rng):
    """The pale round beds of the Defence interchange."""
    out = []
    for r in (17, 13, 9, 6):
        room = q.buffer(-r - 1.5)
        for _ in range(14):
            if room.is_empty:
                break
            x0, y0, x1, y1 = room.bounds
            p = shapely.points(rng.uniform([x0, y0], [x1, y1]))
            if room.contains(p) and all(p.distance(o) > r + s + 0.5 for o, s in out):
                out.append((p, r))
                break
    return [p.buffer(r, quad_segs=6) for p, r in out]


if __name__ == "__main__":
    R = np.load(CACHE / "roads2.npz")
    kind, start, pts = R["kind"].astype(int), R["start"], R["pts"]
    lines = shapely.linestrings(pts[:, :2], indices=np.repeat(np.arange(len(start) - 1), np.diff(start)))
    drive = np.flatnonzero((kind <= 8) & (shapely.length(lines) > 0.3))
    net, wide, link, kd, side = lines[drive], R["width"][drive].max(1), (R["flag"][drive] & 2) > 0, kind[drive], R["side"][drive]
    ndvi = nature.vegetation()
    houses = load("building", ["geometry"])[1]
    houses = shapely.STRtree(houses[shapely.area(houses) > 25])
    own = shapely.union_all([sites.cleared(), sites.own(), *sites.rings("plain"), decks.region()])
    shapely.prepare(own)
    border = dubai()
    shapely.prepare(border)
    tree = shapely.STRtree(net)
    ground, plants, done, stat, found = [], [], set(), dict(green=0, dry=0), []
    for zone, q in faces(net, wide, link, kd):
        c = q.representative_point()
        key = (round(c.x), round(c.y))
        if key in done or not border.contains(c) or own.intersects(q) or len(houses.query(q, predicate="intersects")):
            continue
        done.add(key)
        edge = shapely.line_interpolate_point(q.exterior, np.linspace(0, 1, 13)[:-1], normalized=True)
        a, k = tree.query_nearest(edge, all_matches=False)
        fast = (kd[k] <= 1) | link[k]
        if fast.mean() < 0.5:
            continue
        told = np.mean([LOOKS[n] is not None and LOOKS[n].outside in ("lawn", "planting") for n in side[k]]) > 0.2
        x0, y0, x1, y1 = q.bounds
        gx, gy = np.meshgrid(np.arange(x0 + 2, x1, 4), np.arange(y0 + 2, y1, 4))
        for back in (-5, -2, 0):
            m = shapely.contains_xy(q.buffer(back), gx, gy)
            if m.sum() > 2:
                break
        if not m.any():
            continue
        v = ndvi[((TOP - gy[m]) / 8).astype(int), ((gx[m] - X0) / 8).astype(int)].astype(float)
        found.append((zone, q, float(np.median(v)), HINT if told else GREEN, key))
    # Shade hides the green below flyovers: where most of an interchange is watered, so is the rest.
    lush = {}
    for z in {f[0] for f in found}:
        same = [(q.area, g > t) for y, q, g, t, *_ in found if y == z]
        lush[z] = sum(a for a, ok in same if ok) > 0.5 * sum(a for a, _ in same)
    for zone, q, green, least, key in found:
        if green < (0.05 if lush[zone] else least):
            stat["dry"] += 1
            continue
        stat["green"] += 1
        c = q.representative_point()
        rng = np.random.default_rng(abs(key[0] * 7919 ^ key[1]))
        inner = q.buffer(-0.8)
        ground.append((LAWN, inner))
        if DISCS.contains(c):
            ground += [(DISC, p) for p in discs(q, rng)]
            continue
        flowers, palms = beds(q, rng)
        ground += [(BED, p) for p in flowers]
        plants += [(*p, PALM, rng.random() * 6.28, 0.85 + 0.35 * rng.random()) for p in palms]
    seen = np.array([n is not None and (n.outside in ("lawn", "planting") or n.name == "Sheikh Zayed Road" and 9 <= (n.part or 0) <= 12) for n in LOOKS])
    more, rows = margins(net, wide, kd, seen[side] & ~link & (kd <= 2) & ~shapely.intersects(own, net), ndvi, houses)
    ground, plants = more + ground, plants + rows
    print("margins", len(more), "hectares", round(sum(q.area for _, q in more) / 1e4, 1))
    (CACHE / "islands.json").write_text(json.dumps([(k, shapely.to_wkt(q, 2)) for k, q in ground if not q.is_empty]))
    np.save(CACHE / "island_plants.npy", np.array(plants, float).reshape(-1, 5))
    print("islands", stat, "shapes", {k: sum(g[0] == k for g in ground) for k in (LAWN, BED, DISC)}, "hectares of lawn", round(sum(q.area for k, q in ground if k == LAWN) / 1e4), "plants", len(plants))
