"""Gives every ordinary house its kind from the cards of communities.py, and finds its garden.

Used by tiles.py. Rows of townhouses that are mapped as one outline are cut into houses here, small
buildings beside a house become its staff rooms, garages and pump rooms, and houses without a mapped
height take the one of their kind.
"""
import collections
import json
import re
from pathlib import Path

import numpy as np
import shapely
import shapely.ops

import communities
import facts
from common import *

HOUSE = 0
LOW = 13.0  # metres: anything higher is a block of flats
HUT = 70  # square metres: anything smaller is not a home
TWO_ROWS = 26.0  # metres: a row of townhouses is less deep than this, two back to back are less than twice as deep
RED = 1.55, 1.42  # red divided by blue on the satellite picture: tiles above, flat roofs below


def boxes(g):
    """Long axis (unit vector), centre, length and width of the smallest rectangle round every outline."""
    q = shapely.get_coordinates(shapely.oriented_envelope(g)).reshape(-1, 5, 2)
    a, b = q[:, 1] - q[:, 0], q[:, 2] - q[:, 1]
    la, lb = np.hypot(*a.T), np.hypot(*b.T)
    axis = np.where((la >= lb)[:, None], a, b)
    return axis / np.maximum(np.maximum(la, lb), 1e-6)[:, None], q[:, :4].mean(1), np.maximum(la, lb), np.minimum(la, lb)


def filled(polygon):
    """Which part of the smallest rectangle round an outline it covers."""
    return polygon.area / max(shapely.oriented_envelope(polygon).area, 1)


def legs(polygon):
    """An L, a U or a bent row as straight pieces, parted at its inner corners."""
    if polygon.geom_type != "Polygon" or polygon.area < 200 or filled(polygon) > 0.8:
        return [polygon]
    c = shapely.get_coordinates(shapely.orient_polygons(polygon).exterior)[:-1]
    before, after = c - np.roll(c, 1, 0), np.roll(c, -1, 0) - c
    before, after = (v / np.maximum(np.hypot(*v.T), 1e-6)[:, None] for v in (before, after))
    best = 0.0, None
    for k in np.flatnonzero(before[:, 0] * after[:, 1] - before[:, 1] * after[:, 0] < -0.1):
        for way in (before[k], -after[k], before[k] - after[k]):  # on along either wall, or in between
            line = shapely.LineString([c[k] - way * 0.01, c[k] + way * 500])
            parts = [q for q in shapely.get_parts(shapely.ops.split(polygon, line)) if q.area > 1]
            good = sum(filled(q) * q.area for q in parts) / polygon.area
            if len(parts) > 1 and min(q.area for q in parts) > 60 and good > best[0]:
                best = good, parts
    return [q for part in best[1] for q in legs(part)] if best[1] and best[0] > filled(polygon) + 0.05 else [polygon]


def cut(polygon, unit):
    """A row of townhouses as single houses about `unit` metres wide; what is deep enough for two rows holds two."""
    out = []
    for leg in legs(polygon):
        axis, centre, long, deep = (v[0] for v in boxes(np.array([leg])))
        rows = 2 if deep > TWO_ROWS else 1
        n = max(min(int(round(long / unit)), int(leg.area / rows / 40)), 1)
        if n * rows == 1:
            out.append(leg)
            continue
        side = np.array([-axis[1], axis[0]])
        for k in range(n):
            for j in range(rows):
                a, b = (-0.5 + k / n) * long, (-0.5 + (k + 1) / n) * long
                u, v = (-0.5 + j / rows) * deep - 5 * (j == 0), (-0.5 + (j + 1) / rows) * deep + 5 * (j == rows - 1)
                strip = shapely.Polygon([centre + axis * x + side * y for x, y in ((a, u), (b, u), (b, v), (a, v))])
                parts = [q for q in shapely.get_parts(shapely.intersection(leg, strip)) if q.geom_type == "Polygon" and q.area > 30]
                if parts:
                    out.append(max(parts, key=lambda q: q.area))
    return out or [polygon]


