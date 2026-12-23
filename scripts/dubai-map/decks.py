"""Raised parking decks of Jumeirah Lakes Towers.

Its clusters follow one plan: three towers around a roundabout on a deck one
storey above the street, a ramp up to it between two parking halls and two small
small car parks by the lake. The map only knows this from above, so this module
finds where each deck ends and how it is turned. The map stages cut streets,
kerbs, lamps and planting away beneath the decks, and the game models what
stands there instead (deck-data.ts, written by running this file).
"""
import json
import re
import sys

import numpy as np
import shapely
from shapely.affinity import affine_transform
from shapely.ops import substring

import signs
from common import *

TOP = Y0 + NY * BLOCK
CLUSTERS = "ABCDEFGHJKLMNOPQRSTUVWXY"  # I and Z are laid out differently
# Bearing of each way in, as a turn about the vertical axis, measured on the ramps inside the roundabouts.
TURN = dict(A=-132, B=-129, C=-126, D=-125, E=-128, F=138, G=138, H=49, J=52, K=48, L=49, M=51, N=49, O=-131, P=-131, Q=-129,
            R=-130, S=-131, T=-131, U=-130, V=47, W=49, X=179, Y=19)
RAMP = 28  # where the ramp reaches the deck, metres from the middle of the roundabout


def big(g):
    return max(shapely.get_parts(g), key=lambda q: q.area)


def stalls(hall, blocked, deck, half):
    """Parking bays of 2.5 x 5 m beside the lanes of one hall: middle x, z and the way a parked car's nose points."""
    room = shapely.intersection(hall.buffer(1.2, join_style="mitre"), deck).buffer(-0.35, join_style="mitre")
    x0, z0, x1, z1 = hall.bounds
    s = np.sign(x0 + x1)
    inner, outer = sorted((abs(x0), abs(x1)))
    # The mapped lanes all follow this plan, give or take the hand that drew them:
    # one along the deck, one beside the ramp, and two out from it.
    inside = [shapely.LineString([(s * (inner + 2), 30), (s * outer, 30)]), shapely.LineString([(s * (inner + 9), 30), (s * (inner + 9), z1 - 5.6)]),
              shapely.LineString([(s * (inner + 9), z1 - 8.6), (s * (outer - 1), z1 - 8.6)]), shapely.LineString([(s * (inner + 9), 47.4), (s * (outer - 1), 47.4)])]
    drive = shapely.union_all([q.buffer(2.9, cap_style="flat", join_style="mitre") for q in inside])
    corner = shapely.box(min(s * (half - 1), s * (half + 6.6)), 26, max(s * (half - 1), s * (half + 6.6)), 38.2)
    taken, out = shapely.union_all([drive, corner, blocked]), []
    for q in sorted(inside, key=lambda q: -q.length):
        c = shapely.get_coordinates(q.simplify(2.2))
        for a, b in zip(c[:-1], c[1:]):
            l = np.hypot(*(b - a))
            if l < 6:
                continue
            u = (b - a) / l
            for n in (np.array([-u[1], u[0]]), np.array([u[1], -u[0]])):
                row, found = [], []
                for m in np.arange((l % 2.5) / 2 + 1.25, l, 2.5):
                    p = a + u * m + n * 5.5
                    e, f = u * 1.25, n * 2.5
                    box = shapely.Polygon([p - e - f, p + e - f, p + e + f, p - e + f])
                    if room.contains(box) and not shapely.intersects(taken, box.buffer(-0.12, join_style="mitre")):
                        row.append(box)
                        found.append((round(float(p[0]), 2), round(float(p[1]), 2), int(round(np.degrees(np.arctan2(n[0], n[1])))) % 360))
                if len(row) > 2:  # a lone bay in a bend is not worth marking
                    taken = shapely.union_all([taken, *row])
                    out += found
    return out


BAY = 6.0  # metres from column to column of the shop arcades


def tenants():
    """Shops, restaurants and services with their place, best known first."""
    global _tenants
    if _tenants is None:
        rows, at = load("place", ["names", "basic_category", "confidence", "operating_status", "taxonomy", "geometry"])
        keep = [k for k, r in enumerate(rows) if signs.trade(r) and (r["confidence"] or 0) > 0.55 and r["operating_status"] not in ("permanently_closed", "closed")]
        jlt = shapely.box(*PROJ(55.125, 25.055), *PROJ(55.16, 25.085))
        keep = sorted((k for k in keep if jlt.contains(at[k])), key=lambda k: -rows[k]["confidence"])
        _tenants = [(re.sub(r"\s*[-–(,|/].*$", "", english(rows[k]["names"])).strip(), signs.trade(rows[k])) for k in keep], at[keep]
    return _tenants


_tenants = None


