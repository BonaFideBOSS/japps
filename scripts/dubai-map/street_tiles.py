"""Stage 7: kerbs, pavements, barriers, signs and street furniture.

Writes cache/street_tiles.pkl (seen from afar, packed by tiles.py) and
public/dubai/street/*.bin (kerbs and furniture, only fetched near the camera).
Run with tile numbers as arguments to rebuild just those: `street_tiles.py 32_33`.
"""
import collections
import gzip
import json
import multiprocessing as mp
import os
import pickle
import re
import sys
import time
import types

import numpy as np
import shapely

import areas
import carparks
import communities
import decks
import gantries
import roadtiles
import sites
import verges
from common import *
from roadsides import LOOKS

T0 = time.time()
TOP = Y0 + NY * BLOCK
TX, TY = NX * 4, NY * 4
CELL, CHUNK, PER = 50, 250, 8  # terrain square, near-detail square, squares per tile side
UNIT = 0.04  # metres per packed step
OUT = PUBLIC / "street"
SPOTS = CACHE / "spots"  # every parking bay, for tiles.py to keep trees off
SPOTS.mkdir(exist_ok=True)


def log(*a):
    print(round(time.time() - T0), "s", *a, flush=True)


R = {k: v for k, v in np.load(CACHE / "roads2.npz").items()}
net = pickle.load(open(CACHE / "street_net.pkl", "rb"))
kind, flag, width, lanes = R["kind"].astype(int), net["flag"], R["width"], R["lanes"].astype(int)
start, pts, through, row, run = R["start"], R["pts"], R["through"], R["row"], net["run"]
paved = net["paved"]
N = len(kind)
span = lambda i: pts[start[i]:start[i + 1]]
LN = shapely.linestrings(pts[:, :2], indices=np.repeat(np.arange(N), np.diff(start)))
LEN = shapely.length(LN)
link, oneway = (flag & 2) > 0, (flag & 1) > 0
rank = kind + 0.5 * link
top, low = np.maximum.reduceat(pts[:, 2], start[:-1]), np.minimum.reduceat(pts[:, 2], start[:-1])
street_of = R["names"][R["name"]]

# --- text on signs --------------------------------------------------------------------
t = pq.read_table(WORK / "data/d_segment.parquet", columns=["id", "speed_limits", "destinations", "names", "geometry"])
limit = np.zeros(N, int)
v = t["speed_limits"].to_pylist()
for i in np.flatnonzero(kind <= 8):
    for q in v[row[i]] or []:
        a, b = q.get("between") or (0, 1)
        if q["max_speed"] and not (q.get("when") or {}).get("mode") and (a or 0) <= R["span"][i].mean() <= (1 if b is None else b):
            limit[i] = q["max_speed"]["value"]
number_of = {v: k for k, v in enumerate(t["id"].to_pylist())}


def turn_to(i, q):
    """Degrees to the right by which the way that a destination names leaves the end of road i, 0 where the map does not tell."""
    k = number_of.get(q["to_segment_id"], row[i])
    if k == row[i]:  # the road itself: straight on
        return 0.0
    way, end = project(shapely.from_wkb([t["geometry"][int(k)].as_py()]))[0], shapely.points(span(i)[-1, :2])
    s, L = shapely.line_locate_point(way, end), shapely.length(way)
    ahead = s < 6 or s <= L - 6 and q["final_heading"] != "backward"
    far = float(np.clip(s + (45 if ahead else -45), 0, L))
    if abs(far - s) < 6 or shapely.distance(way, end) > 40:
        return 0.0
    a, b, c = (shapely.get_coordinates(p)[0] for p in (shapely.line_interpolate_point(LN[i], max(LEN[i] - 25, 0)), end, shapely.line_interpolate_point(way, far)))
    u, w = b - a, c - b
    return -float(np.degrees(np.arctan2(u[0] * w[1] - u[1] * w[0], u @ w)))


v = t["destinations"].to_pylist()
goes = {}
for i in np.flatnonzero((kind <= 3) & paved):
    # They are read at the end of the road; those for the other direction hang there.
    d = [q for q in v[row[i]] or [] if (q["when"] or {}).get("heading") != "backward"] if R["span"][i, 1] > 0.999 else []
    if d:
        goes[int(i)] = [([(l["value"], l["type"]) for l in q["labels"] or []], turn_to(i, q)) for q in d]
ARABIC = {"Abu Dhabi": "أبو ظبي", "Al Sharjah": "الشارقة", "Sharjah": "الشارقة", "Dubai": "دبي", "Al Ain": "العين", "Hatta": "حتا",
          "Ajman": "عجمان", "Jabal Ali": "جبل علي", "Jebel Ali": "جبل علي", "Deira": "ديرة", "Bur Dubai": "بر دبي", "Jumeira": "جميرا",
          "Airport": "المطار", "Ariport": "المطار", "Burj Khalifa": "برج خليفة", "Dubai Mall": "دبي مول", "The Dubai Mall": "دبي مول"}
ENGLISH = {}  # the other way round, for names that are mapped in Arabic only
arabic_of = np.array([""] * N, dtype=object)


def both(n):
    c = dict((n or {}).get("common") or [])
    new = next((v for v in NEW_NAMES.values() if v[0] == english(n)), None)
    if new:
        return new
    return english(n), (c.get("ar") or "").strip() or ((n or {}).get("primary") or "" if re.search("[\u0600-\u06ff]", (n or {}).get("primary") or "") else "")


v = t["names"].to_pylist()
for i in np.flatnonzero(kind <= 8):
    e, a = both(v[row[i]])
    if e and a:
        ARABIC.setdefault(e, a)
        arabic_of[i] = a
        if not gantries.arabic_in(e):
            ENGLISH.setdefault(a, e)
del t, v
for r in pq.read_table(WORK / "data/division.parquet", columns=["names"])["names"].to_pylist():
    e, a = both(r)
    if e and a:
        ARABIC.setdefault(e, a)

# --- the map around the streets ------------------------------------------------------------
irow, ig = load("infrastructure", ["class", "source_tags", "geometry"])
icls = np.array([r["class"] or "" for r in irow])
keep = np.flatnonzero(~np.isin(icls, ["generator", "power_tower", "fence", "power_pole", "heliostat"]))
itags = [dict(irow[k]["source_tags"] or []) for k in keep]
icls, ig = icls[keep], ig[keep]
del irow
ipoint = shapely.get_type_id(ig) == 0
ixy = decks.settle(np.where(ipoint[:, None], shapely.get_coordinates(shapely.centroid(ig)), np.nan))
sealed = ("sand", "unpaved", "ground", "gravel", "fine_gravel", "compacted", "dirt")
lots = [shapely.make_valid(ig[k]) for k in np.flatnonzero((icls == "parking") & np.isin(shapely.get_type_id(ig), (3, 6)))
        if itags[k].get("parking") in (None, "surface", "street_side", "lane") and not itags[k].get("building")
        and itags[k].get("surface") not in sealed]
# Bays seen in pictures that nobody has mapped: "parking" on asphalt, "bays" on paving blocks.
STONE_BAYS = sites.rings("bays")
lots = np.array([*lots, *sites.rings("parking"), *STONE_BAYS])
STONE_BAYS = shapely.union_all(STONE_BAYS)
ltree = shapely.STRtree(lots)
blds = load("building", ["geometry"])[1]
tall = np.load(CACHE / "heights.npz")["height"].astype(np.float32)
_metro = shapely.from_wkt(json.load(open(CACHE / "metro_bodies.json")))  # its halls, towers and piers
blds, tall = np.concatenate([blds, _metro]), np.concatenate([tall, np.full(len(_metro), 12, np.float32)])
btree = shapely.STRtree(blds)
rtree = shapely.STRtree(LN)
nodes, nat, nbox, nradius = net["nodes"], net["at"], net["box"], net["radius"]
ntree = shapely.STRtree(shapely.points(nat))
on = collections.defaultdict(list)  # junctions along every road: (distance, unpainted length, node)
for k, v in enumerate(nodes):
    for i, s, d, a, main, tr in v:
        on[i].append((s, tr, k))
sig_on = collections.defaultdict(list)
for i, s, d, c in net["signals"]:
    sig_on[i].append((s, d, net["ids"][c]))
mark_on = collections.defaultdict(list)
for i, s, d, c in net["signs"]:
    mark_on[i].append((s, d, c))
emirate = dubai().buffer(100)
KEEP = {tuple(b[:2]) for b in json.load(open(CACHE / "blocks.json"))}

circle = lambda lat, lon, r, v: (*PROJ(lon, lat), r, v)
PAVING = [circle(25.1965, 55.2755, 1300, 3), circle(25.212, 55.281, 700, 3), circle(25.080, 55.139, 1700, 3), circle(25.186, 55.268, 1500, 3),
          circle(25.207, 55.262, 600, 3), circle(25.123, 55.417, 2600, 1), circle(25.122, 55.378, 2200, 1), circle(25.166, 55.408, 1600, 1),
          circle(25.205, 55.243, 3200, 2), circle(25.119, 55.133, 3200, 2)]
FANCY = [circle(25.1965, 55.2755, 1000, 1), circle(25.0775, 55.1335, 420, 1), circle(25.0705, 55.1290, 500, 1), circle(25.207, 55.262, 500, 1), circle(25.079, 55.121, 500, 1)]


# --- districts with a street look of their own, judged from street-level frames ---------------------
def area(*at, r):
    """Everything within r metres of a line of (latitude, longitude) points."""
    p = [PROJ(lon, lat) for lat, lon in at]
    return shapely.buffer(shapely.linestrings(p) if len(p) > 1 else shapely.points(p[0]), r)


def named(name, r, near=None):
    q = LN[(street_of == name) & paved]
    q = q if near is None else q[shapely.intersects(q, near)]
    return shapely.buffer(shapely.union_all(q), r)


BUR_DUBAI = area((25.2625, 55.2945), (25.2555, 55.3010), r=600)
DEIRA = shapely.difference(shapely.union_all([area((25.2695, 55.3040), (25.2760, 55.3110), r=900), area((25.2665, 55.3160), (25.2620, 55.3270), r=650),
                                              area((25.2770, 55.3370), r=1200)]), BUR_DUBAI)
RIGGA = named("Al Rigga Road", 40, DEIRA)
KARAMA = area((25.2480, 55.3010), (25.2400, 55.3050), r=600)
SATWA = area((25.2385, 55.2790), (25.2290, 55.2700), r=600)
_szr = area((25.2060, 55.2695), (25.2310, 55.2880), r=400)
SZR = shapely.intersection(shapely.buffer(shapely.union_all(LN[(kind == 0) & ~link & np.array(["Sheikh Zayed" in str(n) for n in street_of]) & shapely.intersects(LN, _szr)]), 105), _szr)
MAMSHA = named("Al Mamsha Street", 22, area((25.0775, 55.1335), r=900))
DOWNTOWN = shapely.difference(area((25.1950, 55.2770), r=950), SZR)
BOULEVARD = named("Sheikh Mohammed bin Rashid Boulevard", 24, DOWNTOWN)
BARSHA_HEIGHTS, BARSHA = area((25.0975, 55.1755), r=750), area((25.1140, 55.1950), r=900)
CLUSTERS = shapely.buffer(decks.region(), 40)  # roads round the towers of JLT, seen in the user's own pictures
RED_ISLANDS = shapely.union_all(sites.rings("islands"))  # the same kerbs and paving where photographs show them
FORECOURTS = decks.forecourts()  # between their ramps and the street: red islands with black and white kerbs
FURJAN = area((25.0318, 55.1500), (25.0290, 55.1545), r=260)
outline = lambda *at: shapely.polygons([PROJ(lon, lat) for lat, lon in at])
INTERNATIONAL = outline((25.1752, 55.4000), (25.1751, 55.4095), (25.1726, 55.4141), (25.1712, 55.4160), (25.1640, 55.4205), (25.1628, 55.4250),
                        (25.1588, 55.4238), (25.1590, 55.4160), (25.1540, 55.4110), (25.1552, 55.4050), (25.1590, 55.3975), (25.1625, 55.3962), (25.1720, 55.3985))
# Older Mirdif has open sand between the asphalt and the garden walls instead of pavements.
SANDY = outline((25.2316, 55.4109), (25.2316, 55.4252), (25.2287, 55.4252), (25.2233, 55.4226), (25.2211, 55.4236), (25.2162, 55.4274),
                (25.2138, 55.4248), (25.2137, 55.4200), (25.2141, 55.4112), (25.2157, 55.4100), (25.2238, 55.4107))
# Dubai Marina between King Salman Street and Sheikh Zayed Road, in the user's photographs: red-mauve blocks, black and white kerbs.
MARINA = outline((25.0698, 55.1263), (25.0678, 55.1296), (25.0688, 55.1340), (25.0732, 55.1390), (25.0775, 55.1435), (25.0816, 55.1485), (25.0843, 55.1507),
                 (25.0873, 55.1503), (25.0895, 55.1475), (25.0886, 55.1451), (25.0863, 55.1425), (25.0837, 55.1424), (25.0823, 55.1408), (25.0809, 55.1394),
                 (25.0799, 55.1376), (25.0785, 55.1363), (25.0771, 55.1358), (25.0768, 55.1352), (25.0763, 55.1344), (25.0755, 55.1326), (25.0739, 55.1317),
                 (25.0725, 55.1310), (25.0722, 55.1296), (25.0721, 55.1272))