# What the map may call a house. An empty class says nothing.
DWELLINGS = {"", "house", "residential", "detached", "semidetached_house", "terrace", "villa", "bungalow", "farm", "farm_auxiliary", "cabin",
             "static_caravan", "outbuilding", "garage", "garages", "guardhouse", "shed", "hut"}
# Names of homes, and of what is mostly found in villas here; anything else that has a name is a shop, a club, an office ...
LIVED_IN = re.compile(r"\bvilla(?!ge)|\bhouses?\b|town ?house|palace|bungalow|mansion|majlis|\bsuite|estates?\b|cottage|colony|seahorse|"
                      r"consul|embassy|nursery|\bblock\b|\bbuilding \d|\bcamp\b|\bstreet\b|فيلا|بيت|منزل|مجلس", re.I)
NUMBER = re.compile(r"\W*[A-Za-z]{0,3}\W*\d[\d\W]*[A-Za-z]?\W*|\W*[A-Za-z]\W*")


# Among the towers of these districts nobody lives in a villa: Jumeirah Lakes Towers, Dubai Marina, Jumeirah Beach
# Residence, Bluewaters, Downtown, the Financial Centre, Trade Centre, Business Bay, Dubai Creek Harbour, Media City.
NO_VILLAS = ["way/433279682", "relation/11912728", "way/1011430642", "way/1090798761", "relation/18471738", "way/1012362722", "relation/18471719",
             "way/1012135274", "way/1012353010", "relation/15599971"]


def dwelling(kind, name):
    """Whether people may live in a small building, by its mapped class and its name."""
    return (kind or "") in DWELLINGS and (not name or bool(NUMBER.fullmatch(name) or LIVED_IN.search(name)))


def rows_of(g):
    """Number of the row every outline belongs to, and how many neighbours touch it."""
    a, b = shapely.STRtree(g).query(g, predicate="dwithin", distance=0.35)
    area = shapely.area(g)
    ok = (a != b) & (area[a] < 2.2 * area[b]) & (area[b] < 2.2 * area[a])
    a, b = a[ok], b[ok]
    # A shared corner does not make neighbours, a shared wall does.
    touch = shapely.intersection(shapely.buffer(g[a], 0.4), g[b])
    ok = shapely.length(touch) > 9
    a, b = a[ok], b[ok]
    row = np.arange(len(g))
    for _ in range(60):
        low = row.copy()
        np.minimum.at(low, a, row[b])
        if (low == row).all():
            break
        row = low
    return row, np.bincount(a, minlength=len(g))


