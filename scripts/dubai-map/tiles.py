"""Stage 6: pack every feature into 2 km tiles plus the far-view and search files."""
import collections
import concurrent.futures as cf
import gzip
import json
import re
import time

import numpy as np
import shapely
from scipy import ndimage as ndi

from blocks import tone
from common import *

OUT = PUBLIC / "tiles"
TOP = Y0 + NY * BLOCK
TX, TY = NX * 4, NY * 4
rng = np.random.default_rng(7)
T0 = time.time()


def log(*a):
    print(round(time.time() - T0), "s", *a, flush=True)


# Buildings that extrusion cannot describe are modelled in landmarks.ts.
SKIP = {"aac5be58", "f3414b26", "ac3089e7", "1951ad83", "f81e9382", "35ce9f81", "3a897338", "c770cbb0", "8af10775"}
ADDRESS = "80107933"  # its tower is modelled, its podium is mapped
MALL, KHALIFA = "6616dedf", "289645fe"
# Low glass pavilions with silver louvres around the foot of the Burj Khalifa.
PAVILIONS = {"df711e1a", "c2773c31", "41f9e4a2"}
FIX_HEIGHT = {"70745246": 4.0}  # Dubai Creek Tower: only the foundation exists
ATLANTIS, THE_LINK = "f5dd550a", "247d4d94"
STYLE = dict(villa=0, apartment=1, glass=2, industrial=3, mosque=4, commercial=5, canopy=6, deck=7, rock=8,
             metal=9, civic=10, greenhouse=11, gold=12, khalifa=13, louvre=14, mall=15)
PALETTE = {0: ["e4d6bd", "efe6d6", "d9c4a3", "e8dcc8", "cdb796", "f1ebe0"],
           1: ["e2d5c2", "d3c1a7", "efe9df", "c9b8a4", "dccbb4", "b8a48d"],
           2: ["5f8c93", "7296a4", "567c88", "86a0a6", "4c6f7c", "7f8f98", "6c8a80", "8a8782"],
           3: ["d8d6cf", "c9c8c2", "e3dfd4", "b9c0c4", "d4cbb8"], 4: ["f3eee2", "e9dfca"],
           5: ["dcd3c4", "cfc7bb", "e6e1d8", "bfb9b0"], 6: ["e9e7e1", "d8d4ca"], 7: ["b9ad9a"], 8: ["8d867b"],
           9: ["dfe0de"], 10: ["e2d2b6", "d9c9ae", "ece4d4"], 11: ["e7efe8"], 12: ["d8ab4e"],
           13: ["aab4bc"], 14: ["c4c6c6"], 15: ["dcc6a0", "d8cbb2", "e2d6c0"]}
PALETTE = {k: np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in v]) for k, v in PALETTE.items()}


def pack(path, meta, arrays):
    """JSON header (with array names, types and sizes) followed by raw arrays."""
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


def tile_of(x, y):
    return (np.floor((x - X0) / TILE)).astype(int), (np.floor((TOP - y) / TILE)).astype(int)


def centre(t):
    return X0 + (t[0] + 0.5) * TILE, TOP - (t[1] + 0.5) * TILE


def rel(c, t):
    """Tile-local decimetres; z points south as in the renderer."""
    cx, cy = centre(t)
    return np.column_stack([np.round((c[:, 0] - cx) * 10), np.round((cy - c[:, 1]) * 10)]).astype(np.int32)


def delta(chunks):
    """Delta-code each ring or line so gzip can do its work."""
    if not chunks:
        return np.zeros(0, "<i2")
    out = [np.vstack([c[:1], np.diff(c, axis=0)]) for c in chunks]
    return np.vstack(out).clip(-32768, 32767).astype("<i2").ravel()


def rings_of(poly):
    ps = poly.geoms if poly.geom_type == "MultiPolygon" else [poly]
    for p in ps:
        if p.geom_type == "Polygon" and not p.is_empty and p.area > 0.2:
            yield [shapely.get_coordinates(r)[:-1] for r in [p.exterior, *p.interiors] if len(r.coords) >= 4]


bands = [np.load(CACHE / f"s2_{b}.npy", mmap_mode="r") for b in ("B04", "B03", "B02")]


def photo(x, y):
    u = ((x - X0) / 8).astype(int).clip(0, NX * 1000 - 1)
    v = ((TOP - y) / 8).astype(int).clip(0, NY * 1000 - 1)
    return (np.column_stack([tone(b[v, u]) for b in bands]) * 255).astype(np.uint8)


