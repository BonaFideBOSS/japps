"""Checks the lanes in the finished tiles against raw OpenStreetMap, by position only.

Usage: lanecheck.py [TILE ...]   e.g. lanecheck.py 25_17 25_18
Every way with a lane count is sampled each 20 m. The painted piece that lies there and
runs the same way must show the same number of lanes in each direction. The tiles are
read as the browser reads them, so an error anywhere between the source and the paint
shows up here. Writes cache/lane-check.json with the places that differ.
"""
import collections
import gzip
import json
import pickle
import struct
import sys

import lanes as known
from common import *

STEP = 20.0
TOP = Y0 + NY * BLOCK


def unpack(path):
    b = gzip.decompress(path.read_bytes())
    n = struct.unpack("<I", b[:4])[0]
    meta, at, out = json.loads(b[4:4 + n]), 4 + n, {}
    for name, kind, size in meta["a"]:
        out[name] = np.frombuffer(b, np.dtype("<" + kind), size, at)
        at += -(-out[name].nbytes // 4) * 4
    return out


def pieces(t):
    """Centre lines of the painted roads of a tile, in metres, and their lanes."""
    a = unpack(PUBLIC / "tiles" / f"{t[0]}_{t[1]}.bin")
    if "r_n" not in a:
        return []
    n, c = a["r_n"], a["r_xy"].reshape(-1, 2).astype(float)
    first = np.r_[0, np.cumsum(n)]
    out, look, side = [], a["r_a"].reshape(-1, 6), a["r_l"].reshape(-1, 2)
    fine = a["r_xr"].reshape(-1, 3)
    x, y = X0 + (t[0] + 0.5) * TILE, TOP - (t[1] + 0.5) * TILE
    for k in np.flatnonzero(look[:, 0] <= 8):
        p = np.cumsum(c[first[k]:first[k + 1]], 0) * 0.1 + fine[first[k]:first[k + 1], :2] * 0.01
        z = a["r_z"][first[k]:first[k + 1]].mean() / 10
        if len(p) > 1 and not look[k, 5] >> 4 & 1:
            out.append((p * [1, -1] + [x, y], *look[k, :2], side[k, 0] % 16, side[k, 1], side[k, 0] >> 4 & 3, z))
    return out


if __name__ == "__main__":
    want = [tuple(map(int, v.split("_"))) for v in sys.argv[1:]] or [tuple(t) for t in json.load(open(PUBLIC / "map.json"))["tiles"]]
    P = [p for t in want for p in pieces(t)]
    lines = shapely.linestrings(np.vstack([p[0] for p in P]), indices=np.repeat(np.arange(len(P)), [len(p[0]) for p in P]))
    tree = shapely.STRtree(lines)
    room = shapely.union_all([shapely.box(X0 + i * TILE, TOP - (j + 1) * TILE, X0 + (i + 1) * TILE, TOP - j * TILE) for i, j in want])
    room = shapely.intersection(room, dubai())
    shapely.prepare(room)
    ways, _, _ = pickle.load(open(CACHE / "osm_ways.pkl", "rb"))
    at, info = [], []
    for w in ways:
        tags = w[3]
        oneway = tags.get("oneway") in ("yes", "1", "true") or tags.get("junction") in ("roundabout", "circular") or tags["highway"] == "motorway"
        got = known.read(tags, oneway)
        if not got:
            continue
        c = np.column_stack(PROJ([p[1] for p in w[4]], [p[2] for p in w[4]]))
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
        v = np.arange(STEP / 2, s[-1], STEP) if s[-1] > STEP else np.array([s[-1] / 2])
        q = np.column_stack([np.interp(v, s, c[:, k]) for k in (0, 1)])
        o = np.column_stack([np.interp(np.minimum(v + 1, s[-1]), s, c[:, k]) for k in (0, 1)]) - np.column_stack([np.interp(np.maximum(v - 1, 0), s, c[:, k]) for k in (0, 1)])
        at.append(np.column_stack([q, o / (np.hypot(*o.T)[:, None] + 1e-9)]))
        info += [(w[0], known.SAME[tags["highway"].replace("_link", "")], oneway, got, min(STEP, s[-1]))] * len(v)
    at = np.vstack(at)
    inside = shapely.contains_xy(room, at[:, :2])
    km, wrong = collections.defaultdict(collections.Counter), collections.defaultdict(list)
    todo = np.flatnonzero(inside)
    a, b = tree.query(shapely.points(at[todo, :2]), predicate="dwithin", distance=6.0)
    near = collections.defaultdict(list)
    for k, j in zip(a, b):
        near[int(todo[k])].append(int(j))
    for k in todo:
        way, kind, oneway, (f, r, *_, trust), step = info[k]
        q, u, best = shapely.points(at[k, :2]), at[k, 2:], None
        for j in near[int(k)]:
            s = shapely.line_locate_point(lines[j], q)
            e = shapely.get_coordinates([lines[j].interpolate(max(s - 1, 0)), lines[j].interpolate(s + 1)])
            v = (e[1] - e[0]) / (np.hypot(*(e[1] - e[0])) + 1e-9)
            if abs(u @ v) > 0.94 and (min(P[j][1], 7) == min(kind, 7)) and (not oneway or u @ v > 0):
                best = min(best or (99, 0, 0), (float(shapely.distance(lines[j], q)), j, 1 if u @ v > 0 else -1))
        c = km[kind]
        c["tagged"] += step * (1 if oneway else 2) / 1000
        if best is None:
            c["not painted here"] += step * (1 if oneway else 2) / 1000  # junction areas, roads being built, tunnels
            continue
        p = P[best[1]]
        have = (int(p[3]), int(p[4])) if best[2] > 0 else (int(p[4]), int(p[3]))
        if oneway and best[2] < 0:
            have = have[::-1]
        for n, m in ((have[0], f), (have[1], r)):
            if m or n:
                c["checked"] += step / 1000
                c["right"] += step / 1000 * (n == m)
        if have != (f, r):
            wrong[way].append((have, (f, r), [round(float(v), 1) for v in at[k, :2]]))
    names = ["motorway", "trunk", "primary", "secondary", "tertiary", "residential", "unclassified", "service"]
    total = collections.Counter()
    for k in sorted(km):
        c = km[k]
        total += c
        print(f"{names[k]:13s} tagged {c['tagged']:7.1f} km by direction, painted and checked {c['checked']:7.1f}, right {100 * c['right'] / max(c['checked'], 1e-9):5.1f} %")
    print(f"all           tagged {total['tagged']:7.1f} km by direction, painted and checked {total['checked']:7.1f}, right {100 * total['right'] / max(total['checked'], 1e-9):5.1f} %")
    drawn = collections.Counter()
    for p in P:
        L = np.hypot(*np.diff(p[0], axis=0).T).sum() / 1000 * ((p[3] > 0) + (p[4] > 0))
        drawn["main" if p[1] <= 4 else "other", int(p[5])] += L
    for g in ("main", "other"):
        n = sum(v for (q, _), v in drawn.items() if q == g)
        print(f"{g} roads, km by direction {n:.0f}:", ", ".join(f"{w} {100 * drawn[g, k] / n:.0f} %" for k, w in ((3, "lanes mapped"), (2, "total mapped"), (1, "carried on"), (0, "usual for the class"))))
    json.dump({str(w): v for w, v in wrong.items()}, open(CACHE / "lane-check.json", "w"))
    print("ways that differ somewhere", len(wrong))