INVESTMENT_PARK = outline((25.0120, 55.1560), (25.0100, 55.1700), (24.9960, 55.1780), (24.9790, 55.1780), (24.9740, 55.1560), (24.9960, 55.1500))
CHECKED = shapely.difference(shapely.union_all([INTERNATIONAL, INVESTMENT_PARK, MARINA]), shapely.union_all(sites.rings("plain")))  # black and white kerbs on every street
OLD = shapely.union_all([BUR_DUBAI, DEIRA, KARAMA, SATWA])
CROWNS = shapely.union_all([named("Khalid Bin Waleed Road", 26, BUR_DUBAI), area((25.2689, 55.3069), r=120)])
DECEMBER = named("2nd December Street", 26, SATWA)
ACADEMIC = area((25.1316, 55.4231), r=1100)  # plain warm-grey blocks and unpainted kerbs, still of December 2026
# Paving from ten upwards is drawn by its own part of street-material.ts.
DISTRICT = [(MAMSHA, 14), (MARINA, 17), (SZR, 12), (BUR_DUBAI, 11), (DEIRA, 10), (KARAMA, 13), (SATWA, 13), (DOWNTOWN, 15), (BARSHA_HEIGHTS, 17), (BARSHA, 11), (CLUSTERS, 17), (FURJAN, 13), (INTERNATIONAL, 13), (ACADEMIC, 17)]
# Unpainted kerbs: district, kerb code, strip of plain paving behind it, see street.ts.
KERBS = [(MAMSHA, 5, 3), (DOWNTOWN, 5, 4), (SZR, -4, 0), (named("Al Hisn Street", 14, BUR_DUBAI), 4, 2), (BUR_DUBAI, 2, 2), (DEIRA, 2, 1), (BARSHA_HEIGHTS, 2, 0), (BARSHA, 4, 2), (FORECOURTS, 3, 0), (CLUSTERS, -2, 0), (FURJAN, -2, 0), (ACADEMIC, -2, 0)]  # below zero: not painted at crossings either
for _g in [OLD, SZR, DOWNTOWN, BOULEVARD, MAMSHA, CROWNS, DECEMBER, RIGGA, DEIRA, BUR_DUBAI, *[q for q, _ in DISTRICT]]:
    shapely.prepare(_g)
COMMUNITY = communities.Paving(areas.outlines())
isin = lambda g, p: bool(shapely.contains_xy(g, p[0], p[1]))
STATIONS = shapely.STRtree(ig[icls == "bus_station"])


# --- sides of the main roads after pictures, see roadsides.py and verges.py -------------------------
SIDE = net["side"]
_modelled = shapely.union_all([sites.cleared(), sites.own(), *sites.rings("plain")])
shapely.prepare(_modelled)
MODELLED = np.zeros(N, bool)  # beside places modelled as a whole everything stays as their files ask for it
MODELLED[np.isin(np.arange(N), shapely.STRtree(LN).query(_modelled, predicate="intersects"))] = True
RAMP_OF = {g["branch"]: g["road"] for g in net["gores"]}
GORES = net["gores"]
_at_gore = shapely.STRtree(shapely.points([at_ for g in GORES for at_ in [(g["wedge"] or g["rim"] or [np.zeros((1, 2))])[0][0]]]))


# Bays of car parks without mapped lanes: open end and the way noses point.
_lane = (kind <= 8) & (np.abs(top) < 0.02) & (np.abs(low) < 0.02)
_around = LN[_lane], width[_lane].mean(1)
_other = ((kind <= 6) | (kind >= 20)) & ~link  # streets and railways
_true = carparks.real(lots, LN[_other], np.maximum(width[_other].mean(1), 8), blds)
np.save(CACHE / "not_parking.npy", np.array([shapely.to_wkb(q) for q in lots[~_true]], dtype=object), allow_pickle=True)
lots = lots[_true]
# Car parks crossed by lanes of paving blocks are paved the same way.
PAVED = shapely.union_all(LN[(flag & 128 > 0) & (kind == 8)])
SITE = sites.cleared()  # models stand here; nothing of the map's own
SITE_LAMPS = sites.lamps()
BARE = sites.bare()  # decks whose parapets and piers a model brings itself
shapely.prepare(BARE)
ltree = shapely.STRtree(lots)
SPARE = carparks.leftover(lots, *_around, kind[_lane] >= 6, blds[shapely.area(blds) > 8])
SQUARE, KERBSIDE = carparks.strips(lots, SPARE, *_around, kind[_lane] >= 6, blds[shapely.area(blds) > 8])
SPARE = np.vstack([SPARE, SQUARE])
log("spare bays", len(SPARE), "in single rows", len(SQUARE), "along the kerb", len(KERBSIDE))


def zone(table, x, y, other):
    for cx, cy, r, v in table:
        if (x - cx) ** 2 + (y - cy) ** 2 < r * r:
            return v
    return other


def district(x, y):
    """Paving of a district seen in pictures; from 40 upwards it comes from the card of the community."""
    code = next((v for g, v in DISTRICT if shapely.contains_xy(g, x, y)), 0)
    laid = None if code else COMMUNITY(x, y)
    return code if laid is None else 40 + laid


