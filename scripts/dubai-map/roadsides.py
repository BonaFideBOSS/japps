"""What stands beside the lanes: shoulders, barriers, medians, lamps and signs of every road.

roadsides.json holds what street photographs show, section by section, and the usual look of every class
of road. `assign` finds the section of each road by its name and the nearest section line; `LOOKS` turns
the words of the table into the few values that the map stages work with. An unknown word stops the build.
"""
import collections
import json
import re
from pathlib import Path

import numpy as np
import shapely

from common import PROJ

WORDS = {
    "median.kind": {"strip between guardrails", "paved", "two concrete barriers", "planted", "concrete barrier", "none", "strip, guardrail and concrete"},
    "median.surface": {"gravel", "pavers", "asphalt", "sand", "lawn", "planting", "flowers", None},
    "median.barrier": {"steel guardrail", "none", "concrete", "steel guardrail and concrete"},
    "median.sides": {"both", "middle", None},
    "median.kerb": {"black and white", None},
    "edge.barrier": {"steel guardrail", "none", "concrete"},
    "edge.at_exits": {"steel guardrail", "concrete"},
    "edge.kerb": {"black and white", "plain grey", "yellow and black", None},
    "edge.line": {"yellow", None},
    "fence.kind": {"welded wire mesh on posts, top bent", "black steel picket fence", "steel railing against crossing",
                   "cream steel fence, five wavy horizontal bars between posts", "steel rails on concrete kerb"},
    "lamp.kind": {"T", "single arm", "crescent", "twin arms", "long curve", "twin lanterns", "leaning spots", "low post"},
    "lamp.place": {"median", "outer edges", "outer edges and median", "one side"},
    "lamp.light": {"white", "warm"},
    "gantry.plates": {"blue", "green", "mixed"},
    "evidence": {"seen", "similar", "typical"},
    "tree": {"date palm", "ficus", "ghaf", "flame tree", "shrubs", "hedge", "neem", "sidr", "bucida (tiered tree)", "bougainvillea in pots", "washingtonia",
             "ficus cone", "petunia", "low shrubs", "ficus drum", "lawn", "fountain grass", "bougainvillea in white pots"},
}
STEEL, CONCRETE = "steel guardrail", "concrete"
# Plants by number, shared with planting.ts.
SPECIES = {"date palm": 1, "ficus": 2, "neem": 2, "bucida (tiered tree)": 2, "ghaf": 3, "sidr": 3, "flame tree": 4, "washingtonia": 5, "ficus cone": 6, "ficus drum": 6,
           "shrubs": 7, "low shrubs": 7, "fountain grass": 7, "hedge": 8, "bougainvillea in pots": 9, "bougainvillea in white pots": 9, "petunia": 10, "lawn": 0}
GROWN = {1, 2, 3, 4, 5, 6}
MOST = 2500  # metres from its line at which a named road no longer belongs to a section


def word(kind, value):
    if value not in WORDS[kind]:
        raise ValueError(f"roadsides.json: {kind} does not know {value!r}")
    return value


def size(name, value, low, high):
    if not isinstance(value, (int, float)) or not low <= value <= high:
        raise ValueError(f"roadsides.json: {name} is {value!r}, expected {low} to {high}")
    return float(value)


class Look:
    """One kit of the table in checked words and metres."""

    def __init__(self, kit, name, strip=None, part=None):
        m, e = kit["median"], kit["edge"]
        self.name, self.part = name, part
        self.kind = word("median.kind", m["kind"])
        self.surface = word("median.surface", m.get("surface"))
        self.median = word("median.barrier", m["barrier"])
        self.sides = word("median.sides", m.get("sides"))
        self.median_kerb = word("median.kerb", m.get("kerb"))
        self.fence = m.get("fence") and word("fence.kind", m["fence"]["kind"])
        self.strip = strip
        self.line = word("edge.line", e.get("line"))
        self.barrier = word("edge.barrier", e["barrier"])
        self.at_exits = word("edge.at_exits", e["at_exits"])
        self.kerb = word("edge.kerb", e.get("kerb"))
        beyond = e.get("beyond", "")
        # Ground outside of the barrier, for the few looks whose pictures show it plainly.
        self.outside = "lawn" if beyond.startswith("lawn") and "metro" not in beyond else "planting" if beyond.startswith(("lawn or planting", "flower beds")) \
            else "gravel" if beyond.startswith(("gravel", "flat gravel", "guardrail, gravel")) else None
        self.shoulder = size("edge.shoulder", e.get("shoulder", 0), 0, 4)
        self.lamps = [dict(kind=word("lamp.kind", q["kind"]), place=word("lamp.place", q["place"]), height=size("lamp.height", q["height"], 3, 30),
                           spacing=size("lamp.spacing", q["spacing"], 10, 150), warm=word("lamp.light", q["light"]) == "warm") for q in kit["lamps"]]
        g = kit["gantries"]
        self.plates = g and word("gantry.plates", g["plates"])
        self.trees = [word("tree", q) for q in kit["trees"]]
        self.where, self.every = kit["trees_where"], size("trees_every", kit["trees_every"], 0, 30)
        self.beds = [word("tree", q) for q in m.get("plants", [])]
        self.boxes = 2 if "2 x 4 m" in kit["ads"] else 1 if "1.2 x 1.8 m" in kit["ads"] else 0
        self.boards = "unipole" in kit["ads"]
        self.signals = kit["signals"]
        # Asphalt that ends in a shoulder: neither kerb nor pavement on that side.
        self.open = self.kerb is None and self.shoulder >= 1
        self.open_median = self.median_kerb is None and self.kind != "none"

    def growth(self, kind):
        """Three bytes for planting.ts: bed and tree of the median, trees of the verge, metres between them. Zeros: by rule."""
        if self.part is None and kind > 1:
            return 0, 0, 0
        bare = self.kind == "none" or not self.beds and self.surface not in ("lawn", "planting", "flowers")
        bed = 1 if bare else 3 if self.surface == "flowers" or "petunia" in self.beds else 4 if self.surface == "planting" or "hedge" in self.beds else 2
        tall = next((SPECIES[q] for q in self.beds if SPECIES[q] in GROWN), 0)
        beside = [SPECIES[q] for q in self.trees] if "median" != self.where else []
        beside = (list(dict.fromkeys(beside)) + [0, 0])[:2]
        return bed + 8 * tall, beside[0] + 16 * beside[1], round(self.every) if any(beside) else 0

    def __repr__(self):
        return f"<{self.name} {self.part or ''}>"


