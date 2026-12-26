"""Corrections to the names on the map: doubles, visitors' pages far from the place they talk about, shops that are gone.

pins.json holds one row per name that somebody has checked: `name` and `at` (latitude, longitude) as the map data has
them, `do` (remove, move, rename, add), for a move `to`, for a new name `as`, for an addition `kind`, and `why`.
"""
import collections
import json
import re
from pathlib import Path

import numpy as np

from common import PROJ

REACH = 45  # metres: the same name further away is another entry


def plain(name):
    return re.sub(r"[\W_]+", " ", name.lower()).strip()


ROWS = json.loads((Path(__file__).parent / "pins.json").read_text(encoding="utf-8"))
BY = collections.defaultdict(list)
for _r in ROWS:
    BY[plain(_r["name"])].append((np.array(PROJ(_r["at"][1], _r["at"][0])), _r))
ADDED = [(r["name"], *PROJ(r["at"][1], r["at"][0]), r["kind"]) for r in ROWS if r["do"] == "add"]
# A board carries only the first part of a long name.
SHORT = collections.defaultdict(list)
for _n, _v in BY.items():
    SHORT[_n[:12]] += [(_n, *q) for q in _v if q[1]["do"] == "remove"]


def right(name, x, y):
    """The name and the place that are right, or None if nothing of that name is there."""
    for p, r in BY.get(plain(name), ()):
        if np.hypot(*(p - (x, y))) < REACH and r["do"] != "add":
            if r["do"] == "remove":
                return None
            at = PROJ(r["to"][1], r["to"][0]) if "to" in r else (x, y)
            return r.get("as", name), *at
    return name, x, y


def board(name, x, y):
    """Whether a shop board may hang there. A board seen on a photograph starts with a tab and stays."""
    n = plain(name)
    return name[:1] == "\t" or not any(full.startswith(n) and np.hypot(*(p - (x, y))) < REACH for full, p, _ in SHORT.get(n[:12], ()))
