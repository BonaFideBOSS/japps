"""Stage 4c: how sheltered the water is at each 50 m terrain node.

Swell and surf belong to the open sea. Ponds, lakes, canals, the Marina and the
Creek lie still and have no beach. What tells them apart is how much water there
is around: more than 37 % within 1.5 km on every beach of the emirate, less than
30 % inland. Stored after the terrain and the dunes as 0 (open) to 200 (still),
so it runs after relief.py."""
import gzip
import json

import numpy as np
from scipy.signal import fftconvolve

from common import *

OUT = PUBLIC / "ground"
TOP = Y0 + NY * BLOCK
N = 161
REACH = 1500
OPEN, STILL = 0.37, 0.30
# Behind breakwaters the sea is calmer than its size tells: lat, lon, radius, stillness.
SHELTERED = [
    (25.1170, 55.1350, 1900, 0.55),  # between the fronds of the Palm Jumeirah
    (25.0925, 55.1430, 520, 0.6),  # Dubai Harbour
    (25.2700, 55.2790, 700, 0.6),  # Port Rashid
]


def stillness():
    sdf = np.load(CACHE / "sdf.npy", mmap_mode="r")
    h, w = sdf.shape[0] // 10, sdf.shape[1] // 10
    wet = (np.asarray(sdf) > 128).reshape(h, 10, w, 10).mean((1, 3)).astype(np.float32)
    r = REACH // STEP
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    disc = (x * x + y * y <= r * r).astype(np.float32)
    share = fftconvolve(np.pad(wet, r, mode="edge"), disc / disc.sum(), mode="valid")
    t = np.clip((OPEN - share) / (OPEN - STILL), 0, 1)
    out = t * t * (3 - 2 * t)
    # Squares to the nodes at their corners.
    out = np.pad(out, 1, mode="edge")
    out = (out[:-1, :-1] + out[1:, :-1] + out[:-1, 1:] + out[1:, 1:]) / 4
    row, col = np.mgrid[: out.shape[0], : out.shape[1]]
    for lat, lon, reach, much in SHELTERED:
        px, py = PROJ(lon, lat)
        d = np.hypot(X0 + col * STEP - px, TOP - row * STEP - py)
        out = np.maximum(out, much * np.clip((reach * 1.25 - d) / (reach * 0.25), 0, 1))
    return (out * 200).round().astype("u1")


if __name__ == "__main__":
    grid = stillness()
    np.save(CACHE / "still.npy", grid)
    count = 0
    for i, j, kind in json.load(open(PUBLIC / "map.json"))["blocks"]:
        f = OUT / f"{i}_{j}.bin"
        data = gzip.decompress(f.read_bytes())[: N * N * 3]
        part = grid[j * 160:(j + 1) * 160 + 1, i * 160:(i + 1) * 160 + 1]
        if kind == "mixed" and part.any():
            data = data.ljust(N * N * 3, b"\0") + part.tobytes()
            count += 1
        elif not any(data[N * N * 2:]):
            data = data[: N * N * 2]
        f.write_bytes(gzip.compress(data, 9, mtime=0))
    print("blocks with sheltered water", count)