def settle(built, info, zone, red, book, streets):
    """New list of buildings; houses carry the bytes of their kind.

    `built` holds (outline, base, height, style, colour, look) and `info` for every ordinary building
    a dictionary with its `key`, whether it may be a `home`, whether its height is `known`, and its `fact`.
    Returns the list, the kinds row by row (None: not an ordinary house), and the house that every
    outbuilding belongs to.
    """
    fits = np.array([i in info and info[i]["home"] and b[1] == 0 and b[2] < LOW + 4 and b[3] in (0, 1, 3, 5) for i, b in enumerate(built)])
    pick = np.flatnonzero(fits)
    g = np.array([built[i][0] for i in pick])
    area = shapely.area(g)
    centre = shapely.centroid(g)
    card = book.at(shapely.get_x(centre), shapely.get_y(centre), "houses")
    out, kinds = list(built), [None] * len(built)
    stat = collections.Counter()
    homes = []  # (position in out, card, kind or None, old position)
    for i, c, a in zip(pick, card, area):
        poly, base, h, style, col, look = built[i]
        entry = book.cards[c] if c >= 0 else {}
        kinds_here = entry.get("houses") or []
        ranges = [(k.get("when") or {}).get("area") for k in kinds_here]
        meant = any(r and r[0] <= a <= r[1] for r in ranges)
        # Halls and shops stay what they are, unless the card says that such large outlines are houses.
        if style != HOUSE and not (meant and h < LOW and not info[i]["fact"].get("style") and (style == 3 or a > 330)):
            continue
        # Nor does anybody build three rows of houses back to back.
        if a > 1500 and max(boxes(np.array(legs(shapely.simplify(poly, 0.3))))[3]) > 1.8 * TWO_ROWS:
            continue
        if style != HOUSE and any((k.get("when") or {}).get("area") and k["when"]["area"][0] <= a <= k["when"]["area"][1]
                                  for k in entry.get("halls") or []):
            continue
        if not kinds_here:
            c = book.zones.get(zone[i], book.zones[""])
            kinds_here = book.cards[c]["houses"]
        pieces = [poly]
        if a > 150:
            k = kinds_here[communities.kind_of(kinds_here, a, "any", info[i]["key"])]
            if k.get("unit") and a > 1.5 * k["unit"] * 9:
                pieces = cut(shapely.simplify(poly, 0.3), k["unit"])
                stat["rows cut"] += len(pieces) > 1
        for n, q in enumerate(pieces):
            at = i if n == 0 else len(out)
            if n:
                out.append(None)
                kinds.append(None)
            out[at] = (q, base, h, HOUSE, col, look)
            homes.append((at, c, i, n, len(pieces)))
    if not homes:
        return out, kinds, {}, stat
    g = np.array([out[at][0] for at, *_ in homes])
    area = shapely.area(g)
    row, touching = rows_of(g)
    # --- what is only the outbuilding of a house beside it
    height = np.array([out[at][2] for at, *_ in homes])
    owner = np.full(len(g), -1)
    big = np.flatnonzero(area > 85)
    a, b = shapely.STRtree(g[big]).query(g, predicate="dwithin", distance=14)
    b = big[b]
    gap = shapely.distance(g[a], g[b])
    ok = (a != b) & (area[a] < 0.62 * area[b]) & ((area[a] < HUT) | ((height[a] < 6.2) & (height[b] > height[a] + 1.2) & (gap < 9)))
    a, b, gap = a[ok], b[ok], gap[ok]
    # Nobody keeps his kitchen across the street.
    between = shapely.shortest_line(g[a], g[b])
    apart = np.unique(shapely.STRtree(streets).query(between, predicate="intersects")[0])
    ok = np.ones(len(a), bool)
    ok[apart] = False
    order = np.lexsort((gap[ok], a[ok]))
    a, b = a[ok][order], b[ok][order]
    first = np.unique(a, return_index=True)[1]
    owner[a[first]] = b[first]
    owner[(owner >= 0) & (owner[owner] >= 0)] = -1  # no outbuilding of an outbuilding
    colour, homes_kind, master = {}, {}, {}
    for turn in (0, 1):
        for n, (at, c, i, part, parts) in enumerate(homes):
            hut = owner[n] >= 0 or area[n] < HUT * 0.8
            if hut != bool(turn):
                continue
            q, base, h, _, col, look = out[at]
            entry = book.cards[c]
            plot = entry.get("plot") or {}
            fact = info[i]["fact"]
            known = info[i]["known"]
            key = f"{info[i]['key']}/{part}"
            series = entry.get("series", False)
            if hut:
                n_ = owner[n]
                while n_ >= 0 and owner[n_] >= 0:
                    n_ = owner[n_]
                what, h_, kind = outbuilding(entry, area[n], h, homes_kind.get(n_), key)
                if not fact.get("wall"):
                    col = colour.get(n_, col)
                    if what == "sheet shed":
                        col = communities.rgb(["#c9c1ae", "#b9bbb6", "#d8d2c2"][int(communities.roll("sheet", key) * 3)])
                if not known:
                    h = h_
                kinds[at] = tuple(communities.row_of(kind, {}, False, what))
                if n_ >= 0:
                    master[at] = homes[n_][0]
                stat[what] += 1
            else:
                kinds_here = entry["houses"]
                where = "single" if touching[n] == 0 else "end" if touching[n] == 1 else "middle"
                # One model for a whole row; elsewhere every house has its own turn.
                seed = f"{c}/{row[n]}" if series and touching[n] else key
                tiles = {"pyramid": True, "flat": False}.get(fact.get("crown"), red[i])
                size = area[n] if parts == 1 else shapely.area(shapely.union_all([g[m] for m in range(n - part, n - part + parts)]))
                number = communities.kind_of(kinds_here, size, "any" if parts > 1 else where, seed, tiles)
                kind = kinds_here[number]
                if not fact.get("wall") and kind.get("walls"):
                    tones = [(w, 1) if isinstance(w, str) else tuple(w) for w in kind["walls"]]
                    col = communities.rgb(communities.pick(tones, communities.roll("wall", key)))
                floors = kind.get("floors", 2)
                if not known:
                    roof = kind.get("roof") or {}
                    flat = roof.get("kind", "flat") in ("flat", "mixed", "barrel")
                    h = kind.get("eaves", floors * 3.7) - (roof.get("parapet", 0.8) if flat else 0)
                elif h < 5.2:
                    kind = {**kind, "floors": 1}
                elif floors == 1 and h > 6:
                    kind = {**kind, "floors": int(round(h / 3.6))}
                if kind.get("type", "").startswith("annexe"):
                    what, h, kind = outbuilding(entry, area[n], h, None, key)
                    kinds[at] = tuple(communities.row_of(kind, plot, False, what))
                    stat[what] += 1
                    out[at] = (q, base, h, HOUSE, col, look)
                    continue
                kinds[at] = tuple(communities.row_of(kind, plot, kind.get("series", series), street=entry.get("street")))
                homes_kind[n] = kind
                colour[n] = col
                stat[entry["id"]] += 1
            out[at] = (q, base, h, HOUSE, col, look)
    return out, kinds, master, stat


