"""Stage 6: pack every feature into 2 km tiles plus the far-view and search files."""
import collections
import concurrent.futures as cf
import gc
import gzip
import json
import re
import sys
import time

import numpy as np
import shapely
from scipy import ndimage as ndi

import facts
import areas
import communities
import decks
import homes
import roadtiles
import nature
import pins
import looks
import plots
import register
from blocks import tone
import sites
import towers
from common import *

OUT = PUBLIC / "tiles"
# `tiles.py 39_14 38_15` renews only these tiles; everything else in public/dubai stays.
WANT = [tuple(map(int, a.split("_"))) for a in sys.argv[1:]]
TOP = Y0 + NY * BLOCK
TX, TY = NX * 4, NY * 4
rng = np.random.default_rng(7)
T0 = time.time()


def log(*a):
    print(round(time.time() - T0), "s", *a, flush=True)


# Buildings that extrusion cannot describe are modelled in landmarks.ts.
SKIP = {"f88658ed", "aac5be58", "f3414b26", "ac3089e7", "1951ad83", "f81e9382", "35ce9f81", "3a897338", "c770cbb0", "8af10775",
        "33aef9c5", "2e76739c", "5f13cd7c", "caef1c98", "a560d9aa", "ce7f6dc2", "dd802a4b", "7aaf5107", "f7154921",
        "8909a602", "0c6c2e6c", "ebe8f96d", "aaa9eb4e",
        "cb581c8a", "cf7270cf", "caa02536", "a3e7030c", "fc5e5e8e", "247d4d94"}
# The same for the coast, the creek and the south, see landmarks/coast.ts.
SKIP |= {"f5dd550a", "a25771d1", "c9537f4d", "d0f03cfd", "61287b48", "dca58bd8", "3717d805", "78c98e6d", "4674530c",
         "84090dac", "00a17979", "c1421988", "b91768c1", "dcff1f35", "a13b5a2e", "4509903c", "d0f42180", "0afe245c",
         "4c21d0ec", "938ca467", "789ea7f3", "5a859542", "90f7d55b", "48d8a053", "5cbb3096", "26362a5e", "38f7b6b3"}
# Towers of Jumeirah Lakes Towers, see landmarks/jlt-towers.ts.
SKIP |= {"2f39e2ce", "190e7566", "fca8ea71", "46b8c21a", "56ebe2f4", "13b66e3c", "0643a32e", "b241a863", "54ba7181", "e14d28ec",
         "d78f2b6d"}  # and the McDonald's in front of Cluster M
# The watchtowers at the mouth of the creek, see landmarks/creek-towers.ts.
SKIP |= {"463ded3d", "92b07fcf"}
# The equal blocks of Karama Shopping Complex, see landmarks/karama.ts.
SKIP |= {"04ae3fe8", "07f22c2a", "bba22ab0", "24e95a05", "d742bf7c", "4ff3ab9d", "8d7699f1", "249d232a", "93848c57", "798a9767",
         "9f4ce0bf", "7123a981", "2654eae8", "dadeb511", "06b487ac", "8b424167", "aab9a21c", "97a9f003"}
SKIP |= {"e4afaf84"}  # Naif Market, see landmarks/old-fronts.ts
# Lattice funnels on Bluewaters, see landmarks/bluewaters.ts.
SKIP |= {"6b777b0c", "064a7e82", "38b06745", "e7d0e205", "e74f46f2", "657483df", "b54acf2a", "2232cc3d", "2d0ca389", "446dbde2",
         "eb8094a0", "b989e529", "a687e389", "ff837a5d", "9b270b92"}
# Al Fattan towers, the Sofitel portal and three bridges over The Walk, see landmarks/jbr.ts.
SKIP |= {"759b2734", "f46cd3e9", "e35bab26", "635e88c5", "76b5a222"}
SKIP |= {"21bf12b4"}  # Coca-Cola Arena, see landmarks/arena.ts
# The towers round their northern lake, see landmarks/jlt-lake*.ts.
SKIP |= {"6a5d01f6", "0cdaf599", "545334c9", "cb81398e", "81aeb4de", "49c58592", "581ed3c2", "4e199b93", "3149e347",
         "dbbf016e", "da124449"}
# Pier 7, Dubai Marina Mall and the two blocks of the JW Marriott beside it, see landmarks/marina-mall.ts and jw-marriott.ts.
SKIP |= {"e82cff37", "7e2278bc", "5ae7731f", "1b311487"}
# Metro stations, their footbridges' towers and entrances come from metro.py instead.
METRO = set(json.loads((CACHE / "metro_drop.json").read_text()))
# Houses on the lanes of the Gold Souk (first two) and of Al Seef: a garden wall round them would block the shops.
OPEN_PLOT = {"e0866902", "16c01032", "c6400805", "3c420999", "d18d59ae"}
ADDRESS = "80107933"  # its tower is modelled, its podium is mapped
MALL, KHALIFA = "6616dedf", "289645fe"
# Low glass pavilions with silver louvres around the foot of the Burj Khalifa.
PAVILIONS = {"df711e1a", "c2773c31", "41f9e4a2"}
FIX_HEIGHT = {# Podiums of Jumeirah Beach Residence, guessed as tall as their towers.
              "ac85ae70": 21.0, "dfc4f470": 21.0, "19a10199": 21.0, "1963aae7": 21.0, "a6be8f59": 21.0, "f2b1bd8c": 21.0,
              "fe76e4de": 13.0,  # low shopping arcade beside Atlantis, an estimate
              # Two-storey shops on Bluewaters, lower than the lattice funnels over them; heights by eye.
              "389cbc3a": 10.5, "d395d603": 11.5, "d13ec0cd": 11.5, "fc148038": 11.0}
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
    out = np.vstack([np.vstack([c[:1], np.diff(c, axis=0)]) for c in chunks])
    if np.abs(out).max() > 32767:  # a cut-off step would move all points after it
        raise ValueError(f"a step of {np.abs(out).max()} does not fit into 16 bits")
    return out.astype("<i2").ravel()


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
                            "roof_shape", "has_parts", "sources", "geometry"])
