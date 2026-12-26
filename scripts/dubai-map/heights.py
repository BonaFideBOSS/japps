"""Stage 3: a height and a facade style for every building.

Mapped heights and floor counts always win. The rest are predicted from the
Copernicus surface model, footprint shape, land use and known neighbours.
"""
import collections
import json

import numpy as np
import scipy.spatial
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

held = json.load(open(CACHE / "places.json"))
held = [held.get(r["id"][:8], {}) for r in rows]
inside = np.array([[np.log1p(h.get("n", 0)), h.get("top", 0), h.get("hint", 0), h.get("hints", 0)] for h in held], float)
classes = [(r["class"] or h.get("kind") or r["subtype"] or "") for r, h in zip(rows, held)]
cls_names = sorted(set(classes))
cls = np.array([cls_names.index(k) for k in classes])
mapped = np.array([r["height"] or np.nan for r in rows], float)
floors = np.array([r["num_floors"] or np.nan for r in rows], float)
floors[floors > 170] = np.nan
known = np.where(np.isfinite(mapped), mapped, floors * 3.35 + 1.2)
known = np.where(known > 1.5, known, np.nan)
# A block of flats mapped with a single floor is a slip of the pen.
known[(floors == 1) & ~np.isfinite(mapped) & (area > 700) & np.isin(classes, ["apartments", "residential", "hotel"])] = np.nan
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
        x[idx], y[idx], profile[idx], reach[idx], dark[idx][:, -1], inside[idx]])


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
est = np.where(area[un] < 70, np.minimum(est, 5), est)
green = np.isin(use_name[un], ["park", "garden", "recreation_ground", "golf_course", "playground", "beach", "nature_reserve", "pitch"])
est = np.where(green, np.minimum(est, 8), est)
# Several businesses that give a floor number settle the matter.
firm = inside[un][:, 3] >= 3
est = np.where(firm, np.maximum(est, np.minimum(inside[un][:, 2] * 3.4, 180)), est)
kind = np.array(classes)[un]
urban = f_wide[un] > 1.5
kind_near = np.where(~urban & (kind == "hotel"), "lodge", kind)
for name, least, smallest in (("hotel", 24, 500), ("dormitory", 24, 300), ("hospital", 15, 900), ("office", 18, 400),
                              ("mall", 14, 6000), ("school", 9, 700)):
    est = np.where((kind_near == name) & (area[un] > smallest), np.maximum(est, least), est)
# Dense districts whose blocks are typically this many storeys: lat, lon, radius, low, high.
TYPICAL = [(25.2725, 55.3045, 650, 4, 7), (25.2640, 55.3230, 600, 7, 12), (25.2650, 55.3330, 500, 6, 11),
           (25.2530, 55.2930, 600, 5, 10), (25.2440, 55.3040, 700, 4, 7), (25.2360, 55.3110, 500, 5, 12),
           (25.2920, 55.3720, 800, 6, 14), (25.2790, 55.3830, 700, 4, 8), (25.2200, 55.3330, 700, 6, 14),
           (25.2790, 55.3370, 600, 3, 6)]
block = (area[un] > 330) & (area[un] < 3500) & ~industrial & np.isin(kind, ["", "residential", "apartments", "hotel", "office", "commercial"])
for lat, lon, r, low, high in TYPICAL:
    px, py = PROJ(lon, lat)
    m = np.flatnonzero(block & (np.hypot(x[un] - px, y[un] - py) < r))
    rank = np.argsort(np.argsort(est[m])) / max(len(m) - 1, 1)
    est[m] = np.maximum(est[m], (low + (high - low) * rank ** 1.4) * 3.3 + 1.5)
est = np.where(kind == "mosque", np.minimum(est, 8 + np.sqrt(area[un]) / 6), est)
est = np.where((kind == "mall") | (area[un] > 15000), np.minimum(est, 22), est)
# A lone guess never towers over every measured building around it.
kn = np.flatnonzero(np.isfinite(known))
tall = np.flatnonzero((est > 45) & (inside[un][:, 3] < 6))
near = scipy.spatial.cKDTree(np.column_stack([x, y])[kn]).query_ball_point(np.column_stack([x, y])[un][tall], 300)
est[tall] = np.minimum(est[tall], [max(45, np.percentile(known[kn][q], 80) if q else 45) for q in near])
# Low districts: Al Quoz, Al Safa, Jumeirah and Umm Suqeim, Dubai Investment Park, villa communities.
for lat, lon, r, most in ((25.1350, 55.2350, 3200, 19), (25.1700, 55.2350, 2300, 19), (25.2080, 55.2450, 2200, 19),
                          (25.1400, 55.1980, 1900, 19), (24.9950, 55.1700, 3500, 24), (25.0650, 55.1750, 2500, 14),
                          (25.0500, 55.2700, 2200, 12), (25.0250, 55.1600, 1500, 12)):
    px, py = PROJ(lon, lat)
    m = np.hypot(x[un] - px, y[un] - py) < r
    est = np.where(m, np.minimum(est, most), est)
# Named communities built to one pattern: words in the name of the land use, then low and high metres.
label = np.array([english(r["names"]) or "" for r in lu_rows])
for words, low, high in ((("Townhouse", "Mira", "Reem", "Mudon", "Arabella", "Villanova"), 6.5, 9), (("Meydan Heights", "Millenium Estates"), 7, 10),
                         (("Akoya",), 7, 11), (("Warsan 4",), 18, 31), (("Dubai Residence Complex",), 34, 70)):
    plots = lu[[any(w in name for w in words) for name in label]]
    m = np.zeros(len(un), bool)
    m[shapely.STRtree(plots).query(c[un], predicate="within")[0]] = True
    m &= (area[un] > (120 if high < 12 else 500)) & (area[un] < 5000)
    est = np.where(m, np.clip(est, low, high), est)
    print(words[0], m.sum())
est = np.where(kind == "school", np.clip(est, 8, 15), est)
# Two storeys and a parapet, the usual Dubai villa.
villa = (area[un] > 150) & (area[un] < 750) & (est > 4.6) & (est < 8) & np.isin(use_name[un], ["residential", ""]) \
    & np.isin(kind, ["", "residential", "house", "villa", "detached", "semidetached_house", "terrace"])
est = np.where(villa, 8.2 + (est - 4.6) * 0.25, est)
# Equal outlines side by side are one design: give them one height.
around = shapely.length(g[un])
twin = scipy.spatial.cKDTree(np.column_stack([x[un] / 260, y[un] / 260, np.log(area[un]) * 22, np.log(around) * 30]))
big = np.flatnonzero((area[un] > 250) & ~firm)
est[big] = [np.median(est[q]) if len(q) > 3 else est[i] for i, q in zip(big, twin.query_ball_point(twin.data[big], 1))]
height = known.copy()
height[un] = est
low = np.array([q in ("roof", "carport", "shelter", "shed", "guardhouse", "kiosk") for q in classes])
height = np.where(low & ~np.isfinite(mapped), np.minimum(height, 4.5), height)
np.savez(CACHE / "heights.npz", height=height, use=use_name, area=area, x=x, y=y, known=np.isfinite(known), cls=np.array(classes))
print("estimated:", np.percentile(est, [1, 25, 50, 75, 95, 99, 99.9]).round(1), "over 60 m:", (est > 60).sum())
print(collections.Counter(use_name).most_common(12))