TYPES = json.loads((Path(__file__).parent / "building-types.json").read_text())


def types(built, info):
    """Schools, mosques, police stations and the like get the colours of their type; no community card touches them.

    `info[i]["typed"]` then holds the type. A builder for a whole body, such as a petrol station with
    its canopy, can start from there: like `flats` and `halls` it would give `kinds[i]` a row of bytes
    of its own, with an unused number in front (see `outlines` in homes/tile.ts for 0 to 3).
    """
    stat = collections.Counter()
    for i, v in info.items():
        name, kind = v.get("name", "").lower(), v.get("kind", "")
        told = [t for t in TYPES if (t["named"] or t["kind"] == kind) and any(re.search(rf"\b{re.escape(w)}\b", name) for w in t["words"])]
        same = [t for t in TYPES if kind and t["kind"] == kind and not t["named"]]
        if not told and not same:
            continue
        t = (told or [communities.pick([(t, 1) for t in same], communities.roll("type", v["key"]))])[0]
        poly, base, h, style, col, look = built[i]
        if style == 4 and t["kind"] != "mosque" or h > 30:
            continue
        v["typed"] = t["id"]
        if not v["fact"].get("wall"):
            col = communities.rgb(communities.pick([tuple(w) for w in t["walls"]], communities.roll("wall", v["key"])))
        built[i] = (poly, base, h, style, col, look)
        stat[t["id"]] += 1
    return stat


