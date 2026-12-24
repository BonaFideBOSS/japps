"""Plausible facades for buildings nobody has described yet.

Known facts always win (see facts.py). Everything else gets a look, glass,
accent and wall colour that is common for its kind, height and part of town:
beige blocks with balconies in old Deira, glass and metal panels in the Marina,
white villas along Jumeirah, sheds in Al Quoz. Buildings of one size in one
quarter share a design, because estates are built in series.
"""
import json
import re
import zlib

import numpy as np

import facts
from common import PROJ, PUBLIC, english, load, project

import shapely

L = {n: i for i, n in enumerate(facts.LOOKS)}
G = {n: i for i, n in enumerate(facts.GLASS)}
C = {n: i for i, n in enumerate(facts.CROWNS)}
ZONES = [
    ("oldtown", r"Al Fahidi|Shindagha|Souk Al Kabeer|Madinat Jumeirah"),
    ("cluster", r"Cluster|International City|Warsan 1|Central District|Forbidden"),
    ("garden", r"Discovery Gardens|The Gardens|Al Khail Gate|Layan Community"),
    ("old", r"Deira|Bur Dubai|Karama|Rigga|Naif|Al Ras$|Satwa|Raffa|Mankhool|Muraqqabat|Nahda|Qusais$|Hor Al Anz|Muteena|"
            r"Abu Hail|Oud Metha|Umm Hurair|Jafiliya|Hudaiba|Mamzar|Baraha|Murar|Sabkha|Dhagaya|Ayal Nasir|Khabisi|"
            r"Hamriya|Twar|Garhoud|Port Saeed|Waheda|Bateen|Mina Bazaar|Muhaisnah 4|Bada|Corniche Deira"),
    ("tower", r"Marina|Lakes Towers|JLT|Business Bay|Downtown|Burj|Financial|Trade Centre|Internet City|Media City|"
              r"Barsha Heights|Emaar|Opera|Festival|Culture Village|Sheikh Zayed|Creek|Island District|Maritime|Knowledge"),
    ("palm", r"Palm|Bluewaters|Jumeirah Bay|Nakhlat"),
    ("shed", r"Industrial|Qusais Ind|Techno Park|Investment|Free Zone|Ramool|Jebel Ali Port|Hamriya Port"),
    ("estate", r"Springs|Meadows|Lakes$|Ranches|Mira|Mudon|Reem|Maple|Sidra|Villas?\b|Village(?! Circle| Triangle)|Serena|"
               r"Damac Hills|Greens?|Al Waha|Al Furjan|Jumeirah Park|Jumeirah Islands|Alvorada|Palmera|Saheel|Savannah|"
               r"Hattan|Urbana|Casa|Rahat|Mirdif|Desert Spring|Semmer|Remah|Lila|Rasha|Rukan|Avena|Talia|Nara"),
    ("villa", r"Jumeirah [123]$|Umm Suqeim|Al Wasl$|Safa|Manara|Umm Al Sheif|Barsha [23]|Mizhar|Khawaneej|Warqa|Rashidiya|"
              r"Nadd? |Nadd|Oud Al Muteena|Athbah|Quoz [134]$|Barsha South [123]|Sufouh"),
]
# Clay and cream walls of the old town, silver and white of the new one.
WALLS = {
    "old": ["ded0b8", "e6dcc8", "d2bf9f", "ece7da", "c9b596", "e0cdb0", "d9d3c6", "c8b9a6", "e9dfcd", "bfae98"],
    "mid": ["ebe6dc", "e2d8c6", "d7cbb6", "f0ede6", "cfc6b8", "dcd8d0", "c4b8a6", "e6dccb"],
    "tower": ["dcdddb", "e6e3dc", "cfcac0", "c3c6c7", "b7b3aa", "e9e7e2", "a9a79f", "d8cdb9"],
    "villa": ["ece4d4", "e6d9c1", "f1ece1", "dccbad", "d6c4a4", "efe3cd", "e3d3b8", "f3f0ea"],
    "estate": ["dcc6a2", "e2d0b0", "d3b88f", "e6d9c0", "cfb490", "d9c7ab"],
    "frond": ["ead9b8", "e8dcc0", "efe0bf", "e3cf9f"],
    "clay": ["c9a878", "d2b58a", "c49f6e", "dabf97"],
    "garden": ["d9b98c", "e2cba5", "cf9f74", "e6d5b4", "c98f6a", "dcc9a0"],
    "shed": ["d6d3cb", "c5c6c2", "ddd8cb", "b9c2c8", "cfc6b4", "e2e0da", "a8b4bc"],
    "glass": ["6d7f88", "7b8c92", "5f7078", "8b9496", "6b7d7a", "7e7a72", "99a0a2"],
}
WALLS = {k: [facts.rgb("#" + c) for c in v] for k, v in WALLS.items()}
JBR = shapely.Polygon(project(shapely.points([[55.1265, 25.0690], [55.1310, 25.0672], [55.1425, 25.0800], [55.1380, 25.0826]])))
OLD_TOWN = shapely.Polygon(project(shapely.points([[55.2735, 25.1935], [55.2738, 25.1895], [55.2800, 25.1880], [55.2820, 25.1925], [55.2770, 25.1950]])))


