"""Stage 5b: the promenades along Dubai Marina, the canal and the Creek.

The map only knows the outline of the water. Here every stretch of bank with
buildings behind it gets a quay: a line for roads.ts lines(), which lays the
paving, the edge and the railing, plus paved ground, hedges and palms behind.
Widths come from what is free between the water, the houses and the roads.
"""
import json

import numpy as np
import shapely
from shapely.ops import substring

import decks
from common import CACHE, PROJ, load
from decks import BLOSSOM, HEDGE, PALM, TREE

STEP = 4.0
# Line kinds by place: full walk, narrow walk, edge with a railing only; and the widths of those walks.
PLACES = (
    dict(at=(25.0768, 55.1379), kinds=(7, 8, 9), wide=(10.4, 5.6, 1.0)),  # Dubai Marina
    dict(at=(25.1850, 55.2850), kinds=(10, 11, 9 + 3), wide=(7.0, 4.0, 1.0)),  # canal and Business Bay
    dict(at=(25.2550, 55.3180), kinds=(13, 14, 15), wide=(7.0, 4.0, 1.0)),  # the Creek
    dict(at=(25.0700, 55.1412), kinds=(16, 16, 17), wide=(4.0, 3.9, 1.0), lakes=1700),  # Jumeirah Lakes Towers
)


def runs(v):
    cut = np.flatnonzero(np.diff(v)) + 1
    return list(zip(np.r_[0, cut], np.r_[cut, len(v)]))