def arcade(ring, solid, world, mouth):
    """Walls at the foot of a deck with shops behind a row of columns, and who trades in each bay."""
    names, at = tenants()
    out, used = [], set()
    side = 1 if shapely.is_ccw(shapely.linearrings(ring)) else -1
    for a, b in zip(ring[:-1], ring[1:]):
        l = np.hypot(*(b - a))
        middle = (a[1] + b[1]) / 2
        if l < 11 or middle > 26:
            continue
        t = (b - a) / l
        n = np.array([t[1], -t[0]]) * side
        room = shapely.Polygon([a + n * 0.3, b + n * 0.3, b + n * 6, a + n * 6])
        if shapely.intersection(room, solid).area > 4 or shapely.distance(room, mouth) < 6:
            continue
        wall = world(shapely.LineString([a, b]))
        close = [int(k) for k in np.flatnonzero(shapely.dwithin(at, wall, 22)) if k not in used and re.fullmatch(r"[A-Z0-9À-ž][\w&'’. +!-]{2,21}", names[k][0])]
        if middle > -22 and len(close) < 2:
            continue
        count = int((l - 0.8) // BAY)
        row = [("", 0)] * count
        for k in close:
            i = int(np.clip(shapely.line_locate_point(wall, at[k]) / l * count, 0, count - 1))
            free = [j for j in sorted(range(count), key=lambda j: abs(j - i)) if not row[j][0]]
            if free and abs(free[0] - i) < 4 and names[k][0].lower() not in {r[0].lower() for r in row}:
                row[free[0]] = names[k]
                used.add(k)
        out.append(dict(wall=[round(float(v), 1) for v in (*a, *b)], tenants=[v for r in row for v in r]))
    return out


def plan():
    R = np.load(CACHE / "roads2.npz")
    pts, start, kind = R["pts"], R["start"], R["kind"].astype(int)
    lines = shapely.linestrings(pts[:, :2], indices=np.repeat(np.arange(len(kind)), np.diff(start)))
    ltree = shapely.STRtree(lines)
    ir, ig = load("infrastructure", ["class", "geometry"])
    icls = np.array([r["class"] or "" for r in ir])
    lots = np.array([big(q) for q in ig[(icls == "parking") & np.isin(shapely.get_type_id(ig), (3, 6))]])
    ptree = shapely.STRtree(lots)
    br, bg = load("building", ["id", "names", "geometry"])
    btree = shapely.STRtree(bg)
    height = np.load(CACHE / "heights.npz")["height"]
    wg = load("water", ["geometry"])[1]
    wtree = shapely.STRtree(wg)
    zones = {}
    for r, g in zip(*load("land_use", ["names", "geometry"])):
        n = english(r["names"]) or ""
        if n.startswith("JLT Cluster ") and n[-1] in CLUSTERS:
            zones[n[-1]] = g
    decks = []
    for name in sorted(zones):
        near = zones[name].centroid.buffer(150)
        ids = [i for i in ltree.query(near, predicate="intersects") if 7 <= kind[i] <= 8]
        # The roundabout: the circle most road points lie on, all the way round.
        p = shapely.get_coordinates(shapely.segmentize(lines[ids], 1.0))
        p = p[shapely.contains_xy(zones[name].buffer(20), p)]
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
        _, c, r, _ = best
        here = shapely.Point(c)
        towers = [k for k in btree.query(here, predicate="dwithin", distance=62) if (bg[k].area > 680 or height[k] > 60 and bg[k].area > 400)
                  and here.distance(bg[k].centroid) < 75]
        halls = lots[ptree.query(here, predicate="dwithin", distance=75)]
        halls = [q for q in halls if here.distance(q.centroid) < 90 and q.area > 300]
        turn = np.radians(TURN[name])
        # Local x and z as three.js turns them: x = (cos, -sin), z = (sin, cos) of world x and south.
        lx, lz = np.array([np.cos(turn), np.sin(turn)]), np.array([np.sin(turn), -np.cos(turn)])
        local = lambda g: affine_transform(g, [lx[0], lx[1], lz[0], lz[1], -lx @ c, -lz @ c])
        world = lambda g: affine_transform(g, [lx[0], lz[0], lx[1], lz[1], *c])
        flat = [local(q) for q in halls]
        front, loops = [], []
        for s in (-1, 1):
            f = [q for q in flat if q.centroid.x * s > 12 and q.centroid.y > 28 and q.bounds[3] < 92 and q.area > 900]
            b = [q for q in flat if q.centroid.x * s > 12 and q.centroid.y < -12 and q.area > 300]
            x = sorted((s * 15, s * 62))
            front.append(max(f, key=lambda q: q.area) if f else shapely.box(x[0], 28, x[1], 73))
            x = sorted((s * 24, s * 50))
            loops.append(min(b, key=lambda q: q.distance(shapely.Point(0, 0))) if b else shapely.box(x[0], -54, x[1], -24))
        half = float(np.clip(min(front[1].bounds[0], -front[0].bounds[2]), 13, 16))
        foot = float(np.clip(max(q.bounds[3] for q in front), 68, 84))
        body = [local(big(bg[k])) for k in towers]
        side = [q for q in body if abs(q.centroid.x) > 28 and q.centroid.y > -30]
        back = [q for q in body if q not in side]
        disc = shapely.Point(0, 0).buffer(r + 5)
        hull = shapely.union_all([disc, *loops, *[q.buffer(3, join_style="mitre") for q in side]]).convex_hull
        tail = shapely.union_all([disc, *[q.buffer(3, join_style="mitre") for q in back]]).convex_hull
        wide = max(abs(v) for q in front for v in (q.bounds[0], q.bounds[2]))
        neck = shapely.box(max(-wide, hull.bounds[0]), 0, min(wide, hull.bounds[2]), 34)
        g = shapely.union_all([hull, tail, neck, *[q.buffer(1, join_style="mitre") for q in front]], grid_size=0.01)
        roads = [lines[i].buffer(R["width"][i].max() / 2 + 3) for i in ltree.query(near, predicate="intersects") if kind[i] <= 6]
        g = shapely.difference(g, local(shapely.union_all([*roads, *[q.buffer(3) for q in wg[wtree.query(near)]]])))
        others = [local(bg[k]).buffer(1.5) for k in btree.query(near) if height[k] > 14 and k not in towers]
        g = shapely.difference(big(g), shapely.union_all(others))
        slot = shapely.box(-half, RAMP, half, foot + 30)
        g = big(g).buffer(2, join_style="mitre").buffer(-4, join_style="mitre").buffer(2, join_style="mitre")
        g = big(shapely.difference(shapely.Polygon(big(g).exterior), slot)).simplify(0.4)
        ramp = shapely.box(-half, RAMP - 0.5, half, foot)
        region = world(shapely.union_all([shapely.Polygon(g.exterior), ramp]))
        blocked = shapely.union_all([local(bg[k]).buffer(0.6) for k in btree.query(near)])
        bays = [v for q in front for v in stalls(q, blocked, g, half)]
        rear = [v for q in loops for v in lakeside(q, blocked, g, float(r))]
        rnd = lambda q: [round(float(v), 1) for v in q]
        # The street below is not quite level: how it rises along x and z, measured
        # from the middle, as a plane that nowhere dips under the terrain.
        spots = np.array([(u, v) for u in range(-60, 61, 6) for v in np.arange(RAMP, foot + 6, 4.0)])
        rise = terrain_at(c + spots[:, :1] * lx + spots[:, 1:] * lz) - terrain_at(c)
        plane = np.column_stack([spots, np.ones(len(spots))])
        fit = np.linalg.lstsq(plane, rise, rcond=None)[0]
        fit[2] += max((rise - plane @ fit).max(), 0)
        solid = shapely.union_all([*(local(bg[k]) for k in btree.query(near) if k not in towers), *(local(shapely.buffer(q, 5)) for q in wg[wtree.query(near)]),
                                   *(local(lines[i].buffer(R["width"][i].max() / 2 + 0.6)) for i in ltree.query(near, predicate="intersects"))])
        shops = arcade(np.array(g.exterior.coords), solid, world, shapely.LineString([(-half - 3, RAMP), (half + 3, RAMP)]))
        decks.append(dict(
            name=name, region=region, x=round(c[0] - X0, 1), z=round(TOP - c[1], 1), turn=round(float(turn), 4), ring=round(float(r), 1),
            half=round(half, 1), foot=round(foot, 1), rise=[round(float(v), 5) for v in fit], edge=rnd(np.array(g.exterior.coords)[:-1].ravel()),
            bays=[v for b in bays for v in b], halls=[rnd(q.bounds) for q in front], lots=[rnd(q.bounds) for q in loops], shops=shops, rear=[v for b in rear for v in b],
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
            if any(np.hypot(*(a - w["wall"][:2])) < 0.3 and np.hypot(*(b - w["wall"][2:])) < 0.3 for w in d["shops"]):
                # Tubs and trees in front of the shops, out of the way of their doors.
                for k, m in enumerate(np.arange(4, l - 2, 6.0)):
                    put(*(a + t * m + n * 7.2), (BALL, SHRUB, TREE, BALL, BLOSSOM)[k % 5], k, 0.8)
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
        print(d["name"], len(d["bays"]) // 3, "+", len(d["rear"]) // 3, "bays,", sum(len(w["tenants"]) // 2 for w in d["shops"]), "shops", [v for w in d["shops"] for v in w["tenants"][::2] if v], "turn", round(np.degrees(d["turn"])), "ring", d["ring"], "half", d["half"], "foot", d["foot"], [t["name"] for t in d["towers"]])
    if len(sys.argv) > 1:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        fig, ax = plt.subplots(4, 6, figsize=(30, 20))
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
            a.plot([-d["half"], -d["half"], d["half"], d["half"]], [RAMP, d["foot"], d["foot"], RAMP], "m")
            a.set_aspect("equal"); a.set_title(d["name"]); a.set_xlim(-100, 100); a.set_ylim(-100, 100); a.grid(alpha=0.3)
        plt.tight_layout()
        plt.savefig(sys.argv[1], dpi=50)
