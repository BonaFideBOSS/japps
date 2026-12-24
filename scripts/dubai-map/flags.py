"""Flagpoles that somebody mapped, for flags.json.

Usage: flags.py UAE.osm.pbf   (the same extract as osm.py; takes about four minutes)

OpenStreetMap knows where these poles stand and, for a few, which flag they carry.
It has the height of none, so that is a rule: poles in a row before a building are
9 m tall, single ones 14 m, and KNOWN holds the ones that are famous for their size.
Flags nobody mapped are those of the Emirates and, along a row, of Dubai as well.
"""
import json
import sys

import numpy as np
import osmium

from common import *

WEST, SOUTH, EAST, NORTH = 54.85, 24.55, 56.25, 25.45
# Numbers of the pictures in flags.ts.
UAE, DUBAI, FRANCE, EUROPE, SINGAPORE = range(5)
COUNTRIES = {"AE": UAE, "FR": FRANCE, "EU": EUROPE, "SG": SINGAPORE}
# Pole by its OpenStreetMap number: height in metres, or None if a hand-made model has it.
KNOWN = {
    4825248240: None,  # Union House, 123 m, in landmarks/etihad-museum.ts
    10310507254: 40,  # Burj Park; estimated
}
poles = []


class Reader(osmium.SimpleHandler):
    def node(self, n):
        if n.tags.get("man_made") == "flagpole" and n.location.valid() and WEST < n.location.lon < EAST and SOUTH < n.location.lat < NORTH:
            poles.append((n.id, *PROJ(n.location.lon, n.location.lat), dict(n.tags)))


if __name__ == "__main__":
    Reader().apply_file(sys.argv[1])
    at = np.array([p[1:3] for p in poles])
    row = np.hypot(*(at[:, None] - at[None]).transpose(2, 0, 1)) < 12
    out = []
    for i, (number, x, y, tags) in enumerate(poles):
        if KNOWN.get(number, 0) is None:
            continue
        many = row[i].sum() > 1
        height = float(tags.get("height", "").rstrip(" m") or KNOWN.get(number) or (9 if many else 14))
        flag = COUNTRIES.get(tags.get("country"), DUBAI if many and "flag" not in tags and i % 2 else UAE)
        out.append([round(x, 1), round(-y, 1), height, flag])
    out.sort()
    (PUBLIC / "flags.json").write_text(json.dumps(out, separators=(",", ":")).replace("],[", "],\n[") + "\n")
    print("flagpoles", len(out))
