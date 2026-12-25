"""Hand-checked facts about real buildings, collected per area in facts/*.json.

Each file is {"area": ..., "buildings": [...]}. A building is found by the first
eight characters of its Overture id. Everything but "id" and "name" is optional;
leave out what is not known rather than guessing:

  floors, height   storeys above ground and metres to the main roof
  style            one of STYLES below, when the mapped type is wrong
  look             facade pattern, one of LOOKS
  wall, trim       "#rrggbb" of the main and the accent material, in daylight
  glass            one of GLASS
  base             metres above ground where the outline starts, for raised volumes
  crown            top of the building, one of CROWNS
  podium           storeys of a wider or different base that belongs to it
  sign             the name of the building, on the wall over its entrance
  front            the shops along one wall: {"from": [lat, lon], "to": [lat, lon],
                   "boards": [[metres from the start, width, trade of signs.py, words]]}
  remove           true for outlines that do not exist
  add              true for a building missing from the map; needs lat, lon,
                   width, depth (metres) and angle (degrees clockwise from north
                   of the width axis)
  source           where the facts come from
"""
import json
from pathlib import Path

import numpy as np
import shapely

from common import PROJ

STYLES = ["villa", "apartment", "glass", "industrial", "mosque", "commercial", "canopy", "deck", "rock", "metal",
          "civic", "greenhouse", "gold", "khalifa", "louvre", "mall"]
LOOKS = ["auto", "punched", "ribbon", "curtain", "grid", "fins", "balcony_bands", "balcony_stacks", "balcony_corners",
         "panels", "arabic", "strips", "arcade", "parking", "warehouse", "school", "brick", "mesh",
         "mall", "mosque", "greenhouse", "plain", "khalifa", "louvre", "gold", "metal", "rock", "patchwork"]
GLASS = ["auto", "clear", "blue", "green", "teal", "bronze", "gold", "silver", "black"]
CROWNS = ["auto", "flat", "stepped", "spire", "slope", "dome", "crescent", "frame", "pyramid", "disc"]
TRIMS = ["auto", "#f2f0ea", "#c9c4b8", "#8f9296", "#4b4e52", "#1f2224", "#b98a55", "#8a4b32", "#d8b15a", "#3b6ea5",
         "#2f7f6f", "#c8402e", "#e39a3b", "#6d5a48", "#dcd0b4", "#a7b3bb"]
PLAIN = (0, 0, 0, 0)
KINDS = ["", "hotel", "office", "school", "hospital", "mall", "mosque", "dormitory", "fuel", "supermarket"]


def rgb(v):
    return [int(v[i:i + 2], 16) for i in (1, 3, 5)]


def code(b, row):
    """Four bytes: look, glass + trim, crown + podium storeys, kind of use."""
    trim = 0
    if b.get("trim"):
        want = np.array(rgb(b["trim"]), float)
        trim = 1 + int(np.argmin([np.square(np.array(rgb(t)) - want).sum() for t in TRIMS[1:]]))
    kind = row.get("kind") or row.get("class") or ""
    return (LOOKS.index(b.get("look", "auto")), GLASS.index(b.get("glass", "auto")) + trim * 16,
            CROWNS.index(b.get("crown", "auto")) + min(b.get("podium", 0), 15) * 16,
            KINDS.index(kind) if kind in KINDS else 0)


def read(folder):
    """Facts by the first eight characters of an id, and the buildings to add."""
    look, added, places = {}, [], {}
    for path in sorted(Path(folder).glob("*.json")):
        for b in json.loads(path.read_text())["buildings"]:
            b = {k: v for k, v in b.items() if v not in (None, "")}
            name = f"{path.name}: {b.get('name')}"
            for key, allowed in (("style", STYLES), ("look", LOOKS), ("glass", GLASS), ("crown", CROWNS)):
                assert b.get(key, allowed[0]) in allowed, f"{name}: {key} {b[key]}"
            if "wall" in b:
                b["wall"] = rgb(b["wall"])
            if not b.get("height") and b.get("floors"):
                b["height"] = b["floors"] * (3.9 if b.get("style") == "glass" else 3.4) + 2
            if b.get("add"):
                # Two of the same size would share all their walls and flicker.
                place = b["lat"], b["lon"]
                assert place not in places, f"{name} is added where {places[place]} stands already"
                places[place] = name
                x, y = PROJ(b["lon"], b["lat"])
                a = -np.radians(b.get("angle", 90) - 90)
                c, s = np.cos(a), np.sin(a)
                b["outline"] = shapely.Polygon([(x + u * c - v * s, y + u * s + v * c) for u, v in
                                                (np.array([(-1, -1), (1, -1), (1, 1), (-1, 1)]) * (b["width"] / 2, b["depth"] / 2))])
                added.append(b)
            else:
                assert b["id"][:8] not in look, f"{name}: {b['id'][:8]} is listed twice"
                look[b["id"][:8]] = b
    return look, added


LOOK, ADDED = read(Path(__file__).parent / "facts")
