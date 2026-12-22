"""Stage 4: ground colour, shoreline and terrain for each 8 km block."""
import concurrent.futures as cf
import gzip
import json

import numpy as np
import shapely
from PIL import Image
from rasterio.features import rasterize
from rasterio.transform import from_origin
from scipy import ndimage as ndi

from common import *

OUT = PUBLIC / "ground"
OUT.mkdir(parents=True, exist_ok=True)
TOP = Y0 + NY * BLOCK
emirate = dubai()
bands = [np.load(CACHE / f"s2_{b}.npy", mmap_mode="r") for b in ("B04", "B03", "B02")]
sdf = np.load(CACHE / "sdf.npy", mmap_mode="r")
ground = np.load(CACHE / "ground25.npy")
nodes = ndi.uniform_filter(ground, 2)[::2, ::2]  # value at 50 m grid nodes
nodes = np.pad(nodes, ((0, 1), (0, 1)), mode="edge")


def lift_shadows():
    """Tower shadows baked into the photo would fight the live lighting, so
    dark ground in built-up areas is raised towards its neighbourhood."""
    total = sum(np.asarray(b).astype(np.float32) for b in bands)
    coarse = total[::12, ::12]
    typical = ndi.zoom(ndi.percentile_filter(coarse, 62, 11), 12, order=1)[: total.shape[0], : total.shape[1]]
    typical = np.pad(typical, [(0, total.shape[i] - typical.shape[i]) for i in (0, 1)], mode="edge")
    d = np.load(CACHE / "heights.npz")
    tall = np.zeros((NY * 100, NX * 100), np.float32)
    ok = d["height"] > 14
    u, v = ((d["x"][ok] - X0) / 80).astype(int), ((TOP - d["y"][ok]) / 80).astype(int)
    np.maximum.at(tall, (v.clip(0, NY * 100 - 1), u.clip(0, NX * 100 - 1)), np.minimum(d["height"][ok] / 25, 1))
    tall = ndi.zoom(np.minimum(ndi.gaussian_filter(ndi.maximum_filter(tall, 5), 1), 1), 10, order=1)
    nir, red = np.load(CACHE / "s2_B08.npy", mmap_mode="r"), bands[0]
    green = (np.asarray(nir) > np.asarray(red) * 1.5)
    wet = np.asarray(sdf[2::8, 2::8]).repeat(5, 0).repeat(5, 1)[: total.shape[0], : total.shape[1]] > 118
    gain = np.clip(typical * 0.86 / np.maximum(total, 1), 1, 5)
    gain[green | wet] = 1
    return 1 + (gain - 1) * tall


def tone(a):
    """Surface reflectance to sRGB, with a soft shoulder for bright sand."""
    v = a.astype(np.float32) / 10000 * 1.45
    v = np.where(v > 0.55, 0.55 + 0.45 * np.tanh((v - 0.55) / 0.45), v)
    return v.clip(0, 1) ** (1 / 2.2)


def outside_mask(x0, y1, size, res):
    m = rasterize([(emirate, 1)], out_shape=(size, size), transform=from_origin(x0, y1, res, res), dtype="uint8")
    return ndi.gaussian_filter(m.astype(np.float32), 60 / res)


def block(job):
    i, j = job
    x0, y1 = X0 + i * BLOCK, TOP - j * BLOCK
    s = np.s_[j * 1000:(j + 1) * 1000, i * 1000:(i + 1) * 1000]
    rgb = np.dstack([tone(np.asarray(b[s]) * lift[s]) for b in bands])
    rgb[np.asarray(bands[0][s]) == 0] = (0.09, 0.22, 0.27)
    inside = outside_mask(x0, y1, 1000, 8)[..., None]
    haze = rgb.mean(2, keepdims=True) * 0.45 + np.array([0.42, 0.40, 0.37])
    rgb = rgb * inside + haze * (1 - inside)
    Image.fromarray((rgb * 255).astype(np.uint8)).save(OUT / f"{i}_{j}.webp", quality=80, method=5)
    w = np.asarray(sdf[j * 1600:(j + 1) * 1600, i * 1600:(i + 1) * 1600])
    kind = "land" if w.max() < 100 else "sea" if w.min() > 156 else "mixed"
    if kind == "mixed":
        Image.fromarray(w).save(OUT / f"{i}_{j}w.webp", quality=88, method=5)
    h = (nodes[j * 160:(j + 1) * 160 + 1, i * 160:(i + 1) * 160 + 1] * 10).round().astype(np.int32)
    d = np.diff(h, axis=1, prepend=0).astype("<i2")
    (OUT / f"{i}_{j}.bin").write_bytes(gzip.compress(d.tobytes(), 9, mtime=0))
    return [i, j, kind]


if __name__ == "__main__":
    shapely.prepare(emirate)
    lift = lift_shadows()
    # Far-west sea without any islands is left to the horizon shader.
    land = dubai("land").buffer(4000)
    jobs = [(i, j) for j in range(NY) for i in range(NX)
            if land.intersects(shapely.box(X0 + i * BLOCK, TOP - (j + 1) * BLOCK, X0 + (i + 1) * BLOCK, TOP - j * BLOCK))]
    with cf.ThreadPoolExecutor(4) as ex:
        done = list(ex.map(block, jobs))
    # Whole-emirate picture for the horizon.
    small = np.dstack([tone(ndi.zoom(np.asarray(b[::4, ::4]), 0.5, order=1)) for b in bands])
    small[small.max(2) == 0] = (0.09, 0.22, 0.27)
    size = small.shape[:2]
    m = rasterize([(emirate, 1)], out_shape=size, transform=from_origin(X0, TOP, NX * BLOCK / size[1], NY * BLOCK / size[0]), dtype="uint8")[..., None]
    small = small * m + (small.mean(2, keepdims=True) * 0.45 + np.array([0.42, 0.40, 0.37])) * (1 - m)
    Image.fromarray((small * 255).astype(np.uint8)).save(PUBLIC / "overview.webp", quality=80, method=6)
    json.dump(done, open(CACHE / "blocks.json", "w"))
    print(len(done), "blocks")
