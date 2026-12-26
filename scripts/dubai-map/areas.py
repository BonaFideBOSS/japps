"""Outlines of the named communities, industrial areas and districts in OpenStreetMap, for communities.py."""
import pickle
import sys

import numpy as np
import osmium
import shapely

from common import CACHE, project

LAND = ("residential", "industrial", "commercial", "retail", "education", "construction")
PLACE = ("suburb", "neighbourhood", "quarter", "city_block")


class Areas(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.found = {}

    def area(self, a):
        t = a.tags
        if not (t.get("name") or t.get("name:en")):
            return
        if t.get("place") not in PLACE and t.get("landuse") not in LAND and t.get("boundary") not in ("administrative", "place"):
            return
        try:
            rings = [[(n.lon, n.lat) for n in ring] for ring in a.outer_rings()]
        except osmium.InvalidLocationError:
            return
        self.found[f'{"way" if a.from_way() else "relation"}/{a.orig_id()}'] = (t.get("name:en") or t.get("name"), rings)


def outlines():
    """{"way/123": (name, outline in local metres)}"""
    out = {}
    for key, (name, rings) in pickle.load(open(CACHE / "areas.pkl", "rb")).items():
        polygons = [shapely.Polygon(r) for r in rings if len(r) > 3]
        if polygons:
            out[key] = name, shapely.make_valid(shapely.union_all(project(np.array(polygons))))
    return out


if __name__ == "__main__":
    handler = Areas()
    handler.apply_file(sys.argv[1], locations=True)
    pickle.dump(handler.found, open(CACHE / "areas.pkl", "wb"))
    print(len(handler.found), "named areas")