tiles = collections.defaultdict(lambda: collections.defaultdict(list))
emirate = dubai()
border = emirate.buffer(120)  # lets border roads finish their junctions
shapely.prepare(emirate)
shapely.prepare(border)

# --- buildings ---------------------------------------------------------------
H = dict(np.load(CACHE / "heights.npz"))
rows, g = load("building", ["id", "names", "height", "min_height", "num_floors", "subtype", "class", "facade_color",
                            "roof_shape", "has_parts", "geometry"])
prow, pg = load("building_part", ["names", "height", "min_height", "num_floors", "facade_color", "roof_shape",
                                  "facade_material", "building_id", "is_underground", "geometry"])
part_of = collections.defaultdict(list)
for k, r in enumerate(prow):
    if not r["is_underground"]:
        part_of[r["building_id"]].append(k)

GLASSY = re.compile("tower|office|plaza|business|gate|bay|world trade", re.I)


def style_of(r, h, area, use):
    c, s = r.get("class") or "", r.get("subtype") or ""
    if r["id"][:8] in PAVILIONS:
        return 14
    if (c in ("retail", "supermarket", "commercial") and area > 9000 and h < 45) or r["id"][:8] == MALL:
        return 15
    if c == "mosque" or (s == "religious" and c in ("", "mosque")):
        return 4
    if c == "train_station":
        return 12
    if c in ("roof", "carport", "shelter"):
        return 6
    if c == "greenhouse" or (use in ("farmland", "farmyard", "plant_nursery") and area > 250):
        return 11
    if c in ("storage_tank", "silo"):
        return 9
    if c in ("industrial", "warehouse", "hangar", "factory", "service") or (use == "industrial" and h < 25):
        return 3
    if s in ("education", "medical", "civic", "military", "transportation"):
        return 10
    if h > 75 or c == "office" or (h > 30 and GLASSY.search(english(r.get("names")) or "")):
        return 2 if (hash_id(r) % 100) < (62 if c != "apartments" else 30) else 1
    if c in ("retail", "commercial", "supermarket", "kiosk", "hotel") or (s == "commercial" and h < 30):
        return 5 if h < 30 else 2
    if h > 11.5 or c == "apartments":
        return 1
    if area > 1500 and h < 20:
        return 3 if use in ("industrial", "", "construction") else 5
    return 0


def hash_id(r):
    return int(re.sub(r"\D", "", r.get("id") or r.get("building_id") or "7")[-6:] or 7)


def color_of(r, style, k):
    v = r.get("facade_color") or ""
    if re.fullmatch(r"#[0-9a-fA-F]{6}", v):
        # Mapped colours are paint names, not sunlit walls: mute and lift them.
        c = np.array([int(v[i:i + 2], 16) for i in (1, 3, 5)], float)
        return (c * 0.3 + c.mean() * 0.7).clip(52, 238) * 0.92 + 12
    p = PALETTE[style]
    return p[k % len(p)]