class Town:
    """Quarter of every point, from the nearest named district."""

    def __init__(self, x, y):
        rows = json.load(open(PUBLIC / "map.json"))["districts"]
        names = [r[0] for r in rows]
        zone = [next((z for z, e in ZONES if re.search(e, n)), "") for n in names]
        slack = np.array([1100, 450, 0, 500])[[r[3] for r in rows]]
        at = np.array([[r[1], r[2]] for r in rows], float)
        near = np.concatenate([np.argmin(np.hypot(x[i:i + 20000, None] - at[:, 0], y[i:i + 20000, None] - at[:, 1]) + slack, 1)
                               for i in range(0, len(x), 20000)])
        self.name = [names[k] for k in near]
        self.zone = [zone[k] for k in near]
        p = shapely.points(x, y)
        rows, shapes = load("land_use", ["names", "geometry"])
        fronds = shapely.union_all([q for r, q in zip(rows, shapes) if re.search(r"Frond [A-P]|Canal Cove", english(r["names"]))])
        for shape, z in ((JBR, "jbr"), (OLD_TOWN, "oldtown"), (fronds, "frond")):
            shapely.prepare(shape)
            for k in np.flatnonzero(shapely.contains(shape, p)):
                self.zone[k] = z


def pick(r, options):
    """One of [(name, weight), ...] for r in [0, 1)."""
    r *= sum(w for _, w in options)
    for name, w in options:
        r -= w
        if r < 0:
            return name
    return options[0][0]


