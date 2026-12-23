"""Stage 1b: road tags straight from OpenStreetMap, which the Overture tables leave out.

Usage: osm.py UAE.osm.pbf   (https://download.geofabrik.de/asia/gcc-states.html or the
United Arab Emirates extract of https://download.openstreetmap.fr/extracts/asia/)
Writes cache/osm_ways.pkl: ways (id, version, date, tags, nodes) and tagged nodes.
"""
import pickle
import sys

import osmium

from common import *

MAIN = ("motorway", "trunk", "primary", "secondary", "tertiary")
ROADS = {*MAIN, *(m + "_link" for m in MAIN), "residential", "living_street", "unclassified", "service", "road"}
WEST, SOUTH, EAST, NORTH = 54.85, 24.55, 56.25, 25.45
ways, nodes, rules = [], {}, []


class Reader(osmium.SimpleHandler):
    def node(self, n):
        t = dict(n.tags)
        if ("highway" in t or "crossing" in t) and n.location.valid() and WEST < n.location.lon < EAST and SOUTH < n.location.lat < NORTH:
            nodes[n.id] = (n.location.lon, n.location.lat, t)

    def way(self, w):
        if w.tags.get("highway") not in ROADS:
            return
        p = [(n.ref, n.location.lon, n.location.lat) for n in w.nodes if n.location.valid()]
        if len(p) > 1 and any(WEST < x < EAST and SOUTH < y < NORTH for _, x, y in p):
            ways.append((w.id, w.version, w.timestamp.date().isoformat(), dict(w.tags), p))

    def relation(self, r):
        if r.tags.get("type") in ("restriction", "connectivity"):
            rules.append((r.id, dict(r.tags), [(m.type, m.ref, m.role) for m in r.members]))


if __name__ == "__main__":
    Reader().apply_file(sys.argv[1], locations=True)
    CACHE.mkdir(parents=True, exist_ok=True)
    pickle.dump((ways, nodes, rules), open(CACHE / "osm_ways.pkl", "wb"))
    print("ways", len(ways), "nodes", len(nodes), "rules", len(rules))
