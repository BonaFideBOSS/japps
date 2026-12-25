"""How the ordinary buildings of a community look, collected per region in communities/*.json.

Each file is a list of cards. A card names areas by OpenStreetMap id (see areas.py) or gives a "ring"
of [lat, lon], and describes the kinds of houses, blocks of flats and halls that stand there, their
garden walls and gates. The smallest area around a building wins; facts about a single building
(facts.py) win over cards; what a card leaves out is guessed. A card with a "zone" of looks.py
instead of an area is the guess for houses that no other card covers. `python communities.py [FOLDER]`
checks every word and lists all mistakes of all files at once.
"""
import json
import re
import sys
import zlib
from pathlib import Path

import numpy as np
import shapely

import facts
from common import PROJ

HERE = Path(__file__).parent / "communities"

# Words in the order of src/features/games/dubai-drive/homes/style.ts; a test compares the lists.
ROOFS = ["flat", "hip", "gable", "mansard", "barrel", "mixed", "tiled edge"]
COVERS = ["none", "roman tile", "flat tile", "shingle"]
COPINGS = ["plain", "cornice", "stepped", "merlons", "balusters", "pierced"]
SHAPES = ["square", "tall", "wide", "arched", "strip", "slit", "full height"]
SURROUNDS = ["none", "band", "arch", "shutters", "hood", "stone frame"]
SECONDS = ["none", "ground floor", "tower part", "recess", "frame", "band"]
MATERIALS = ["plaster", "stone", "wood", "brick", "metal"]
ENTRANCES = ["plain door", "porch with two columns", "arched porch", "double-height portico", "canopy", "recess"]
BALCONIES = ["none", "solid", "balusters", "steel rail", "glass", "loggia", "terrace over ground floor"]
GARAGES = ["none", "open bay", "double door", "carport on posts", "pergola"]
EXTRAS = ["wind tower", "corner tower", "pergola on the roof", "chimney", "dome", "roof room", "external stair", "portal",
          "pediment", "bow window", "stair window"]
THINGS = ["water tank", "ac units", "satellite dish", "solar water heater"]
OPENINGS = ["flat", "segmental arch", "round arch", "pointed arch"]
FRONT_ROOFS = ["flat", "tiled", "slats", "balcony"]
WALLS = ["none", "low wall", "high wall", "wall with railing", "hedge", "railing"]
TOPS = ["plain", "railing", "lamps on posts"]
CAPS = ["plain", "tiles", "lamps"]
GATES = ["none", "steel sheet", "cast ornament", "wood look", "open"]
SHADES = ["none", "fabric roof in the plot", "fabric roof on the pavement", "steel roof"]
FRONTS = ["lawn", "paved", "gravel", "planting", "sand"]
# What stands on a plot besides the house.
HUTS = ["none", "rooms", "car roof", "majlis", "gate room", "sheet shed"]
GLASS = facts.GLASS
PATTERNS = ["herringbone", "bond", "slabs"]
# Tones of paving blocks in the order of PAVER_TONES in homes/style.ts.
PAVERS = ["#bfa394", "#a8786c", "#c39a8c", "#cfc6b8", "#a9a29a", "#c9b9a6", "#8f9092", "#8f6458", "#d6bfae", "#b78f86", "#a3857a",
          "#a5605a", "#c3a493", "#877d7b"]
ROW = 60


class Bad(Exception):
    pass


# --- the format --------------------------------------------------------------------------------
def word(*options):
    def test(v):
        if v not in options:
            raise Bad(f"{v!r} is none of {', '.join(options)}")
    return test


def number(low, high):
    def test(v):
        if isinstance(v, bool) or not isinstance(v, (int, float)) or not low <= v <= high:
            raise Bad(f"{v!r} is not a number from {low} to {high}")
    return test


def colour(v):
    if not isinstance(v, str) or not re.fullmatch(r"#[0-9a-fA-F]{6}", v):
        raise Bad(f"{v!r} is not a colour like #e3cfae")


def text(v):
    if not isinstance(v, str):
        raise Bad(f"{v!r} is not a text")


def yes(v):
    if not isinstance(v, bool):
        raise Bad(f"{v!r} is not true or false")


