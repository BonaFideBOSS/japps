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


def filled(rgb, known):
    """The satellite left gaps, most of them in the Gulf: they take the colour of what
    lies round them, from near by first."""
    if known.all():
        return rgb
    out, done = rgb * known[..., None], known.copy()
    for s in (3, 12, 48, 192, 600):
        weight = ndi.gaussian_filter(known.astype(np.float32), s, mode="nearest")
        ok = ~done & (weight > 0.02)
        if ok.any():
            near = np.dstack([ndi.gaussian_filter(rgb[..., k] * known, s, mode="nearest") for k in range(3)])
            out[ok] = (near / np.maximum(weight, 1e-6)[..., None])[ok]
            done |= ok
    out[~done] = SEA
    # What was filled runs into what was seen without an edge.
    soft = np.dstack([ndi.gaussian_filter(out[..., k], 4, mode="nearest") for k in range(3)])
    rim = ndi.gaussian_filter(ndi.minimum_filter(known.astype(np.float32), 9), 3)[..., None]
    return out * rim + soft * (1 - rim)


# The deep Gulf where no picture is near.
SEA = np.array([0.105, 0.235, 0.262], np.float32)


def beyond(rgb, inside):
    """Neighbouring emirates as they are, a little paler; the sea has no border at all."""
    land = np.clip((rgb[..., :1] - rgb[..., 2:] + 0.02) / 0.05, 0, 1)
    pale = rgb * 0.72 + rgb.mean(2, keepdims=True) * 0.16 + np.array([0.075, 0.07, 0.062])
    return rgb + (pale - rgb) * land * (1 - inside)


def block(job):
    i, j = job
    x0, y1 = X0 + i * BLOCK, TOP - j * BLOCK
    s = np.s_[j * 1000:(j + 1) * 1000, i * 1000:(i + 1) * 1000]
    rgb = np.dstack([tone(np.asarray(b[s]) * lift[s]) for b in bands])
    known = np.asarray(bands[0][s]) > 0
    if not known.all():
        # From the small picture of the whole map, so that neighbouring blocks agree.
        k = small.shape[0] / (NY * 1000)
        part = small[round(j * 1000 * k):round((j + 1) * 1000 * k), round(i * 1000 * k):round((i + 1) * 1000 * k)]
        wide = np.dstack([ndi.zoom(part[..., c], (1000 / part.shape[0], 1000 / part.shape[1]), order=1) for c in range(3)])
        rim = ndi.gaussian_filter(ndi.minimum_filter(known.astype(np.float32), 25), 8)[..., None]
        rgb = np.where(known[..., None], rgb, wide) * rim + wide * (1 - rim)
    rgb = beyond(rgb, outside_mask(x0, y1, 1000, 8)[..., None]).clip(0, 1)
    Image.fromarray((rgb * 255).astype(np.uint8)).save(OUT / f"{i}_{j}.webp", quality=80, method=5)
    w = np.asarray(sdf[j * 1600:(j + 1) * 1600, i * 1600:(i + 1) * 1600])
    kind = "land" if w.max() < 100 else "sea" if w.min() > 156 else "mixed"
    if kind == "mixed":
        Image.fromarray(w).save(OUT / f"{i}_{j}w.webp", quality=88, method=5)
    h = (nodes[j * 160:(j + 1) * 160 + 1, i * 160:(i + 1) * 160 + 1] * 10).round().astype(np.int32)
    d = np.diff(h, axis=1, prepend=0).astype("<i2")
    (OUT / f"{i}_{j}.bin").write_bytes(gzip.compress(d.tobytes(), 9, mtime=0))
    return [i, j, kind]


def whole():
    """The whole map in one small picture, gaps in the satellite's filled."""
    b = [np.asarray(b[::4, ::4]) for b in bands]
    known = ndi.zoom((b[0] > 0).astype(np.float32), 0.5, order=1) > 0.999
    return filled(np.dstack([tone(ndi.zoom(a, 0.5, order=1)) for a in b]), known)


small = whole()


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
    size = small.shape[:2]
    m = rasterize([(emirate, 1)], out_shape=size, transform=from_origin(X0, TOP, NX * BLOCK / size[1], NY * BLOCK / size[0]), dtype="uint8")
    flat = beyond(small, ndi.gaussian_filter(m.astype(np.float32), 6)[..., None]).clip(0, 1)
    Image.fromarray((flat * 255).astype(np.uint8)).save(PUBLIC / "overview.webp", quality=80, method=6)
    json.dump(done, open(CACHE / "blocks.json", "w"))
    print(len(done), "blocks")