def flats(built, info, kinds, book):
    """Blocks of flats get the look of their community; facts about a single building stay.

    Changes `built` and `kinds` in place. A mapped height decides which kind fits. Without one the guess
    of heights.py has less to say, and the kind it leads to moves it towards its own number of storeys.
    What is only the `podium` of towers keeps the look and height of a podium.
    """
    stat = collections.Counter()
    pick = np.array([i for i, v in info.items() if kinds[i] is None and not v.get("typed") and not v.get("podium")
                     and built[i][3] in (1, 2, 5) and built[i][1] == 0 and built[i][2] > 7], int)
    if not len(pick):
        return stat
    g = np.array([built[i][0] for i in pick])
    centre, area = shapely.centroid(g), shapely.area(g)
    card = book.at(shapely.get_x(centre), shapely.get_y(centre), "blocks")
    # One description given to a whole cluster tells less than its card.
    named = lambda fact: (fact.get("name"), fact.get("source"))
    shared = collections.Counter(named(v["fact"]) for v in info.values() if v["fact"].get("look"))
    for i, c, a in zip(pick, card, area):
        fact = info[i]["fact"]
        if shared[named(fact)] > 5:
            fact = {}
        # Whoever looked at this very building knew better.
        if c < 0 or fact.get("look") or fact.get("style"):
            continue
        poly, base, h, style, col, look = built[i]
        entry, known, key = book.cards[c], info[i]["known"], info[i]["key"]
        if style == 5 and h < 11.5:
            continue
        storeys = max(round((h - 1) / 3.4), 1)
        fits = []
        for b in entry["blocks"]:
            low, high, usual = b.get("floors") or (1, 99, storeys)
            r = (b.get("when") or {}).get("area") or (0, 1e9)
            off = max(low - storeys, storeys - high, 0) * (0.4 if known else 0.15)
            far = max(r[0] / max(a, 1), a / max(r[1], 1), 1)
            fits.append((off + (far - 1) * 2, b.get("share") or 1 / len(entry["blocks"]), b, low, high, usual))
        best = min(f[0] for f in fits)
        near = [f for f in fits if f[0] <= best + 0.01]
        if best > 2.4:  # nothing on this card is like that
            continue
        block, low, high, usual = communities.pick([(f[2:], f[1]) for f in near], communities.roll("block", key))
        if not known:
            # Halfway between guess and card came closest to 4,500 mapped blocks. A wide low
            # block never becomes a tower: such an outline is mostly a podium or a hall.
            n = round(min(max((storeys * usual) ** 0.5, low), high))
            most = 1.4 if a > 3500 else 9 if info[i]["cls"] == "apartments" else 1.8
            h = min(max(n * 3.35 + 1.4, 0.7 * h), most * h, info[i]["most"])
        tones = [(w, 1) if isinstance(w, str) else tuple(w) for w in block.get("walls") or []]
        if tones and not fact.get("wall"):
            col = communities.rgb(communities.pick(tones, communities.roll("wall", key)))
        win = block.get("windows") or {}
        crown = block.get("crown") if block.get("crown") in facts.CROWNS else "flat"
        face = block.get("look", "auto")
        if face == "strips" and block.get("strips"):
            face = "punched"  # that pattern brings greys of its own
        style = 2 if face in ("curtain", "fins", "mesh") else 1
        code = facts.code(dict(look=face, glass=win.get("glass", "clear"), crown=crown, podium=int(block.get("podium") or 0), trim=block.get("trim")), {})
        # A crown or podium somebody saw on this building stays.
        code = (code[0], code[1], (look[2] % 16 if fact.get("crown") else code[2] % 16) + (look[2] // 16 if fact.get("podium") else code[2] // 16) * 16, look[3])
        built[i] = (poly, base, h, style, col, code)
        kinds[i] = tuple(communities.block_of(block))
        stat[entry["id"]] += 1
    return stat


def halls(built, info, kinds, book):
    """Halls and workshops, in the same way as `flats`."""
    stat = collections.Counter()
    pick = np.array([i for i, v in info.items() if kinds[i] is None and not v.get("typed") and built[i][3] == 3 and built[i][1] == 0
                     and (built[i][2] < 30 or not v["known"])], int)
    if not len(pick):
        return stat
    g = np.array([built[i][0] for i in pick])
    centre, area = shapely.centroid(g), shapely.area(g)
    card = book.at(shapely.get_x(centre), shapely.get_y(centre), "halls")
    for i, c, a in zip(pick, card, area):
        if info[i]["fact"].get("look"):
            continue
        entry = book.cards[c] if c >= 0 else book.cards[book.zones["shed"]]
        poly, base, h, style, col, look = built[i]
        key = info[i]["key"]
        # A card that tells of one kind without its share leaves room for the usual ones.
        kinds_ = entry["halls"]
        if len(kinds_) == 1 and "share" not in kinds_[0] and communities.roll("mix", key) < 0.5:
            kinds_ = book.cards[book.zones["shed"]]["halls"]
        hall = kinds_[communities.kind_of(kinds_, a, "any", key)]
        if a < 420 and hall.get("office", "none") != "none":
            hall = {**hall, "office": "none"}
        tones = hall.get("colour") or []
        tones = [(tones, 1)] if isinstance(tones, str) else [(w, 1) if isinstance(w, str) else tuple(w) for w in tones]
        if tones and not info[i]["fact"].get("wall"):
            # Sun and dust leave no two halls the same.
            worn = 0.9 + 0.2 * communities.roll("worn", key)
            col = [min(int(v * worn), 255) for v in communities.rgb(communities.pick(tones, communities.roll("wall", key)))]
        if not info[i]["known"]:
            # Stores and guard rooms are lower than their card says, hangars and cooling plants higher.
            usual = min(hall.get("eaves", h), max(a**0.5 * 0.55, 3))
            h = min(max(usual, 0.6 * h), 1.6 * h, max(a**0.5 * 0.7, 6), info[i]["most"])
        built[i] = (poly, base, h, style, col, (0, 0, 0, look[3]))
        kinds[i] = tuple(communities.hall_of(hall))
        stat[entry["id"]] += 1
    return stat


def outbuilding(card, area, high, house, key):
    """What a small building on a plot is, how high, and how it looks.

    Shares after the notes of December 2026: a third are roofs over cars, half are rooms, a tenth gate and meter rooms.
    """
    r = communities.roll("hut", key)
    farm = "farm" in (house or {}).get("type", "") or any("shed" in k.get("type", "") for k in card.get("houses") or [])
    tiles = (house or {}).get("roof", {})
    hat = tiles if tiles.get("kind", "flat") != "flat" else dict(kind="hip", cover="roman tile", colour="#b26a48", pitch=24)
    plain = dict(floors=1, roof=dict(kind="flat", parapet=0.4, coping="plain"), entrance="plain door", door="#6a4a30",
                 windows=dict(shape="square", frame="#e4dfd2", wall_share=0.08))
    if farm and r < 0.45:
        return "sheet shed", 3.0, plain
    if area < 16:
        proud = communities.roll("hat", key) < (0.75 if tiles.get("kind", "flat") != "flat" else 0.2)
        return "gate room", 2.9, dict(plain, roof=dict(hat, kind="hip", overhang=0.35)) if proud else plain
    if area < 95 and r < 0.36:
        return "car roof", 2.8, dict(plain, roof=dict(kind="flat", colour=["#d9cdb2", "#e9e6dc", "#8a6f55", "#c9b48c"][int(r * 1000) % 4]))
    if area > 88 or area > 60 and r > 0.8:
        same = {k: house[k] for k in ("windows", "second", "door") if house and k in house}
        grand = dict(plain, **same, entrance="arched porch")
        if communities.roll("hat", key) < 0.3:
            grand["roof"] = dict(hat, kind="hip", overhang=0.45)
        return "majlis", 4.3, grand
    if communities.roll("edge", key) < 0.18:
        plain["roof"] = dict(hat, kind="tiled edge", overhang=0.35)
    return "rooms", 3.0 + 0.6 * communities.roll("high", key), plain


def redness(x, y, bands):
    """Red divided by blue of the ground at some points, from the satellite picture."""
    u = ((x - X0) / 8).astype(int).clip(0, NX * 1000 - 1)
    v = ((Y0 + NY * BLOCK - y) / 8).astype(int).clip(0, NY * 1000 - 1)
    b04, _, b02 = bands
    return b04[v, u].astype(float) / np.maximum(b02[v, u].astype(float), 1)


def roofs(g, bands):
    """True where the satellite sees tiles, False for a pale roof, None where it cannot tell."""
    c = shapely.centroid(g)
    ratio = redness(shapely.get_x(c), shapely.get_y(c), bands)
    big = shapely.area(g) > 110  # smaller roofs are lost in a pixel of eight metres
    return [None if not b or RED[1] <= r <= RED[0] else bool(r > RED[0]) for r, b in zip(ratio, big)]


# --- gardens ------------------------------------------------------------------------------------------
REACH = 16.0  # metres: plots are rarely deeper than this beyond the house


def gardens(g, kinds, high, front, streets, paths, walls, master):
    """Distance from the four sides of a house's rectangle to its garden walls, in quarter metres.

    The first side looks to the street, then clockwise on the map. 0 means that no wall belongs there.
    """
    # Metres from a centre line to the nearest garden wall: a pavement beside streets, a step beside paths.
    line = np.concatenate([streets[0], paths[0]])
    clear = np.concatenate([streets[1] / 2 + 2.4, paths[1] / 2 + 0.35])
    closest = np.concatenate([streets[1] / 2 + 1.2, paths[1] / 2 + 0.3])
    n = len(g)
    out = np.zeros((n, 4), int)
    row = np.array([k is not None and k[0] == 0 for k in kinds])
    home = np.flatnonzero(row & (high < LOW + 2))
    if not len(home):
        return out
    q = shapely.get_coordinates(shapely.oriented_envelope(g[home])).reshape(-1, 5, 2)[:, :4]
    centre = q.mean(1)
    e1, e2 = q[:, 1] - q[:, 0], q[:, 2] - q[:, 1]
    l1, l2 = np.hypot(*e1.T), np.hypot(*e2.T)
    d1, d2 = e1 / l1[:, None], e2 / l2[:, None]
    # `front` counts clockwise from east with z to the south, in 1 / 254 turns after a 1.
    turn = (front[home] - 1) / 254 * 2 * np.pi
    street = np.column_stack([np.cos(turn), -np.sin(turn)])
    ways = np.stack([d1, d2, -d1, -d2], 1)
    half = np.column_stack([l1, l2, l1, l2]) / 2
    face = np.einsum("nkd,nd->nk", ways, street).argmax(1)
    take = np.arange(len(home))
    order = (face[:, None] + np.array([0, 1, 2, 3])) % 4
    ways, half = ways[take[:, None], order], half[take[:, None], order]
    # Clockwise seen from above: east, south, west, north.
    flip = (ways[:, 0, 0] * ways[:, 1, 1] - ways[:, 0, 1] * ways[:, 1, 0]) > 0
    ways[flip], half[flip] = ways[flip][:, [0, 3, 2, 1]], half[flip][:, [0, 3, 2, 1]]
    solid = np.flatnonzero(high > 2.2)
    hut = np.array([k is not None and k[0] == 1 for k in kinds])
    main = solid[~hut[solid]]
    tree, roads = shapely.STRtree(g[main]), shapely.STRtree(line)
    gap, kerb = np.full((len(home), 4), 99.0), np.full((len(home), 4), 99.0)
    room = np.full((len(home), 4), 9.0)
    room[:, 0] = REACH
    room[:, 2] = 11.0
    for k in range(4):
        side = ways[:, (k + 1) % 4]
        a = centre + ways[:, k] * (half[:, k] + 0.05)[:, None]
        w = np.maximum(half[:, (k + 1) % 4] - 0.6, 1)
        b = a + ways[:, k] * REACH
        p = np.stack([a - side * w[:, None], a + side * w[:, None], b + side * w[:, None], b - side * w[:, None]], 1)
        beam = shapely.polygons(p)
        edge = shapely.linestrings(np.stack([p[:, 0], p[:, 1]], 1))
        i, j = tree.query(beam, predicate="intersects")
        ok = main[j] != home[i]
        i, j = i[ok], main[j[ok]]
        # Halfway to the next house; a house right at the wall leaves no room at all.
        near = shapely.distance(edge[i], shapely.intersection(g[j], beam[i]))
        np.minimum.at(room[:, k], i, near / 2 - 0.12)
        np.minimum.at(gap[:, k], i, near)
        i, j = roads.query(beam, predicate="intersects")
        near = shapely.distance(edge[i], shapely.intersection(line[j], beam[i]))
        np.minimum.at(room[:, k], i, near - clear[j])
        np.minimum.at(kerb[:, k], i, near - closest[j])
    # Before private villas lies a paved verge deep enough for parked cars.
    private = np.array([kinds[k][29] % 16 == 2 for k in home])
    room[:, 0] = np.where(private & (room[:, 0] > 4.2), room[:, 0] - 1.9, room[:, 0])
    # Rooms and garages stand in the line of the wall: it moves out to their backs.
    place = {k: n for n, k in enumerate(home.tolist())}
    pairs = np.array([(k, place[m]) for k, m in master.items() if m in place], int).reshape(-1, 2)
    if len(pairs):
        i, j = pairs[:, 0], pairs[:, 1]
        c = shapely.get_coordinates(shapely.oriented_envelope(g[i])).reshape(-1, 5, 2)[:, :4] - centre[j][:, None]
        for k in range(4):
            far = np.einsum("nqd,nd->nq", c, ways[j, k]) - half[j, k][:, None]
            side = np.einsum("nqd,nd->nq", c, ways[j, (k + 1) % 4])
            a, b = room[j, (k + 1) % 4] + half[j, (k + 1) % 4], room[j, (k + 3) % 4] + half[j, (k + 3) % 4]
            ok = (room[j, k] > 0) & (far.max(1) > room[j, k]) & (far.min(1) < room[j, k] + 2.5) & (far.max(1) < room[j, k] + 6)
            ok &= (side.max(1) > -b) & (side.min(1) < a)
            np.maximum.at(room[:, k], j[ok], far.max(1)[ok])
    # Where the pavement is narrow the wall stands right behind it, and where a
    # house stands at the street itself the wall carries on in line with it.
    # Only a neighbour's wall that touches this one makes another needless.
    room = np.where(room < 0.6, np.minimum(kerb, np.where(gap < 90, gap / 2 - 0.12, 99)), room)
    room = np.where(gap > 0.15, np.maximum(room, 0.05), 0)
    drawn = shapely.STRtree(walls)
    # --- walls must keep off pavements and other houses all the way to their corners
    out_, right = ways[:, 0], ways[:, 1]
    owner, wall = np.repeat(np.arange(len(home)), 4), np.tile(np.arange(4), len(home))
    look = np.arange(len(owner))  # gardens only shrink: a wall that stood well once does so for good
    for turn in range(9):
        r = half + room
        corner = [centre + out_ * r[:, :1] + right * r[:, 1:2], centre - out_ * r[:, 2:3] + right * r[:, 1:2],
                  centre - out_ * r[:, 2:3] - right * r[:, 3:4], centre + out_ * r[:, :1] - right * r[:, 3:4]]
        # Side 0 runs from the last corner to the first, side 1 from the first to the second and so on.
        ends = np.stack([np.stack([corner[k - 1], corner[k]], 1) for k in range(4)], 1).reshape(-1, 2, 2)
        side = shapely.linestrings(ends)
        real = room[owner, wall] > 0
        bad = np.zeros(len(side), bool)
        i, j = roads.query(side[look], predicate="dwithin", distance=14)
        i = look[i]
        # Where a house stands on the pavement itself, its wall may do so too.
        self_ = shapely.distance(g[home[owner[i]]], line[j]) - 0.35
        bad[i[shapely.distance(side[i], line[j]) < np.maximum(np.minimum(closest[j], self_), closest[j] - 1)]] = True
        # Nor may it cut through the garden of a neighbour.
        plot = shapely.buffer(shapely.polygons(np.stack(corner, 1)), -0.5, join_style="mitre")
        i, j = shapely.STRtree(plot).query(side[look], predicate="intersects")
        i = look[i]
        bad[i[j != owner[i]]] = True
        # The parts of a wall inside other buildings are left out by the game.
        bad &= real
        look = np.flatnonzero(bad)
        if turn == 0:
            # Walls that are mapped already stand where they were mapped.
            i, j = drawn.query(side, predicate="dwithin", distance=1.6)
            done = np.zeros(len(side))
            np.add.at(done, i, shapely.length(shapely.intersection(shapely.buffer(side[i], 1.7), walls[j])))
            mapped = done > 0.5 * shapely.length(side)
        if not bad.any():
            break
        # A bent street cuts off a corner: move in, and give up in the end.
        now = room[owner[bad], wall[bad]]
        room[owner[bad], wall[bad]] = 0 if turn == 8 else np.where(now > 0.3, now * 0.72, 0.05)
    # Still in a bent street: in line with the house, and the game leaves out what lies on the asphalt.
    given_up = (room == 0) & (gap > 0.15)
    room[given_up] = 0.05
    room[owner[mapped], wall[mapped]] = 0
    # Rounded down: rounding up would close the gap between two garden walls.
    out[home] = np.where(room > 0, np.floor(room * 4 + 0.001).clip(1, 255), 0)
    return out