def span(low, high):
    def test(v):
        if not isinstance(v, list) or len(v) != 2:
            raise Bad(f"{v!r} is not [from, to]")
        for x in v:
            number(low, high)(x)
        if v[0] > v[1]:
            raise Bad(f"{v!r} runs backwards")
    return test


def many(inner):
    def test(v):
        if not isinstance(v, list):
            raise Bad(f"{v!r} is not a list")
        for x in v:
            inner(x)
    return test


def either(*tests):
    def test(v):
        said = []
        for one in tests:
            try:
                return one(v)
            except Bad as e:
                said.append(str(e))
        raise Bad(" and ".join(said))
    return test


def storeys(v):
    many(number(1, 90))(v)
    if len(v) != 3 or not v[0] <= v[2] <= v[1]:
        raise Bad(f"{v!r} is not [least, most, usual]")


def shares(v):
    """[[colour, share], ...] or plain colours."""
    if not isinstance(v, list) or not v:
        raise Bad(f"{v!r} is not a list of [colour, share]")
    for x in v:
        if isinstance(x, list) and len(x) == 2:
            colour(x[0])
            number(0, 1)(x[1])
        else:
            colour(x)


def place(v):
    if not isinstance(v, list) or len(v) != 2 or not 24 < v[0] < 26 or not 54 < v[1] < 57:
        raise Bad(f"{v!r} is not [lat, lon] in Dubai")


HOUSE = {
    "type": text, "share": number(0, 1), "series": yes, "text": text,
    "when": {"area": span(0, 10_000_000), "row": word("end", "middle", "single", "any")},
    "unit": number(3, 40), "floors": number(1, 5), "eaves": number(2, 20), "walls": shares, "raised": number(0, 4),
    "second": {"what": word(*SECONDS), "colour": colour, "material": word(*MATERIALS)},
    "roof": {"kind": word(*ROOFS), "cover": word(*COVERS), "colour": colour, "pitch": number(0, 70), "overhang": number(0, 3),
             "parapet": number(0, 4), "coping": word(*COPINGS)},
    "windows": {"shape": word(*SHAPES), "frame": colour, "glass": word(*GLASS[1:]), "surround": word(*SURROUNDS), "mashrabiya": yes,
                "wall_share": number(0, 1), "group": number(1, 3)},
    "front": {"storeys": number(1, 3), "depth": number(0, 12), "openings": word(*OPENINGS), "roof": word(*FRONT_ROOFS)},
    "entrance": word(*ENTRANCES), "door": colour, "balcony": word(*BALCONIES), "garage": word(*GARAGES),
    "extras": many(word(*EXTRAS)), "typical_roof_things": many(word(*THINGS))}
BLOCK = {
    **HOUSE, "floors": storeys, "eaves": number(2, 300),
    "ground": word("shops", "lobby", "parking", "flats", "arcade"), "podium": number(0, 12), "crown": text, "names": text,
    "look": word(*facts.LOOKS), "trim": colour, "strips": {"colours": shares, "width": number(1, 40)},
    "tower": {"at": word("ends", "corner", "entrance"), "rise": number(0, 15), "shape": word("square", "round", "octagon"),
              "cap": word("flat", "tiles", "dome")},
    "end_walls": word("blank", "small windows", "as front"), "overhang": number(0, 5),
    "boards": {"height": number(0.3, 4), "storeys": number(1, 4)},
    "ac": word("split on walls", "on balconies", "window units", "none"), "ac_share": number(0, 3),
    "set_back": {"storeys": number(1, 6), "glass": yes}, "roof_sign": word("letters on the edge", "board on a frame", "none")}
HALL = {
    "type": text, "share": number(0, 1), "when": HOUSE["when"], "text": text, "eaves": number(2, 40),
    "cladding": word("ribbed sheet", "block", "panels", "glass"), "colour": either(colour, shares),
    "roof": word("gable", "flat", "arched", "saw-tooth"), "doors": word("roller", "sliding", "none"),
    "sign": word("board over door", "none"), "yard": word("walled", "open"), "office": word("two-storey front", "none"),
    "base": {"height": number(0, 20), "material": word("block", "precast", "stone"), "colour": colour},
    "roof_colour": colour, "pitch": number(0, 45), "parapet": number(0, 6),
    "door": {"width": number(1, 100), "height": number(1, 40), "colour": colour, "every": number(2, 100)},
    "band": {"at": word("eaves", "base", "middle"), "height": number(0, 6), "colour": colour},
    "windows": word("none", "high strip", "small squares", "shop glass", "rooflights"), "canopy": number(0, 12),
    "office_floors": number(1, 6), "office_colour": colour, "office_glass": word("blue", "green", "black", "clear"), "stairs": yes}