def guess(known, style, h, area, zone, name, key, kind, use):
    """Look, glass, crown, podium, trim index and wall colour, without the parts that are known."""
    # Similar blocks of an estate match; elsewhere every owner chose for himself.
    series = zone in ("estate", "cluster", "garden", "jbr") or (h > 20 and zone not in ("old", "tower"))
    seed = f"{name}{round(area / 40)}{round(h / 5)}" if series else str(key)
    rs = [zlib.crc32(f"{seed}/{i}".encode()) / 2**32 for i in range(8)]
    walls, glass, trim, crown, podium, look = None, "clear", 0, "flat", 0, "punched"
    if zone == "oldtown" and h < 30 and style in (0, 10):
        look, walls, trim = "arabic", "clay", 13
    elif zone == "frond" and style == 0:  # cream villas under tiled hips, one in seven modern and white
        if rs[0] < 0.85:
            look, walls, trim, crown = "arabic", "frond", 14, "pyramid"
        else:
            look, walls, trim, glass = "ribbon", "villa", 1, "black" if rs[1] < 0.5 else "green"
    elif style == 0:  # villas
        look = "arabic" if rs[0] < (.45 if zone == "estate" else .22) else "punched"
        walls = "estate" if zone == "estate" else "villa"
        trim = [0, 0, 6, 13, 4, 14][int(rs[1] * 6)]
    elif style == 1:
        glass = pick(rs[1], [("clear", 5), ("blue", 2), ("green", 2), ("black", 1), ("bronze", 1)])
        if zone == "oldtown":
            look, walls, glass, trim = "arabic", "clay", "clear", 13
        elif zone == "jbr":
            look, walls, glass, trim = "balcony_corners" if rs[0] < .5 else "balcony_stacks", "garden", "green", 14
        elif zone == "garden":
            look, walls, trim = "balcony_corners", "garden", 14
        elif zone == "cluster":
            look, walls, trim = pick(rs[0], [("punched", 5), ("balcony_corners", 3), ("grid", 2)]), "garden", 1
        elif zone == "old":
            look = pick(rs[0], [("balcony_stacks", 4), ("balcony_corners", 3), ("punched", 4), ("grid", 1), ("ribbon", 1),
                                ("balcony_bands", 1.5), ("panels", .6 if h > 18 else 0), ("arabic", .5)])
            walls = "old"
            trim = [0, 13, 4, 6, 7, 1, 3, 10][int(rs[2] * 8)]
        elif h > 60:
            look = pick(rs[0], [("balcony_stacks", 5), ("balcony_bands", 2), ("panels", 2), ("grid", 1.5), ("balcony_corners", 2.5), ("ribbon", .8)])
            walls = "tower"
            glass = pick(rs[1], [("blue", 5), ("green", 3), ("clear", 2), ("silver", 1), ("black", 1)])
            trim = [1, 3, 4, 15, 6, 1][int(rs[2] * 6)]
        else:
            look = pick(rs[0], [("balcony_stacks", 5), ("balcony_corners", 3), ("balcony_bands", 2), ("grid", 1), ("panels", 1), ("strips", .3), ("punched", 1.4)])
            walls = "mid"
            trim = [1, 13, 3, 4, 6, 9, 14, 7][int(rs[2] * 8)]
        if kind == "hotel" and look.startswith("balcony") and rs[4] < .5:
            look = pick(rs[5], [("panels", 2), ("strips", 1), ("ribbon", 1), ("grid", 1)])
        podium = 0 if h < 32 or area < 500 else int(1 + rs[3] * 3) if h < 70 else int(2 + rs[3] * 4)
    elif style == 2:
        look = pick(rs[0], [("curtain", 5), ("fins", 2), ("panels", 1.3), ("ribbon", 1), ("grid", 1)])
        glass = pick(rs[1], [("blue", 6), ("green", 2), ("silver", 2), ("teal", 1), ("bronze", .5), ("black", 1), ("clear", 1)])
        walls = "glass" if look in ("curtain", "fins") else "tower"
        trim = [3, 4, 1, 15, 5][int(rs[2] * 5)]
        podium = 0 if h < 40 or area < 600 else int(1 + rs[3] * 4)
        if h > 120:
            crown = pick(rs[4], [("flat", 5), ("stepped", 2), ("frame", 1), ("slope", 1), ("spire", 1)])
        elif h > 50 and rs[4] < .2:
            crown = "stepped"
    elif style == 3:
        look, walls, trim = "warehouse", "shed", [9, 3, 4, 12, 10, 11, 3, 0][int(rs[2] * 8)]
    elif style == 5:
        look = pick(rs[0], [("panels", 3), ("ribbon", 2), ("curtain", 2), ("punched", 2), ("arcade", 1)])
        glass = pick(rs[1], [("blue", 3), ("clear", 3), ("green", 1), ("black", 1)])
        walls = "clay" if zone == "oldtown" else "mid"
        if zone == "oldtown":
            look = "arabic"
        trim = [1, 3, 4, 11, 9, 6][int(rs[2] * 6)]
    elif style == 10:
        look, walls = ("school" if kind == "school" or use in ("school", "university", "college") else
                       pick(rs[0], [("panels", 2), ("ribbon", 2), ("punched", 2)])), "mid"
        glass = "blue" if rs[1] < .4 else "clear"
        trim = [9, 13, 11, 12, 10, 3][int(rs[2] * 6)]
    want = dict(look=look, glass=glass, crown=crown, podium=podium, trim=trim)
    return want, walls and WALLS[walls][int(rs[6] * len(WALLS[walls]))]


def complete(code, known, style, h, area, zone, name, key, use):
    """Fill the gaps of facts.code(); returns the four bytes and a wall colour or None."""
    look, gt, cp, kind = code
    glass, trim, crown, podium = gt % 16, gt // 16, cp % 16, cp // 16
    if style not in (0, 1, 2, 3, 5, 10):
        return code, None
    want, wall = guess(known, style, h, area, zone, name, key, facts.KINDS[kind], use)
    if not known.get("podium") and known:
        want["podium"] = 0  # a described building keeps its mapped shape
        want["crown"] = "flat"
    if known.get("look") in ("curtain", "fins") and not glass:
        want["glass"] = "blue"
    return (look or L[want["look"]], (glass or G[want["glass"]]) + (trim or want["trim"]) * 16,
            (crown or C[want["crown"]]) + (podium or want["podium"]) * 16, kind), wall