prow, pg = load("building_part", ["id", "names", "height", "min_height", "num_floors", "facade_color", "roof_shape",
                                  "facade_material", "building_id", "is_underground", "geometry"])
part_of = collections.defaultdict(list)
# Parts of a neighbour that stand where a hand-made model does would show through it.
modelled = shapely.union_all(g[[r["id"][:8] in SKIP or r["id"] in METRO for r in rows]])
shapely.prepare(modelled)
hidden = {k for k in np.flatnonzero(shapely.intersects(modelled, pg))
          if prow[k]["building_id"][:8] not in SKIP and shapely.area(shapely.intersection(modelled, pg[k])) > 0.7 * pg[k].area}
for k, r in enumerate(prow):
    if not r["is_underground"] and k not in hidden:
        part_of[r["building_id"]].append(k)

GLASSY = re.compile("tower|office|plaza|business|gate|bay|world trade", re.I)


def style_of(r, h, area, use):
    known = facts.LOOK.get(r["id"][:8], {}).get("style")
    if known:
        return STYLE[known]
    c, s = r.get("class") or r.get("kind") or "", r.get("subtype") or ""
    if r["id"][:8] in PAVILIONS:
        return 14
    if (c in ("retail", "supermarket", "commercial") and area > 9000 and h < 45) or r["id"][:8] == MALL:
        return 15
    if c == "mosque" or (s == "religious" and c in ("", "mosque")):
        return 4
    if c == "train_station":
        return 12
    if c in ("roof", "carport", "shelter", "fuel"):
        return 6
    if c == "greenhouse" or (use in ("farmland", "farmyard", "plant_nursery") and area > 250):
        return 11
    if c in ("storage_tank", "silo"):
        return 9
    if c in ("industrial", "warehouse", "hangar", "factory", "service", "stable") or (use == "industrial" and h < 25):
        return 3
    if c in ("hotel", "dormitory") and 11 < h <= 75:
        return 1
    if c == "mall":
        return 15 if area > 6000 else 5
    if c in ("school", "hospital") or s in ("education", "medical", "civic", "military", "transportation"):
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


def color_of(r, style, k, paint=None):
    known = facts.LOOK.get(r["id"][:8], {}).get("wall")
    if known:
        return np.array(known)
    v = r.get("facade_color") or ""
    if re.fullmatch(r"#[0-9a-fA-F]{6}", v):
        # Mapped colours are paint names, not sunlit walls: mute and lift them.
        c = np.array([int(v[i:i + 2], 16) for i in (1, 3, 5)], float)
        return (c * 0.3 + c.mean() * 0.7).clip(52, 238) * 0.92 + 12
    if paint:
        return np.array(paint)
    p = PALETTE[style]
    return p[k % len(p)]


def part_top(part, h):
    return part["height"] or (part["num_floors"] * 3.35 + 1.2 if part["num_floors"] else h)


held = json.load(open(CACHE / "places.json"))
footprints = {}
B = []  # (polygon, base, height, style, colour, look)
big = {}  # large letters: row of B -> words
plain = {}  # ordinary buildings: row of B -> what homes.py needs to know
stat = collections.Counter()
mosques = []
# Small unnamed blocks on a raised deck are stairs and plant rooms.
kiosk = set(np.flatnonzero((shapely.area(g) < 400) & shapely.dwithin(decks.region(), g, 1)).tolist())
town = looks.Town(H["x"], H["y"])
named = areas.outlines()
among_towers = shapely.contains_xy(shapely.union_all([named[a][1] for a in homes.NO_VILLAS]), H["x"], H["y"])
bare = np.array([not english(r["names"]) for r in rows])
fixed = H["known"] | np.array([r["id"][:8] in facts.LOOK for r in rows]) | np.isin(H["cls"], ["roof", "carport", "shelter", "parking", "train_station"])
on_street, kept = plots.on_streets(g, (H["area"] < 1000) & ~fixed, bare)
for k, q in kept.items():
    g[k] = q
H["height"], most = plots.believable(g, H)
doubled, podium = plots.stacked(rows, g, H["height"], H["known"])
gone = []  # outlines that a hand-made model replaces: id, middle, area, height


def replaced(k, r):
    c = g[k].centroid
    gone.append([r["id"][:8], round(c.x), round(-c.y), round(float(H["area"][k])), round(facts.LOOK.get(r["id"][:8], {}).get("height") or float(H["height"][k]))])


