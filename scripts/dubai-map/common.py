"""Shared projection, grid and helpers for the Dubai map pipeline."""
import os
import pickle
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import pyproj
import shapely

WORK = Path(os.environ.get("DUBAI_WORK", "dubai-work"))
CACHE = WORK / "cache"
CACHE.mkdir(parents=True, exist_ok=True)
PUBLIC = Path(__file__).resolve().parents[2] / "public" / "dubai"

# Local metric projection. The origin is the Burj Khalifa; x points east and
# y points north, both in metres.
LON0, LAT0 = 55.27438, 25.19715
PROJ = pyproj.Proj(f"+proj=tmerc +lat_0={LAT0} +lon_0={LON0} +k=1 +ellps=WGS84")

# The world is split into 8 km ground blocks holding 4 x 4 detail tiles.
BLOCK = 8000
TILE = 2000
X0, Y0 = -64000, -66000
NX, NY = 20, 11
STEP = 50  # terrain grid spacing
# Height of a flyover one level up: 5.5 m, the clearance signposted on Dubai's main roads, and the girder.
DECK = 7.0


def project(geoms):
    """Reproject an array of lon/lat geometries to local metres."""
    def f(c):
        x, y = PROJ(c[:, 0], c[:, 1])
        return np.column_stack([x, y])
    return shapely.transform(geoms, f)


def dubai(kind="maritime"):
    return project(np.array([pickle.load(open(WORK / "data/dubai.pkl", "rb"))[kind]]))[0]


def load(name, columns=None):
    table = pq.read_table(WORK / f"data/d_{name}.parquet", columns=columns)
    geoms = shapely.from_wkb(table["geometry"].to_numpy(zero_copy_only=False))
    return table.drop(["geometry"]).to_pylist(), project(geoms)


# Streets that carry new names on their signs, but not yet in the map.
NEW_NAMES = {n: ("Garn Al Sabkha Street", "شارع قرن السبخة") for n in ("Al Jamayel Street", "شارع الجمايل")}


def english(names):
    """Prefer the English name, then the primary one."""
    if not names:
        return ""
    common = names.get("common") or []
    common = dict(common) if not isinstance(common, dict) else common
    name = (common.get("en") or names.get("primary") or "").strip()
    return NEW_NAMES[name][0] if name in NEW_NAMES else name


_nodes = None


def terrain_at(p):
    """Height of the terrain just as the game draws it, see heightAt in grid.ts."""
    global _nodes
    if _nodes is None:
        from scipy import ndimage as ndi
        _nodes = ndi.uniform_filter(np.load(CACHE / "ground25.npy"), 2)[::2, ::2].round(1)  # as blocks.py
    p = np.atleast_2d(p)
    u, v = (p[:, 0] - X0) / STEP, (Y0 + NY * BLOCK - p[:, 1]) / STEP
    i, j = np.floor(u).astype(int), np.floor(v).astype(int)
    fx, fz = u - i, v - j
    a, b, c, d = _nodes[j, i], _nodes[j, i + 1], _nodes[j + 1, i], _nodes[j + 1, i + 1]
    return np.where(fx > fz, a + fx * (b - a) + fz * (d - b), a + fz * (c - a) + fx * (d - c))