PLOT = {
    "street_wall": {"kind": word(*WALLS), "height": number(0, 5), "colour": colour, "top": word(*TOPS), "piers": number(0, 30),
                    "cap": word(*CAPS), "panel": colour},
    "back_wall": number(0, 5), "gate": word(*GATES), "gate_colours": many(colour), "car_shade": word(*SHADES),
    "front": word(*FRONTS), "pool_share": number(0, 1)}
STREET = {
    "asphalt": yes, "width": number(2, 60), "kerb": word("grey", "black and white", "yellow and black", "flush"),
    "walk": word("none", "one side", "both"), "paver": {"colour": colour, "pattern": word(*PATTERNS)},
    "verge": word("grass", "sand", "gravel", "planting", "paved"), "trees": many(text), "trees_every": number(1, 200),
    "lamp": word("tall single arm", "tall double arm", "low post lantern", "low modern", "none"), "lamp_colour": colour,
    "parking": word("in the plot", "bays along the street", "on the verge", "nose-in both sides", "open car park", "under the first floor"),
    "bins": text, "signs": text}
CARD = {
    "id": text, "name": text, "areas": many(text), "ring": many(place), "not": many(text), "zone": text,
    "years": either(text, number(1900, 2100)), "evidence": word("seen", "similar", "typical"), "sources": many(text),
    "photos": many(text), "text": text, "series": yes, "houses": [HOUSE], "blocks": [BLOCK], "halls": [HALL], "plot": PLOT,
    "street": STREET, "places": [{"what": text, "name": text, "at": place, "note": text, "source": text}]}


def check(v, shape, path, bad):
    """Collect every mistake below `path`."""
    if isinstance(shape, dict):
        if not isinstance(v, dict):
            bad.append(f"{path}: {v!r} is not an object")
            return
        for k, x in v.items():
            if k not in shape:
                bad.append(f"{path}.{k}: unknown field ({', '.join(shape)})")
            elif x is not None:
                check(x, shape[k], f"{path}.{k}", bad)
    elif isinstance(shape, list):
        if not isinstance(v, list):
            bad.append(f"{path}: {v!r} is not a list")
            return
        for i, x in enumerate(v):
            check(x, shape[0], f"{path}[{i}]", bad)
    else:
        try:
            shape(v)
        except Bad as e:
            bad.append(f"{path}: {e}")


def read(folder=HERE):
    """All cards, and a list of everything that is wrong with them."""
    cards, bad, seen = [], [], {}
    for path in sorted(Path(folder).glob("*.json")):
        try:
            rows = json.loads(path.read_text())
        except json.JSONDecodeError as e:
            bad.append(f"{path.name}: {e}")
            continue
        for i, card in enumerate(rows if isinstance(rows, list) else [rows]):
            name = f"{path.name}: {card.get('id', i) if isinstance(card, dict) else i}"
            check(card, CARD, name, bad)
            if not isinstance(card, dict):
                continue
            if not card.get("areas") and not card.get("ring") and "zone" not in card:
                bad.append(f"{name}: needs areas, a ring or a zone")
            other = seen.get(card.get("id"))
            if other is None:
                seen[card.get("id")] = card
                cards.append(card)
                continue
            # One file may hold the houses of a community, another one its flats.
            twice = [k for k in ("houses", "blocks", "halls") if card.get(k) and other.get(k)]
            if twice:
                bad.append(f"{name}: another card with this id has {twice[0]} as well")
            for k, v in card.items():
                if k in ("areas", "sources", "photos", "not"):
                    other[k] = list(dict.fromkeys((other.get(k) or []) + (v or [])))
                elif not other.get(k):
                    other[k] = v
    return cards, bad


# --- from words to bytes ----------------------------------------------------------------------------
def rgb(v, other=(0, 0, 0)):
    return [int(v[i:i + 2], 16) for i in (1, 3, 5)] if v else list(other)


def bits(words, chosen):
    return sum(1 << words.index(w) for w in chosen or [])


def byte(v, scale=1):
    return int(min(max(round(v * scale), 0), 255))


