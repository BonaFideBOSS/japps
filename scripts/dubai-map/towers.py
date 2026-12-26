"""Towers that somebody described one by one, see TOWERS.md: puts them into finished map tiles.

    python towers.py              all tiles that hold one, and the far view of the city
    python towers.py 27_19 28_18  only these tiles
    python towers.py --check      only reads the descriptions and says what is wrong

The descriptions lie in towers/*.json, one file for each area. A tile keeps those that stand in it as they are, with
their place, their turn and the outline of the map, and the numbers of the buildings they replace. The worker builds them
from that, see src/features/games/dubai-drive/towers. It takes seconds and may run as often as you like: whatever an
earlier run put in is taken out first. `tiles.py` does the same at its end."""
import gzip
import hashlib
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely

from common import *

HERE = Path(__file__).resolve().parent / "towers"
TOP = Y0 + NY * BLOCK
# Kept in the file of the area for its author only.
NOTES = ("photos", "source", "seen", "guess", "height")


def read(folder=HERE):
    """All descriptions; two of one building are a mistake."""
    out, seen = [], {}
    for path in sorted(Path(folder).glob("*.json")):
        for t in json.loads(path.read_text())["towers"]:
            t = dict(t, file=path.stem, id=[t["id"]] if isinstance(t["id"], str) else t["id"])
            for i in t["id"]:
                assert i[:8] not in seen, f"{path.name}: {t['name']} replaces {i}, as {seen[i[:8]]} does"
                seen[i[:8]] = f"{path.name}: {t['name']}"
            out.append(t)
    return out


def outlines(ids):
    """Outlines of these buildings, x east and y north, without reading the whole map into memory."""
    found = {}
    for batch in pq.ParquetFile(WORK / "data/d_building.parquet").iter_batches(20000, columns=["id", "geometry"]):
        here = [(k, i[:8]) for k, i in enumerate(batch["id"].to_pylist()) if i[:8] in ids]
        if here:
            shapes = project(shapely.from_wkb(batch["geometry"].take([k for k, _ in here]).to_numpy(zero_copy_only=False)))
            found.update({i: g for (_, i), g in zip(here, shapes)})
    return found


def one_ring(shapes):
    """The outline of a tower: that of its building, or one around several."""
    g = shapes[0]
    if len(shapes) > 1:
        g = shapely.union_all([s.buffer(0.6, join_style="mitre") for s in shapes]).buffer(-0.6, join_style="mitre")
    return g if g.geom_type == "Polygon" else g.convex_hull


def across(g):
    """Compass bearing across the longest side of an outline."""
    p = shapely.get_coordinates(g.exterior)
    d = np.diff(p, axis=0)
    k = int(np.argmax(np.hypot(*d.T).round(1)))
    n = np.array([d[k][1], -d[k][0]])
    mid = (p[k] + p[k + 1]) / 2
    if (mid - [g.centroid.x, g.centroid.y]) @ n < 0:
        n = -n
    return math.degrees(math.atan2(n[0], n[1])) % 360


def settle(towers, shapes=None):
    """Gives every tower its place, turn and outline, in metres east and north."""
    shapes = shapes or outlines({i[:8] for t in towers for i in t["id"]})
    for t in towers:
        own = [shapes[i[:8]] for i in t["id"] if i[:8] in shapes]
        lost = [i for i in t["id"] if i[:8] not in shapes]
        assert not lost, f"{t['file']}.json: {t['name']}: the map has no building {', '.join(lost)}"
        g = one_ring(own) if own else None
        t["shapes"], t["ring"] = own, g
        t["x"], t["y"] = PROJ(t["at"][1], t["at"][0]) if t.get("at") else (g.centroid.x, g.centroid.y)
        t["front"] = t.get("front", across(g) if g else 180)
    return towers


