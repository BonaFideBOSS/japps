"""Stage 4b: how strongly dunes and rock are sculpted at each 50 m terrain node.

The elevation model is too coarse for single dunes, so the renderer adds them.
This stage decides where: only on open sand that really undulates, and never
near roads, buildings or water. Positive values are dune heights and negative
ones rock roughness, both in decimetres; they are stored after the terrain."""
import gzip
import json

import numpy as np
import shapely
from scipy import ndimage as ndi

from common import *

OUT = PUBLIC / "ground"
TOP = Y0 + NY * BLOCK
SHAPE = (NY * 160 + 1, NX * 160 + 1)


def near(x, y, reach):
    """Distance in metres from every node to the nearest given point."""
    m = np.ones(SHAPE, bool)
    i, j = np.round((TOP - y) / STEP).astype(int), np.round((x - X0) / STEP).astype(int)
    ok = (i >= 0) & (j >= 0) & (i < SHAPE[0]) & (j < SHAPE[1])
    m[i[ok], j[ok]] = False
    return np.clip((ndi.distance_transform_edt(m) * STEP - reach) / 110, 0, 1)


def amplitude():
    g = np.load(CACHE / "ground25.npy")
    rough = np.sqrt(ndi.gaussian_filter((g - ndi.gaussian_filter(g, 10)) ** 2, 14))
    slope = ndi.gaussian_filter(np.hypot(*np.gradient(ndi.gaussian_filter(g, 1.5), 25)), 2)
    to = lambda a: np.pad(a[::2, ::2], ((0, 1), (0, 1)), mode="edge")
    g, rough, slope = to(g), to(rough), to(slope)
    red, blue, nir = (ndi.uniform_filter(np.asarray(np.load(CACHE / f"s2_{b}.npy", mmap_mode="r")[::3, ::3], np.float32), 7)
                      for b in ("B04", "B02", "B08"))
    zoom = lambda a: a[np.minimum((np.arange(SHAPE[0]) * STEP / 24).astype(int), a.shape[0] - 1)][
        :, np.minimum((np.arange(SHAPE[1]) * STEP / 24).astype(int), a.shape[1] - 1)]
    ratio, green, bright = zoom(red / np.maximum(blue, 1)), zoom((nir - red) / (nir + red + 1)), zoom(red)
    R = np.load(CACHE / "roads2.npz")
    kind = np.repeat(R["kind"], np.diff(R["start"]))
    p, last = R["pts"][:, :2], R["start"][1:] - 1
    a, b = np.delete(np.arange(len(p)), last), np.delete(np.arange(1, len(p) + 1), last)
    n = np.minimum((np.hypot(*(p[b] - p[a]).T) / 25).astype(int) + 1, 400)
    s = np.repeat(np.arange(len(a)), n)
    t = (np.arange(n.sum()) - np.repeat(np.cumsum(n) - n, n)) / np.repeat(n, n)
    q, k = p[a][s] + (p[b] - p[a])[s] * t[:, None], kind[a][s]
    H = np.load(CACHE / "heights.npz")
    sea = np.load(CACHE / "sdf.npy", mmap_mode="r")[::10, ::10] > 90
    wet = np.argwhere(sea)
    free = near(H["x"], H["y"], 60) * near(wet[:, 1] * 50 + X0, TOP - wet[:, 0] * 50, 60)
    # Wider than the diagonal of a terrain cell, so that no sand rises onto the asphalt.
    paved = near(q[k <= 8, 0], q[k <= 8, 1], 120) * near(q[k >= 20, 0], q[k >= 20, 1], 120)
    # Footpaths and tracks may cross low dunes.
    tracks = 0.3 + 0.7 * near(q[(k > 8) & (k < 20), 0], q[(k > 8) & (k < 20), 1], 25)
    mountain = np.clip((ndi.gaussian_filter(slope, 1) - 0.1) / 0.18, 0, 1) * (g > 190) * (ratio < 1.9)
    dune = np.clip((rough - 0.55) / 2.2, 0, 1) * 7.5 + np.clip((ratio - 2.05) / 0.5, 0, 1) * 2.5
    dune *= np.clip((ratio - 1.5) / 0.25, 0, 1) * np.clip((0.17 - green) / 0.04, 0, 1) * (bright > 1800) * (mountain < 0.05)
    out = dune * free * paved * tracks * 10 - mountain * free * paved * 75
    out = ndi.gaussian_filter(out, 1) * (free * paved > 0)
    return out.round().clip(-120, 120).astype("i1")


if __name__ == "__main__":
    grid = amplitude()
    total = 0
    for i, j, _ in json.load(open(PUBLIC / "map.json"))["blocks"]:
        f = OUT / f"{i}_{j}.bin"
        terrain = gzip.decompress(f.read_bytes())[: 161 * 161 * 2]
        part = grid[j * 160:(j + 1) * 160 + 1, i * 160:(i + 1) * 160 + 1]
        total += (np.abs(part) > 5).mean()
        f.write_bytes(gzip.compress(terrain + part.tobytes() if part.any() else terrain, 9, mtime=0))
    print("sculpted share", round(total / len(list(OUT.glob("*.bin"))), 3))
    np.save(CACHE / "nature_relief.npy", grid)
