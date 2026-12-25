"""Stage 1: signed distance to the shoreline, 5 m pixels, positive in water."""
import numpy as np
import shapely
from rasterio.features import rasterize
from rasterio.transform import from_origin
from scipy import ndimage as ndi

from common import *
import sites

W, H = NX * BLOCK, NY * BLOCK
TOP = Y0 + H


def grid(res):
    return from_origin(X0, TOP, res, res), (int(H / res), int(W / res))


RES = 5
rows, g = load("water")
wet = [x for x, r in zip(g, rows) if x.geom_type.endswith("Polygon")
       and r["class"] not in ("swimming_pool", "wastewater", "reflecting_pool", "fountain")
       and not r["is_intermittent"] and r["subtype"] not in ("stream",)]
# Linear canals that are mapped as centrelines only.
wet += [x.buffer(9) for x, r in zip(g, rows) if x.geom_type.endswith("LineString")
        and r["class"] == "canal"]
wet = [x for x in wet if not x.is_empty]
tree = shapely.STRtree(wet)
N, PAD = BLOCK // RES, 12
out = np.full((NY * N, NX * N), 1, np.uint8)
LAND = shapely.make_valid(shapely.union_all(sites.rings("land")))  # beaches that are wider today than on the map
for j in range(NY):
    for i in range(NX):
        x0, y1 = X0 + i * BLOCK - PAD * RES, TOP - j * BLOCK + PAD * RES
        size = N + 2 * PAD
        area = shapely.box(x0, y1 - size * RES, x0 + size * RES, y1)
        hit = [wet[k] for k in tree.query(area, predicate="intersects")]
        if not hit:
            continue
        # Supersample so the shoreline keeps sub-pixel accuracy.
        m = rasterize([(x, 1) for x in hit] + [(x, 0) for x in shapely.get_parts(LAND) if x.intersects(area)], out_shape=(size * 2, size * 2),
                      transform=from_origin(x0, y1, RES / 2, RES / 2), dtype="uint8")
        d = (ndi.distance_transform_edt(m) - ndi.distance_transform_edt(1 - m)) * RES / 2
        d = (d[::2, ::2] + d[1::2, ::2] + d[::2, 1::2] + d[1::2, 1::2]) / 4
        d = np.clip(128 + d * 3.17, 0, 255).round().astype(np.uint8)
        out[j * N:(j + 1) * N, i * N:(i + 1) * N] = d[PAD:-PAD, PAD:-PAD]
np.save(CACHE / "sdf.npy", out)
print("water share", (out > 128).mean())