def paver_of(street):
    """Number of the paving of a street: tone and pattern in one, or None when the card does not say."""
    p = (street or {}).get("paver") or {}
    if not p.get("colour"):
        return None
    c = np.array(rgb(p["colour"]))
    tone = min(range(len(PAVERS)), key=lambda k: np.abs(np.array(rgb(PAVERS[k])) - c).sum())
    return tone * len(PATTERNS) + PATTERNS.index(p.get("pattern", "bond"))


def row_of(house, plot, series, hut="none", street=None):
    """The bytes of one kind of house, read by styleAt in homes/style.ts."""
    def get(words, name, default):
        return words.index(house.get(name) or default)
    roof, win, second, front = (house.get(k) or {} for k in ("roof", "windows", "second", "front"))
    wall = plot.get("street_wall") or {}
    kind = roof.get("kind", "flat")
    tiled = kind not in ("flat", "barrel")
    out = [0] * ROW
    out[0] = 0 if hut == "none" else 1
    out[56] = HUTS.index(hut)
    out[1] = byte(house.get("floors", 2))
    out[2] = ROOFS.index(kind) + 16 * COVERS.index(roof.get("cover", "roman tile" if tiled else "none"))
    out[3:6] = rgb(roof.get("colour"), (178, 104, 72))
    out[6] = byte(roof.get("pitch", 22))
    out[7] = byte(roof.get("overhang", 0.5 if tiled else 0), 20)
    out[8] = byte(roof.get("parapet", 0.8), 20)
    out[9] = COPINGS.index(roof.get("coping", "plain")) + 16 * get(BALCONIES, "balcony", "none")
    out[10] = SHAPES.index(win.get("shape", "square")) + 16 * SURROUNDS.index(win.get("surround", "none"))
    out[11] = GLASS.index(win.get("glass", "clear")) + 16 * int(win.get("group", 1)) + (128 if win.get("mashrabiya") else 0)
    out[12] = byte(win.get("wall_share", 0.16), 255)
    out[13:16] = rgb(win.get("frame"), (240, 240, 236))
    out[16:19] = rgb(second.get("colour"))
    out[19] = SECONDS.index(second.get("what", "none")) + 16 * MATERIALS.index(second.get("material", "plaster"))
    out[20:23] = rgb(house.get("door"), (104, 66, 40))
    out[23] = get(ENTRANCES, "entrance", "plain door") + 16 * get(GARAGES, "garage", "none")
    extras = bits(EXTRAS, house.get("extras"))
    out[24] = extras & 255
    out[25] = (extras >> 8) + 16 * bits(THINGS, house.get("typical_roof_things"))
    out[26] = OPENINGS.index(front.get("openings", "flat")) + 4 * FRONT_ROOFS.index(front.get("roof", "flat")) + 16 * (front.get("storeys", 1) > 1)
    out[27] = byte(front.get("depth", 5.5 if front else 0), 10)
    out[28] = byte(house.get("raised", 0), 20)
    out[29] = WALLS.index(wall.get("kind", "none")) + 16 * TOPS.index(wall.get("top", "plain"))
    out[30] = byte(wall.get("height", 1.0 if wall.get("kind") == "low wall" else 2.0), 10)
    out[31:34] = rgb(wall.get("colour"))
    out[34] = GATES.index(plot.get("gate", "none")) + 16 * CAPS.index(wall.get("cap", "plain"))
    for at, c in zip((35, 44, 47), plot.get("gate_colours") or []):
        out[at:at + 3] = rgb(c)
    out[38] = SHADES.index(plot.get("car_shade", "none")) + 16 * FRONTS.index(plot.get("front", "paved"))
    out[39] = byte(wall.get("piers", 0), 10)
    out[40:43] = rgb(wall.get("panel"))
    out[43] = byte(plot.get("back_wall", 2.0), 10)
    out[50] = 1 if series else 0
    paver = paver_of(street)
    out[54] = 0 if paver is None else paver + 1
    out[55] = byte((street or {}).get("trees_every", 0))
    return out


GROUNDS = ["none", "shops", "lobby", "parking", "flats", "arcade"]
ENDS = ["as front", "small windows", "blank"]
COOLING = ["none", "split on walls", "on balconies", "window units"]
TOWERS = ["none", "ends", "corner", "entrance"]
ROUND = ["square", "round", "octagon"]
HATS = ["flat", "tiles", "dome"]


