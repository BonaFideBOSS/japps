"""Parking bays where a car park has no mapped lanes to line them up with.

Lanes drawn on the map give most bays (see street_tiles.py). Whatever paved ground
is left over in a car park is filled here: rows of 2.5 x 4.8 m bays, back to back,
with lanes of 6.2 m between them, laid along whichever side fits the most cars.
Every bay has open ground or a road in front of it, so a car can always get in.
"""
from common import *
from nature import frame

WIDE, DEEP, LANE = 2.5, 4.8, 6.2


def boxes(p, u, n):
    """Bays from the middle of their open end p, along u, reaching DEEP along n."""
    a, b = u * WIDE / 2, n * DEEP
    return shapely.polygons(np.stack([p - a, p + a, p + a + b, p - a + b], 1))


def pattern(w, first):
    """Rows across a width: (open end, way the noses point) and whether it is at an edge."""
    rows, y, bay = [], 0.0, first
    while True:
        if bay:  # noses back, then a lane, then noses on
            if y + DEEP > w:
                break
            rows.append((y + DEEP, -1))
            y += DEEP
        bay = True
        if y + LANE > w:
            break
        y += LANE
        if y + DEEP <= w:
            rows.append((y, 1))
            y += DEEP
    return rows, y


def fill(piece, open_ground, road):
    m, l, w, t = frame(piece)
    best, most = None, 0
    core, free = shapely.buffer(piece, 0.05), shapely.union(open_ground, road)
    shapely.prepare(core), shapely.prepare(free)
    for t, l, w, bonus in ((t, l, w, 1.08), (t + np.pi / 2, w, l, 1.0)):
        u, v = np.array([np.cos(t), np.sin(t)]), np.array([-np.sin(t), np.cos(t)])
        count = int(2 * l // WIDE)
        if count < 2 or 2 * w < DEEP - 0.05:
            continue
        s = (np.arange(count) - (count - 1) / 2) * WIDE
        plans = []
        if 2 * w < DEEP + LANE:
            plans += [([(DEEP, -1)], 0), ([(0, 1)], 0), ([(2 * w, -1)], 0), ([(2 * w - DEEP, 1)], 0)]
        for first in (True, False):
            rows, used = pattern(2 * w, first)
            if rows:
                plans += [(rows, 0), (rows, (2 * w - used) / 2), (rows, 2 * w - used)]
        for rows, shift in plans:
            got = []
            for k, (y, way) in enumerate(rows):
                x = s
                if 0 < k < len(rows) - 1:  # ways round the ends and through long rows
                    x = s[(np.abs(s) < l - LANE - WIDE / 2) & ((np.arange(count) + 1) % 25 > 2)]
                if not len(x):
                    continue
                p = m + x[:, None] * u + (y + shift - w) * v
                n = v * way
                ok = shapely.contains(core, boxes(p, u, n))
                ok[ok] = shapely.contains(free, shapely.linestrings(np.stack([p[ok], p[ok] - n * 4.6], 1))) if ok.any() else False
                # Rows of one or two bays are left as open ground.
                edge = np.flatnonzero(np.diff(np.r_[0, ok.astype(int), 0]))
                for a, b in zip(edge[::2], edge[1::2]):
                    if b - a < 3:
                        ok[a:b] = False
                got += [(*q, *n) for q in p[ok]]
            if len(got) * bonus > most:
                best, most = got, len(got) * bonus
    return best or []


def real(lots, streets, wide, houses):
    """Leave out areas tagged as parking that are whole neighbourhoods or depots."""
    keep = np.ones(len(lots), bool)
    ltree, htree = shapely.STRtree(streets), shapely.STRtree(houses)
    for k, q in enumerate(lots):
        if q.area < 15000:
            continue
        near = ltree.query(q, predicate="intersects")
        road = shapely.length(shapely.intersection(streets[near], q)) @ wide[near]
        inside = htree.query(q, predicate="contains")
        keep[k] = road < q.area * 0.1 and shapely.area(houses[inside]).sum() < q.area * 0.2
    return keep


def leftover(lots, lanes, wide, minor, houses):
    """Bays for the parts of car parks that the mapped lanes leave empty."""
    out = []
    ltree, htree = shapely.STRtree(lanes), shapely.STRtree(houses)
    for q in lots:
        if q.area < 60:
            continue
        near = ltree.query(q, predicate="dwithin", distance=25)
        road = shapely.union_all(shapely.buffer(lanes[near], wide[near] / 2 + 0.1, cap_style="flat"))
        solid = shapely.union_all(shapely.buffer(houses[htree.query(q, predicate="dwithin", distance=2)], 0.6))
        ground = shapely.difference(q, solid)
        inner = near[minor[near]]
        inner = inner[shapely.length(shapely.intersection(lanes[inner], q)) > 8]
        rows = shapely.union_all(shapely.buffer(lanes[inner], wide[inner] / 2 + 0.15 + DEEP + 0.1, cap_style="flat"))
        rest = shapely.difference(ground, shapely.union_all([road, rows, shapely.boundary(q).buffer(0.05)], grid_size=0.001), grid_size=0.001)
        if len(inner):  # verges and corners beside marked rows stay clear
            rest = shapely.intersection(shapely.buffer(shapely.buffer(rest, -5.2), 5.4), rest, grid_size=0.001)
        for part in shapely.get_parts(rest):
            if part.geom_type == "Polygon" and part.area > 50:
                part = shapely.make_valid(part.simplify(0.15))
                if part.geom_type == "Polygon":
                    out += fill(part, ground, road)
    return np.array(out).reshape(-1, 4)


def strips(lots, spare, lanes, wide, minor, houses):
    """One row of cars straight off the street, where a car park is too narrow for a lane of its own.
    Returns nose-in bays and bays along the kerb, each as open end and the way across."""
    square, along = [], []
    ltree, htree = shapely.STRtree(lanes), shapely.STRtree(houses)
    has = shapely.STRtree(shapely.points(spare[:, :2]))
    for q in lots:
        half = q.length / 2
        w = (half - np.sqrt(max(half * half - 4 * q.area, 0))) / 2
        if not 1.7 < w < 7.6 or len(has.query(q.buffer(1), predicate="contains")):
            continue
        near = ltree.query(q, predicate="dwithin", distance=16)
        if not len(near) or shapely.length(shapely.intersection(lanes[near[minor[near]]], q)).sum() > 8:
            continue  # bays follow the lanes inside
        beside = [shapely.length(shapely.intersection(lanes[i], q.buffer(wide[i] / 2 + 3))) for i in near]
        i = near[int(np.argmax(beside))]
        if max(beside) < 5:
            continue
        ln, edge = lanes[i], wide[i] / 2 + 0.15
        s = shapely.line_locate_point(ln, shapely.points(shapely.get_coordinates(q)))
        s = np.arange(s.min() + 0.25, s.max(), 0.5)
        p = shapely.get_coordinates(shapely.line_interpolate_point(ln, s))
        t = shapely.get_coordinates(shapely.line_interpolate_point(ln, s + 0.5)) - shapely.get_coordinates(shapely.line_interpolate_point(ln, s - 0.5))
        if len(s) < 5:
            continue
        t /= np.hypot(*t.T)[:, None] + 1e-9
        c = shapely.get_coordinates(q.representative_point())[0]
        k = int(np.hypot(*(p - c).T).argmin())
        left = np.column_stack([-t[:, 1], t[:, 0]])
        n = left if left[k] @ (c - p[k]) > 0 else -left
        cut = shapely.intersection(shapely.linestrings(np.stack([p + n * wide[i] / 2, p + n * (wide[i] / 2 + 12)], 1)), q)
        hit = ~shapely.is_empty(cut) & (shapely.length(cut) > 0)
        if hit.sum() < 5:
            continue
        from_, deep = np.full(len(s), 99.0), np.zeros(len(s))
        from_[hit] = shapely.distance(shapely.points(p[hit]), cut[hit])
        deep[hit] = shapely.length(cut[hit])
        nose = np.median(deep[hit]) >= 4.0
        long, step = (WIDE, 5) if nose else (6.2, 13)
        ok = hit & (from_ < edge + 3.5) & (deep > (3.6 if nose else 1.5))
        others = shapely.union_all([shapely.buffer(lanes[j], wide[j] / 2, cap_style="flat") for j in near if j != i])
        solid = shapely.union(shapely.union_all(houses[htree.query(q, predicate="dwithin", distance=6)]), others)
        rows, m = [], 0
        while m + step <= len(s):
            if ok[m:m + step].all():
                j = m + step // 2
                e = from_[j] if from_[j] > edge + 1.5 else edge
                a, u = p[j] + n[j] * e, np.array([n[j, 1], -n[j, 0]])
                reach = DEEP if nose else 2.3
                box = shapely.polygons([a - u * long / 2, a + u * long / 2, a + u * long / 2 + n[j] * reach, a - u * long / 2 + n[j] * reach])
                if not shapely.intersects(shapely.buffer(box, -0.15), solid):
                    rows.append((*(a if nose else a + u * long / 2), *n[j]))
                    m += step
                    continue
            m += 1
        (square if nose else along).extend(rows)
    return np.array(square).reshape(-1, 4), np.array(along).reshape(-1, 4)


def apart(props, stall, layby):
    """Drop bays that would make two parked cars touch: lay-bys win, then whichever came first."""
    order = sorted((k for k, q in enumerate(props) if q[0] in (stall, layby)), key=lambda k: props[k][0] != layby)
    if not order:
        return props
    cars = []
    for k in order:
        kind, x, y, _, a, way = props[k][:6]
        n, u = np.array([np.sin(a), -np.cos(a)]), np.array([np.cos(a), np.sin(a)])
        if kind == stall:
            c, long, wide = np.array([x, y]) + n * 2.4, n * 2.24, u * 0.94
        else:
            c, long, wide = np.array([x, y]) + n * 1.2 + u * 3.1 * (1 if way else -1), u * 2.24, n * 0.94
        cars.append([c - long - wide, c + long - wide, c + long + wide, c - long + wide])
    cars = shapely.polygons(np.array(cars))
    gone = np.zeros(len(cars), bool)
    for i, j in sorted(zip(*shapely.STRtree(cars).query(cars, predicate="intersects"))):
        if i < j and not gone[i]:
            gone[j] = True
    drop = {k for k, g in zip(order, gone) if g}
    return [q for k, q in enumerate(props) if k not in drop]
