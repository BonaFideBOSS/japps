"""Things that hum, splash or creak and that no other file of the map tells apart.

Usage: sounds.py UAE.osm.pbf   (the same extract as osm.py; takes about four minutes)

Writes sounds.json: for each kind a flat list of x, z and size in whole metres, x
east and z south of the Burj Khalifa. Plants, quays, roofs, shores, bridges and
tunnels are not in it: sound/places.ts finds those in the tiles.

  fountain     mapped fountains, size is the radius of a circle of the same area
  transformer  substations and single transformers, size likewise
  cooling      plants that chill water for a whole district
  escalator    moving stairs in the open, and the entrances of metro stations
  vent         shafts of the underground metro stations
  pontoon      floating piers, a point every 30 m
"""
import json
import sys

import numpy as np
import osmium
import shapely

from common import *

WEST, SOUTH, EAST, NORTH = 54.85, 24.55, 56.25, 25.45
FACTORY = osmium.geom.WKBFactory()
found = {k: [] for k in ("fountain", "transformer", "cooling", "escalator", "vent", "pontoon")}

# Fountains of hand-made models that nobody mapped, or only as a pool: east, north, radius.
MODELS = [(-8986 + 96, -6175 - 84, 7), (10860 + 1416, -8120 - 127, 9)]


def kind(t):
    if t.get("amenity") == "fountain" and t.get("fountain") != "drinking":
        return "fountain"
    if t.get("power") in ("substation", "transformer"):
        return "transformer"
    if t.get("man_made") == "cooling" or t.get("plant:output:cold_water"):
        return "cooling"
    if t.get("conveying") and t.get("indoor") != "yes" and t.get("covered") != "yes" and "-" not in t.get("level", ""):
        return "escalator"
    if t.get("man_made") == "pier" and t.get("floating") == "yes":
        return "pontoon"


class Reader(osmium.SimpleHandler):
    def node(self, n):
        k = kind(n.tags)
        if k and n.location.valid():
            self.keep(k, shapely.Point(n.location.lon, n.location.lat))

    def way(self, w):
        k = kind(w.tags)
        if k:
            try:
                self.keep(k, shapely.from_wkb(FACTORY.create_linestring(w)))
            except (osmium.InvalidLocationError, RuntimeError):
                pass

    def keep(self, k, shape):
        x, y = shape.centroid.coords[0]
        if WEST < x < EAST and SOUTH < y < NORTH:
            found[k].append(shape)


def size(shape):
    """Radius of the circle as large as a closed line."""
    c = shapely.get_coordinates(shape)
    return np.sqrt(shapely.Polygon(c).area / np.pi) if len(c) > 3 and np.allclose(c[0], c[-1]) else 0


if __name__ == "__main__":
    Reader().apply_file(sys.argv[1], locations=True)
    border = dubai()
    shapely.prepare(border)
    out = {}
    for k, shapes in found.items():
        shapes = project(np.array(shapes, object)) if shapes else []
        spots = []
        for q in shapes:
            if k == "pontoon" and q.length > 0:
                spots += [(p.x, p.y, 3) for p in shapely.line_interpolate_point(q, np.arange(min(15, q.length / 2), q.length, 30))]
            else:
                c = shapely.get_coordinates(q).mean(0) if size(q) else shapely.get_coordinates(q.centroid)[0]
                spots.append((*c, max(size(q), 2)))
        out[k] = spots
    out["fountain"] += MODELS
    metro = json.loads((PUBLIC / "metro.json").read_text())
    for pod in metro["pods"]:
        if pod[0] == "tram":  # a tram stop lies at street level
            continue
        out["vent" if pod[0] == "vent" else "escalator"].append((pod[2], -pod[3], 3))
    text = []
    for k, spots in out.items():
        # The largest of what stands together speaks for the rest.
        spots.sort(key=lambda p: -p[2])
        kept = []
        for x, y, r in spots:
            if shapely.contains_xy(border, x, y) and all(np.hypot(x - a, y - b) > max(8, r) for a, b, _ in kept):
                kept.append((x, y, r))
        kept.sort()
        flat = [int(round(v)) for x, y, r in kept for v in (x, -y, r)]
        text.append(f'"{k}":{json.dumps(flat, separators=(",", ":"))}')
        print(k, len(kept))
    (PUBLIC / "sounds.json").write_text("{" + ",\n".join(text) + "}\n")