CUT = sites.cut()
FIRST = list(g)  # the outlines as mapped, for the shop boards
for k, r in enumerate(rows):
    if r["id"][:8] in SKIP:
        replaced(k, r)
        stat["landmark"] += 1
        footprints[r["id"][:8]] = [[round(x, 1), round(-y, 1)] for x, y in shapely.get_coordinates(shapely.simplify(g[k], 0.5))]
        continue
    known = facts.LOOK.get(r["id"][:8], {})
    if known.get("remove") or r["id"] in METRO or (k in doubled and not known) or k in on_street:
        stat["removed"] += 1
        if known.get("remove"):
            replaced(k, r)
        continue
    r["kind"] = held.get(r["id"][:8], {}).get("kind", "")
    look = facts.code(known, r)
    h = known.get("height") or float(H["height"][k])
    h = FIX_HEIGHT.get(r["id"][:8], h)
    if k in podium and not known.get("height"):
        h = podium[k]
    use = str(H["use"][k])
    dress = lambda look, st, h: looks.complete(look, known, st, h, H["area"][k], town.zone[k], town.name[k], hash_id(r), use)
    ps = part_of.get(r["id"], [])
    st = style_of(r, h, H["area"][k], use)
    measured = bool(known.get("height") or H["known"][k] or r["id"][:8] in FIX_HEIGHT)
    name = english(r["names"]) or ""
    home = homes.dwelling(r["class"] or r["kind"], name) and not among_towers[k]
    if st == 0 and not home and not known.get("style"):
        st = 1 if re.search("residen|apart", name, re.I) else 5
        if st == 5 and not measured:  # shops and pavilions have one storey or two, however tall their neighbours are
            h = min(h, 3.5 + H["area"][k] ** 0.5 / 8)
    if st == 4 and not known.get("height"):  # prayer halls are low, however tall the towers around them
        h = min(h, 8 + H["area"][k] ** 0.5 / 6)
    if k in kiosk and not known.get("height"):
        h = min(h, 4.2)
    if ps:
        cover = shapely.area(shapely.union_all(pg[ps])) / max(H["area"][k], 1)
        # A corrected height stretches the tower above its podium.
        peak = max(part_top(prow[q], h) for q in ps)
        true = known.get("height") or peak
        foot = min(25.0, peak / 2, true / 2)
        held_up = 0
        door = 0, None  # the largest part at street level carries the name
        fit = lambda v: v if v <= foot else foot + (v - foot) * (true - foot) / (peak - foot)
        if abs(true - peak) > 2:
            stat["parts rescaled"] += 1
            print(f'  {r["id"][:8]} {known.get("name")}: {peak:.0f} -> {true:.0f} m')
        for q in ps:
            if r["id"][:8] == ADDRESS:
                footprints[ADDRESS] = [[round(x, 1), round(-y, 1)] for x, y in shapely.get_coordinates(shapely.simplify(pg[q], 0.3))]
                continue
            pr = dict(prow[q], id=r["id"], subtype=r["subtype"], kind=r["kind"])
            pr["class"] = r["class"]
            raw = part_top(pr, h)
            # Facts may name a part by its own id, for towers of different height on one podium.
            top = facts.LOOK.get(prow[q]["id"][:8], {}).get("height") or fit(raw)
            base = max(min(fit(pr["min_height"] or 0), top - 0.5), 0)
            # Only the highest part carries the crown and the sign.
            piece = look if raw > peak - 1 else (*look[:2], look[2] // 16 * 16, look[3])
            s = 12 if r["id"].startswith("33aef9c5") else 2 if top > 200 else style_of(pr, top, pg[q].area, use)
            if r["id"][:8] == KHALIFA:
                s = 13 if top > 20 else 14
            # Nothing floats: a raised part rests on the parts below it, or reaches down to the ground.
            below = [min(fit(part_top(prow[j], h)), base) for j in ps if j != q and (prow[j]["min_height"] or 0) < (pr["min_height"] or 0)
                     and shapely.area(shapely.intersection(pg[j], pg[q])) > pg[q].area * 0.3]
            if base > 0 and base - max(below, default=0) > 1:
                if cover > 0.7:
                    base = max(below, default=0)
                elif pg[q].area > H["area"][k] * 0.12:
                    held_up = max(held_up, base)
                    print(f'  {r["id"][:8]} {english(r["names"])}: body raised to {base:.0f} m')
            (a, b, _, d), paint = dress(look, s, h)
            piece = (a, b, piece[2], d)  # parts already describe the shape
            if known.get("sign") and base < 0.5 and top > 3 and pg[q].area > door[0]:
                door = pg[q].area, len(B)
            B.append((pg[q], base, top, s, color_of(dict(pr, facade_color=pr["facade_color"] or r["facade_color"]), s, k, paint), piece))
            stat["part"] += 1
        if cover > 0.7:
            if door[1] is not None:
                big[door[1]] = known["sign"]
            stat["replaced by parts"] += 1
            continue
        if held_up > 14:
            h = held_up
        else:
            h = min(h, 14.0, max([prow[q]["height"] or 14 for q in ps]))
            st = 15 if r["id"][:8] == MALL else 5
    look, paint = dress(look, st, h)
    if st == 4:
        mosques.append((H["x"][k], H["y"][k], H["area"][k], h))
    base = max(min(known.get("base", r["min_height"] or 0), h - 0.5), 0)
    if r["id"][:8] == THE_LINK:
        base = 100.0
    if r["id"][:8] == ATLANTIS:  # cut the famous archway through the middle
        mid, ax = np.array([-15864.0, -7384.0]), np.array([-0.644, -0.765])
        gap = shapely.LineString([mid - ax * 15, mid + ax * 15]).buffer(60, cap_style="flat").intersection(g[k])
        B.append((shapely.difference(g[k], gap), 0, h, 1, [226, 186, 158], look))
        B.append((gap, 58.0, h + 9, 1, [226, 186, 158], look))
        continue
    if known.get("sign"):
        big[len(B)] = known["sign"]
    if k not in kiosk:
        plain[len(B)] = dict(k=k, key=hash_id(r), known=measured, most=most[k], home=home, podium=bool(ps) or k in podium, fact=known, kind=r["kind"], cls=r["class"], name=name)
    if shapely.intersects(CUT, g[k]):
        g[k] = shapely.difference(g[k], CUT)
    B.append((g[k], base, h, st, color_of(r, st, k, paint), look))
    stat["building"] += 1
for extra in facts.ADDED:
    st = STYLE[extra.get("style", "apartment")]
    B.append((extra["outline"], extra.get("base", 0), extra["height"], st, extra.get("wall", PALETTE[st][0]), facts.code(extra, {})))
log(dict(stat))
# A test makes sure that something stands in each of these places, see landmarks/bodies.ts.
(sites.HERE.parent / "removed.json").write_text("[\n" + ",\n".join(json.dumps(v) for v in sorted(gone)) + "\n]\n")
# --- houses by community
zone = collections.defaultdict(str, {i: town.zone[v["k"]] for i, v in plain.items()})
tiled = dict(zip(plain, homes.roofs(np.array([B[i][0] for i in plain]), bands)))
book = communities.Book(named)
B, KIND, MASTER, stat = homes.settle(B, plain, zone, tiled, book, plots.streets(8)[0])
log("houses by card", dict(stat.most_common()))
log("building types", dict(homes.types(B, plain)))
stat = homes.flats(B, plain, KIND, book)
log("blocks by card", sum(stat.values()), dict(stat.most_common(40)))
stat = homes.halls(B, plain, KIND, book)
log("halls by card", sum(stat.values()), dict(stat.most_common(20)))
register.basis(rows, g, B, KIND + [None] * (len(B) - len(KIND)), plain, book, facts.LOOK, sorted(gone))
inside, smaller = plots.flush(B)
inside -= set(big)
log("solids inside others", len(inside), "towers flush with their podium", len(smaller), "small boxes on streets", len(on_street), "cut back to the kerb", len(kept))
B = [(smaller.get(k, b[0]), *b[1:]) for k, b in enumerate(B)]
irow, ig = load("infrastructure", ["id", "class", "subtype", "names", "height", "geometry"])
# Modelled by hand: the water feature of Expo City, the promenade on the Palm's crescent, the dock at Hatta Dam.
for r in irow:
    if english(r["names"]) == "Surreal - Water Feature" or r["id"][:8] in ("669fe06e", "a0a702cd", "33bfd113"):
        r["class"] = ""
icls = np.array([r["class"] or "" for r in irow])
itype = shapely.get_type_id(ig)
poly = (itype == 3) | (itype == 6)
# Plants keep clear of buildings and of the metro's halls and towers.
btree = shapely.STRtree(np.concatenate([g, shapely.from_wkt(json.loads((CACHE / "metro_bodies.json").read_text()))]))
# Tram shelters bring their platforms along.
TRAMS = shapely.STRtree(shapely.points([(p[2], -p[3]) for p in json.loads((PUBLIC / "metro.json").read_text())["pods"] if p[0] == "tram"]))
OWN = sites.own()
shapely.prepare(OWN)
for want, st, dh in (("storage_tank", 9, 12), ("silo", 9, 18), ("pier", 7, 1.2), ("breakwater", 8, 1.8),
                     ("quay", 7, 1.6), ("water_tower", 9, 30), ("platform", 7, 1.0)):
    for k in np.flatnonzero((icls == want) & poly):
        if want == "pier" and shapely.intersects(OWN, ig[k]) and shapely.area(shapely.intersection(shapely.make_valid(ig[k]), OWN)) > 0.5 * shapely.area(ig[k]):
            continue  # a model brings its pontoons
        under = btree.query(ig[k].centroid, predicate="within")
        if want == "platform" and len(TRAMS.query(ig[k], predicate="dwithin", distance=20)):
            continue
        if st == 9 and len(under) or want == "platform" and shapely.area(ig[k]) > 600 and (under >= len(g)).any():
            continue
        B.append((ig[k], 0, irow[k]["height"] or dh, st, PALETTE[st][0], facts.PLAIN))
for k in np.flatnonzero((np.isin(icls, ["storage_tank", "silo", "water_tower"])) & (itype == 0)):
    B.append((ig[k].buffer(5, 4), 0, irow[k]["height"] or 14, 9, PALETTE[9][0], facts.PLAIN))

BG = np.array([b[0] for b in B])
BG = np.where(shapely.area(BG) > 25, shapely.simplify(BG, 0.22), BG)
bc = shapely.centroid(BG)
bx, by = shapely.get_x(bc), shapely.get_y(bc)
roof = photo(bx, by)
barea = shapely.area(BG)
bt = np.column_stack(tile_of(bx, by))
far = collections.defaultdict(list)
box = shapely.oriented_envelope(BG)
front = plots.fronts(BG)
KIND += [None] * (len(B) - len(KIND))
yard = homes.gardens(BG, KIND, np.array([b[2] for b in B]), front, plots.streets(8), plots.streets(11, 9), ig[np.isin(icls, ["wall", "fence", "hedge", "city_wall"])], MASTER)
for k, m in MASTER.items():  # their doors face the house, not the street
    front[k] = 1 + round((np.arctan2(by[k] - by[m], bx[m] - bx[k]) % (2 * np.pi)) / (2 * np.pi) * 254)
yard[shapely.contains_xy(shapely.union_all(g[[r["id"][:8] in OPEN_PLOT for r in rows]]), bx, by)] = 0
for k, (_, base, h, st, col, look) in enumerate(B):
    if k in inside:
        continue
    t = tuple(bt[k])
    d = tiles[t]
    rf = roof[k] if barea[k] > 260 and st not in (4,) else np.clip(np.array(col) * 0.95 + 8, 0, 255)
    kind = 0
    if KIND[k]:
        rows_ = d["hs"]
        if KIND[k] not in rows_:
            rows_.append(KIND[k])
        kind = rows_.index(KIND[k]) + 1
        # The kind of a house says all about its walls, and a rough tone of the roof will do.
        look = (0, 0, 0, look[3]) if st == 0 else look
        rf = np.round(np.array(rf) / 14) * 14
    if k in big:
        d["w"].append(len(d["b_rings"]))
        d["wt"].append(big[k])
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
        d["b_l"].append(look)
        d["b_f"].append((front[k], kind))
        d["b_y"].append(yard[k])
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
        if KIND[k] and st == 0 and KIND[k][2] % 16 in (1, 2, 3, 6):
            rf = KIND[k][3:6]  # tiles
        far[t].append((m[0], m[1], min(a * s * 5, 65535), min(b * s * 5, 65535), base * 10, h * 10,
                       round(((ang % np.pi) / np.pi) * 255), st, *[(int(u) * 2 + int(v)) // 3 for u, v in zip(col, rf)]))
log("building solids", len(B))
boards = json.load(open(CACHE / "signs.json"))
AWAY = shapely.STRtree([q for q, r in zip(FIRST, rows) if facts.LOOK.get(r["id"][:8], {}).get("remove")])
HERE = shapely.STRtree([q for q, r in zip(FIRST, rows) if not facts.LOOK.get(r["id"][:8], {}).get("remove")])


def lost(p):
    return bool(len(AWAY.query(p, predicate="dwithin", distance=2.5))) and not len(HERE.query(p, predicate="dwithin", distance=1.2))


for known in facts.LOOK.values():
    if known.get("front"):  # the real order of the shops, where somebody looked
        (la, lo), (lb, mo) = known["front"]["from"], known["front"]["to"]
        a, b = np.array(PROJ(lo, la)), np.array(PROJ(mo, lb))
        wall, along = shapely.LineString([a, b]), (b - a) / np.hypot(*(b - a))
        turn = [q[2] for q in boards if wall.distance(shapely.Point(q[:2])) < 1.5][0]
        boards = [q for q in boards if wall.distance(shapely.Point(q[:2])) >= 1.5]
        boards += [[*(a + along * at), turn, w, c, n] for at, w, c, n in known["front"]["boards"]]
for x, y, a, w, c, n in boards:
    # Where a model has taken the place of a mapped house its board would hang in the air.
    if not pins.board(n, x, y) or lost(shapely.Point(x, y)):
        continue
    t = tuple(int(v) for v in tile_of(np.array(x), np.array(y)))
    m = rel(np.array([[x, y]]), t)[0]
    tiles[t]["sg"].append((m[0], m[1], round(a * 1000), round(w * 10), c))
    tiles[t]["st"].append(n)
# The rest of the build needs none of this; it is worth more than a gigabyte.
del prow, pg, part_of, held, H, B, KIND, MASTER, plain, book, BG, bc, bx, by, roof, barea, bt, box
gc.collect()
ndvi = nature.vegetation()

# --- roads ---------------------------------------------------------------------
# Packed by roadtiles.py from stages 6 and 7; the far view below keeps whole roads.
R = dict(np.load(CACHE / "roads2.npz"))
pts, start = R["pts"], R["start"]
ROADS, R["names"] = roadtiles.collect(WANT or None, green=nature.greenness(ndvi, pts, start))
major = collections.defaultdict(lambda: collections.defaultdict(list))
for k in np.flatnonzero((R["kind"] <= 3) | np.isin(R["kind"], (20, 21, 22))):
    p = pts[start[k]:start[k + 1]]
    w = p * [1, 1, 2, 9]
    p = p[np.r_[0, 1 + roadtiles.thin(w), len(p) - 1]] if len(p) > 2 else p
    keep = np.flatnonzero(shapely.contains_xy(border, p[:, 0], p[:, 1]))
    if len(keep) < 2:
        continue
    for q in roadtiles.split(p[keep[0]:keep[-1] + 1], BLOCK):
        if np.hypot(*(q[-1, :2] - q[0, :2])) < 0.05 and len(q) == 2:
            continue
        mid = (q[len(q) // 2 - 1, :2] + q[len(q) // 2, :2]) / 2
        t = (int(np.floor((mid[0] - X0) / BLOCK)), int(np.floor((TOP - mid[1]) / BLOCK)))
        cx, cy = X0 + (t[0] + 0.5) * BLOCK, TOP - (t[1] + 0.5) * BLOCK
        m = major[t]
        m["n"].append(len(q))
        m["xy"].append(np.column_stack([np.round((q[:, 0] - cx) * 5), np.round((cy - q[:, 1]) * 5)]).astype(np.int32))
        m["z"].append(np.round(q[:, 2] * 10).astype(int))
        m["f"].append(q[:, 3].astype(int))
        m["a"].append((R["kind"][k], min(R["width"][k].mean() * 8, 255)))
split = roadtiles.split
for t in ROADS:
    tiles[t]  # a tile may hold nothing but roads
log("roads tiled")

# --- painted ground ----------------------------------------------------------------
KIND = {"grass": 1, "garden": 2, "park": 2, "village_green": 2, "dog_park": 2, "flowerbed": 2, "nature_reserve": 0,
        "golf_course": 3, "rough": 3, "fairway": 4, "green": 5, "tee": 5, "bunker": 6, "sand": 0, "beach": 6,
        "pitch": 7, "playground": 8, "water": 18, "reservoir": 18, "basin": 18, "pond": 18, "river": 18, "canal": 18, "lake": 18,
        "lagoon": 18, "orchard": 9, "farmland": 9, "meadow": 1, "plant_nursery": 9, "forest": 9,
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
            apoly.append(q.buffer(30 if r["class"] == "runway" else 12.5, cap_style="flat"))  # code F, 60 and 25 m
            akind.append(17 if r["class"] == "runway" else 12)
GROUNDS = [v for f in ("deck_grounds.json", "quays.json", "metro_grounds.json", "islands.json") for v in json.loads((CACHE / f).read_text())]
GROUNDS += sites.painted()
for kd, q in GROUNDS:
    if kd < 0:  # lines, see below
        continue
    apoly += [v for v in shapely.get_parts(shapely.from_wkt(q)) if v.geom_type == "Polygon"]
    akind += [kd] * (len(apoly) - len(akind))
rings = nature.roundabouts(pts, start, R["kind"], R["flag"], R["width"][:, 0], g)
apoly += list(rings)
akind += [1] * len(rings)
apoly, akind = nature.tracks(apoly, akind, ndvi, X0, TOP)
apoly, akind = np.array(apoly), np.array(akind)
# Areas wrongly tagged as parking, see carparks.py.
wrong = shapely.from_wkb(list(np.load(CACHE / "not_parking.npy", allow_pickle=True)))
wrong = shapely.STRtree(shapely.point_on_surface(wrong)), shapely.area(wrong)
for k in np.flatnonzero(akind == 11):
    if any(abs(wrong[1][v] / apoly[k].area - 1) < 0.02 for v in wrong[0].query(apoly[k], predicate="intersects")):
        akind[k] = 0
apoly, akind = apoly[akind > 0], akind[akind > 0]
spots = np.vstack([np.load(f) for f in sorted((CACHE / "spots").glob("*.npy"))])
grid = [(i, j) for j in range(TY) for i in range(TX)]
cells = shapely.box(*np.array([(X0 + i * TILE, TOP - (j + 1) * TILE, X0 + (i + 1) * TILE, TOP - j * TILE) for i, j in grid]).T)
under = shapely.intersects(decks.region(), apoly)  # nothing painted on the street shows on a raised deck
apoly[under] = shapely.difference(shapely.make_valid(apoly[under]), decks.region())
within = shapely.intersects(OWN, apoly)
apoly[within] = shapely.difference(shapely.make_valid(apoly[within]), OWN)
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
drawn = [(LINE[icls[k]], ig[k]) for k in np.flatnonzero(np.isin(icls, list(LINE)))]
# Places modelled as a whole bring their own quays and railings.
SITE = sites.cleared()
for kd, q in GROUNDS:
    if kd < 0:
        q = shapely.from_wkt(q)
        q = shapely.difference(q, SITE) if shapely.intersects(q, SITE) else q
        if not q.is_empty:
            drawn.append((-kd, q))
for kd, q in drawn:
    if q.geom_type.endswith("Polygon"):
        if kd == 5:
            continue
        q = q.boundary
    if shapely.intersects(q, OWN):
        q = shapely.difference(q, OWN)
    for ln in (q.geoms if q.geom_type.startswith("Multi") else [q]):
        if ln.geom_type != "LineString" or ln.is_empty:
            continue
        c = shapely.get_coordinates(shapely.simplify(ln, 0.25))
        for piece in (v for w in split(np.column_stack([c, np.zeros((len(c), 2))]), TILE) for v in (decks.outside(w) if kd != 3 else [w])):
            m = piece.mean(0)
            if not shapely.contains_xy(border, m[0], m[1]):
                continue
            t = tuple(int(v) for v in tile_of(m[0], m[1]))
            tiles[t]["l_k"].append(kd)
            tiles[t]["l_n"].append(len(piece))
            tiles[t]["l_xy"].append(rel(piece, t))

# --- points ------------------------------------------------------------------------------
# Lamps, signals, bus stops, benches and the like come from street_tiles.py.
POINT = {"power_tower": 4, "communication_tower": 6,
         "mobile_phone_tower": 6, "fountain": 7, "power_pole": 8, "utility_pole": 8, "lighting": 9,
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
# Palms on both sides of the running track in Al Ittihad Park.
track = shapely.linestrings(shapely.get_coordinates(next(q for r, q in zip(*load("segment", ["id", "geometry"])) if r["id"][:8] == "4e1f9785")))
for side in (4.5, -4.5):
    row_ = shapely.offset_curve(track, side)
    P[1] += [(c.x, c.y) for c in shapely.line_interpolate_point(row_, np.arange(3, row_.length, 6))]
mapped_trees = len(P[0]) + len(P[1])
# Vegetation seen by the satellite, away from lawns, buildings and roads.
v, u = nature.scatter(ndvi, lambda q: np.where(q > 0.3, np.clip((q - 0.2) * 1.7, 0, 0.7), 0), rng)
px = X0 + (u + rng.random(len(u))) * 8
py = TOP - (v + rng.random(len(v))) * 8
gp = shapely.points(px, py)
bad = np.zeros(len(gp), bool)
orchard = [q for r, q in zip(*aland[0]) if r["class"] == "orchard"]
bad[shapely.STRtree(orchard).query(gp, predicate="within")[0]] = True
lawn = np.isin(akind, [4, 5, 6, 7, 11, 12, 14, 15, 16, 17, 20, 21, 22, 23])
bad[shapely.STRtree(apoly[lawn]).query(gp, predicate="within")[0]] = True
bad[btree.query(gp, predicate="dwithin", distance=1.5)[0]] = True
rl = shapely.linestrings(pts[:, :2], indices=np.repeat(np.arange(len(start) - 1), np.diff(start)))
ok = (R["kind"] <= 9) | np.isin(R["kind"], (21, 23))  # streets and the tracks of trams
rt, half = shapely.STRtree(rl[ok]), R["width"][ok].max(1) / 2


def beside_roads(p, room):
    """Which points lie on a street or tram track, or less than `room` metres beside one."""
    i, j = rt.query(p, predicate="dwithin", distance=half.max() + room)
    return np.isin(np.arange(len(p)), i[shapely.distance(p[i], rl[ok][j]) < half[j] + room])


bad |= beside_roads(gp, 1)
sd = np.load(CACHE / "sdf.npy", mmap_mode="r")
bad |= sd[((TOP - py) / 5).astype(int), ((px - X0) / 5).astype(int)] > 124
bad |= ~shapely.contains(emirate, gp)
# Open ground around the fort at Hatta's roundabout, and the track itself.
bad |= np.hypot(px - 86850, py - 41748) < 45
bad |= shapely.dwithin(track, gp, 3.3)
# No trunk stands in a parking bay or right in front of a car's nose.
stall = shapely.points(spots[:, 1:3] + np.column_stack([np.sin(spots[:, 4]), -np.cos(spots[:, 4])]) * 2.4)
stall = shapely.STRtree(stall)
lanes = shapely.STRtree(plots.asphalt([*range(10), 21, 23], -0.3))
bad[stall.query(gp, predicate="dwithin", distance=2.9)[0]] = True
P[12] = np.column_stack([px[~bad], py[~bad]]).tolist()
log("mapped trees", mapped_trees, "vegetation trees", (~bad).sum())
for kd, c in P.items():
    c = np.array(c)
    c = c[~shapely.contains_xy(SITE, c[:, :2])]
    if kd < 2:
        in_bay = np.zeros(len(c), bool)
        in_bay[stall.query(shapely.points(c), predicate="dwithin", distance=2.2)[0]] = True
        in_bay[lanes.query(shapely.points(c), predicate="within")[0]] = True
        c = c[~in_bay]
    c = c[shapely.contains_xy(border, c[:, 0], c[:, 1]) & ~shapely.contains_xy(decks.region(), c[:, 0], c[:, 1])]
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
deck_plants = np.vstack([np.load(CACHE / "deck_plants.npy"), np.load(CACHE / "quay_plants.npy"), np.load(CACHE / "island_plants.npy")])
near = shapely.points(deck_plants[:, :2])
bad = beside_roads(near, 1.2)
bad[btree.query(near, predicate="dwithin", distance=1.0)[0]] = True
bad |= sd[((TOP - deck_plants[:, 1]) / 5).astype(int), ((deck_plants[:, 0] - X0) / 5).astype(int)] > 124
deck_plants = deck_plants[~bad]
placed = np.vstack([nature.furnish(aland[0], aland[1], g, ndvi, sd, rings, rl[R["kind"] <= 9]),
                    nature.canopies([q for r, q in zip(irow, ig) if r["class"] == "parking" and q.geom_type == "Polygon"], g, spots), deck_plants])
del ndvi
in_bay = np.zeros(len(placed), bool)
in_bay[stall.query(shapely.points(placed[:, :2]), predicate="dwithin", distance=2.2)[0]] = True
in_bay[lanes.query(shapely.points(placed[:, :2]), predicate="within")[0]] = True
placed = placed[(~in_bay | (placed[:, 2] == nature.SHADE)) & ~shapely.contains_xy(SITE, placed[:, :2])]
placed = np.vstack([placed, sites.plants()])
placed = placed[shapely.contains_xy(border, placed[:, 0], placed[:, 1]) & ~shapely.contains_xy(decks.region(), placed[:, 0], placed[:, 1])]
tx, ty = tile_of(placed[:, 0], placed[:, 1])
o = np.lexsort((ty, tx))
for s in np.split(o, np.flatnonzero(np.diff(tx[o] * 1000 + ty[o])) + 1):
    t = (int(tx[s[0]]), int(ty[s[0]]))
    tiles[t]["q"].append(np.column_stack([rel(placed[s, :2], t), placed[s, 2], np.round((placed[s, 3] % (2 * np.pi)) * 100), np.round(placed[s, 4] * 100)]))
log("placed by rule", len(placed))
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
# Traders write their telephone numbers into their names.
PHONE = re.compile(r"[\s,;:/|&(-]*(?:\b(?:call|tel|whats ?app)\b|اتصل)?[\s.:]*(?<!\d)(?:(?:\+|00)?971|[0٠])[\s-]*(?:\d[\s-]?){7,9}(?!\d)"
                   r"(?:\s*whats ?app)?[\s,;:/|).]*|\d{9,}", re.I)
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
    if n and r["id"] not in METRO:
        search.append((n, q.x, q.y, 9, 1.0))
for r, q in zip(irow, ig):
    n = english(r["names"])
    if n and r["class"] in ("pier", "bus_stop", "railway_station", "airport", "international_airport",
                            "bridge", "ferry_terminal", "artwork", "viewpoint", "bus_station", "viaduct", "fountain"):
        c = q.centroid
        search.append((n, c.x, c.y, 7 if "st" in r["class"] else 8, 0.95))
for v in {v["name"]: v for v in json.loads((PUBLIC / "metro.json").read_text())["stations"]}.values():
    search.append((v["name"] + " Metro Station", v["at"][0], -v["at"][1], 7, 1.0))
search = [(PHONE.sub(" ", s[0]).strip(), *s[1:]) for s in search]
mended = [(pins.right(*s[:3]), s[3:]) for s in search]
search = [(*at, *rest) for at, rest in mended if at] + [(n, x, y, [k for k, _ in GROUP].index(kd) + 1, 1.0) for n, x, y, kd in pins.ADDED]
seen, uniq = set(), []
for s in sorted((s for s in search if s[0]), key=lambda s: -s[4]):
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
        n, x, y = pins.right(n, q.x, q.y) or ("", 0, 0)
        n and districts.append([n, round(x), round(y), ["microhood", "neighborhood", "macrohood", "locality"].index(r["subtype"])])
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
WANT or pack(PUBLIC / "search.bin", {}, dict(
    xy=np.array([(round(i[1]), round(-i[2])) for i in index], "<i4").ravel(), k=np.array([i[3] for i in index], "u1"),
    t=np.frombuffer("\n".join(re.sub(r"\s+", " ", i[0])[:70] for i in index).encode(), "u1")))
log("places", places, "unique labels", len(uniq), "streets", len(streets), "districts", len(districts))

# --- write -----------------------------------------------------------------------------------------
OUT.mkdir(parents=True, exist_ok=True)
for f in () if WANT else OUT.glob("*.bin"):
    f.unlink()


def arr(d, key, dtype):
    if key not in d:
        return np.zeros(0, dtype)
    out, room = np.array(d[key]), np.iinfo(dtype)
    if out.size and (out.min() < room.min or out.max() > room.max):
        # A number too large for its slot would wrap round, as in a tower 6.5 km tall.
        raise ValueError(f"{key} holds {out.min()}..{out.max()}, more than {dtype} can")
    return out.astype(dtype).ravel()


def write(item):
    t, d = item
    road = dict(ROADS.get(t, {}))
    used, road["r_name"] = np.unique(road.get("r_name", np.zeros(0, int)), return_inverse=True)
    road["r_name"] = road["r_name"].astype("<u2")
    out = dict(
        b_xy=delta(d.get("b_xy")), b_z=arr(d, "b_z", "<u2"), b_n=arr(d, "b_n", "<u2"), b_rings=arr(d, "b_rings", "u1"),
        b_s=arr(d, "b_s", "u1"), b_c=arr(d, "b_c", "u1"), b_r=arr(d, "b_r", "u1"), b_l=arr(d, "b_l", "u1"),
        **road,
        b_f=arr(d, "b_f", "u1"), hs=arr(d, "hs", "u1"),
        b_y=np.array(d["b_y"]).T.astype("u1").ravel() if "b_y" in d else np.zeros(0, "u1"), sg=arr(d, "sg", "<i2"), w=arr(d, "w", "<u2"),
        a_xy=delta(d.get("a_xy")), a_n=arr(d, "a_n", "<u2"), a_rings=arr(d, "a_rings", "u1"), a_k=arr(d, "a_k", "u1"),
        l_xy=delta(d.get("l_xy")), l_n=arr(d, "l_n", "<u2"), l_k=arr(d, "l_k", "u1"),
        p=np.vstack(d["p"]).astype("<i2").ravel() if "p" in d else np.zeros(0, "<i2"),
        q=np.vstack(d["q"]).astype("<i2").ravel() if "q" in d else np.zeros(0, "<i2"),
        m=arr(d, "m", "<i2"), s=np.vstack(d["s"]).astype("<i2").ravel() if "s" in d else np.zeros(0, "<i2"),
        n=arr(d, "n", "<i2"))
    out = {k: v for k, v in out.items() if v.size}
    meta = dict(streets=[str(R["names"][n]) for n in used], names=d.get("nt", []),
                signs=d.get("st", []), big=d.get("wt", []))
    # The renderer scatters no desert shrubs of its own where a site is modelled as a whole.
    room = shapely.box(*(centre(t) - np.array(TILE / 2)), *(centre(t) + np.array(TILE / 2)))
    kept = [q for q in shapely.get_parts(shapely.intersection(SITE, room).simplify(1)) if q.geom_type == "Polygon" and q.area > 20]
    if kept:
        meta["keep"] = [(rel(shapely.get_coordinates(q.exterior), t) / 10).round(1).ravel().tolist() for q in kept]
    return t, pack(OUT / f"{t[0]}_{t[1]}.bin", meta, out)


ground_blocks = {tuple(b[:2]) for b in json.load(open(CACHE / "blocks.json"))}
with cf.ThreadPoolExecutor(4) as ex:
    sizes = dict(ex.map(write, [(t, d) for t, d in tiles.items() if (t[0] >> 2, t[1] >> 2) in ground_blocks and (not WANT or t in WANT)]))
if WANT:
    towers.main([f"{i}_{j}" for i, j in WANT])
    log("renewed", sizes)
    sys.exit()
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
               roads=[list(t) for t in sorted(major) if t in ground_blocks],
               streets=json.load(open(PUBLIC / "street/index.json")), districts=districts, footprints=footprints,
               counts=dict(buildings=len(rows), roads=int(len(start) - 1), places=len(uniq), trees=int(mapped_trees), solar=int(len(sol)))),
          open(PUBLIC / "map.json", "w"), ensure_ascii=False, separators=(",", ":"))
log("tiles", len(sizes), "MB", round(sum(sizes.values()) / 1e6, 1), "largest", sorted(sizes.items(), key=lambda s: -s[1])[:4])
towers.main([])