footprints = {}
B = []  # (polygon, base, height, style, colour)
stat = collections.Counter()
mosques = []
for k, r in enumerate(rows):
    if r["id"][:8] in SKIP:
        stat["landmark"] += 1
        footprints[r["id"][:8]] = [[round(x, 1), round(-y, 1)] for x, y in shapely.get_coordinates(shapely.simplify(g[k], 0.5))]
        continue
    h = float(H["height"][k])
    h = FIX_HEIGHT.get(r["id"][:8], h)
    use = str(H["use"][k])
    ps = part_of.get(r["id"], [])
    st = style_of(r, h, H["area"][k], use)
    if ps:
        cover = shapely.area(shapely.union_all(pg[ps])) / max(H["area"][k], 1)
        for q in ps:
            if r["id"][:8] == ADDRESS:
                footprints[ADDRESS] = [[round(x, 1), round(-y, 1)] for x, y in shapely.get_coordinates(shapely.simplify(pg[q], 0.3))]
                continue
            pr = dict(prow[q], id=r["id"], subtype=r["subtype"])
            pr["class"] = r["class"]
            fl = pr["num_floors"]
            top = pr["height"] or (fl * 3.35 + 1.2 if fl else h)
            base = min(pr["min_height"] or 0, top - 0.5)
            s = 12 if r["id"].startswith("33aef9c5") else 2 if top > 200 else style_of(pr, top, pg[q].area, use)
            if r["id"][:8] == KHALIFA:
                s = 13 if top > 20 else 14
            B.append((pg[q], base, top, s, color_of(dict(pr, facade_color=pr["facade_color"] or r["facade_color"]), s, k)))
            stat["part"] += 1
        if cover > 0.7:
            stat["replaced by parts"] += 1
            continue
        h = min(h, 14.0, max([prow[q]["height"] or 14 for q in ps]))
        st = 15 if r["id"][:8] == MALL else 5
    if st == 4:
        mosques.append((H["x"][k], H["y"][k], H["area"][k], h))
    base = min(r["min_height"] or 0, h - 0.5)
    if r["id"][:8] == THE_LINK:
        base = 100.0
    if r["id"][:8] == ATLANTIS:  # cut the famous archway through the middle
        mid, ax = np.array([-15864.0, -7384.0]), np.array([-0.644, -0.765])
        gap = shapely.LineString([mid - ax * 15, mid + ax * 15]).buffer(60, cap_style="flat").intersection(g[k])
        B.append((shapely.difference(g[k], gap), 0, h, 1, [226, 186, 158]))
        B.append((gap, 58.0, h + 9, 1, [226, 186, 158]))
        continue
    B.append((g[k], base, h, st, color_of(r, st, k)))
    stat["building"] += 1
log(dict(stat))
irow, ig = load("infrastructure", ["class", "subtype", "names", "height", "geometry"])
icls = np.array([r["class"] or "" for r in irow])
itype = shapely.get_type_id(ig)
poly = (itype == 3) | (itype == 6)
btree = shapely.STRtree(g)
for want, st, dh in (("storage_tank", 9, 12), ("silo", 9, 18), ("pier", 7, 1.2), ("breakwater", 8, 1.8),
                     ("quay", 7, 1.6), ("water_tower", 9, 30), ("platform", 7, 1.0)):
    for k in np.flatnonzero((icls == want) & poly):
        if st == 9 and len(btree.query(ig[k].centroid, predicate="within")):
            continue
        B.append((ig[k], 0, irow[k]["height"] or dh, st, PALETTE[st][0]))
for k in np.flatnonzero((np.isin(icls, ["storage_tank", "silo", "water_tower"])) & (itype == 0)):
    B.append((ig[k].buffer(5, 4), 0, irow[k]["height"] or 14, 9, PALETTE[9][0]))