def paving(x, y):
    roll = (int(x // 900) * 73856093 ^ int(y // 900) * 19349663) % 10
    return zone(PAVING, x, y, 1 if roll < 2 else 2 if roll < 4 else 0)


def urban():
    """Points every 25 m along the streets that run through built-up land."""
    cell, nx, ny = 50, NX * BLOCK // 50 + 1, NY * BLOCK // 50 + 1
    c = shapely.get_coordinates(shapely.centroid(blds))
    a = np.minimum(shapely.area(blds), 6000)
    grid = np.zeros((ny, nx))
    x, y = ((c[:, 0] - X0) // cell).astype(int), ((c[:, 1] - Y0) // cell).astype(int)
    ok = (x >= 0) & (x < nx) & (y >= 0) & (y < ny)
    np.add.at(grid, (y[ok], x[ok]), a[ok])
    total = np.pad(grid, ((1, 0), (1, 0))).cumsum(0).cumsum(1)

    def share(p, r):
        u, v = ((p[:, 0] - X0) // cell).astype(int), ((p[:, 1] - Y0) // cell).astype(int)
        lo = lambda q, n: np.clip(q - r, 0, n)
        hi = lambda q, n: np.clip(q + r + 1, 0, n)
        s = total[hi(v, ny), hi(u, nx)] - total[lo(v, ny), hi(u, nx)] - total[hi(v, ny), lo(u, nx)] + total[lo(v, ny), lo(u, nx)]
        return s / ((2 * r + 1) * cell) ** 2

    out = []
    for i in np.flatnonzero(paved & (kind <= 8)):
        n = max(2, int(LEN[i] // 25) + 1)
        p = shapely.get_coordinates(shapely.line_interpolate_point(LN[i], np.linspace(0, LEN[i], n)))
        ok = share(p, 5 if 2 <= kind[i] <= 5 else 2) > 0.03
        if LEN[i] < 500:  # a whole street, or none of it
            ok[:] = ok.mean() >= 0.4
        out.append(p[ok])
    return np.vstack(out)


def at(i, s):
    c = span(i)
    d = cum(i)
    k = int(np.clip(np.searchsorted(d, s, "right") - 1, 0, len(d) - 2))
    L = d[k + 1] - d[k] or 1e-9
    t = (s - d[k]) / L
    q = c[k] + (c[k + 1] - c[k]) * t
    return q[:2], (c[k + 1, :2] - c[k, :2]) / L, q[2]


_cum = {}


def cum(i):
    if i not in _cum:
        _cum[i] = np.r_[0, np.cumsum(np.hypot(*np.diff(span(i)[:, :2], axis=0).T))]
    return _cum[i]


wide = lambda i, s: width[i, 0] + (width[i, 1] - width[i, 0]) * np.clip(s / LEN[i], 0, 1)
right = lambda u: np.array([u[1], -u[0]])
turn = lambda v: float(np.arctan2(v[0], -v[1]))  # angle that points a model along v


def lane_of(i, s, d, l):
    """Middle of lane l, counted from the driver's left, for traffic along (1) or against (-1) road i:
    metres to the right of its centre line as it is drawn, and the width of the lane."""
    t = float(np.clip(s / LEN[i], 0, 1))
    first, lw = R["layout"][i, 0] + (R["layout"][i, 1] - R["layout"][i, 0]) * t
    f = R["pair"][i, 0]
    return wide(i, s) / 2 - first - lw * ((f - 1 - l if d > 0 else f + l) + 0.5), lw


def lanes_to(i, d):
    """Lanes for traffic along (1) or against (-1) road i; a single shared lane serves both."""
    return int(R["pair"][i, 0 if d > 0 else 1]) or (0 if oneway[i] else 1)


def dense(i, step=5.0, feet=False):
    """Points along a road no more than `step` metres apart, how far along they lie, and normals to its left.
    `feet`: also right before it begins to climb or to sink, where the asphalt on the ground ends."""
    c, s = span(i), cum(i)
    q = np.concatenate([np.linspace(a, b, max(int((b - a) / step), 1) + 1) for a, b in zip(s[:-1], s[1:])])
    if feet:
        flat = np.abs(c[:, 2]) < 0.02
        q = np.concatenate([q, s[:-1][flat[:-1] & ~flat[1:]] - 0.3, s[1:][flat[1:] & ~flat[:-1]] + 0.3])
    q = np.unique(q.clip(0, s[-1]))
    c = np.column_stack([np.interp(q, s, c[:, m]) for m in range(3)])
    return c, q, normals(c[:, :2])


def normals(c):
    """Mitred unit normals (left of travel), the same as `offsets` in mesh.ts."""
    d = np.diff(c, axis=0)
    u = d / (np.hypot(*d.T)[:, None] + 1e-9)
    a, b = np.vstack([u[:1], u]), np.vstack([u, u[-1:]])
    n = np.column_stack([-(a[:, 1] + b[:, 1]), a[:, 0] + b[:, 0]])
    m = np.hypot(*n.T)[:, None]
    n = np.where(m < 0.2, np.column_stack([-a[:, 1], a[:, 0]]), n / (m + 1e-9))
    return n * np.minimum(1 / np.maximum((n * np.column_stack([-a[:, 1], a[:, 0]])).sum(1), 0.45), 2)[:, None]


def ribbon(i, test, grow=0.0):
    """Outlines of the stretches of road i whose vertices pass `test` on height."""
    c, s = span(i), cum(i)
    ok = test(c[:, 2])
    n = normals(c[:, :2]) * ((wide(i, s) / 2 + grow)[:, None])
    k = 0
    while k < len(c):
        if not ok[k]:
            k += 1
            continue
        e = k
        while e + 1 < len(c) and ok[e + 1]:
            e += 1
        if e > k:
            q = shapely.polygons(np.vstack([c[k:e + 1, :2] + n[k:e + 1], (c[k:e + 1, :2] - n[k:e + 1])[::-1]]))
            yield q if q.is_valid else shapely.union_all([shapely.make_valid(q), shapely.buffer(shapely.linestrings(c[k:e + 1, :2]), wide(i, s[k]) / 2 + grow, cap_style="flat")])
        k = e + 1


def stretch(i, test, grow=0.0, more=0, step=2.0):
    """The same for stretches that begin or end between two points of the road, with `more` samples at both ends."""
    c, s, n = dense(i, step)
    n, own = n * (wide(i, s) / 2 + grow)[:, None], np.isin(s, cum(i))
    e = np.flatnonzero(np.diff(np.r_[0, test(c[:, 2]).astype(int), 0]))
    for a, b in zip(e[::2], e[1::2]):
        k = np.arange(max(a - more, 0), min(b + more, len(c)))
        k = k[own[k] | (k == k[0]) | (k == k[-1])]
        if len(k) > 1:
            yield shapely.make_valid(shapely.polygons(np.vstack([c[k, :2] + n[k], (c[k, :2] - n[k])[::-1]])))


def thinned(c, off):
    """A line without the points that lie within `off` of the way between those that stay. In space: shapely.simplify
    looks at the plan only, so a parapet over a straight bridge lost all its heights."""
    keep, todo = {0, len(c) - 1}, [(0, len(c) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2:
            continue
        way, away = c[b] - c[a], c[a + 1:b] - c[a]
        t = np.clip(away @ way / max(way @ way, 1e-9), 0, 1)
        far = np.linalg.norm(away - t[:, None] * way, axis=1)
        k = int(far.argmax())
        if far[k] > off:
            keep.add(a + 1 + k)
            todo += [(a, a + 1 + k), (a + 1 + k, b)]
    return c[sorted(keep)]


def lanes_of(i, slack=0.0):
    """Outlines of the lanes of road i, without its shoulders, where it lies on the ground. `slack` is left out at both sides."""
    c, s, n = dense(i, 10.0)
    first, lane = (R["layout"][i, 0] + (R["layout"][i, 1] - R["layout"][i, 0]) * np.clip(s / LEN[i], 0, 1)[:, None]).T
    right = wide(i, s) / 2 - first  # metres to the right of the middle
    left = right - lane * lanes[i]
    for a, b in verges.runs(np.abs(c[:, 2]) < 0.3):
        k = slice(a, b + 1)
        yield shapely.make_valid(shapely.polygons(np.vstack([c[k, :2] - n[k] * (right[k] - slack)[:, None], (c[k, :2] - n[k] * (left[k] + slack)[:, None])[::-1]])))


def lean(p, q, z):
    """What the ground at q, beside a deck `z` metres up, lacks to that below its middle p: decks lie level across, see roads.ts."""
    return (terrain_at(p) - terrain_at(q)) * np.clip(np.abs(z) / 2, 0, 1)


def polygons(g):
    return [p for p in shapely.get_parts(shapely.get_parts(np.atleast_1d(g))) if p.geom_type == "Polygon" and not p.is_empty]


def round_corners(ring, radius_at):
    """Kerb returns: replace every corner where the pavement juts out by an arc.
    The asphalt lies to the left of the ring."""
    p = ring[:-1]
    d = np.diff(ring, axis=0)
    ok = np.hypot(*d.T) > 0.03
    p, n = p[ok], ok.sum()
    if n < 3:
        return ring
    d = np.roll(p, -1, 0) - p
    L = np.hypot(*d.T)
    u = d / L[:, None]
    v = np.roll(u, 1, 0)
    ang = np.degrees(np.arctan2(v[:, 0] * u[:, 1] - v[:, 1] * u[:, 0], (u * v).sum(1)))
    c = np.flatnonzero(ang < -24)
    if not len(c):
        return ring
    s = np.r_[0, np.cumsum(L)]
    total = s[-1]
    where = s[c]
    before = np.diff(np.r_[where[-1] - total, where]) if len(c) > 1 else np.array([total])
    after = np.roll(before, -1)
    rad = radius_at(p[c])
    bend = -ang[c]
    rad = np.where(bend > 150, 0.7, np.where(bend > 115, np.minimum(rad, 1.6), rad))
    T = np.minimum(np.minimum(rad * np.tan(np.radians(np.minimum(bend, 172)) / 2), 14), 0.47 * np.minimum(before, after))
    closed = np.vstack([p, p[:1]])
    pos = lambda q: np.array([np.interp(q % total, s, closed[:, 0]), np.interp(q % total, s, closed[:, 1])])
    gone = np.zeros(n, bool)
    for w, t in zip(where, T):
        gone |= np.abs((s[:-1] - w + total / 2) % total - total / 2) < t
    items = [(s[k], [p[k]]) for k in np.flatnonzero(~gone)]
    for k, w, t, b in zip(c, where, T, bend):
        if t < 0.08:
            items.append((w, [p[k]]))
            continue
        a, e = pos(w - t), pos(w + t)
        m = int(np.clip(np.ceil(b / 11 * min(t / 2, 1)), 2, 9))
        f = np.linspace(0, 1, m + 1)[:, None]
        # A weighted curve through the corner is close to a true arc.
        h = np.cos(np.radians(b) / 2)
        h = max(h, 0.35)
        arc = (a * (1 - f) ** 2 + p[k] * 2 * h * f * (1 - f) + e * f ** 2) / ((1 - f) ** 2 + 2 * h * f * (1 - f) + f ** 2)
        items.append((w, list(arc)))
    items.sort(key=lambda q: q[0])
    out = np.array([q for _, qs in items for q in qs])
    return np.vstack([out, out[:1]]) if len(out) > 2 else ring


def pack(path, meta, arrays):
    head = dict(meta, a=[[k, v.dtype.str[1:], int(v.size)] for k, v in arrays.items()])
    raw = json.dumps(head, ensure_ascii=False, separators=(",", ":")).encode()
    raw += b" " * (-(len(raw) + 4) % 4)
    body = [len(raw).to_bytes(4, "little"), raw]
    for v in arrays.values():
        b = np.ascontiguousarray(v).tobytes()
        body.append(b + b"\0" * (-len(b) % 4))
    data = gzip.compress(b"".join(body), 9, mtime=0)
    path.write_bytes(data)
    return len(data)


# Furniture codes shared with street.ts.
LAMP2, LAMP1, LAMPX, LAMP0, NEEDLE, TEE, TWIN, CROWN, SWAN, SQUARE = range(10)
MAST, POST, WALK = 10, 11, 12
PLATE, SPIKE, BEND = 28, 46, 47  # lettering of the plates of a gantry, red posts at the tip of a gore, arrows in bends
SPEED, STOP, YIELD, KEEP_RIGHT, CHEVRON, CROSS, NAME, PANEL = 20, 21, 22, 23, 24, 26, 27, 29
HYDRANT, BIN, BENCH, BOLLARD, LIFT, GATE, CABINET, METER, SHELTER, BUSPOLE, BLOCKS, BOOTH, CHARGER, VENDING, POSTBOX = range(30, 45)
MANHOLE, DRAIN, ARROW, SLOW, NUMBER, BUS, RAMP = range(50, 57)
RAILS = 45
STALLS, BAYS = 60, 61
PARAPET, WBEAM, JERSEY, HANDRAIL, FENCE = 0, 1, 2, 3, 4


def lamp_at(p, code):
    """The lamp type of a district; `code` is what stands anywhere else."""
    if isin(MAMSHA, p):
        return SQUARE
    if isin(BOULEVARD, p):
        return NEEDLE
    if isin(SZR, p):
        return TEE if code == LAMP2 else TWIN
    if code != LAMPX and isin(CROWNS, p):
        return CROWN
    if isin(DECEMBER, p):
        return SWAN
    return LAMP0 if code == LAMP1 and isin(OLD, p) else code


def tile(t):
    x0, y1 = X0 + t[0] * TILE, TOP - t[1] * TILE
    cx, cy = x0 + TILE / 2, y1 - TILE / 2
    home = shapely.box(x0, y1 - TILE, x0 + TILE, y1)
    room = shapely.box(x0 - 60, y1 - TILE - 60, x0 + TILE + 60, y1 + 60)
    ids = rtree.query(room, predicate="intersects")
    _cum.clear()
    road = [int(i) for i in ids if paved[i]]
    rng = np.random.default_rng(t[0] * 100 + t[1])
    mine = lambda p: x0 <= p[0] < x0 + TILE and y1 - TILE < p[1] <= y1
    b = btree.query(room)
    b = b[shapely.area(blds[b]) > 8]
    houses, high = blds[b], tall[b]
    htree = shapely.STRtree(houses)
    level = lambda z: np.abs(z) < 0.02
    sides_ = verges.Verges(types.SimpleNamespace(road=road, kind=kind, side=SIDE, oneway=oneway, link=link, LN=LN, LEN=LEN, wide=wide, dense=dense, at=at, run=run,
                                                 modelled=MODELLED, parent=RAMP_OF, tree=rtree, lean=lean))
    ground = {i: list(ribbon(i, level)) for i in road}
    # Everything a pavement or a lamp must keep clear of besides the streets.
    above = [(int(i), q) for i in ids if top[i] > 0.02 and kind[i] != 9 for q in stretch(i, lambda z: z > 0.02, 0.35, 1)]
    ramps = [q for i in ids if (top[i] > 0.02 or low[i] < -0.02) and kind[i] != 9
             for q in ribbon(i, lambda z: (z > 0.02) & (z < 3.2) | (z < -0.02) & (z > -5), 0.5)]
    # A ramp may have its next point far away and high up: its low part is found between the points.
    for i in ids:
        if (kind[i] <= 8 or kind[i] >= 20) and top[i] > 0.02:
            c, s, n = dense(i, 4.0)
            for a, b in verges.runs((c[:, 2] > 0) & (c[:, 2] < 3.6)):
                w = (np.array([wide(i, v) for v in s[a:b + 1]]) / 2 + 0.4)[:, None]
                ramps.append(shapely.make_valid(shapely.polygons(np.vstack([c[a:b + 1, :2] + n[a:b + 1] * w, (c[a:b + 1, :2] - n[a:b + 1] * w)[::-1]]))))
    # Every road begins to climb or to sink behind its last level point. No wider than the asphalt, whose barriers stand close by.
    ramps += [q for i in ids if (kind[i] <= 8 or kind[i] >= 20) and (top[i] > 0.02 or low[i] < -0.02)
              for q in stretch(i, lambda z: (z != 0) & (z > -5.2) & (z < 3.6), 0.05, 1)]
    # Tracks in the street, wherever a tram runs level with it or nearly so.
    tracks = shapely.union_all([q for i in ids if kind[i] in (21, 23) for q in stretch(i, lambda z: np.abs(z) < 3.6)])
    shapely.prepare(tracks)
    atree = shapely.STRtree([q for _, q in above])

    # --- lay-bys with parallel parking --------------------------------------------------
    props, texts = [], [""]
    add = lambda k, p, a, z=0.0, m=0, n=0, text="": props.append((k, p[0], p[1], z, a, m, n, text))
    bays, bay_shapes = [], []
    busy = shapely.STRtree([q for i in road for q in ground[i]]) if road else None
    owners = [i for i in road for q in ground[i]]
    for i in road:
        if kind[i] not in (4, 5, 6) or link[i] or LEN[i] < 45 or top[i] > 0.02 or low[i] < -0.02:
            continue
        if zlib_hash(street_of[i] or str(row[i])) % 10 < 3:
            continue
        mid = shapely.points(at(i, LEN[i] / 2)[0])
        near = htree.query(mid, predicate="dwithin", distance=60 + LEN[i] / 2)
        if not len(near) or (high[near] > 10).mean() < 0.25:
            continue
        no = [(s - tr - 13, s + tr + 13) for s, tr, _ in on[i]] + [(s - 9, s + 9) for s, *_ in net["zebra"].get(i, ())]
        no += [(s - 32, s + 32) for s, *_ in sig_on[i]]
        for sd in (1, -1):
            slots = []
            for s in np.arange(6, LEN[i] - 12, 6.2):
                if any(a < s + 6.2 and e > s for a, e in no):
                    continue
                p, u, _ = at(i, s)
                q, u2, _ = at(i, s + 6.2)
                if u @ u2 < 0.996:
                    continue
                r = right(u) * sd
                w = wide(i, s + 3) / 2
                box = shapely.polygons([p + r * w, q + r * w, q + r * (w + 4.2), p + r * (w + 4.2)])
                if len(htree.query(box, predicate="intersects")):
                    continue
                if len(htree.query(box.centroid, predicate="dwithin", distance=30)) == 0:
                    continue
                if any(owners[k] != i for k in busy.query(box, predicate="intersects")) or len(atree.query(box, predicate="intersects")):
                    continue
                slots.append(s)
            k = 0
            while k < len(slots):
                e = k
                while e + 1 < len(slots) and slots[e + 1] - slots[e] < 6.3 and e - k < 11:
                    e += 1
                if e - k >= 2:
                    a, z = slots[k], slots[e] + 6.2
                    edge = [np.array(at(i, v)[0]) + right(at(i, v)[1]) * sd * (wide(i, v) / 2 + o)
                            for v, o in [(a - 1.6, -0.1), (a, 2.4), *[(v, 2.4) for v in slots[k + 1:e + 1]], (z, 2.4), (z + 1.6, -0.1)]]
                    bay_shapes.append(shapely.make_valid(shapely.polygons(edge)))
                    for v in slots[k:e + 1]:
                        p, u, _ = at(i, v)
                        bays.append((i, v))
                        add(BAYS, p + right(u) * sd * wide(i, v) / 2, turn(right(u) * sd), 0, sd > 0, v == slots[e])
                k = e + 2
    # --- paved ground ------------------------------------------------------------------------
    solid = shapely.union_all(houses) if len(houses) else shapely.Polygon()
    walls = shapely.buffer(solid, 0.3)
    park = [shapely.difference(q, walls) for q in lots[ltree.query(room, predicate="intersects")]]
    knots = ntree.query(room)
    discs = [shapely.Point(p).buffer(min(wide(a[0], a[1]) for a in v) / 2 - 0.02, quad_segs=8) for k in knots
             for p, v in [(nat[k], [a for a in nodes[k] if a[4]] or nodes[k])] if level(at(v[0][0], v[0][1])[2])]
    for p in net["loose"][shapely.contains_xy(room, net["loose"])]:
        near = [i for i in rtree.query(shapely.points(p), predicate="dwithin", distance=0.3) if paved[i]]
        if near and level(at(near[0], shapely.line_locate_point(LN[near[0]], shapely.points(p)))[2]):
            discs.append(shapely.Point(p).buffer(min(wide(i, 0) for i in near) / 2 - 0.05, quad_segs=5))
    tarmac = shapely.union_all([q for v in ground.values() for q in v], grid_size=0.001)  # ribbons as drawn, their square corners too
    shapely.prepare(tarmac)
    wedges = [GORES[k] for k in _at_gore.query(room.buffer(300), predicate="intersects")]
    wedges = [g for g in wedges if not MODELLED[g["road"]] and not MODELLED[g["branch"]]]
    A = shapely.union_all([tarmac] + bay_shapes + park + discs + [shapely.intersection(g["fill"], room) for g in wedges if g["fill"] is not None], grid_size=0.001)
    A = A.buffer(0.3, join_style="mitre", mitre_limit=1.5).buffer(-0.3, join_style="mitre", mitre_limit=1.5)
    nrad = nradius[knots]
    ktree = shapely.STRtree(shapely.points(nat[knots])) if len(knots) else None

    def radius_at(q):
        r = np.full(len(q), 2.0)
        if ktree is not None:
            a, b = ktree.query_nearest(shapely.points(q), max_distance=45, all_matches=False)
            r[a] = nrad[b]
        return r

    whole = []
    for p in polygons(A):
        p = shapely.geometry.polygon.orient(p)
        q = shapely.Polygon(round_corners(shapely.get_coordinates(p.exterior), radius_at),
                             [round_corners(shapely.get_coordinates(r), radius_at) for r in p.interiors if shapely.Polygon(r).area > 3])
        whole.append(q if q.is_valid else shapely.union_all([p, shapely.make_valid(q)]))
    A = shapely.intersection(shapely.union_all(whole, grid_size=0.01), room).simplify(0.03)
    trench = [q for i in ids if low[i] < -0.02 and kind[i] <= 22 for q in ribbon(i, lambda z: z < -0.02, 0.3)]
    shapely.prepare(A)
    edge_lines = np.array([shapely.linestrings(np.stack([c[:-1], c[1:]], 1)) for p in polygons(A) for r in [p.exterior, *p.interiors]
                           for c in [shapely.get_coordinates(r)]], dtype=object)
    edge_lines = np.concatenate(edge_lines) if len(edge_lines) else np.array([], dtype=object)
    etree = shapely.STRtree(edge_lines)

    def kerb(p, u, far):
        """Distance from points p along directions u to the next edge of the asphalt."""
        p, u = np.atleast_2d(p), np.atleast_2d(u)
        out = np.full(len(p), float(far))
        if len(p) and len(edge_lines):
            a, k = etree.query(shapely.linestrings(np.stack([p, p + u * far], 1)), predicate="intersects")
            e = shapely.get_coordinates(edge_lines[k]).reshape(-1, 2, 2)
            d = e[:, 1] - e[:, 0]
            den = u[a, 0] * d[:, 1] - u[a, 1] * d[:, 0]
            o = e[:, 0] - p[a]
            dist = (o[:, 0] * d[:, 1] - o[:, 1] * d[:, 0]) / np.where(np.abs(den) < 1e-9, 1e-9, den)
            ok = (dist > 0.02) & (dist <= far)
            np.minimum.at(out, a[ok], dist[ok])
        return out

    # --- pavements ----------------------------------------------------------------------------------
    # The land along streets in built-up areas.
    town = shapely.union_all(shapely.buffer(shapely.points(lived[ptree.query(room.buffer(60))]), 45, quad_segs=2))
    strip = {0: 1.6, 1: 1.6, 2: 3.4, 3: 3.4, 4: 3.0, 5: 2.6, 6: 2.4, 7: 1.5, 8: 1.0}
    zones = [q for i in road if i not in sides_.open_right for q in ribbon(i, level, 0.05 if kind[i] > 3 and shapely.intersects(SANDY, LN[i]) else strip[kind[i]])] + [shapely.buffer(q, 2.2, quad_segs=2) for q in bay_shapes] + [shapely.buffer(q, 1.0, quad_segs=2) for q in park]
    P = shapely.intersection(shapely.difference(shapely.union_all(zones, grid_size=0.001), A), town)
    # --- roadsides: no pavement where the asphalt ends in a shoulder; medians after pictures
    sides_.measure(kerb, room, A)
    rims = sides_.bands()
    P = shapely.difference(P, rims)
    between = shapely.union_all([g for _, g in sides_.regions])
    shapely.prepare(between)
    # Medians and islands are kerbed as a whole.
    median = []
    for q in polygons(shapely.difference(room, A)):
        mean = 2 * q.area / q.length
        ring = shapely.Polygon(q.exterior)
        round_ = 4 * np.pi * ring.area / ring.length ** 2 > 0.82 and 30 < ring.area < 5200
        if q.area < 1 or not (mean < 8 or round_):
            continue
        c = q.representative_point()
        if not town.contains(c) and mean > 3 and not round_:
            continue
        if len(htree.query(q, predicate="intersects")):
            continue
        if not between.is_empty and shapely.area(shapely.intersection(q, between)) > 0.5 * q.area:
            continue
        median.append((q, mean > 1.9 or round_, round_))
    M = shapely.union_all([q for q, green, _ in median if green])
    small = [q for q, green, _ in median if not green]
    paved_ = shapely.union(FORECOURTS, RED_ISLANDS)
    if not M.is_empty and shapely.intersects(M, paved_):
        red = [v if q.area > shapely.difference(v, decks.region()).area * 0.6 else q for v in polygons(M) for q in [shapely.intersection(v, paved_)]]
        small += polygons(np.array(red))
        M = shapely.difference(M, shapely.union_all(red))
    crossings = []
    zeb = []
    for i in road:
        for s, h, lit in net["zebra"].get(i, ()):
            p, u, z = at(i, s)
            if level(z):
                zeb.append((i, s, h, lit, p, u))
    if zeb:
        p0 = np.array([z[4] for z in zeb])
        for sd in (1, -1):
            r = np.array([right(z[5]) * sd for z in zeb])
            far = kerb(p0, r, 14)
            for (i, s, h, lit, p, u), v, d in zip(zeb, r, far):
                if d >= min(wide(i, s) / 2 + 6, 13.9):
                    continue
                e = p + v * d
                crossings.append((e, v, u, h, lit, i))
    drop = [shapely.polygons([e - v * 1.2 - u * h, e - v * 1.2 + u * h, e + v * 1.25 + u * h, e + v * 1.25 - u * h]) for e, v, u, h, *_ in crossings]
    void = shapely.union_all([*ramps, *trench])
    cyc = [shapely.buffer(LN[i], 1.6, cap_style="flat") for i in ids if kind[i] == 11 and top[i] < 0.02]
    keepout = shapely.union_all([solid, void, SITE, tracks.buffer(0.4, cap_style="flat", join_style="mitre")])
    flat, raised = sides_.grounds(keepout)
    small += [q for g, style in raised if style is None for q in polygons(g)]
    M = shapely.union_all([shapely.difference(M, rims), *[g for g, style in raised if style is not None]])
    P = shapely.difference(shapely.union_all([P, *[shapely.difference(q, rims) for q in small]]), shapely.union_all([keepout, M]))
    P = P.buffer(-0.28, join_style="mitre").buffer(0.28, join_style="mitre", mitre_limit=2)
    M = shapely.difference(M, keepout).buffer(-0.15, join_style="mitre").buffer(0.15, join_style="mitre", mitre_limit=2)
    P, M = (shapely.intersection(shapely.difference(q, A), room) for q in (P, M))
    P = shapely.MultiPolygon([q for q in polygons(P) if q.area > 9 or q.area > 2 and shapely.intersects(FORECOURTS, q)])  # no lone slabs between buildings
    walk = shapely.union_all([P, M])
    beyond_ = shapely.union_all([A, walk, keepout, *[g for g, _ in flat]])
    for style in {s for _, s in sides_.outside}:
        g = shapely.intersection(shapely.difference(shapely.union_all([q for q, s in sides_.outside if s == style]), beyond_), room)
        flat.append((g.buffer(-0.3, join_style="mitre").buffer(0.3, join_style="mitre", mitre_limit=2), style))
    shapely.prepare(walk)
    ramped = [k for k, (e, v, *_) in enumerate(crossings) if shapely.contains_xy(walk, *(e + v * 0.6))]
    dropped = shapely.union_all([drop[k] for k in ramped])
    red = shapely.difference(shapely.intersection(shapely.union_all(cyc), P), dropped) if cyc else shapely.Polygon()
    P = shapely.difference(P, shapely.union_all([dropped, red]))
    M = shapely.difference(M, dropped)

    # --- kerbs, with the asphalt on their left ----------------------------------------------------------
    chunks = shapely.box(*np.array([(x0 + a * CHUNK, y1 - (c + 1) * CHUNK, x0 + (a + 1) * CHUNK, y1 - c * CHUNK) for c in range(PER) for a in range(PER)]).T)
    side = shapely.intersection(A.boundary, walk.buffer(0.07)) if not walk.is_empty and not A.is_empty else shapely.LineString()
    # Black and white blocks only at corners, on medians and along main roads without shops.
    paint = [shapely.Point(nat[k]).buffer(max(wide(a[0], a[1]) for a in nodes[k]) / 2 + r) for k in knots for v in [sorted(rank[a[0]] for a in nodes[k])]
             for r in [15 if nbox[k] else 11 if v[2] < 5 else 6 if v[2] <= 6 else 0] if r]
    paint += [shapely.buffer(q, 1) for q, *_ in median] + [shapely.buffer(q, 2) for q in drop]
    paint += [shapely.difference(shapely.buffer(shapely.union_all([q for i in road if kind[i] <= 3 for q in ground[i]]), 2), shapely.buffer(solid, 16, quad_segs=2))]
    paint.append(CHECKED)
    # --- roadsides: the paint of kerbs that pictures show
    kerbed = collections.defaultdict(list)
    for i in sides_.mine - sides_.open_right:
        kerbed[LOOKS[SIDE[i]].kerb if LOOKS[SIDE[i]].part else None].append(i)
    along = {c: shapely.union_all([q for i in kerbed[c] for q in ribbon(i, level, 2.0)]) for c in ("black and white", "yellow and black", "plain grey")}
    paint += [along["black and white"], *[shapely.buffer(g, 1) for g, _ in raised]]
    paint = shapely.intersection(shapely.union_all(paint), town.buffer(60) if not town.is_empty else room)
    paint = shapely.difference(paint, along["plain grey"])
    kn, kc, kxy, kchunk = [], [], [], []

    def lay(g, code):
        if g.is_empty:
            return
        g = shapely.line_merge(shapely.multilinestrings([q for q in shapely.get_parts(shapely.get_parts(np.atleast_1d(g))) if q.geom_type == "LineString" and q.length > 0.02]))
        a, k = shapely.STRtree(chunks).query(shapely.get_parts(g), predicate="intersects")
        for m, c in zip(shapely.get_parts(g)[a], k):
            for q in shapely.get_parts(shapely.intersection(m, chunks[c])):
                if q.geom_type != "LineString" or q.length < 0.05:
                    continue
                xy = shapely.get_coordinates(q)
                n = int(np.hypot(*np.diff(xy, axis=0).T).argmax())
                e = xy[n + 1] - xy[n]
                e /= np.hypot(*e) + 1e-9
                if not shapely.contains_xy(A, *((xy[n] + xy[n + 1]) / 2 + np.array([-e[1], e[0]]) * 0.05)):
                    xy = xy[::-1]
                kn.append(len(xy))
                kc.append(code)
                kxy.append(xy)
                kchunk.append(int(c))

    if not side.is_empty:
        lay(shapely.intersection(side, dropped), 1)
        rest = shapely.difference(side, dropped)
        broad = P.buffer(-0.6).buffer(0.9)
        if not along["yellow and black"].is_empty:
            lay(shapely.intersection(rest, along["yellow and black"]), 6)
            rest = shapely.difference(rest, along["yellow and black"])
        for g, code, band in KERBS:
            here = shapely.intersection(rest, g)
            if here.is_empty:
                continue
            rest = shapely.difference(rest, g)
            parts = [(here, abs(code))] if code == 5 or code < 0 else [(shapely.intersection(here, paint), 3), (shapely.difference(here, paint), code)]
            for q, c in parts:
                if band:
                    lay(shapely.intersection(q, broad), c + band * 8)
                    q = shapely.difference(q, broad)
                lay(q, c)
        lay(shapely.intersection(rest, paint), 3)
        lay(shapely.difference(rest, paint), 2)

    def beside(g, gap, off):
        """Places every `gap` metres along the kerbs in g, `off` metres onto the pavement."""
        g = shapely.intersection(side, g)
        if g.is_empty:
            return
        g = shapely.line_merge(shapely.multilinestrings([q for q in shapely.get_parts(shapely.get_parts(np.atleast_1d(g))) if q.geom_type == "LineString" and q.length > 0.02]))
        for q in shapely.get_parts(np.atleast_1d(g)):
            for s in np.arange(gap / 2, q.length, gap):
                a, e, m = (np.array(q.interpolate(v).coords[0]) for v in (max(s - gap / 2, 0), min(s + gap / 2, q.length), s))
                u = (e - a) / (np.hypot(*(e - a)) + 1e-9)
                r = np.array([u[1], -u[0]])
                if shapely.contains_xy(A, *(m + r * 0.1)):
                    u, r = -u, -r
                yield m + r * off, u, r, np.hypot(*((a + e) / 2 - m))

    # --- things beside the road ------------------------------------------------------------------------------
    wish = []  # (road, distance, side, gap to kerb, code, facing, a, b, text)
    put = lambda i, s, sd, off, k, face, a=0, b=0, text="": wish.append((i, float(np.clip(s, 0.3, LEN[i] - 0.3)), sd, off, k, face, a, b, text))
    lamps, double = [], []
    lit_at = ixy[(icls == "street_lamp") & ipoint]
    lit_at = lit_at[shapely.contains_xy(room, lit_at)]
    fancy = lambda p: zone(FANCY, *p, 0)
    built = lambda p: town.contains(shapely.points(p))
    shapely.prepare(town)
    # --- roadsides: lamps after pictures, but for streets whose district has lamps of its own
    seen_lamps, mapped_lamps = sides_.lamps(lit_at, lambda i: not any(isin(g, at(i, LEN[i] / 2)[0]) for g in (MAMSHA, BOULEVARD, CROWNS, DECEMBER)))
    for i in road:
        k = kind[i]
        if k > 7 or LEN[i] < 1 or i in sides_.lit:
            continue
        gap = 28 if isin(BOULEVARD, at(i, LEN[i] / 2)[0]) else (46, 44, 38, 36, 34, 28, 38, 44)[k]
        s = (-run[i]) % gap
        while s < LEN[i]:
            p, u, z = at(i, s)
            if mine(p) and z > -0.05 and (k <= 3 or built(p)) and not any(abs(q[0] - s) < 2.5 for q in on[i]):
                lamps.append((i, s, p, u, z, k))
            s += gap
    if lamps:
        p = np.array([v[2] for v in lamps])
        u = np.array([v[3] for v in lamps])
        z = np.array([v[4] for v in lamps])
        L = np.column_stack([-u[:, 1], u[:, 0]])
        half = np.array([wide(v[0], v[1]) / 2 for v in lamps])
        dl, dr = kerb(p, L, 26), kerb(p, -L, 26)
        across = kerb(p + L * (dl + 0.1)[:, None], L, 17) + 0.1
        done = [tuple(q) for q in lit_at] + [tuple(v[0]) for v in seen_lamps]
        for n, (i, s, q, w, h, k) in enumerate(lamps):
            if h > 0.02:  # on a deck or ramp, standing on the barrier
                if h > 1.2 and half[n] > 2.4:
                    e = q - L[n] * (half[n] + 0.2)
                    if not any(above[m][0] != i for m in atree.query(shapely.points(e), predicate="within")):
                        add(LAMP1, e, turn(L[n]), h + 0.9 + float(lean(q, e, h)[0]))
                continue
            if oneway[i] and k <= 4 and dl[n] < half[n] + 5 and 1.0 < across[n] < 16:
                e = q + L[n] * (dl[n] + across[n] / 2)
                if all((e[0] - a[0]) ** 2 + (e[1] - a[1]) ** 2 > 500 for a in done):
                    done.append(tuple(e))
                    wish.append((None, e, turn(L[n]), lamp_at(e, LAMPX if fancy(e) else LAMP2 if k <= 3 else LAMP1)))
                continue
            if dr[n] > half[n] + 5 or (k <= 1 and not link[i] and isin(SZR, q)):
                continue
            e = q - L[n] * (dr[n] + 0.75)
            if any((e[0] - a[0]) ** 2 + (e[1] - a[1]) ** 2 < 260 for a in done):
                continue
            done.append(tuple(e))
            wish.append((None, e, turn(L[n]), lamp_at(e, LAMPX if fancy(e) else LAMP1 if k <= 4 else LAMP0)))
        for q in lit_at[~mapped_lamps]:
            n = rtree.query_nearest(shapely.points(q), max_distance=25, all_matches=False)
            v = np.array(LN[n[0]].interpolate(LN[n[0]].project(shapely.points(q))).coords[0]) - q if len(n) else np.array([0, 1.0])
            wish.append((None, q, turn(v), lamp_at(q, LAMPX if fancy(q) else LAMP0)))

    def arrow(i, v, d, l, code):
        if not 3 < v < LEN[i] - 3 or any(a - 3 < v < b + 3 for a, b in net["blank"].get(i, ())) or any(abs(q[0] - v) < 6 for q in net["zebra"].get(i, ())):
            return
        p, a, z = at(i, v)
        if mine(p):
            add(ARROW, p + right(a) * lane_of(i, v, d, l)[0], turn(a * d), z, code)

    for i in road:
        k, w = kind[i], wide(i, LEN[i] / 2)
        for s, d, c in sig_on[i]:
            p, u, _ = at(i, s)
            if not mine(p):
                continue
            u = u * d
            put(i, s + d * 0.8, d, 0.9, MAST if w > 5.5 else POST, "back" if d > 0 else "fore", min(int(min(w * (0.5 if not oneway[i] else 0.82), 12) * 8), 255), max(lanes_to(i, d), 1))
            if oneway[i] and k <= 4:
                put(i, s + d * 0.8, -d, 0.7, POST, "back" if d > 0 else "fore")
            if R["turn"][i, 0 if d > 0 else 1].any():
                continue  # mapped arrows, see below
            # Otherwise the ways out of the junction tell where each lane may go.
            out = [(np.degrees(np.arctan2(np.sin(a - np.arctan2(u[1], u[0])), np.cos(a - np.arctan2(u[1], u[0]))))) for j, q, e, a, *_ in nodes[c] if not oneway[j] or e > 0]
            lefts, ahead, rights = any(40 < a < 150 for a in out), any(abs(a) <= 40 for a in out), any(-150 < a < -40 for a in out)
            # Dual carriageways cross in two halves: the far half offers the left turn.
            lefts = lefts or (oneway[i] and k <= 3)
            n = lanes_to(i, d)
            for l in range(n):  # from the left
                if n == 1:
                    code = {(1, 1, 1): 4, (1, 1, 0): 4, (0, 1, 1): 5, (1, 0, 1): 6, (1, 0, 0): 2, (0, 0, 1): 3}.get((int(lefts), int(ahead), int(rights)), 1)
                else:
                    code = 2 if l == 0 and lefts else 3 if l == n - 1 and rights else 1 if ahead else 2 if l < n / 2 and lefts else 3 if rights else 1
                for back in (9, 34):
                    arrow(i, s - d * back, d, l, code)
        # Arrows as mapped: one row before the end of the lanes, more rows further back.
        for d in (1, -1):
            codes = R["turn"][i, 0 if d > 0 else 1]
            if not codes.any() or k > 7:
                continue
            gap = 70 if k <= 1 else 32
            for back in np.arange(9, min(LEN[i] - 3, 3.2 * gap), gap):
                for l in range(lanes_to(i, d)):
                    if codes[l]:
                        arrow(i, LEN[i] - back if d > 0 else back, d, l, int(codes[l]))
        for s, d, c in mark_on[i]:
            if mine(at(i, s)[0]):
                put(i, s + d * 0.5, d, 0.6, STOP if c == "stop" else YIELD, "back" if d > 0 else "fore")
        o = through[i, 0]
        if limit[i] and (k <= 6 or limit[i] <= 30) and LEN[i] > 12 and limit[i] % 10 in (0, 5):
            if not (o[0] >= 0 and limit[o[0]] == limit[i]) and mine(at(i, 9)[0]):
                put(i, 9, 1, 0.8, SPEED, "back", limit[i])
                if k in (2, 3, 4) and LEN[i] > 40 and level(at(i, 14)[2]) and oneway[i]:
                    p, u, _ = at(i, 14)
                    for l in range(lanes_to(i, 1)):
                        add(NUMBER, p + right(u) * lane_of(i, 14, 1, l)[0], turn(u), 0, limit[i])
            if not oneway[i]:
                o = through[i, 1]
                if not (o[0] >= 0 and limit[o[0]] == limit[i]) and mine(at(i, LEN[i] - 9)[0]):
                    put(i, LEN[i] - 9, -1, 0.8, SPEED, "fore", limit[i])
        if top[i] > 0.02 or low[i] < -0.02 or k > 7:
            continue
        mids = lambda gap, first: np.arange((first - run[i]) % gap, LEN[i] - 2, gap)
        for s in mids(47, 11):
            p, u, _ = at(i, s)
            if mine(p) and k >= 3 and built(p):
                w = wide(i, s)
                add(MANHOLE, p + right(u) * w * (0.22 if oneway[i] else 0.24), turn(u), 0, zlib_hash(str(s)) % 2)
        for s in mids(58, 25):
            p, u, _ = at(i, s)
            if mine(p) and k <= 6 and k >= 2 and built(p):
                put(i, s, 1, -0.32, DRAIN, "fore")
        if 2 <= k <= 6 and built(at(i, LEN[i] / 2)[0]):
            for s in mids(170, 64):
                put(i, s, 1, 0.8, HYDRANT, "road")
            for s in mids(70 if isin(OLD, at(i, LEN[i] / 2)[0]) else 190, 50):
                put(i, s, 1, 1.0, BIN, "road")
            for s in mids(620, 300):
                put(i, s, 1, 2.2, CABINET, "road")
        if len(net["zebra"].get(i, ())) and 2 <= k <= 5 and lanes[i] <= 2:
            for s, h, lit in net["zebra"][i]:
                if lit or any(abs(q[0] - s) < 25 for q in sig_on[i]):
                    continue
                for d in (1, -1) if not oneway[i] else (1,):
                    put(i, s - d * (h + 1), d, 0.7, CROSS, "back" if d > 0 else "fore")
                    v = s - d * 22
                    if 4 < v < LEN[i] - 4 and zlib_hash(str(row[i])) % 3 == 0:
                        p, a, z = at(i, v)
                        for l in range(lanes_to(i, d)):
                            add(SLOW, p + right(a) * lane_of(i, v, d, l)[0], turn(a * d), z)
    seen_meter = {}
    for i, s in bays:
        if s - seen_meter.get(i, -99) > 60 and zone([(0, 0, 9000, 1), circle(25.080, 55.139, 1800, 1), circle(25.27, 55.31, 5000, 1)], *at(i, s)[0], 0):
            seen_meter[i] = s
            q = at(i, s)[0]
            put(i, s, 1, 0.7, METER, "road", int(isin(SZR, q) or isin(BARSHA, q)))
    # Street names on the corner a driver turns at.
    for k in knots:
        if not mine(nat[k]):
            continue
        v = nodes[k]
        best = {}
        for i, s, d, a, main, tr in v:
            n = street_of[i]
            if n and 2 <= kind[i] <= 6 and not link[i] and LEN[i] > 25:
                best.setdefault(n, (i, s, d, tr))
        if len(best) > 1 or (len(best) == 1 and len(v) > 2 and any(street_of[a[0]] != n for a in v)):
            for n, (i, s, d, tr) in list(best.items())[:2]:
                q = s + d * (tr + 5 if tr else wide(i, s) * 0.8 + 5)
                if 1 < q < LEN[i] - 1 and len(best) > 1:
                    put(i, q, -d, 1.0, NAME, "fore" if d > 0 else "back", 0, 0, f"{arabic_of[i] or ARABIC.get(n, '')}|{ENGLISH.get(n, '') if gantries.arabic_in(n) else n}")
    # Mapped furniture.
    here = np.flatnonzero(ipoint & shapely.contains_xy(home, np.nan_to_num(ixy, nan=1e9)))
    fixed = {"fire_hydrant": HYDRANT, "waste_basket": BIN, "bench": BENCH, "bollard": BOLLARD, "street_cabinet": CABINET, "block": BLOCKS,
             "toll_booth": BOOTH, "charging_station": CHARGER, "vending_machine": VENDING, "recycling": VENDING, "post_box": POSTBOX, "lift_gate": LIFT, "gate": GATE,
             "bus_stop": SHELTER}
    for k in here:
        code = fixed.get(icls[k])
        if code is None:
            continue
        q = ixy[k]
        n = [i for i in rtree.query(shapely.points(q), predicate="dwithin", distance=24) if paved[i] and (code != SHELTER or 1 < kind[i] < 7) and top[i] < 0.02 and low[i] > -0.02]
        if not n:
            if code not in (LIFT, GATE, SHELTER):
                wish.append((None, q, rng.random() * 6.28, code))
            continue
        d = shapely.distance(LN[n], shapely.points(q))
        i = int(n[int(np.argmin(d - width[n].mean(1) / 2))])
        s = shapely.line_locate_point(LN[i], shapely.points(q))
        p, u, _ = at(i, np.clip(s, 0.1, LEN[i] - 0.1))
        v = q - p
        sd = 1 if v @ right(u) > 0 else -1
        gap = abs(v @ right(u))
        if code in (LIFT, GATE):
            if gap < 2.5:
                add(code, p, turn(u), 0, int(min(wide(i, s) + 0.6, 14) * 8), int(oneway[i]))
            continue
        if code == SHELTER:
            if sd < 0 and not oneway[i] and gap < 1:
                sd = 1
            bare = itags[k].get("shelter") == "no"
            station = "station" in str(itags[k].get("name:en") or itags[k].get("name") or "").lower() or len(STATIONS.query(shapely.points(q), predicate="dwithin", distance=60)) > 0
            put(i, s, sd, 0.8 if bare else 2.3, BUSPOLE if bare else SHELTER, "road", 0, int(station), english({"primary": itags[k].get("name:en") or itags[k].get("name") or ""}))
            if LEN[i] > 30 and oneway[i] and kind[i] <= 4:
                lw = lane_of(i, s, 1, 0)[1]
                add(BUS, p + right(u) * sd * (wide(i, s) / 2 - lw / 2 - 0.4), turn(u * (1 if sd > 0 else -1)))
            continue
        if gap > wide(i, s) / 2 + 0.45:
            wish.append((None, q, turn(p - q), code))
        else:
            put(i, s, sd, 0.6 if code != BENCH else 1.6, code, "road")
    # Signs on islands: keep right at the tips, chevrons facing the entries of a roundabout.
    for q, green, round_ in median:
        c = shapely.get_coordinates(q.exterior)
        m = c.mean(0)
        if round_:
            r = np.sqrt(q.area / np.pi)
            for k in ntree.query(shapely.buffer(q, 16), predicate="intersects"):
                for i, s, d, a, main, tr in nodes[k]:
                    v = np.array([np.cos(a), np.sin(a)])
                    o = nat[k] - m
                    if v @ o / (np.hypot(*o) + 1e-9) > 0.12 and kind[i] <= 6 and not R["ring"][i] and (not oneway[i] or d < 0):
                        o /= np.hypot(*o)
                        e = m + o * max(r - 1.6, r * 0.7)
                        if mine(e):
                            wish.append((None, e, turn(o), CHEVRON, 3 if r > 9 else 2))
        elif 12 < q.length and mine(m):
            v = np.linalg.svd(c - m, full_matrices=False)[2][0]
            f = (c - m) @ v
            for e, o in ((c[f.argmax()], v), (c[f.argmin()], -v)):
                k = ntree.query_nearest(shapely.points(e), max_distance=26, all_matches=False)
                if len(k) and 2 * q.area / q.length > 0.8 and rank[nodes[k[0]][0][0]] <= 5 and q.length > 30:
                    e = e - o * 1.1
                    if q.buffer(-0.3).contains(shapely.points(e)):
                        wish.append((None, e, turn(o), KEEP_RIGHT))
    # Find the kerb for everything that asked for one, then test each place.
    ask = [v for v in wish if v[0] is not None]
    ready = [(v[3], np.asarray(v[1], float), 0.0, v[2], v[4] if len(v) > 4 else 0, 0, "") for v in wish if v[0] is None]
    ready += [(code, p, z, a, round(high * 4), box, "") for p, a, z, code, high, box, _ in seen_lamps if mine(p)]
    ready += [(BEND, p, z, a, to_right, 0, "") for p, a, z, to_right in sides_.bends() if mine(p)]
    if ask:
        base = [at(v[0], v[1]) for v in ask]
        p, u = np.array([q[0] for q in base]), np.array([q[1] for q in base])
        r = np.column_stack([u[:, 1], -u[:, 0]]) * np.array([v[2] for v in ask])[:, None]
        d = kerb(p, r, 22)
        for v, q, w, e, h, (_, _, z) in zip(ask, p, u, r, d, base):
            i, s, sd, off, k, face, a, b, text = v
            if not mine(q):
                continue
            half = wide(i, s) / 2
            if abs(z) > 0.02:
                if z < 0 or k >= 30:
                    continue
                h, off = half, 0.2
                z += 0.9 + float(lean(q, q + e * (h + off), z)[0])
            elif h > half + 6:
                continue
            f = {"back": -w, "fore": w, "road": -e}[face]
            q = q + e * (h + off)
            if k == SHELTER:
                # The longest one that stands clear of the road and the houses.
                r = np.array([-e[1], e[0]])
                for long in (8.2,) if b else (10, 8, 5.4):
                    box = shapely.polygons([q + r * o * (long / 2 + 0.4) + e * v for o, v in ((-1, -1.2), (1, -1.2), (1, 1.3), (-1, 1.3))])
                    if not box.intersects(A) and not len(htree.query(shapely.buffer(box, 0.5), predicate="intersects")):
                        a = int(long * 8)
                        break
                else:
                    k = BUSPOLE
                    q = q - e * (off - 0.8)
            ready.append((k, q, z, turn(f), a, b, text))
    if ready:
        q = shapely.points(np.array([v[1] for v in ready]))
        z = np.array([v[2] for v in ready])
        size = np.array([1.3 if v[0] == SHELTER else 0.25 for v in ready])
        bad = np.zeros(len(ready), bool)
        ground_ = z < 0.02
        code = np.array([v[0] for v in ready])
        flush = code == DRAIN
        bad |= ground_ & (code >= 13) & (code <= 19) & (shapely.distance(tarmac, q) < 0.2)
        bad |= ground_ & ~flush & (shapely.distance(q, A) < size * 0.9) if not A.is_empty else False
        bad |= ground_ & shapely.dwithin(q, tracks, 0.3)
        a, _ = htree.query(q, predicate="dwithin", distance=0.35)
        bad[a] = True
        a, _ = htree.query(q, predicate="dwithin", distance=1.4)
        bad[a[size[a] > 1]] = True
        # Nothing stands under a deck unless it fits, nor inside a ramp or trench.
        if not void.is_empty:
            bad |= ground_ & (shapely.distance(q, void) < 0.2)
        a, k = atree.query(q, predicate="within")
        big = (code <= SQUARE) | (code == MAST) | (code >= 13) & (code <= 19)
        for n, m in zip(a, k):
            i = above[m][0]
            h = at(i, float(np.clip(shapely.line_locate_point(LN[i], q[n]), 0, LEN[i])))[2]
            if ground_[n] and big[n] and h > 1 or not ground_[n] and abs(h + 0.9 - z[n]) < 1.6 and shapely.distance(LN[i], q[n]) < width[i].mean() / 2:
                bad[n] = True
        for v, no in zip(ready, bad):
            if not no and mine(v[1]):
                props.append((v[0], v[1][0], v[1][1], v[2], v[3], v[4], v[5], v[6]))
    for k in ramped:
        e, v, u, h, lit, i = crossings[k]
        if mine(e):
            add(RAMP, e, turn(v), 0, int(h * 2 * 8), 0)
            if lit:
                for sg in (1, -1) if h > 1.5 else (1,):
                    if shapely.contains_xy(walk, *(e + v * 0.8 + u * sg * (h + 0.4))):
                        add(WALK, e + v * 0.8 + u * sg * (h + 0.4), turn(-v))
            # Bollards stop cars from driving up the ramp.
            style = 3 if isin(RIGGA, e) else 1 if isin(OLD, e) else 2 if isin(DOWNTOWN, e) else 0
            m = max(int(2 * h / 1.6), 1)
            for o in np.linspace(-1, 1, m + 1) * (h + 0.1) if style else ():
                q = e + v * 1.55 + u * o
                if shapely.contains_xy(walk, *q) and not len(htree.query(shapely.points(q), predicate="dwithin", distance=0.4)):
                    add(BOLLARD, q, turn(-v), 0, style)
    # Slim black ones around every corner Downtown, railings at the junctions of Deira.
    if not side.is_empty and not walk.is_empty:
        free = shapely.buffer(dropped, 0.5) if not dropped.is_empty else shapely.Polygon()
        for g, gap, off, code in ((DOWNTOWN, 1.8, 0.45, BOLLARD), (DEIRA, 4.0, 0.3, RAILS)):
            if not g.intersects(home):
                continue
            rims = []
            for k in knots:
                v = sorted(rank[a[0]] for a in nodes[k])
                big = max(wide(a[0], a[1]) for a in nodes[k]) / 2
                if len(v) < 3 or not isin(g, nat[k]) or (v[2] > 5.5 if code == BOLLARD else v[1] > 4.5 or not (nbox[k] or v[0] < 4)):
                    continue
                rims.append(shapely.Point(nat[k]).buffer(big + (7 if code == BOLLARD else 17)))
            if not rims:
                continue
            for q, u, r, bend in beside(shapely.difference(shapely.union_all(rims), free), gap, off):
                if not mine(q) or bend > (1 if code == BOLLARD else 0.12) or not shapely.contains_xy(walk, *(q + r * (0.5 if code == BOLLARD else 2.2))):
                    continue
                if len(htree.query(shapely.points(q), predicate="dwithin", distance=0.5)) or (not void.is_empty and shapely.distance(void, shapely.points(q)) < 0.3):
                    continue
                add(code, q, turn(-r), 0, 2 if code == BOLLARD else int(gap * 8))
    # Marked bays along the aisles of car parks.
    if len(park):
        ground_park = shapely.union_all(park)
        shapely.prepare(ground_park)
        lanes_in = [i for i in road if kind[i] in (6, 7, 8) and top[i] < 0.02 and low[i] > -0.02 and LEN[i] > 8 and ground_park.intersects(LN[i])]
        taken = []
        for i in lanes_in:
            for sd in (1, -1):
                for s in np.arange(1.5, LEN[i] - 3, 2.5):
                    p, u, _ = at(i, s + 1.25)
                    if not mine(p):
                        continue
                    r = right(u) * sd
                    w = wide(i, s) / 2 + 0.15
                    box = shapely.polygons([p + r * w - u * 1.2, p + r * w + u * 1.2, p + r * (w + 4.8) + u * 1.2, p + r * (w + 4.8) - u * 1.2])
                    if not ground_park.contains(box) or any(owners[k] != i for k in busy.query(box, predicate="intersects")):
                        continue
                    taken.append((box, p + r * w, turn(r), i, sd, s))
        # On open ground between them, rows that need no lane.
        for q in SPARE[(np.abs(SPARE[:, 0] - cx) <= TILE / 2 + 9) & (np.abs(SPARE[:, 1] - cy) <= TILE / 2 + 9)]:
            p, r = q[:2], q[2:]
            if mine(p):
                box = carparks.boxes(p[None], np.array([-r[1], r[0]]), r)[0]
                if not len(busy.query(shapely.buffer(box, -0.05), predicate="intersects")):
                    taken.append((box, p, turn(r), -1, 1, 0))
        if taken:
            tree = shapely.STRtree([q[0] for q in taken])
            used = np.zeros(len(taken), bool)
            for n, (box, p, a, i, sd, s) in enumerate(taken):
                k = tree.query(shapely.buffer(box, -0.15), predicate="intersects")
                if used[k].any():
                    continue
                used[n] = True
                add(STALLS, p, a)
    for q in KERBSIDE[(np.abs(KERBSIDE[:, 0] - cx) <= TILE / 2 + 9) & (np.abs(KERBSIDE[:, 1] - cy) <= TILE / 2 + 9)]:
        if mine(q[:2]):
            add(BAYS, q[:2], turn(q[2:]), 0, True, False)
    props = carparks.apart(props, STALLS, BAYS)
    if room.intersects(SITE):
        props = [q for q in props if not SITE.contains(shapely.points(q[1], q[2]))]
    for q, a in SITE_LAMPS:
        if mine(q):
            add(LAMP0, q, a)
    np.save(SPOTS / f"{t[0]}_{t[1]}.npy", np.array([q[:5] for q in props if q[0] in (STALLS, BAYS)]).reshape(-1, 5))

    # --- decks: barriers, piers and signs over the road -----------------------------------------------------------
    rails, piers, frames, boards = [], [], [], []

    def fence(c, z, code, test):
        """Keep the stretches of an offset line whose points pass, cut to this tile: its neighbour goes on from there."""
        ok = shapely.contains_xy(room, c)
        ok[ok] = test(c[ok], z[ok])
        for a, b in verges.runs(ok):
            whole = shapely.linestrings(np.column_stack([c[a:b + 1], z[a:b + 1]]))
            for q in shapely.get_parts(np.atleast_1d(shapely.intersection(whole, home))):
                if q.geom_type == "LineString" and q.length > 0.3:
                    e = shapely.get_coordinates(q, include_z=True)
                    rails.append((code, e[:, :2], e[:, 2]))

    def clear(gap):
        """Whether level points stand so far from the asphalt, and clear of ramps."""
        def test(c, z):
            q = shapely.points(c)
            return (np.abs(z) < 0.02) & (shapely.distance(A, q) > gap) & (void.is_empty or shapely.distance(void, q) > 0.3)
        return test

    def inside_other(i, c, z, slack):
        """Which points lie on another road at their own height."""
        out, q = np.zeros(len(c), bool), shapely.points(c)
        for n, m in zip(*atree.query(q, predicate="within")):
            j = above[m][0]
            if j != i and kind[j] < 20 and not out[n]:
                s = shapely.line_locate_point(LN[j], q[n])
                out[n] = shapely.distance(LN[j], q[n]) < wide(j, s) / 2 + slack and abs(at(j, s)[2] - z[n]) < 1.3
        return out

    for i in map(int, ids):
        k = kind[i]
        if top[i] > 0.02 and k not in (9, 12) and not (flag[i] & 4 and k <= 8 and top[i] < 1):
            if k <= 11:
                # Every metre near the ground: beside open roads the parapet takes over where the barrier there ends.
                c, s, n = dense(i, 1.0)
                m = np.isin(s, cum(i)) | (np.arange(len(s)) % 5 == 0) | (np.abs(c[:, 2]) < 0.6)
                c, s, n = c[m], s[m], n[m]
                foot = 0.0 if i in sides_.open_right else 0.35
                crowned = street_of[i] in ("Al Khail Road", "Umm Suqeim Street") and not link[i]

                def test(e, z):
                    ok = (z > foot) & ~shapely.contains_xy(BARE, e) & ((z > 0.5) | ~shapely.contains_xy(A, e))
                    ok[ok] = ~inside_other(i, e[ok], z[ok], -0.35)
                    return ok

                for sd in (1, -1):
                    e = c[:, :2] + n * (sd * (wide(i, s) / 2 + (0.2 if k <= 8 else 0.05)))[:, None]
                    before = len(rails)
                    fence(e, c[:, 2], verges.CROWNS if crowned else PARAPET if k <= 8 else HANDRAIL, test)
                    for m in range(before, len(rails)):  # as high as the edge of the deck, which lies level across
                        code, q, z = rails[m]
                        p = shapely.get_coordinates(shapely.line_interpolate_point(LN[i], shapely.line_locate_point(LN[i], shapely.points(q))))
                        rails[m] = code, q, z + lean(p, q, z)
            # Piers every 28 m where nothing runs underneath.
            gap = 30 if k >= 20 else 28
            mate = None
            first = (-run[i]) % gap if k <= 8 else (LEN[i] % gap) / 2 + 1
            for s0 in np.arange(first, LEN[i], gap):
                for shift in (0, 2, -2, 4, -4, 6, -6, 9, -9, 12, -12):
                    v = s0 + shift
                    if not 0.5 < v < LEN[i] - 0.5:
                        continue
                    p, u, z = at(i, v)
                    if z < (3.6 if k <= 12 else 4.5):
                        continue
                    half = wide(i, v) / 2
                    r = 1.0 if k < 9 else 0.4 if k < 20 else 1.1
                    twin = k <= 8 and half > 5.2
                    spots = [p + right(u) * o for o in ((half * 0.55, -half * 0.55) if twin else (0,))]
                    if not A.is_empty and min(shapely.distance(A, shapely.points(q)) for q in spots) < r + 0.5:
                        continue
                    if any(shapely.distance(LN[j], shapely.points(q)) < width[j].mean() / 2 + r + 0.4 and at(j, float(shapely.line_locate_point(LN[j], shapely.points(q))))[2] < z - 1.5
                           for q in spots for j in rtree.query(shapely.points(q), predicate="dwithin", distance=14) if j != i and kind[j] != 9 and kind[j] < 24 and (kind[j] < 10 or kind[j] >= 20)):
                        continue
                    if len(htree.query(shapely.points(p), predicate="dwithin", distance=r)):
                        continue
                    if mine(p) and not shapely.contains_xy(BARE, *p):
                        for q in spots:
                            piers.append((*q, z, turn(u), half * (0.42 if twin else 0.86), 2 if k >= 20 else 1 if k >= 9 else 0))
                    break
        # Steel rails and concrete walls beside fast roads.
        if k <= 1 and paved[i] and not link[i] and low[i] > -0.02 and LEN[i] > 20 and i not in sides_.mine:
            c, s, n = dense(i, 9)
            w = np.array([wide(i, v) for v in s]) / 2
            d = kerb(c[:, :2], n, 26)
            gapw = kerb(c[:, :2] + n * (d + 0.1)[:, None], n, 30) + 0.1
            thin = np.median(gapw) < 3.2
            if isin(SZR, at(i, LEN[i] / 2)[0]) and np.median(gapw) < 9:
                # Guard rails on both edges of the median and a steel fence down its middle.
                fence(c[:, :2] + n * (d + 0.42)[:, None], c[:, 2], WBEAM, clear(0.18))
                before = len(rails)
                fence(c[:, :2] + n * (d + gapw / 2)[:, None], c[:, 2], FENCE, clear(0.18))
                for m in range(len(rails) - 1, before - 1, -1):
                    q = shapely.points(rails[m][1].mean(0))
                    if any(o[0] == FENCE and shapely.distance(shapely.linestrings(o[1]), q) < 1 for o in rails[:before]):
                        rails.pop(m)
                # A concrete wall parts the main carriageway from the service road beside it (user's photos, 2022 and 2024).
                far = kerb(c[:, :2], -n, 26)
                strip_ = kerb(c[:, :2] - n * (far + 0.1)[:, None], -n, 30) + 0.1
                walled = (far < w + 5) & (strip_ > 0.9) & (strip_ < 9)
                for run_ in np.split(np.arange(len(c)), np.flatnonzero(np.diff(walled)) + 1):
                    if walled[run_[0]] and len(run_) > 2:
                        fence(c[run_, :2] - n[run_] * (far[run_] + 0.45)[:, None], c[run_, 2], JERSEY, clear(0.18))
                continue
            off = np.where(d < w + 4, d, w) + (np.clip(gapw / 2, 0.3, 1.6) if thin else 0.75)
            e = c[:, :2] + n * off[:, None]
            before = len(rails)
            fence(e, c[:, 2], JERSEY if thin else WBEAM, clear(0.25))
            if thin:  # both carriageways ask for the same wall
                for m in range(len(rails) - 1, before - 1, -1):
                    q = shapely.points(rails[m][1].mean(0))
                    if any(o[0] == JERSEY and shapely.distance(shapely.linestrings(o[1]), q) < 1 for o in rails[:before]):
                        rails.pop(m)

    # --- roadsides: signs over the road, see gantries.py; then barriers, which guard their posts --------------------
    posts = []
    driven = [q for i in road if kind[i] <= 7 for q in lanes_of(i, 0.1)]
    driven_ = shapely.STRtree(driven)

    def blocked(line, foot, high):
        """Whether a deck, a parapet or the metro passes between `foot` and `high` metres above a line."""
        for m in atree.query(line, predicate="dwithin", distance=1):
            j, body = above[m]
            z = at(j, float(shapely.line_locate_point(LN[j], shapely.centroid(shapely.intersection(line.buffer(1), body)))))[2]
            if z - (1.5 if kind[j] <= 8 else 0.5 if kind[j] < 20 else 1.25) < high + 0.3 and z + 1.2 > foot:
                return True
        for m in VIADUCTS.query(line, predicate="dwithin", distance=5):
            s = shapely.line_locate_point(METRO[m][0], shapely.centroid(line))
            z = float(np.interp(s, METRO[m][1], METRO[m][2]))
            if z > 0 and z - 1.4 < high + 0.3 and z + 1.3 > foot:
                return True
        return False

    for i in road:
        for v in SIGNPOSTS.get(i, ()):
            p, u, z = at(i, v["s"])
            if not mine(p) or MODELLED[i]:
                continue
            w, r = wide(i, v["s"]), right(u)
            first, lw = R["layout"][i, 0] + (R["layout"][i, 1] - R["layout"][i, 0]) * float(np.clip(v["s"] / LEN[i], 0, 1))
            v = gantries.fitted(v, w)
            portal, plates = gantries.frame(v, w, first, lw, int(lanes[i]))
            dr, dl = kerb(p, r, 22)[0], kerb(p, -r, 22)[0]
            gap_l = kerb(p - r * (dl + 0.1), -r, 8)[0] + 0.1
            if max(dr, dl) > w / 2 + 5:
                continue
            east, west = dr + 1.15, -(dl + min(1.15, gap_l / 2))
            stand = [east, west] if portal else [east] if v["side"] > 0 else [west]
            feet_ = shapely.points([p + r * x for x in stand])
            if (shapely.distance(A, feet_) < 0.3).any() or shapely.dwithin(feet_, tracks, 0.6).any() or SITE.contains(feet_).any() or shapely.dwithin(FORECOURTS, feet_, 1).any() \
                    or len(htree.query(feet_, predicate="dwithin", distance=0.8)[0]) or len(atree.query(feet_, predicate="within")[0]) or len(driven_.query(feet_, predicate="within")[0]):
                continue
            tips = [*stand, *(x + e * long / 2 for _, x, long, *_ in plates for e in (-1, 1))]
            if blocked(shapely.linestrings([p + r * min(tips), p + r * max(tips)]), min(q[3] for q in plates), max(q[3] + q[4] for q in plates)):
                continue
            posts += [p + r * x for x in stand]
            face = turn(-u)
            frames.append((*p, z, face, west, east, 0 if portal else 1 if v["side"] > 0 else 2, lw))
            for n, (what, x, long, foot, tall_, colour, arrows, start_) in enumerate(plates):
                boards.append((*p, z, face, x, long, foot, tall_, colour, what, arrows, start_, lw))
                way = gantries.way(v)
                if "ways" in v:
                    _, refs_, names_, bend_ = v["ways"][n]
                    v = v | dict(turn_refs=refs_, turn=names_, away=0, flight=False)
                    way = gantries.way(v, bend_)
                words_ = (v["refs"], v["ahead"]) if what == gantries.LONG else (v["turn_refs"], v["turn"])
                note = f"#{what}{colour}|" + (v["number"] if what == gantries.NUMBER else "|".join(
                    [",".join(words_[0]), str(v["away"] or "") if what == gantries.TURN else "", ("a" if v["flight"] else "") + way if what == gantries.TURN else "", *[q for e, a_ in words_[1] for q in (a_, e)]]))
                # The plate hangs as high as its frame, in the middle of the road; the ground below its letters may lie lower.
                add(PLATE, p + r * x, face, z + foot + float((terrain_at(p) - terrain_at(p + r * x))[0]), round(long * 8), round(tall_ * 25), note)
    for q, a in verges.unipoles(sides_, mine):
        near_ = shapely.points(q)
        if shapely.distance(A, near_) > 6 and not len(htree.query(near_, predicate="dwithin", distance=9)) and not shapely.dwithin(void, near_, 6) and not SITE.contains(near_) \
                and not len(atree.query(near_, predicate="dwithin", distance=10)):
            frames.append((*q, 0.0, a, -6, 6, 3, 0.0))
    here_ = [g for g in wedges if g["nose"] is not None]
    level_paths = [int(i) for i in ids if kind[i] in (10, 11) and top[i] < 0.02 and low[i] > -0.02]
    closed = shapely.union_all([A.buffer(0.14, quad_segs=2), tarmac, void.buffer(0.3, quad_segs=2), SITE.intersection(room) if room.intersects(SITE) else shapely.Polygon(), *drop,
                               tracks.buffer(0.5, join_style="mitre")])
    shapely.prepare(closed)
    for code, c in sides_.barriers(closed, [g["nose"][0] for g in here_], posts, LN[level_paths]):
        line = shapely.intersection(shapely.linestrings(c), home)
        # Nobody puts a crash barrier between a shop and its pavement.
        near_ = htree.query(line, predicate="dwithin", distance=4.5)
        if len(near_):
            line = shapely.difference(line, shapely.union_all(shapely.buffer(htree.geometries[near_], 4.5, quad_segs=2)))
        for q in shapely.get_parts(np.atleast_1d(line)):
            if q.geom_type == "LineString" and q.length > 3:
                e = shapely.get_coordinates(q)
                rails.append((code, e, np.zeros(len(e))))
    # Where a ramp keeps beside its road, a wall on the asphalt parts them; it ends where the usual barriers begin.
    for g in wedges:
        if g["wall"] is not None:
            for q in shapely.get_parts(np.atleast_1d(shapely.intersection(shapely.linestrings(g["wall"]), home))):
                if q.geom_type == "LineString" and q.length > 3:
                    rails.append((verges.JERSEY, shapely.get_coordinates(q), np.zeros(shapely.get_num_coordinates(q))))
    for q, u, gap_ in [g["nose"] for g in here_]:
        # Red posts at the tip, in up to three rows behind each other: only those that stand clear of every lane.
        rows_ = 0
        for n, back in enumerate((0.5, 3.2, 5.9)):
            spots = [q - u * back + right(u) * x for x in verges.spikes(round(gap_ * 10) / 10, back)]
            if not len(driven_.query(shapely.points(spots), predicate="dwithin", distance=0.15)[0]):
                rows_ |= 1 << n
        if mine(q) and rows_:
            add(SPIKE, q, turn(-u), 0, round(gap_ * 10), rows_)
    wedges = verges.trimmed(wedges, driven, driven_)
    strips = list(verges.hatching(wedges, mine))
    hatched = [shapely.make_valid(shapely.polygons(np.vstack([a, b[::-1]]))) for g in wedges if g["wedge"] is not None for a, b in [g["wedge"]]]
    if hatched:  # no arrow points into the paint that closes a wedge
        on_road = [n for n, q in enumerate(props) if q[0] == ARROW]
        n, _ = shapely.STRtree(hatched).query(shapely.points([props[k][1:3] for k in on_road]), predicate="within") if on_road else ((), ())
        gone = {on_road[k] for k in n}
        props = [q for n, q in enumerate(props) if n not in gone]
    done_boxes = []
    for k in knots:
        if nbox[k] and mine(nat[k]):
            around = [int(i) for i in rtree.query(shapely.points(nat[k]), predicate="dwithin", distance=30) if paved[i] and kind[i] <= 5 and not link[i] and top[i] < 0.02 and low[i] > -0.02 and not MODELLED[i]]
            strips += verges.boxes(nat[k], around, LN, wide, A, done_boxes)

    # --- level footpaths, only where there is no street or pavement ----------------------------------------------------
    paths = [int(i) for i in ids if kind[i] in (10, 11, 12) and top[i] < 0.02 and low[i] > -0.02]
    feet = []
    if paths:
        # Subtracting square by square is far quicker than from the whole tile.
        cover = shapely.union_all([A, walk, void])
        shapely.prepare(cover)
        cover = shapely.intersection(cover, chunks)
        n, k = shapely.STRtree(chunks).query(LN[paths], predicate="intersects")
        rest = shapely.difference(shapely.intersection(LN[np.array(paths)[n]], chunks[k]), cover[k])
        for m in np.unique(n):
            for q in polygons_of_lines(shapely.union_all(rest[n == m])):
                feet.append((paths[m], shapely.get_coordinates(q)))

    # --- raised decks bring their own surfaces and furniture ---------------------------------------------------------
    roof = shapely.intersection(decks.region(), room)
    if not roof.is_empty:
        A, P, M, red = (shapely.difference(q, roof) for q in (A, P, M, red))
        flat = [(shapely.difference(g, roof), style) for g, style in flat]
        under = lambda x, y: shapely.contains_xy(roof, x, y)
        rails = [(k, q[:, :2], q[:, 2]) for k, c, z in rails for q in decks.outside(np.column_stack([c, z]))]
        cut = [(k, q, h) for k, c, h in zip(kc, kxy, kchunk) for q in decks.outside(np.asarray(c))]
        # Tips of islands that are left over where the lanes of a deck part at once: part of the asphalt.
        scraps = shapely.union_all([q for q in polygons(P) if q.area < 7 and shapely.dwithin(q, roof, 0.2) and shapely.intersects(FORECOURTS, q)])
        P = shapely.difference(P, scraps)
        gaps = polygons(shapely.difference(shapely.intersection(FORECOURTS.buffer(-4), roof.buffer(6)), shapely.union_all([A, P, M, roof, scraps])))
        A = shapely.union_all([A, scraps, *[q for q in gaps if q.area < 7 and shapely.dwithin(q, roof, 0.4)]], grid_size=0.001)
        cut = [v for v in cut if scraps.is_empty or not shapely.dwithin(shapely.linestrings(v[1]), scraps, 0.3)]
        kc, kxy, kchunk = ([v[n] for v in cut] for n in range(3))
        kn = [len(q) for q in kxy]
        feet = [(k, q) for k, c in feet for q in decks.outside(c)]
        # The model has its own barriers beside each ramp: none of the map's closes a lane there.
        mouths = decks.mouths()
        props = [v for v in props if not under(v[1], v[2]) and not (v[0] in (LIFT, GATE, BOLLARD, BLOCKS) and shapely.contains_xy(mouths, v[1], v[2]))]
        piers, frames, boards = ([v for v in q if not under(v[0], v[1])] for q in (piers, frames, boards))
    # --- cut to squares and pack ----------------------------------------------------------------------------------------
    cells = shapely.box(*np.array([(x0 + a * CELL, y1 - (c + 1) * CELL, x0 + (a + 1) * CELL, y1 - c * CELL) for c in range(40) for a in range(40)]).T)
    ctree = shapely.STRtree(cells)

    def squares(g):
        parts = np.array(polygons(g), dtype=object)
        if not len(parts):
            return
        shapely.prepare(parts)
        a, k = ctree.query(parts, predicate="intersects")
        whole = shapely.contains_properly(parts[a], cells[k])
        got = np.where(whole, cells[k], None)
        got[~whole] = shapely.intersection(parts[a[~whole]], cells[k[~whole]])
        for q, c in zip(got, k):
            for v in polygons(q):
                if v.area > 0.04:
                    yield int(c), v

    unit = lambda c: np.column_stack([np.round((c[:, 0] - cx) / UNIT), np.round((cy - c[:, 1]) / UNIT)]).astype(np.int32)

    def rings(v):
        out = []
        for n, r in enumerate([v.exterior, *v.interiors]):
            c = unit(shapely.get_coordinates(r))[:-1]
            c = c[np.any(c != np.roll(c, 1, 0), 1)]
            if len(c) > 2:
                out.append(c)
            elif not n:
                return []
        return out

    # Painted ribbons cover most of the asphalt; only junctions, corners and car parks are left to fill.
    painted = shapely.union_all([q for q in PIECES(t, room)], grid_size=0.001)
    left = shapely.difference(A, painted)
    left = left.buffer(-0.05, join_style="mitre").buffer(0.17, join_style="mitre", mitre_limit=1.5)
    if not roof.is_empty:  # ribbons end square to their road, so wedges stay open along the paving of the decks
        left = shapely.union(left, shapely.intersection(roof.buffer(2.6), FORECOURTS))
    # No slit of sand where two ribbons meet at an angle or in different widths.
    seams = []
    for i in road:
        for e, s in ((0, 0.0), (1, LEN[i])):
            if kind[i] <= 6 and through[i, e, 0] >= 0 and LEN[i] > 2:
                p, u, z = at(i, s)
                if abs(z) < 0.02:
                    r, w = right(u), wide(i, s) / 2 - 0.1
                    seams.append(shapely.polygons([p - u * 0.4 - r * w, p + u * 0.4 - r * w, p + u * 0.4 + r * w, p - u * 0.4 + r * w]))
    if seams:  # only the slits themselves: two faces in one plane would flicker
        slits = shapely.difference(shapely.intersection(shapely.union_all(seams, grid_size=0.001), A), painted)
        left = shapely.union_all([left, *[q.buffer(0.03, join_style="mitre", mitre_limit=1.5) for q in polygons(slits) if q.area > 0.002]], grid_size=0.001)
    left = shapely.intersection(left, A)
    d = collections.defaultdict(list)
    stone = shapely.union_all([shapely.intersection(q, room) for q in lots[ltree.query(room, predicate="intersects")] if PAVED.dwithin(q, 0.1) or STONE_BAYS.contains(q.representative_point())]
                              + [shapely.buffer(LN[i], width[i].mean() / 2 + 3, cap_style="flat") for i in road if flag[i] & 128])
    for c, v, blocks in [(*q, 0) for q in squares(shapely.difference(left, stone))] + [(*q, 128) for q in squares(shapely.intersection(left, stone))]:
        rr = rings(v)
        if rr:
            d["f_r"].append(len(rr) + blocks)
            for r in rr:
                d["f_n"].append(len(r))
                d["f_xy"].append(r)
    for code, c, z in rails:
        c = np.column_stack([c, z])
        w = c.copy()
        w[:, 2] *= 2
        keep = thinned(w, 0.04)
        d["e_k"].append(code)
        d["e_n"].append(len(keep))
        d["e_xy"].append(unit(keep[:, :2]))
        d["e_z"].append(np.round(keep[:, 2] * 50))  # centimetres: heights were doubled above
    lamp = [q for q in props if q[0] <= SQUARE or 13 <= q[0] <= 19]
    loc = lambda q: unit(np.array([[q[0], q[1]]]))[0]
    d["u"] = [(*loc(q[1:3]), round(q[3] * 100), round((q[4] % 6.2832) * 5000), q[0] if q[0] <= SQUARE else q[0] - 3 + 256 * q[5]) for q in lamp]
    d["v"] = [(*loc(q), round(q[2] * 100), round((q[3] % 6.2832) * 5000), round(q[4] * 100), q[5]) for q in piers]
    turned = lambda a: round((a % 6.2832) * 5000)
    d["gf"] = [(*loc(q), round(q[2] * 100), turned(q[3]), round(q[4] * 100), round(q[5] * 100), q[6]) for q in frames]
    d["gp"] = [(*loc(q), round(q[2] * 100), turned(q[3]), *(round(v * 100) for v in q[4:8]), q[8] + 4 * q[9], q[10], round(q[11] * 100), round(q[12] * 100)) for q in boards]
    far = dict(rings=d, feet=feet)

    near = collections.defaultdict(list)
    spot_of = lambda p: int(np.clip((y1 - p[1]) // CHUNK, 0, PER - 1)) * PER + int(np.clip((p[0] - x0) // CHUNK, 0, PER - 1))
    piece = []
    solid_ = lambda g: shapely.MultiPolygon(polygons(shapely.make_valid(g)))  # areas only, no stray lines
    M = solid_(M)
    kinds_ = [(solid_(shapely.intersection(M, solid_(g), grid_size=0.01)), style) for g, style in raised if style not in (None, 8)]
    for g, style in ((P, None), (shapely.difference(M, shapely.union_all([g for g, _ in kinds_], grid_size=0.01), grid_size=0.01), 8), *kinds_, *flat, (red, 5)):
        piece += [(c, v, style) for c, v in squares(g)]
    if piece:
        c = shapely.centroid(np.array([v for _, v, _ in piece]))
        own = np.array([i for i in road if kind[i] <= 7])
        ang = np.zeros(len(piece))
        if len(own):
            tree = shapely.STRtree(LN[own])
            a, k = tree.query_nearest(c, all_matches=False)
            s = shapely.line_locate_point(LN[own[k]], c[a])
            p0 = shapely.get_coordinates(shapely.line_interpolate_point(LN[own[k]], np.maximum(s - 1, 0)))
            p1 = shapely.get_coordinates(shapely.line_interpolate_point(LN[own[k]], np.minimum(s + 1, LEN[own[k]])))
            ang[a] = np.degrees(np.arctan2(*(p0 - p1).T[::-1])) % 180
        order = []
        for n, (c, v, style) in enumerate(piece):
            u, w = c % 40, c // 40
            order.append(((w // 5) * PER + u // 5, n))
        for q, n in sorted(order):
            c, v, style = piece[n]
            rr = rings(v)
            if not rr:
                continue
            m = v.centroid
            near["q_c"].append(q)
            near["q_s"].append(style if style is not None else district(m.x, m.y) or 0 if any(kind[i] <= 1 for i in rtree.query(m, predicate="dwithin", distance=22)) else district(m.x, m.y) or paving(m.x, m.y))
            near["q_a"].append(round(ang[n]) % 180)
            near["q_r"].append(len(rr))
            for r in rr:
                near["q_n"].append(len(r))
                near["q_xy"].append(r)
    for k in np.argsort(kchunk, kind="stable") if kchunk else ():
        near["k_c"].append(kchunk[k])
        near["k_k"].append(kc[k])
        near["k_n"].append(kn[k])
        near["k_xy"].append(unit(kxy[k]))
    strips.sort(key=lambda v: spot_of(v[1][0]))
    for what, a, b in strips:
        near["h_c"].append(spot_of(a[0]))
        near["h_k"].append(what)
        near["h_n"].append(2 * len(a))
        near["h_xy"].append(unit(np.stack([a, b], 1).reshape(-1, 2)))
    words = {"": 0}
    rows_ = []
    for k, x, y, z, a, m, n, text in props:
        if not mine((x, y)) and k != PLATE:  # the letters of a gantry stay with its frame, also across the border
            continue
        q = spot_of((x, y))
        l = loc((x, y))
        rows_.append((q, k, *l, round(z * 100), round((a % 6.2832) * 5000), int(m), int(n), words.setdefault(text, len(words))))
    rows_.sort()
    size = 0
    if near or rows_:
        delta = lambda q: np.vstack([np.vstack([c[:1], np.diff(c, axis=0)]) for c in q]).astype("<i2").ravel() if q else np.zeros(0, "<i2")
        W = np.array(rows_, int).reshape(-1, 9)
        arrays = dict(q_c=np.array(near["q_c"], "u1"), q_s=np.array(near["q_s"], "u1"), q_a=np.array(near["q_a"], "u1"), q_r=np.array(near["q_r"], "u1"),
                      q_n=np.array(near["q_n"], "<u2"), q_xy=delta(near["q_xy"]), k_c=np.array(near["k_c"], "u1"), k_k=np.array(near["k_k"], "u1"),
                      k_n=np.array(near["k_n"], "<u2"), k_xy=delta(near["k_xy"]),
                      h_c=np.array(near["h_c"], "u1"), h_k=np.array(near["h_k"], "u1"), h_n=np.array(near["h_n"], "<u2"), h_xy=delta(near["h_xy"]), p_c=W[:, 0].astype("u1"), p_k=W[:, 1].astype("u1"),
                      p_xz=W[:, 2:4].astype("<i2").ravel(), p_y=W[:, 4].astype("<i2"), p_a=W[:, 5].astype("<u2"),
                      p_m=W[:, 6:8].clip(0, 255).astype("u1").ravel(), p_t=W[:, 8].astype("<u2"))
        size = pack(OUT / f"{t[0]}_{t[1]}.bin", dict(words=list(words)), {k: v for k, v in arrays.items() if v.size})
    stat = collections.Counter(q[0] for q in props)
    return t, far, size, stat


def polygons_of_lines(g):
    return [q for q in shapely.get_parts(np.atleast_1d(shapely.line_merge(g) if g.geom_type == "MultiLineString" else g)) if q.geom_type == "LineString" and q.length > 0.6]


lived = urban()
ptree = shapely.STRtree(shapely.points(lived))
log("urban street points", len(lived))


SIGNPOSTS = gantries.plan(R, net, LEN, street_of, at, ARABIC, goes)
# Lines of the metro: course, metres along it, and how high above the ground its rails run, see metro.py.
METRO = []
for _l in json.loads((PUBLIC / "metro.json").read_text())["lines"]:
    _p = np.array(_l["p"], float).reshape(-1, 4) * [1, -1, 1, 1]
    if len(_p) > 1:
        METRO.append((shapely.linestrings(_p[:, :2]), np.r_[0, np.cumsum(np.hypot(*np.diff(_p[:, :2], axis=0).T))], _p[:, 2] - _p[:, 3]))
VIADUCTS = shapely.STRtree([q[0] for q in METRO])
terrain_at(np.zeros((1, 2)))  # read once, before the tiles are shared out
log("roads with gantries", len(SIGNPOSTS), "gantries", sum(map(len, SIGNPOSTS.values())), "to exits with a number", sum(bool(v.get("number")) for q in SIGNPOSTS.values() for v in q))


def zlib_hash(s):
    h = 7
    for c in str(s):
        h = (h * 31 + ord(c)) & 0xFFFFFF
    return h


# Painted pieces of stage 6: junction areas are left out.
G = np.load(CACHE / "street.npz")
gpts, gstart = G["pts"], G["start"]
gwidth = G["width"]
gok = (G["kind"] <= 8) & ((G["extra"] & 1) == 0) & (np.maximum.reduceat(np.abs(gpts[:, 2]), gstart[:-1]) < 0.02) & paved[G["road"]]
gok = np.flatnonzero(gok)
gl = shapely.linestrings(gpts[:, :2], indices=np.repeat(np.arange(len(gstart) - 1), np.diff(gstart)))[gok]
gtree = shapely.STRtree(gl)


def PIECES(t, room):
    for k in gtree.query(room, predicate="intersects"):
        g = gok[k]
        c = gpts[gstart[g]:gstart[g + 1], :2]
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
        # The tiles hold widths up to 255 / 8 m: beyond that the plain fill goes on, as a hard shoulder does.
        w = np.minimum(gwidth[g, 0] + (gwidth[g, 1] - gwidth[g, 0]) * s / (s[-1] or 1), 255 / 8)
        n = normals(c) * (w / 2)[:, None]
        q = shapely.polygons(np.vstack([c + n, (c - n)[::-1]]))
        yield q if q.is_valid else shapely.make_valid(q)


def safe(t):
    try:
        return tile(t)
    except Exception as e:  # one odd junction must not cost the whole map
        if len(sys.argv) > 1:
            raise
        return t, None, repr(e), None


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    want = [tuple(map(int, a.split("_"))) for a in sys.argv[1:]]
    store = CACHE / "street_tiles.pkl"
    done = pickle.load(open(store, "rb")) if want and store.exists() else {}
    if not want:
        for f in OUT.glob("*.bin"):
            f.unlink()
        c = pts[start[:-1], :2]
        c = np.vstack([c, pts[start[1:] - 1, :2]])
        want = sorted({(int((x - X0) // TILE), int((TOP - y) // TILE)) for x, y in c[shapely.contains_xy(emirate, c)]})
        want = [t for t in want if (t[0] >> 2, t[1] >> 2) in KEEP]
    log("tiles", len(want))
    of = roadtiles.signature(start)
    total, stat = 0, collections.Counter()
    with mp.get_context("fork").Pool(min(int(os.environ.get("JOBS", 2)), len(want)), maxtasksperchild=40) as pool:
        for n, (t, far, size, st) in enumerate(pool.imap_unordered(safe, want, 1)):
            if far is None:
                log("FAILED", t, size)
                continue
            done[t] = dict(far, of=of)
            total += size
            stat += st
            if n % 60 == 59:
                log(n + 1, "MB", round(total / 1e6, 1))
    pickle.dump(done, open(store, "wb"))
    json.dump(sorted(f.stem for f in OUT.glob("*.bin")), open(OUT / "index.json", "w"))
    log("near files MB", round(total / 1e6, 1), dict(stat))
