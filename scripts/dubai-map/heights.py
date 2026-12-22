"""Stage 3: a height and a facade style for every building.

Mapped heights and floor counts always win. The rest are predicted from the
Copernicus surface model, footprint shape, land use and known neighbours.
"""
import collections

import numpy as np
import shapely
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.model_selection import KFold

from common import *

COLS = ["id", "names", "sources", "height", "min_height", "num_floors", "subtype", "class",
        "facade_color", "roof_shape", "has_parts", "level", "geometry"]
rows, g = load("building", COLS)
area = shapely.area(g)
per = shapely.length(g)
c = shapely.centroid(g)
x, y = shapely.get_x(c), shapely.get_y(c)
n = len(rows)

# Land use containing each centroid; the smallest polygon wins.
lu_rows, lu = load("land_use")
keep = [i for i, q in enumerate(lu) if q.geom_type.endswith("Polygon")]
lu, lu_rows = lu[keep], [lu_rows[i] for i in keep]
names = sorted({r["class"] for r in lu_rows})
a, b = shapely.STRtree(lu).query(c, predicate="within")
order = np.argsort(-shapely.area(lu)[b])
use = np.full(n, -1)
use[a[order]] = [names.index(lu_rows[k]["class"]) for k in b[order]]
use_name = np.array([names[u] if u >= 0 else "" for u in use])

dsm, ground = np.load(CACHE / "dsm25.npy"), np.load(CACHE / "ground25.npy")
nd = dsm - ground
top = Y0 + NY * BLOCK
ix = ((x - X0) / 25).astype(int).clip(3, nd.shape[1] - 4)
iy = ((top - y) / 25).astype(int).clip(3, nd.shape[0] - 4)
f_max = ndi.maximum_filter(nd, 3)[iy, ix]
f_mean = ndi.uniform_filter(nd, 3)[iy, ix]
f_wide = ndi.uniform_filter(nd, 15)[iy, ix]
f_rel = nd[iy, ix] - ndi.minimum_filter(ndi.uniform_filter(nd, 3), 9)[iy, ix]

# Shadows in the December photo reveal recent towers: at 09:55 local time the
# sun stood 39 degrees high at azimuth 159, so shadows run towards 339 degrees.
photo = sum(np.load(CACHE / f"s2_{b}.npy").astype(np.float32) for b in ("B02", "B03", "B04"))
local = ndi.median_filter(photo[::12, ::12], 9)
bx, by = np.sin(np.radians(339.4)), np.cos(np.radians(339.4))
edge = np.sqrt(area) * 0.45


def light(px, py):
    u, v = (px - X0) / 8, (top - py) / 8
    near = ndi.map_coordinates(photo, [v, u], order=1, mode="nearest")
    base = ndi.map_coordinates(local, [v / 12, u / 12], order=1, mode="nearest")
    return near / np.maximum(base, 300)


profile = np.column_stack([light(x + bx * (edge + d), y + by * (edge + d))
                           for d in (12, 28, 45, 65, 90, 120, 155, 195, 245, 310)])
dark = np.minimum.accumulate(profile, axis=1)
reach = np.maximum.accumulate(profile, axis=1)  # stays low while still in shadow

classes = [(r["class"] or r["subtype"] or "") for r in rows]
cls_names = sorted(set(classes))
cls = np.array([cls_names.index(k) for k in classes])
mapped = np.array([r["height"] or np.nan for r in rows], float)
floors = np.array([r["num_floors"] or np.nan for r in rows], float)
floors[floors > 170] = np.nan
known = np.where(np.isfinite(mapped), mapped, floors * 3.35 + 1.2)
known = np.where(known > 1.5, known, np.nan)
ml = np.array([r["sources"][0]["dataset"] != "OpenStreetMap" for r in rows])
k = np.flatnonzero(np.isfinite(known))
print("known heights", len(k), "of", n)

compact = 4 * np.pi * area / np.maximum(per, 1) ** 2
pts = np.column_stack([x, y])


def features(idx, ref):
    """Neighbour features use only `ref`, so validation never sees itself."""
    d, j = cKDTree(pts[ref]).query(pts[idx], k=7)
    self_hit = d[:, 0] < 0.01
    d = np.where(self_hit[:, None], d[:, 1:], d[:, :-1])
    j = np.where(self_hit[:, None], j[:, 1:], j[:, :-1])
    h = np.log(known[ref][j])
    da = np.abs(np.log(area[ref][j] / area[idx][:, None]))
    w = 1 / (d + 15) * np.exp(-da)
    return np.column_stack([
        np.log(area[idx]), compact[idx], shapely.get_num_coordinates(g[idx]), f_max[idx], f_mean[idx],
        f_wide[idx], f_rel[idx], cls[idx], use[idx], ml[idx], (h * w).sum(1) / w.sum(1), h.max(1), h.min(1), d[:, 0], d[:, -1],
        x[idx], y[idx], profile[idx], reach[idx], dark[idx][:, -1]])


def model():
    return HistGradientBoostingRegressor(max_iter=260, learning_rate=0.07, min_samples_leaf=25, l2_regularization=2)


pred = np.zeros(len(k))
for tr, te in KFold(4, shuffle=True, random_state=1).split(k):
    m = model().fit(features(k[tr], k[tr]), np.log(known[k[tr]]))
    pred[te] = np.exp(m.predict(features(k[te], k[tr])))
err = np.abs(pred - known[k])
print("held-out median error %.1f m, mean %.1f m, R2(log) %.2f" % (
    np.median(err), err.mean(), 1 - np.var(np.log(pred / known[k])) / np.var(np.log(known[k]))))
for lo, hi in ((0, 8), (8, 20), (20, 60), (60, 900)):
    s = (known[k] >= lo) & (known[k] < hi)
    print(f"  {lo}-{hi} m: n={s.sum()} median error {np.median(err[s]):.1f}")

un = np.flatnonzero(~np.isfinite(known))
m = model().fit(features(k, k), np.log(known[k]))
est = np.exp(m.predict(features(un, k)))
# Small, un-named footprints with no measured rise are villas and sheds, not towers.
small = (area[un] < 900) & (f_max[un] < 9) & (reach[un][:, 2] > 0.6)
est = np.where(small, np.minimum(est, 11), est)
est = np.where(area[un] < 40, np.minimum(est, 4), est)
industrial = np.isin(use_name[un], ["industrial", "farmland", "farmyard", "military", "construction"]) & (f_max[un] < 14)
est = np.where(industrial, np.minimum(est, 12), est)
height = known.copy()
height[un] = est
low = np.array([q in ("roof", "carport", "shelter", "shed", "guardhouse", "kiosk") for q in classes])
height = np.where(low & ~np.isfinite(mapped), np.minimum(height, 4.5), height)
np.savez(CACHE / "heights.npz", height=height, use=use_name, area=area, x=x, y=y, known=np.isfinite(known), cls=np.array(classes))
print("estimated:", np.percentile(est, [1, 25, 50, 75, 95, 99, 99.9]).round(1), "over 60 m:", (est > 60).sum())
print(collections.Counter(use_name).most_common(12))