def _table():
    t = json.loads((Path(__file__).parent / "roadsides.json").read_text())
    looks, usual, parts = [None], {}, collections.defaultdict(list)
    for q in t["usual"]:
        word("evidence", q["evidence"])
        usual[q["name"]] = len(looks)
        looks.append(Look(t["kits"][q["kit"]], q["name"]))
    known = {}
    for r in t["roads"]:
        for n in r["map"]:
            if known.setdefault(plain(n), r["name"]) != r["name"]:
                raise ValueError(f"roadsides.json: {n} belongs to two roads")
        for k, p in enumerate(r["parts"]):
            word("evidence", p["evidence"])
            ends = [PROJ(lon, lat) for lat, lon in p["at"]]
            parts[r["name"]].append((len(looks), shapely.linestrings(ends)))
            looks.append(Look(t["kits"][p["kit"]], r["name"], p["strip"], k + 1))
    return looks, usual, known, parts


plain = lambda n: re.sub(r"[^a-z0-9\u0600-\u06ff]", "", str(n).lower())
LOOKS, USUAL, KNOWN, PARTS = _table()
CLASS = {0: "motorway", 1: "trunk", 2: "primary", 3: "secondary", 4: "tertiary", 5: "local villa street", 6: "industrial street"}


def strips(n, kind, link, oneway):
    """Asphalt between the outer lines and the edge, right and left, where pictures show a real shoulder."""
    if link and kind <= 1:
        return 1.8, 0.7
    look = LOOKS[n]
    if look is None or not look.open or not oneway or kind > 4:
        return None
    return look.shoulder, 1.1 if look.open_median else 0.6


def assign(names, kind, link, lines, through):
    """Number in LOOKS of every road, 0 for lanes, tracks and paths. `names`: text of each road,
    `through`: the next road at both ends and which end of it, -1 for none."""
    N = len(kind)
    out = np.zeros(N, np.uint16)
    for k, n in CLASS.items():
        out[kind == k] = USUAL[n]
    out[link & (kind <= 1)] = USUAL["motorway_link"]
    length = shapely.length(lines)
    book = {n: KNOWN.get(plain(n), "") for n in set(names)}
    road = np.array([book[n] for n in names], dtype=object)
    middle = shapely.line_interpolate_point(lines, 0.5, normalized=True)
    found = np.zeros(N, bool)
    for r, parts in PARTS.items():
        i = np.flatnonzero((road == r) & ~link & (kind <= 5))
        if not len(i):
            print("roadsides: no road on the map is called", r)
            continue
        # Narrow streets that share the name of a highway keep the look of their class.
        km = np.bincount(kind[i], length[i], minlength=6)
        i = i[kind[i] <= km.argmax() + 1]
        d = np.column_stack([shapely.distance(middle[i], line) for _, line in parts])
        near = d.min(1) < MOST
        out[i[near]] = np.array([n for n, _ in parts])[d[near].argmin(1)]
        found[i[near]] = True
    # Stretches without a name, such as bridges, look like the road that they carry on.
    todo = [(int(i), 0.0) for i in np.flatnonzero(found)]
    while todo:
        i, far = todo.pop()
        for j in through[i, :, 0]:
            if j >= 0 and not found[j] and not road[j] and not link[j] and kind[j] == kind[i] and far + length[j] < 1500 and not str(names[j]).strip():
                out[j], found[j] = out[i], True
                todo.append((int(j), far + length[j]))
    return out, found