BG = np.array([b[0] for b in B])
BG = np.where(shapely.area(BG) > 25, shapely.simplify(BG, 0.22), BG)
bc = shapely.centroid(BG)
bx, by = shapely.get_x(bc), shapely.get_y(bc)
roof = photo(bx, by)
barea = shapely.area(BG)
bt = np.column_stack(tile_of(bx, by))
far = collections.defaultdict(list)
box = shapely.oriented_envelope(BG)
for k, (_, base, h, st, col) in enumerate(B):
    t = tuple(bt[k])
    d = tiles[t]
    rf = roof[k] if barea[k] > 260 and st not in (4,) else np.clip(np.array(col) * 0.95 + 8, 0, 255)
    for rr in rings_of(BG[k]):
        d["b_rings"].append(len(rr))
        for ring in rr:
            c = rel(ring, t)
            # Counter-clockwise outer rings, seen from above.
            d["b_n"].append(len(c))
            d["b_xy"].append(c)
        d["b_z"].append((round(base * 10), max(round(h * 10), 5)))
        d["b_s"].append(st)
        d["b_c"].append(col)
        d["b_r"].append(rf)
    q = shapely.get_coordinates(box[k])
    if len(q) >= 4:
        e1, e2 = q[1] - q[0], q[2] - q[1]
        a, b = np.hypot(*e1), np.hypot(*e2)
        if a * b < 6:
            continue
        s = min(1, max(barea[k] / (a * b), 0.45)) ** 0.5
        ang = np.arctan2(-e1[1], e1[0])  # z points south
        m = rel(np.array([[bx[k], by[k]]]), t)[0]
        far[t].append((m[0], m[1], min(a * s * 5, 65535), min(b * s * 5, 65535), base * 10, h * 10,
                       round(((ang % np.pi) / np.pi) * 255), st, *[(int(u) * 2 + int(v)) // 3 for u, v in zip(col, rf)]))
log("building solids", len(B))

# --- roads ---------------------------------------------------------------------
R = dict(np.load(CACHE / "roads.npz"))
pts, start = R["pts"], R["start"]
major = collections.defaultdict(lambda: collections.defaultdict(list))


def emit(d, t, p, k, first, last, size):
    c = rel(p, t)
    z = np.round(p[:, 2] * 10).astype(np.int32)
    d["r_n"].append(len(p))
    d["r_xy"].append(c)
    d["r_z"].append(np.column_stack([z, p[:, 3].astype(int)]))
    w = R["width"][k]
    tr = R["trim"][k]
    d["r_a"].append((R["kind"][k], R["flag"][k], min(w[0] * 8, 255), min(w[1] * 8, 255),
                     min(tr[0] * 4, 255) if first else 0, min(tr[1] * 4, 255) if last else 0))
    d["r_name"].append(int(R["name"][k]))


def split(p, size):
    """Cut a polyline where it crosses the tile grid."""
    out, cur = [], [p[0]]
    for a, b in zip(p[:-1], p[1:]):
        ts = set()
        for ax, off, sg in ((0, X0, 1), (1, TOP, -1)):
            u, v = (a[ax] - off) * sg / size, (b[ax] - off) * sg / size
            lo, hi = sorted((u, v))
            for m in range(int(np.floor(lo)) + 1, int(np.floor(hi)) + 1):
                ts.add((m - u) / (v - u))
        for s in sorted(ts):
            if 1e-6 < s < 1 - 1e-6:
                q = a + (b - a) * s
                q[3] = min(a[3], b[3]) if a[3] != b[3] else a[3]
                cur.append(q)
                out.append(np.array(cur))
                cur = [q]
        cur.append(b)
    out.append(np.array(cur))
    return out


ends = shapely.points(pts[start[:-1], :2]), shapely.points(pts[start[1:] - 1, :2])
inside = shapely.contains(border, ends[0]) & shapely.contains(border, ends[1])
for k in range(len(start) - 1):
    p = pts[start[k]:start[k + 1]]
    if not inside[k]:  # finer pieces make a cleaner cut at the border
        p = np.vstack([p[:1], *[a + (b - a) * np.linspace(0, 1, max(2, int(np.hypot(*(b - a)[:2]) / 60) + 1))[1:, None]
                                for a, b in zip(p[:-1], p[1:])]])
        keep = shapely.contains_xy(border, p[:, 0], p[:, 1])
        if keep.sum() < 2:
            continue
        p = p[np.flatnonzero(keep)[0]:np.flatnonzero(keep)[-1] + 1]
    for size, store in ((TILE, tiles), (BLOCK, major)):
        if size == BLOCK and not (R["kind"][k] <= 3 or R["kind"][k] in (20, 21, 22)):
            continue
        lo, hi = p[:, :2].min(0), p[:, :2].max(0)
        same = (np.floor((lo[0] - X0) / size) == np.floor((hi[0] - X0) / size)
                and np.floor((TOP - lo[1]) / size) == np.floor((TOP - hi[1]) / size))
        pieces = [p] if same else split(p, size)
        for i, q in enumerate(pieces):
            if len(q) < 2 or np.hypot(*(q[-1, :2] - q[0, :2])) < 0.05 and len(q) == 2:
                continue
            mid = (q[len(q) // 2 - 1, :2] + q[len(q) // 2, :2]) / 2
            if not inside[k] and not shapely.contains_xy(border, *mid):
                continue
            t = (int(np.floor((mid[0] - X0) / size)), int(np.floor((TOP - mid[1]) / size)))
            if size == TILE:
                emit(store[t], t, q, k, i == 0, i == len(pieces) - 1, size)
            else:
                cx, cy = X0 + (t[0] + 0.5) * BLOCK, TOP - (t[1] + 0.5) * BLOCK
                c = np.column_stack([np.round((q[:, 0] - cx) * 5), np.round((cy - q[:, 1]) * 5)]).astype(np.int32)
                m = store[t]
                m["n"].append(len(q))
                m["xy"].append(c)
                m["z"].append(np.round(q[:, 2] * 10).astype(int))
                m["f"].append(q[:, 3].astype(int))
                m["a"].append((R["kind"][k], min(R["width"][k].mean() * 8, 255)))
log("roads tiled")

# --- painted ground ----------------------------------------------------------------
KIND = {"grass": 1, "garden": 2, "park": 2, "village_green": 2, "dog_park": 2, "flowerbed": 2, "nature_reserve": 0,
        "golf_course": 3, "rough": 3, "fairway": 4, "green": 5, "tee": 5, "bunker": 6, "sand": 0, "beach": 6,
        "pitch": 7, "playground": 8, "orchard": 9, "farmland": 9, "meadow": 1, "plant_nursery": 9, "forest": 9,
        "wood": 9, "scrub": 10, "parking": 11, "apron": 12, "pedestrian": 13, "plaza": 13, "swimming_pool": 14,
        "reflecting_pool": 14, "fountain": 14, "wastewater": 15, "cemetery": 0, "track": 16, "stadium": 0,
        "helipad": 12, "parking_space": 11, "wetland": 9}
aland = [load("land_use", ["class", "geometry"]), load("land", ["class", "geometry"]), load("water", ["class", "geometry"])]
apoly, akind = [], []
for r2, g2 in [*aland, (irow, ig)]:
    ty = shapely.get_type_id(g2)
    for r, q, y in zip(r2, g2, ty):
        kd = KIND.get(r["class"], 0)
        if kd and y in (3, 6):
            apoly.append(q)
            akind.append(kd)
        elif r["class"] in ("runway", "taxiway") and y == 1:
            apoly.append(q.buffer(28 if r["class"] == "runway" else 11, cap_style="flat"))
            akind.append(17 if r["class"] == "runway" else 12)
apoly, akind = np.array(apoly), np.array(akind)
grid = [(i, j) for j in range(TY) for i in range(TX)]
cells = shapely.box(*np.array([(X0 + i * TILE, TOP - (j + 1) * TILE, X0 + (i + 1) * TILE, TOP - j * TILE) for i, j in grid]).T)
rank = np.argsort(-shapely.area(apoly))  # large areas first so details stay on top
apoly, akind = shapely.simplify(apoly[rank], 0.4), akind[rank]
hit = shapely.intersects(emirate, apoly)
apoly, akind = apoly[hit], akind[hit]
ti, ai = shapely.STRtree(apoly).query(cells, predicate="intersects")
o = np.lexsort((ai, ti))
for a, b in zip(ti[o], ai[o]):
    t = grid[a]
    q = apoly[b] if shapely.contains_properly(cells[a], apoly[b]) else shapely.intersection(shapely.make_valid(apoly[b]), cells[a].buffer(4))
    for rr in rings_of(q) if q.geom_type.endswith("Polygon") else ():
        d = tiles[t]
        d["a_k"].append(akind[b])
        d["a_rings"].append(len(rr))
        for ring in rr:
            d["a_n"].append(len(ring))
            d["a_xy"].append(rel(ring, t))
log("areas", len(apoly))

# --- walls, fences, power lines, piers ------------------------------------------------
LINE = {"wall": 0, "fence": 1, "hedge": 2, "power_line": 3, "city_wall": 0, "retaining_wall": 0, "jersey_barrier": 4,
        "guard_rail": 4, "pier": 5, "boardwalk": 5}
cutter = shapely.STRtree(cells)
for k in np.flatnonzero(np.isin(icls, list(LINE))):
    q = ig[k]
    kd = LINE[icls[k]]
    if q.geom_type.endswith("Polygon"):
        if kd == 5:
            continue
        q = q.boundary
    for ln in (q.geoms if q.geom_type.startswith("Multi") else [q]):
        if ln.geom_type != "LineString":
            continue
        c = shapely.get_coordinates(shapely.simplify(ln, 0.25))
        for piece in split(np.column_stack([c, np.zeros((len(c), 2))]), TILE):
            m = piece.mean(0)
            if not shapely.contains_xy(border, m[0], m[1]):
                continue
            t = tuple(int(v) for v in tile_of(m[0], m[1]))
            tiles[t]["l_k"].append(kd)
            tiles[t]["l_n"].append(len(piece))
            tiles[t]["l_xy"].append(rel(piece, t))

# --- points ------------------------------------------------------------------------------
POINT = {"street_lamp": 2, "traffic_signals": 3, "power_tower": 4, "bus_stop": 5, "communication_tower": 6,
         "mobile_phone_tower": 6, "fountain": 7, "power_pole": 8, "utility_pole": 8, "lighting": 9, "bench": 10,
         "portal": 4, "heliostat": 11, "lighthouse": 6, "observation": 6}
P = collections.defaultdict(list)
for k in np.flatnonzero(np.isin(icls, list(POINT))):
    c = ig[k].centroid
    P[POINT[icls[k]]].append((c.x, c.y))
for r, q in zip(*aland[1]):
    if r["class"] == "tree" and q.geom_type == "Point":
        P[0].append((q.x, q.y))
    elif r["class"] == "tree_row" and q.geom_type == "LineString":
        P[1] += [(c.x, c.y) for c in shapely.line_interpolate_point(q, np.arange(0, q.length, 8))]
mapped_trees = len(P[0]) + len(P[1])
# Vegetation seen by the satellite, away from lawns, buildings and roads.
nir, red = np.load(CACHE / "s2_B08.npy").astype(np.float32), np.asarray(bands[0]).astype(np.float32)
ndvi = (nir - red) / (nir + red + 1)
v, u = np.nonzero((ndvi > 0.3) & (rng.random(ndvi.shape) < np.clip((ndvi - 0.2) * 1.7, 0, 0.7)))
del nir, red
px = X0 + (u + rng.random(len(u))) * 8
py = TOP - (v + rng.random(len(v))) * 8
gp = shapely.points(px, py)
bad = np.zeros(len(gp), bool)
lawn = np.isin(akind, [4, 5, 6, 7, 11, 12, 14, 15, 16, 17])
bad[shapely.STRtree(apoly[lawn]).query(gp, predicate="within")[0]] = True
bad[btree.query(gp, predicate="dwithin", distance=1.5)[0]] = True
rl = shapely.linestrings(pts[:, :2], indices=np.repeat(np.arange(len(start) - 1), np.diff(start)))
ok = R["kind"] <= 9
rt = shapely.STRtree(rl[ok])
i, j = rt.query(gp, predicate="dwithin", distance=11)
dist = shapely.distance(gp[i], rl[ok][j])
bad[i[dist < R["width"][ok].max(1)[j] / 2 + 1]] = True
sd = np.load(CACHE / "sdf.npy", mmap_mode="r")
bad |= sd[((TOP - py) / 5).astype(int), ((px - X0) / 5).astype(int)] > 124
bad |= ~shapely.contains(emirate, gp)
P[12] = np.column_stack([px[~bad], py[~bad]]).tolist()
log("mapped trees", mapped_trees, "vegetation trees", (~bad).sum())
for kd, c in P.items():
    c = np.array(c)
    c = c[shapely.contains_xy(border, c[:, 0], c[:, 1])]
    tx, ty = tile_of(c[:, 0], c[:, 1])
    for t in set(zip(tx.tolist(), ty.tolist())):
        m = (tx == t[0]) & (ty == t[1]) if len(c) < 60000 else None
        if m is None:
            break
        tiles[t]["p"].append(np.column_stack([rel(c[m], t), np.full(m.sum(), kd)]))
    if len(c) >= 60000:
        o = np.lexsort((ty, tx))
        cut = np.flatnonzero(np.diff(tx[o] * 1000 + ty[o])) + 1
        for s in np.split(o, cut):
            t = (int(tx[s[0]]), int(ty[s[0]]))
            tiles[t]["p"].append(np.column_stack([rel(c[s], t), np.full(len(s), kd)]))
for x, y, a, h in mosques:
    t = tuple(int(v) for v in tile_of(np.array(x), np.array(y)))
    m = rel(np.array([[x, y]]), t)[0]
    tiles[t]["m"].append((m[0], m[1], min(a, 9000), h * 10))
sol = np.flatnonzero((icls == "generator") & poly)
sb = shapely.get_coordinates(shapely.oriented_envelope(ig[sol])).reshape(-1, 5, 2)
sc = sb[:, :4].mean(1)
tx, ty = tile_of(sc[:, 0], sc[:, 1])
for t in set(zip(tx.tolist(), ty.tolist())):
    m = (tx == t[0]) & (ty == t[1])
    if not shapely.contains_xy(border, *sc[m][0]):
        continue
    q = sb[m]
    e1, e2 = q[:, 1] - q[:, 0], q[:, 2] - q[:, 1]
    tiles[t]["s"].append(np.column_stack([rel(sc[m], t), np.round(np.hypot(*e1.T) * 10), np.round(np.hypot(*e2.T) * 10),
                                          np.round((np.arctan2(-e1[:, 1], e1[:, 0]) % np.pi) / np.pi * 1000)]))
log("solar panels", len(sol))

# --- named places -----------------------------------------------------------------------------
GROUP = [("food", "restaurant|cafe|food|bar|bakery|coffee|eat|pizza|dessert"), ("stay", "hotel|resort|lodg|accommodation|hostel"),
         ("shop", "shop|store|market|mall|retail|boutique|supermarket|salon|beauty"),
         ("health", "hospital|clinic|doctor|pharmacy|medical|dentist|health"),
         ("learn", "school|university|college|education|nursery"), ("faith", "mosque|church|temple|religious|worship"),
         ("travel", "station|airport|transit|bus|parking|gas|fuel|port|ferry|transport"),
         ("leisure", "park|beach|museum|attraction|gym|sport|stadium|entertainment|theat|cinema|landmark|garden|golf")]
prw, plc = load("place", ["names", "confidence", "basic_category", "operating_status", "taxonomy", "geometry"])
search = []
for r, q in zip(prw, plc):
    n = english(r["names"])
    if not n or r["operating_status"] in ("permanently_closed", "closed"):
        continue
    cat = (r["basic_category"] or "") + " " + ((r["taxonomy"] or {}).get("primary") or "")
    kd = next((i + 1 for i, (_, e) in enumerate(GROUP) if re.search(e, cat)), 0)
    search.append((n, q.x, q.y, kd, r["confidence"] or 0))
places = len(search)
for r, q in zip(rows, shapely.centroid(g)):
    n = english(r["names"])
    if n:
        search.append((n, q.x, q.y, 9, 1.0))
for r, q in zip(irow, ig):
    n = english(r["names"])
    if n and r["class"] in ("pier", "bus_stop", "subway_station", "railway_station", "airport", "international_airport",
                            "bridge", "ferry_terminal", "artwork", "viewpoint", "bus_station", "viaduct", "fountain"):
        c = q.centroid
        search.append((n, c.x, c.y, 7 if "st" in r["class"] else 8, 0.95))
seen, uniq = set(), []
for s in sorted(search, key=lambda s: -s[4]):
    key = (s[0].lower(), round(s[1] / 60), round(s[2] / 60))
    if key not in seen:
        seen.add(key)
        uniq.append(s)
for n, x, y, kd, c in uniq:
    t = tuple(int(v) for v in tile_of(np.array(x), np.array(y)))
    m = rel(np.array([[x, y]]), t)[0]
    tiles[t]["n"].append((m[0], m[1], kd, round(c * 100)))
    tiles[t]["nt"].append(re.sub(r"\s+", " ", n)[:60])
dtable = pq.read_table(WORK / "data/division.parquet")
drow, dg = dtable.to_pylist(), project(shapely.from_wkb(dtable["geometry"].to_numpy(zero_copy_only=False)))
districts = []
for r, q in zip(drow, dg):
    n = english(r["names"])
    if n and r["subtype"] in ("macrohood", "neighborhood", "microhood", "locality") and emirate.contains(q):
        districts.append([n, round(q.x), round(q.y), ["microhood", "neighborhood", "macrohood", "locality"].index(r["subtype"])])
streets = {}
for k in range(len(start) - 1):
    n = str(R["names"][R["name"][k]])
    if n and R["kind"][k] <= 9:
        streets.setdefault(n, []).append(pts[(start[k] + start[k + 1]) // 2, :2])
index = [(d[0], d[1], d[2], 10) for d in districts]
for n, c in streets.items():
    c = np.array(c)
    m = c[np.hypot(*(c - np.median(c, 0)).T).argmin()]
    index.append((n, m[0], m[1], 11))
index += [(n, x, y, kd) for n, x, y, kd, _ in uniq]
pack(PUBLIC / "search.bin", {}, dict(
    xy=np.array([(round(i[1]), round(-i[2])) for i in index], "<i4").ravel(), k=np.array([i[3] for i in index], "u1"),
    t=np.frombuffer("\n".join(re.sub(r"\s+", " ", i[0])[:70] for i in index).encode(), "u1")))
log("places", places, "unique labels", len(uniq), "streets", len(streets), "districts", len(districts))

# --- write -----------------------------------------------------------------------------------------
OUT.mkdir(parents=True, exist_ok=True)
for f in OUT.glob("*.bin"):
    f.unlink()


def arr(d, key, dtype):
    return np.array(d[key]).astype(dtype).ravel() if key in d else np.zeros(0, dtype)


def write(item):
    t, d = item
    used = sorted({n for n in d.get("r_name", [])})
    idx = {n: i for i, n in enumerate(used)}
    rz = np.vstack(d["r_z"]) if "r_z" in d else np.zeros((0, 2), int)
    out = dict(
        b_xy=delta(d.get("b_xy")), b_z=arr(d, "b_z", "<u2"), b_n=arr(d, "b_n", "<u2"), b_rings=arr(d, "b_rings", "u1"),
        b_s=arr(d, "b_s", "u1"), b_c=arr(d, "b_c", "u1"), b_r=arr(d, "b_r", "u1"),
        r_xy=delta(d.get("r_xy")), r_z=rz[:, 0].astype("<i2"), r_f=rz[:, 1].astype("u1"), r_n=arr(d, "r_n", "<u2"),
        r_a=arr(d, "r_a", "u1"), r_name=np.array([idx[n] for n in d.get("r_name", [])], "<u2"),
        a_xy=delta(d.get("a_xy")), a_n=arr(d, "a_n", "<u2"), a_rings=arr(d, "a_rings", "u1"), a_k=arr(d, "a_k", "u1"),
        l_xy=delta(d.get("l_xy")), l_n=arr(d, "l_n", "<u2"), l_k=arr(d, "l_k", "u1"),
        p=np.vstack(d["p"]).astype("<i2").ravel() if "p" in d else np.zeros(0, "<i2"),
        m=arr(d, "m", "<i2"), s=np.vstack(d["s"]).astype("<i2").ravel() if "s" in d else np.zeros(0, "<i2"),
        n=arr(d, "n", "<i2"))
    out = {k: v for k, v in out.items() if v.size}
    meta = dict(streets=[str(R["names"][n]) for n in used], names=d.get("nt", []))
    return t, pack(OUT / f"{t[0]}_{t[1]}.bin", meta, out)


ground_blocks = {tuple(b[:2]) for b in json.load(open(CACHE / "blocks.json"))}
with cf.ThreadPoolExecutor(4) as ex:
    sizes = dict(ex.map(write, [(t, d) for t, d in tiles.items() if (t[0] >> 2, t[1] >> 2) in ground_blocks]))
(PUBLIC / "roads").mkdir(exist_ok=True)
for f in (PUBLIC / "roads").glob("*.bin"):
    f.unlink()
for t, m in major.items():
    if t not in ground_blocks:
        continue
    pack(PUBLIC / "roads" / f"{t[0]}_{t[1]}.bin", {}, dict(
        xy=delta(m["xy"]), z=np.concatenate(m["z"]).astype("<i2"), f=np.concatenate(m["f"]).astype("u1"),
        n=np.array(m["n"], "<u2"), a=np.array(m["a"]).astype("u1").ravel()))
order = sorted(far)
F = [np.array(sorted(far[t], key=lambda q: -q[5])) for t in order]
A = np.vstack(F)
pack(PUBLIC / "city.bin", dict(tiles=[[int(t[0]), int(t[1]), len(f)] for t, f in zip(order, F)]), dict(
    xy=A[:, :2].astype("<i2").T.ravel(), wd=A[:, 2:4].astype("<u2").T.ravel(), zh=A[:, 4:6].astype("<u2").T.ravel(),
    r=A[:, 6].astype("u1"), s=A[:, 7].astype("u1"), c=A[:, 8:11].astype("u1").T.ravel()))
blocks = json.load(open(CACHE / "blocks.json"))
json.dump(dict(origin=[LON0, LAT0], x0=X0, z0=-TOP, nx=NX, ny=NY, blocks=blocks, tiles=[[int(v) for v in t] for t in sorted(sizes)],
               roads=[list(t) for t in sorted(major) if t in ground_blocks], districts=districts, footprints=footprints,
               counts=dict(buildings=len(rows), roads=int(len(start) - 1), places=len(uniq), trees=int(mapped_trees), solar=int(len(sol)))),
          open(PUBLIC / "map.json", "w"), ensure_ascii=False, separators=(",", ":"))
log("tiles", len(sizes), "MB", round(sum(sizes.values()) / 1e6, 1), "largest", sorted(sizes.items(), key=lambda s: -s[1])[:4])