def block_of(block):
    """The bytes of one kind of block of flats, read by blockAt in homes/style.ts."""
    roof, tower, boards, back, strips = (block.get(k) or {} for k in ("roof", "tower", "boards", "set_back", "strips"))
    out = [0] * ROW
    out[0] = 2
    out[1] = GROUNDS.index(block.get("ground", "none"))
    out[2] = ENDS.index(block.get("end_walls", "as front"))
    out[3] = COOLING.index(block.get("ac", "none"))
    out[4] = byte(block.get("ac_share", 0.5), 50)
    out[5] = byte(block.get("overhang", 0), 10)
    out[6] = byte(boards.get("height", 0), 10)
    out[7] = int(back.get("storeys", 0)) + (128 if back.get("glass") else 0)
    out[8] = TOWERS.index(tower.get("at", "none")) + 4 * ROUND.index(tower.get("shape", "square")) + 16 * HATS.index(tower.get("cap", "flat"))
    out[9] = byte(tower.get("rise", 3), 10)
    kind = roof.get("kind", "flat")
    out[10] = ROOFS.index(kind) + 16 * COVERS.index(roof.get("cover", "none" if kind == "flat" else "roman tile"))
    out[11:14] = rgb(roof.get("colour"), (178, 104, 72))
    out[14] = byte(roof.get("pitch", 24))
    out[15] = COPINGS.index(roof.get("coping", "plain")) + 16 * BALCONIES.index(block.get("balcony") or "none")
    tones = strips.get("colours") or []
    out[16], out[17] = min(len(tones), 5), byte(strips.get("width", 5), 5)
    for k, tone in enumerate(tones[:5]):
        c, share = (tone, 1 / len(tones)) if isinstance(tone, str) else tone
        out[18 + 4 * k:22 + 4 * k] = [*rgb(c), byte(share, 255)]
    return out


CLADDING = ["ribbed sheet", "block", "panels", "glass"]
SPANS = ["flat", "gable", "arched", "saw-tooth"]
DOORS = ["none", "roller", "sliding"]
BANDS = ["none", "eaves", "base", "middle"]
PANES = ["none", "high strip", "small squares", "shop glass", "rooflights"]


def hall_of(hall):
    """The bytes of one kind of hall, read by hallAt in homes/style.ts."""
    door, base, band = (hall.get(k) or {} for k in ("door", "base", "band"))
    out = [0] * ROW
    out[0] = 3
    out[1] = CLADDING.index(hall.get("cladding", "ribbed sheet"))
    out[2] = SPANS.index(hall.get("roof", "flat"))
    out[3:6] = rgb(hall.get("roof_colour"), (196, 194, 186))
    out[6] = byte(hall.get("pitch", 7))
    out[7] = byte(hall.get("parapet", 0 if out[2] else 0.9), 20)
    out[8] = DOORS.index(hall.get("doors", "roller"))
    out[9], out[10] = byte(door.get("width", 4.2), 10), byte(door.get("height", 4.4), 10)
    out[11:14] = rgb(door.get("colour"), (150, 152, 150))
    out[14] = byte(door.get("every", 12), 5)
    out[15] = byte(base.get("height", 0), 10)
    out[16:19] = rgb(base.get("colour"), (214, 208, 194))
    out[19] = BANDS.index(band.get("at", "none"))
    out[20] = byte(band.get("height", 0), 10)
    out[21:24] = rgb(band.get("colour"), (59, 110, 165))
    out[24] = PANES.index(hall.get("windows", "none"))
    out[25] = byte(hall.get("canopy", 0), 10)
    out[26] = int(hall.get("office_floors", 2)) if hall.get("office", "none") != "none" else 0
    out[27:30] = rgb(hall.get("office_colour"), (226, 222, 212))
    out[30] = GLASS.index(hall.get("office_glass", "blue"))
    out[31] = hall.get("sign", "none") != "none"
    return out


def pick(options, r):
    """One of [(thing, weight), ...] for r in [0, 1)."""
    r *= sum(w for _, w in options) or 1
    for thing, w in options:
        r -= w
        if r < 0:
            return thing
    return options[0][0]


