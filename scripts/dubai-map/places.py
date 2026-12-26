"""Stage 2: what the businesses inside a building reveal about it.

A building with no mapped type may still hold a hotel, a school or forty
offices, and addresses such as "Office 2304" say how tall it must be.
"""
import collections
import json
import re

from common import *

FLOOR = [(r"\b(\d{1,3})\s*(?:st|nd|rd|th)\s*(?:fl\b|floor)", 1),
         (r"\b(?:floor|level|flr)\s*(?:no\.?|number|#|:|-)?\s*(\d{1,3})\b", 1),
         (r"\b(?:office|suite|unit|flat|apt|apartment|room)\s*(?:no\.?|number|#|:|-)?\s*(\d{3,5})\b", 100)]
TITLE = re.compile(r"\b(tower|residences?|building|heights|plaza|court|house|apartments?|suites?|hotel|villas?|bay|view|"
                   r"centre|center|mall|school|hospital|college|university)\b", re.I)
rows, g = load("place", ["names", "addresses", "basic_category", "confidence", "operating_status", "geometry"])
brows, bg = load("building", ["id", "names", "class", "subtype", "geometry"])
area = shapely.area(bg)
tree = shapely.STRtree(bg)


def floor_of(r):
    text = " ".join((a.get("freeform") or "") for a in r["addresses"] or []) + " " + english(r["names"])
    found = [int(m) // d for p, d in FLOOR for m in re.findall(p, text.lower())]
    found = [v for v in found if 0 < v < 150]
    return min(found) if found else 0


held = collections.defaultdict(list)
q, j = tree.query(g, predicate="within")
for a, b in zip(q, j):
    held[b].append(a)
# Pins often sit on the pavement: hand those to the building beside them.
left = np.setdiff1d(np.arange(len(g)), q)
a, b = tree.query_nearest(g[left], max_distance=14, all_matches=False)
for s, t in zip(left[a], b):
    held[t].append(s)


def kind_of(k, items):
    cats = collections.Counter(rows[i]["basic_category"] or "" for i in items if (rows[i]["confidence"] or 0) > 0.55)
    text = " | ".join(english(rows[i]["names"]) for i in items if (rows[i]["confidence"] or 0) > 0.55).lower()
    size = area[k]
    if cats["muslim_place_of_worship"] and size > 90 and len(items) < 6:
        return "mosque"
    if cats["shopping_mall"] and size > 6000:
        return "mall"
    if cats["campus_building"] and re.search("student|dorm|myriad|living|housing", text) and size > 300:
        return "dormitory"
    if (cats["hotel"] or cats["resort"] or cats["lodging"]) and size > 350 and re.search(
            r"\b(hotel|resort|inn|suites|hilton|marriott|rotana|ibis|novotel|hyatt|sheraton|address|rove|premier)\b", text):
        return "hotel"
    if cats["hospital"] and size > 900 and "hospital" in text:
        return "hospital"
    if (cats["place_of_learning"] + cats["education"] + cats["college_university"] + cats["preschool"]) and size > 700 \
            and re.search("school|academy|university|college|nursery", text) and len(items) < 12:
        return "school"
    if cats["gas_station"] and size < 900 and len(items) < 8:
        return "fuel"
    if cats["warehouse_club_store"] and size > 2500:
        return "supermarket"
    work = sum(cats[c] for c in ("corporate_or_business_office", "professional_service", "financial_service",
                                 "attorney_or_law_firm", "technical_service", "real_estate_service", "legal_service",
                                 "b2b_office_and_professional_service", "travel_service", "media_service"))
    if work >= 12 and size > 400:
        return "office"
    return ""


out = {}
for k, items in held.items():
    floors = sorted((f for f in (floor_of(rows[i]) for i in items) if f), reverse=True)
    names = [english(rows[i]["names"]) for i in sorted(items, key=lambda i: -(rows[i]["confidence"] or 0))
             if rows[i]["basic_category"] in ("real_estate_service", "apartment", "hotel", "lodging", "campus_building",
                                              "historic_site", "shopping_mall", "corporate_or_business_office", None)]
    names = [n for n in names if TITLE.search(n) and len(n) < 40]
    out[brows[k]["id"][:8]] = dict(n=len(items), top=floors[0] if floors else 0,
                                   hint=floors[len(floors) // 3] if floors else 0, hints=len(floors),
                                   kind=kind_of(k, items), name=names[0] if names else "")
json.dump(out, open(CACHE / "places.json", "w"), ensure_ascii=False)
print("buildings with places", len(out), collections.Counter(v["kind"] for v in out.values()))