def main():
    rows, wg = load("water", ["class", "geometry"])
    wcls = np.array([r["class"] or "" for r in rows])
    built = load("building", ["geometry"])[1]
    R = np.load(CACHE / "roads2.npz")
    start, xy = R["start"], R["pts"]
    flat = (R["kind"] <= 9) & (np.maximum.reduceat(np.abs(xy[:, 2]), start[:-1]) < 0.5)
    lines = shapely.linestrings(xy[:, :2], indices=np.repeat(np.arange(len(start) - 1), np.diff(start)))[flat]
    half = R["width"].max(1)[flat] / 2
    btree, rtree = shapely.STRtree(built), shapely.STRtree(lines)
    ocean = [q for q, c in zip(wg, wcls) if c == "ocean"]
    out, plants = [], []
    for place in PLACES:
        here = shapely.Point(*PROJ(*place["at"][::-1]))
        solid = shapely.is_empty(wg) == 0
        solid &= np.isin(shapely.get_type_id(wg), (3, 6)) & (wcls != "ocean")
        if place.get("lakes"):  # every lake of the district; its decks and their shops are in the way
            own = np.flatnonzero(solid & shapely.dwithin(wg, here, place["lakes"]) & (shapely.area(wg) > 2500) & shapely.dwithin(wg, decks.region(), 150))
        else:
            own = [min(np.flatnonzero(solid & shapely.dwithin(wg, here, 30)), key=lambda k: wg[k].area)]
        water = shapely.union_all([max(shapely.get_parts(wg[k]), key=shapely.area) for k in own])
        others = shapely.STRtree(wg[np.setdiff1d(np.flatnonzero(solid), own)])
        smooth = shapely.orient_polygons(shapely.get_parts(shapely.simplify(water.buffer(-1.3), 0.6)))  # the wall stands in the water, no sand shows
        shapely.prepare(water)
        total = collected = 0
        walks = []
        for ring in shapely.get_parts(shapely.get_rings(smooth)):
            ring = shapely.LineString(ring.coords)
            if ring.length < 60:
                continue
            m = np.arange(0, ring.length, STEP)
            p = shapely.line_interpolate_point(ring, m)
            c = shapely.get_coordinates(p)
            t = np.roll(c, -1, 0) - np.roll(c, 1, 0)
            t /= np.maximum(np.hypot(*t.T), 1e-6)[:, None]
            inland = np.column_stack([t[:, 1], -t[:, 0]])  # the water lies on the left
            c += inland * 1.3  # judged from the bank itself
            lived = np.zeros(len(p), bool)
            i, j = btree.query(shapely.points(c), predicate="dwithin", distance=95)
            lived[i[shapely.area(built)[j] > 260]] = True
            grade = np.zeros(len(p), int)  # 0 nothing, 1 edge, 2 narrow, 3 full
            for g, w in ((1, place["wide"][2]), (2, place["wide"][1]), (3, place["wide"][0])):
                strip = shapely.linestrings(np.stack([c + inland * 0.3, c + inland * w], 1))
                bad = np.zeros(len(p), bool)
                bad[btree.query(strip, predicate="intersects")[0]] = True
                a, b = rtree.query(strip, predicate="dwithin", distance=20)
                bad[a[shapely.distance(strip[a], lines[b]) < half[b] + 0.4]] = True
                bad |= shapely.intersects(water, shapely.points(c + inland * w))
                bad[others.query(strip, predicate="intersects")[0]] = True
                if place.get("lakes"):
                    bad |= shapely.dwithin(strip, decks.region(), 4.2)
                grade[~bad & (grade == g - 1)] = g
            # Where the water opens to the sea there is no bank.
            for q in ocean:
                shapely.prepare(q)
                grade[shapely.contains_xy(q, *(c + inland * 6).T)] = 0
            grade[~lived & ("lakes" not in place) | (c[:, 1] > 8900)] = 0  # the harbours north of the creek have working quays
            for _ in range(3):  # short stretches take the lesser width of their neighbours
                for a, b in runs(grade):
                    if b - a < 5:
                        near = [grade[x] for x in (a - 1, b) if 0 <= x < len(grade)]
                        grade[a:b] = min(*near, grade[a]) if grade[a] > min(near) else grade[a]
            for a, b in runs(grade):
                if not grade[a] or b - a < 3:
                    continue
                walk = substring(ring, m[a], min(m[b - 1] + STEP, ring.length))
                out.append((-place["kinds"][3 - grade[a]], walk.wkt))
                walks.append(walk)
                collected += walk.length
                w = place["wide"][3 - grade[a]]
                if grade[a] < 2 or "lakes" in place:  # decks.py plants the lakesides
                    continue
                # Behind the walk: a hedge with palms, broken every 40 m by a way through.
                for k in range(a, b):
                    s = c[k] + inland[k] * (w - 0.2)
                    if k % 10 < 8:
                        plants += [(*(s + t[k] * d), HEDGE, np.arctan2(t[k][1], t[k][0]), 0.7) for d in (-1.0, 1.0)]
                    if k % 10 in (1, 3, 5, 7):
                        plants.append((*(s + inland[k] * 0.9), (PALM, PALM, TREE, PALM, BLOSSOM)[(k // 2) % 5], k * 1.7, 0.9 + k % 3 * 0.1))
            total += ring.length
        if "lakes" in place:
            print("lakes", len(own), f"{collected / 1000:.1f} of {total / 1000:.1f} km")
            continue
        land = shapely.difference(shapely.union_all(shapely.buffer(walks, 22, cap_style="flat")), shapely.union_all([water, *[q for q in others.geometries if shapely.dwithin(q, water, 30)]]))
        out.append((20, land.wkt))
        print("quays", place["at"], f"{collected / 1000:.1f} of {total / 1000:.1f} km", len(walks), "stretches")
    plants = np.array(plants)
    keep = np.ones(len(plants), bool)
    pt = shapely.points(plants[:, :2])
    keep[btree.query(pt, predicate="dwithin", distance=1.2)[0]] = False
    a, b = rtree.query(pt, predicate="dwithin", distance=20)
    keep[a[shapely.distance(pt[a], lines[b]) < half[b] + 1.2]] = False
    np.save(CACHE / "quay_plants.npy", plants[keep])
    (CACHE / "quays.json").write_text(json.dumps(out))
    print("quay plants", keep.sum())


if __name__ == "__main__":
    main()
