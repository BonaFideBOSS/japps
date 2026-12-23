"""Stage 2: bare-earth terrain from the Copernicus surface model, 25 m pixels."""
import glob

import numpy as np
import rasterio
import rasterio.features
import shapely
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject
from scipy import ndimage as ndi

import sites
from common import *

crs = rasterio.crs.CRS.from_proj4(PROJ.srs)
W, H = NX * BLOCK, NY * BLOCK
TOP = Y0 + H


def grid(res):
    return from_origin(X0, TOP, res, res), (int(H / res), int(W / res))


def warp(paths, res, bands, dtype, how):
    tf, shape = grid(res)
    out = np.zeros((bands, *shape), dtype)
    for p in paths:
        with rasterio.open(p) as s:
            for b in range(bands):
                tmp = np.zeros(shape, dtype)
                reproject(rasterio.band(s, b + 1), tmp, dst_transform=tf, dst_crs=crs,
                          resampling=how, src_nodata=0, dst_nodata=0, num_threads=4)
                out[b] = np.where(tmp != 0, tmp, out[b])
    return out


dsm = warp(sorted(glob.glob(str(WORK / "dem/*.tif"))), 25, 1, np.float32, Resampling.bilinear)[0]
np.save(CACHE / "dsm25.npy", dsm)
_, bg = load("building", ["geometry"])
c = shapely.centroid(bg)
area = shapely.area(bg)
tf25, sh25 = grid(25)
ix = ((shapely.get_x(c) - X0) / 25).astype(int)
iy = ((TOP - shapely.get_y(c)) / 25).astype(int)
ok = (ix >= 0) & (ix < sh25[1]) & (iy >= 0) & (iy < sh25[0])
dens = np.zeros(sh25, np.float32)
np.add.at(dens, (iy[ok], ix[ok]), area[ok])
urban = np.clip(ndi.gaussian_filter(dens, 10) / 625 * 14, 0, 1)
# The Copernicus model is a surface model. Under built-up areas, keep the low
# envelope so buildings do not become hills.
low = ndi.minimum_filter(ndi.gaussian_filter(dsm, 1), 13)
low = ndi.gaussian_filter(ndi.maximum_filter(low, 9), 9)
ground = ndi.gaussian_filter(dsm, 1.2) * (1 - urban) + low * urban
sea = np.load(CACHE / "sdf.npy", mmap_mode="r")[2::5, 2::5] > 128
ground = np.maximum(ground, 1.6)
rough = dsm > 180  # keep Hatta's mountains crisp
ground = np.where(rough, ndi.gaussian_filter(dsm, 0.8), ground)
low_sea = sea & (ground < 12)
ground = np.where(low_sea, 0.0, ground)
# Reservoirs in the mountains are level; the surface model shows slopes across them.
wrow, wg = load("water", ["id", "geometry"])
for r, q in zip(wrow, wg):
    if r["id"][:8] in ("613949b3", "3df3f088", "6e868b66"):  # behind Hatta Dam and its neighbours
        wet = rasterio.features.rasterize([(q, 1)], out_shape=sh25, transform=tf25, dtype="uint8", all_touched=True) > 0
        print("lake", r["id"][:8], "from", ground[wet].min(), "to", ground[wet].max(), "now", np.percentile(ground[wet], 50))
        ground[wet] = np.percentile(ground[wet], 50)
# Sites that are level in reality: height, level within, back to the terrain at (metres from the middle).
for s in sites.SITES:
    if not s["level"]:
        continue
    h, near, far = s["level"]
    d = np.hypot(X0 + (np.arange(sh25[1]) + 0.5) * 25 - s["origin"][0], (TOP - (np.arange(sh25[0]) + 0.5) * 25 + s["origin"][1])[:, None])
    t = np.clip((d - near) / (far - near), 0, 1)
    t = t * t * (3 - 2 * t)
    ground = h * (1 - t) + ground * t
np.save(CACHE / "ground25.npy", ground.astype(np.float32))
print("terrain", ground.min(), ground.max(), "burj", ground[int(TOP / 25), int(-X0 / 25)])
