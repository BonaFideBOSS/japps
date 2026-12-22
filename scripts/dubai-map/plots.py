"""How a building sits on its plot: doubled outlines, its street side and its garden wall."""
import numpy as np
import shapely

from common import *


def streets(top):
    """Centre lines of streets up to a road class, with their widths."""
    R = np.load(CACHE / "roads2.npz")
    start = R["start"]
    line = shapely.linestrings(R["pts"][:, :2], indices=np.repeat(np.arange(len(start) - 1), np.diff(start)))
    ok = R["kind"] <= top
    return line[ok], R["width"][ok].max(1)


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


def fronts(shape, box, style, height, irow, ig):
    """Two bytes per building: direction of its street (0 = none) and garden wall distance.

    The direction counts clockwise from east in map view (z south) in 1/255
    turns. The wall stands that many quarter metres outside the building's
    oriented box; 0 means the plot is open.
    """
    n = len(shape)
    centre = shapely.centroid(shape)
    front = np.zeros(n, int)
    for top, reach in ((8, 40), (6, 60)):  # real streets win over car parks
        line, _ = streets(top)
        i, j = shapely.STRtree(line).query_nearest(shape, max_distance=reach, all_matches=False)
        c = shapely.get_coordinates(shapely.shortest_line(centre[i], line[j])).reshape(-1, 2, 2)
        d = c[:, 1] - c[:, 0]
        front[i] = 1 + np.round((np.arctan2(-d[:, 1], d[:, 0]) % (2 * np.pi)) / (2 * np.pi) * 254)
    yard = np.zeros(n)
    area = shapely.area(shape)
    house = np.flatnonzero((style == 0) & (height < 15) & (area > 90) & (area < 1600))
    big = np.flatnonzero(area > 55)
    reach = 11
    room = np.full(n, 4.5)
    tree = shapely.STRtree(box[big])
    a, b = tree.query(box[house], predicate="dwithin", distance=reach)
    other = big[b]
    keep = other != house[a]
    a, other = a[keep], other[keep]
    np.minimum.at(room, house[a], shapely.distance(box[house[a]], box[other]) / 2 - 0.15)
    line, width = streets(8)
    a, b = shapely.STRtree(line).query(box[house], predicate="dwithin", distance=18)
    np.minimum.at(room, house[a], shapely.distance(box[house[a]], line[b]) - width[b] / 2 - 1.6)
    known = np.array([r["class"] in ("wall", "fence", "hedge", "city_wall") for r in irow])
    a, _ = shapely.STRtree(ig[known]).query(box[house], predicate="dwithin", distance=7)
    room[house[a]] = 0
    yard[house] = np.where(room[house] < 1.4, 0, room[house])
    return front, np.round(yard * 4).astype(int)
