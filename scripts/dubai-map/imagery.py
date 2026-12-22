"""Stage 1: cloud-free Sentinel-2 ground colour (one band per run, 8 m pixels)."""
import sys

import numpy as np
import rasterio
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject

from common import *

band = sys.argv[1]
crs = rasterio.crs.CRS.from_proj4(PROJ.srs)
tf = from_origin(X0, Y0 + NY * BLOCK, 8, 8)
out = np.zeros((NY * 1000, NX * 1000), np.uint16)
# All scenes are from one pass on 13 December 2026, checked by eye to be clear.
# The 16 December pass only fills open sea in the far west.
for scene in ("CN_20261213", "CP_20261213", "DN_20261213", "BN_20261213", "BN_20261216"):
    if not (WORK / f"s2/{scene}_{band}.tif").exists():
        continue
    with rasterio.open(WORK / f"s2/{scene}_{band}.tif") as s:
        tmp = np.zeros_like(out)
        reproject(rasterio.band(s, 1), tmp, dst_transform=tf, dst_crs=crs,
                  resampling=Resampling.cubic, src_nodata=0, dst_nodata=0, num_threads=2)
        out = np.where(out == 0, tmp, out)
np.save(CACHE / f"s2_{band}.npy", out)
print(band, "missing", (out == 0).mean(), np.percentile(out[out > 0], [1, 50, 99]))