def tile_of(x, y):
    return int((x - X0) // TILE), int((TOP - y) // TILE)


def middle(tile):
    return X0 + (tile[0] + 0.5) * TILE, TOP - (tile[1] + 0.5) * TILE


def packed(t):
    """What the tile keeps of a tower: metres from its middle, z points south."""
    cx, cy = middle(tile_of(t["x"], t["y"]))
    out = {k: v for k, v in t.items() if k not in (*NOTES, "shapes", "ring", "file", "at", "x", "y", "id")}
    out.update(id=t["id"][0], x=round(t["x"] - cx, 2), z=round(cy - t["y"], 2), front=round(t["front"], 2))
    if t["ring"] is not None and any(isinstance(p["plan"], dict) and "map" in p["plan"] for p in t["parts"]):
        ring = shapely.get_coordinates(t["ring"].simplify(0.15).exterior)[:-1]
        out["ring"] = [round(float(v), 2) for x, y in ring for v in (x - cx, cy - y)]
    return out


def centres(arrays):
    """Middle of every building of a tile in metres, as the worker counts them."""
    if "b_n" not in arrays:
        return np.zeros((0, 2))
    n = arrays["b_n"].astype(int)
    step = arrays["b_xy"].reshape(-1, 2).astype(float)
    first = np.r_[0, np.cumsum(n)[:-1]]
    total = np.cumsum(step, axis=0)
    p = total - np.repeat(np.r_[np.zeros((1, 2)), total][first], n, axis=0)
    ring = np.r_[0, np.cumsum(arrays["b_rings"].astype(int))[:-1]]
    return np.array([p[first[r]:first[r] + n[r]].mean(0) for r in ring]) / 10


def dress(tile, meta, arrays, towers):
    """Adds to the head of a tile what stands in it; true if something changed."""
    before = json.dumps([meta.get("towers"), meta.get("gone")])
    meta.pop("towers", None)
    meta.pop("gone", None)
    cx, cy = middle(tile)
    room = shapely.box(cx - TILE / 2 - 60, cy - TILE / 2 - 60, cx + TILE / 2 + 60, cy + TILE / 2 + 60)
    old = [g for t in towers for g in t["shapes"] if g.intersects(room)]
    spots = centres(arrays) * [1, -1] + [cx, cy]
    if old and len(spots):
        # The middle of an angled building may lie outside of it.
        same = [np.hypot(*(spots - shapely.get_coordinates(g.exterior)[:-1].mean(0)).T) < 3 for g in old]
        inside = shapely.contains_xy(shapely.union_all(old).buffer(0.5), spots[:, 0], spots[:, 1]) | np.any(same, axis=0)
        meta["gone"] = [int(k) for k in np.flatnonzero(inside)]
    own = [packed(t) for t in towers if tile_of(t["x"], t["y"]) == tile]
    if own:
        meta["towers"] = own
    return before != json.dumps([meta.get("towers"), meta.get("gone")])


def unpack(path):
    """The opposite of pack in tiles.py."""
    raw = gzip.decompress(path.read_bytes())
    n = int.from_bytes(raw[:4], "little")
    head, at, out = json.loads(raw[4:4 + n]), 4 + n, {}
    for k, kind, size in head.pop("a"):
        kind = np.dtype(kind)
        out[k] = np.frombuffer(raw, kind, size, at)
        at += -(-kind.itemsize * size // 4) * 4
    return head, out


def write(path, meta, arrays):
    """As pack in tiles.py; the old file stays whole until the new one is there."""
    head = dict(meta, a=[[k, v.dtype.str[1:], int(v.size)] for k, v in arrays.items()])
    raw = json.dumps(head, ensure_ascii=False, separators=(",", ":")).encode()
    raw += b" " * (-(len(raw) + 4) % 4)
    body = [len(raw).to_bytes(4, "little"), raw]
    for v in arrays.values():
        b = np.ascontiguousarray(v).tobytes()
        body.append(b + b"\0" * (-len(b) % 4))
    new = path.with_suffix(".new")
    new.write_bytes(gzip.compress(b"".join(body), 9, mtime=0))
    os.replace(new, path)


# --- the far view: one box for every body
def rise(t, k):
    """Metres of the floor above so many storeys."""
    y, left = 0.0, k
    for n, h in t["floors"]:
        y += min(left, n) * h
        left -= min(left, n)
        if left <= 0:
            return y
    return y + left * t["floors"][-1][1]


def boxes(t):
    """Middle x and y, half width and depth, angle, foot, top and colour of the bodies of a tower."""
    storeys = sum(n for n, _ in t["floors"])
    a = math.radians(t["front"])
    right, out = np.array([-math.cos(a), math.sin(a)]), np.array([math.sin(a), math.cos(a)])
    for p in t["parts"]:
        low = rise(t, p.get("from", 0))
        high = low + p["high"] if p.get("high") else rise(t, p.get("to", storeys))
        plan, turn = p["plan"], p.get("turn", 0)
        mid = np.zeros(2)
        if isinstance(plan, list):
            w, d = plan
        elif isinstance(plan, (int, float)):
            w = d = plan * 0.9
        elif "oval" in plan:
            w, d = (v * 0.9 for v in plan["oval"])
        elif "gear" in plan:
            w = d = plan["gear"][0] * 1.75
        elif "arc" in plan:
            w, d = 2 * plan["arc"][1] * math.sin(math.radians(min(plan["arc"][2], 180) / 2)), plan["arc"][1] - plan["arc"][0]
        else:
            q = np.array(plan["points"]) if "points" in plan else (shapely.get_coordinates(t["ring"].exterior) - [t["x"], t["y"]]) @ np.column_stack([right, out])
            (x0, z0), (x1, z1) = q.min(0), q.max(0)
            w, d, mid = x1 - x0, z1 - z0, np.array([(x0 + x1) / 2, (z0 + z1) / 2])
        u, v = mid + p.get("at", [0, 0])
        x, y = np.array([t["x"], t["y"]]) + right * u + out * v
        names = json.dumps([p["sides"]])
        skins = [s for k, s in t["skins"].items() if k in names] or list(t["skins"].values())
        skin = max(skins, key=lambda s: names.count(next(k for k, v in t["skins"].items() if v is s)))
        glassy = skin["is"] == "glass"
        tone = skin.get("glass" if glassy else "color") or "#c9c4b8"
        yield x, y, w / 2, d / 2, math.radians(t["front"] - turn), low, high, 2 if glassy else 1, [int(tone[i:i + 2], 16) for i in (1, 3, 5)]


def skyline(path, towers):
    """Puts the boxes of the towers into the far view and takes out those of the buildings they replace."""
    # An earlier run is undone by starting again from the file as tiles.py had written it.
    plain, note = CACHE / "city-without-towers.bin", CACHE / "city-with-towers.txt"
    if not (plain.exists() and note.exists() and note.read_text() == hashlib.sha1(path.read_bytes()).hexdigest()):
        plain.write_bytes(path.read_bytes())
    head, a = unpack(plain)
    rows = np.column_stack([a[k].reshape(-1, a["r"].size).T for k in ("xy", "wd", "zh")] + [a["r"], a["s"], a["c"].reshape(3, -1).T]).astype(int)
    far, at = {}, 0
    for i, j, n in head["tiles"]:
        far[i, j] = rows[at:at + n]
        at += n
    for t in towers:
        old = shapely.union_all(t["shapes"]).buffer(0.5) if t["shapes"] else shapely.Point()
        for tile in {tile_of(g.centroid.x, g.centroid.y) for g in t["shapes"]} & far.keys():
            (cx, cy), r = middle(tile), far[tile]
            far[tile] = r[~shapely.contains_xy(old, r[:, 0] / 10 + cx, cy - r[:, 1] / 10)]
        tile = tile_of(t["x"], t["y"])
        cx, cy = middle(tile)
        far[tile] = np.vstack([far.get(tile, np.zeros((0, 11), int))] + [
            [[round((x - cx) * 10), round((cy - y) * 10), round(w * 10), round(d * 10), round(low * 10), round(high * 10),
              round(((turn % np.pi) / np.pi) * 255), style, *tone]] for x, y, w, d, turn, low, high, style, tone in boxes(t)])
    order = sorted(far)
    F = [np.array(sorted(far[t].tolist(), key=lambda q: -q[5])).reshape(-1, 11) for t in order]
    A = np.vstack(F)
    write(path, dict(tiles=[[int(t[0]), int(t[1]), len(f)] for t, f in zip(order, F)]), dict(
        xy=A[:, :2].astype("<i2").T.ravel(), wd=A[:, 2:4].astype("<u2").T.ravel(), zh=A[:, 4:6].astype("<u2").T.ravel(),
        r=A[:, 6].astype("u1"), s=A[:, 7].astype("u1"), c=A[:, 8:11].astype("u1").T.ravel()))
    note.write_text(hashlib.sha1(path.read_bytes()).hexdigest())


def main(args):
    towers = settle(read())
    print(len(towers), "towers in", len({t["file"] for t in towers}), "files")
    if "--check" in args:
        return
    want = {tuple(map(int, a.split("_"))) for a in args}
    tiles = {tile_of(t["x"], t["y"]) for t in towers} | {tile_of(g.centroid.x, g.centroid.y) for t in towers for g in t["shapes"]}
    # Tiles that held one before may have to give it back.
    for path in sorted((PUBLIC / "tiles").glob("*.bin")):
        tile = tuple(map(int, path.stem.split("_")))
        if want and tile not in want or not want and tile not in tiles and b'"towers"' not in gzip.decompress(path.read_bytes())[:200000]:
            continue
        meta, arrays = unpack(path)
        if dress(tile, meta, arrays, towers):
            write(path, meta, arrays)
            print(f"{path.name}: {len(meta.get('towers', []))} towers, {len(meta.get('gone', []))} buildings replaced")
    if not want:
        skyline(PUBLIC / "city.bin", towers)


if __name__ == "__main__":
    main(sys.argv[1:])