def roll(*what):
    """The same number from 0 to 1 for the same words, today and tomorrow."""
    return zlib.crc32("/".join(map(str, what)).encode()) / 2**32


class Book:
    """Finds the card of every building."""

    def __init__(self, outlines, cards=None):
        if cards is None:
            cards, bad = read()
            assert not bad, "\n".join(bad)
        self.cards = cards
        self.zones = {c["zone"]: k for k, c in enumerate(cards) if "zone" in c}
        shapes, owner, self.lost = [], [], []
        for k, card in enumerate(cards):
            self.lost += [f"{card['id']}: {a} is not in areas.pkl" for a in card.get("areas") or [] if a not in outlines]
            rings = [outlines[a][1] for a in card.get("areas") or [] if a in outlines]
            if card.get("ring"):
                rings.append(shapely.make_valid(shapely.Polygon([PROJ(lon, lat) for lat, lon in card["ring"]])))
            for a in card.get("not") or []:
                if a in outlines:
                    rings = [shapely.difference(r, outlines[a][1]) for r in rings]
            shapes += rings
            owner += [k] * len(rings)
        self.shapes, self.owner = np.array(shapes, object), np.array(owner, int)
        # From the largest area to the smallest: the last one that holds a building describes it. Of two
        # cards for the same outline the one about the smaller part of the city knows it better.
        area = [round(s.area) for s in shapes]
        whole = np.bincount(self.owner, area) if area else []
        self.order = sorted(range(len(area)), key=lambda k: (-area[k], -whole[owner[k]], k))

    def at(self, x, y, group):
        """Index of the card of every point that describes its `group` of buildings, the smallest area first, or -1."""
        out = np.full(len(x), -1)
        p = shapely.points(x, y)
        for k in self.order:
            shape = self.shapes[k]
            if shape.is_empty or not self.cards[self.owner[k]].get(group):
                continue
            shapely.prepare(shape)
            x0, y0, x1, y1 = shape.bounds
            near = np.flatnonzero((x >= x0) & (x <= x1) & (y >= y0) & (y <= y1))
            out[near[shapely.contains(shape, p[near])]] = self.owner[k]
        return out


class Paving:
    """The paving blocks of the community around a place."""

    def __init__(self, outlines):
        book = Book(outlines)
        found = [(q.area, k, q) for q, k in zip(book.shapes, book.owner) if not q.is_empty and paver_of(book.cards[k].get("street")) is not None]
        found.sort(key=lambda v: v[0])
        self.shapes = [q for *_, q in found]
        self.codes = [paver_of(book.cards[k]["street"]) for _, k, _ in found]
        self.tree = shapely.STRtree(self.shapes)

    def __call__(self, x, y):
        """Its number, or None."""
        hit = self.tree.query(shapely.Point(x, y), predicate="within")
        return self.codes[min(hit)] if len(hit) else None


def tiled(kind):
    return (kind.get("roof") or {}).get("kind", "flat") not in ("flat", "barrel")


def kind_of(kinds, area, row, seed, red=None):
    """Number of the entry that fits a building best: by ground area, neighbours, roof colour and shares.

    `red` tells whether the satellite saw tiles on this roof, None if it could not tell.
    """
    fits = []
    for k, h in enumerate(kinds):
        when = h.get("when") or {}
        low, high = when.get("area") or (0, 1e9)
        # A little outside its range a kind may still be meant: outlines are drawn by hand.
        off = max(low / max(area, 1), area / max(high, 1), 1)
        if h.get("share") != 0:
            fits.append((k, h.get("share") or 1 / len(kinds), off, when.get("row", "any") in ("any", row)))
    if not fits:
        return 0
    good = [f for f in fits if f[2] <= 1 and f[3]] or [f for f in fits if f[2] <= 1.15 and f[3]] or [f for f in fits if f[2] <= 1.15]
    good = good or [min(fits, key=lambda f: (f[2], not f[3]))]
    if red is not None:
        good = [f for f in good if tiled(kinds[f[0]]) == red] or good
    return pick([(f[0], f[1]) for f in good], roll("kind", seed))


if __name__ == "__main__":
    cards_, bad_ = read(sys.argv[1] if len(sys.argv) > 1 else HERE)
    print(len(cards_), "cards,", len(bad_), "mistakes")
    print("\n".join(bad_))
    sys.exit(bool(bad_))
