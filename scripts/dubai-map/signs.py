"""Stage 5b: put the city's shops, restaurants and services on the walls they face.

Writes cache/signs.json: [x, y, heading of the board, width, trade, name].
Offices, upper floors, doubtful entries and shops inside malls get no board.
Boards seen in street frames, facts/shops.json, come first and keep their own
colours, which follow the name as "\\t#board#letters".
"""
import collections
import json
import re

from common import *
from plots import streets

# Trades decide the colours of a board, never a brand.
TRADE = [
    (1, r"restaurant|eatery|cafeteria|food_court|bakery|dessert|pizza"),
    (2, r"cafe|coffee|juice|beverage_venue|tea"),
    (3, r"pharmacy"),
    (4, r"supermarket|grocer|convenience|food_and_beverage_store|warehouse_club|superstore|market$"),
    (5, r"beauty|salon|barber|personal_care|spa$|wellness"),
    (6, r"bank|exchange|financial_service|money|atm"),
    (7, r"rental|auto|vehicle|car_"),
    (8, r"laundry|dry_clean|tailor|home_service|printing|shipping|repair"),
    (9, r"electronics|mobile|computer|phone"),
    (10, r"fashion|apparel|shoe|jewel|second_hand|department"),
    (11, r"clinic|dental|dentist|medical|health|vision|optic|care_facility"),
    (12, r"hardware|furniture|garden_store|vehicle_parts|supplier|building"),
    (13, r"gym|fitness|sporting"),
    (14, r"animal|pet_|flowers|toys|books|gift|specialty_store|arts_crafts|discount|office_supply|musical|recreational_eq"),
    (15, r"travel_service|animal_or_pet"),
]
# Addresses such as "3rd floor" or "Office 204".
FLOOR = [(r"\b(\d{1,3})\s*(?:st|nd|rd|th)\s*(?:fl\b|floor)", 1),
         (r"\b(?:floor|level|flr)\s*(?:no\.?|number|#|:|-)?\s*(\d{1,3})\b", 1),
         (r"\b(?:unit|shop)\s*(?:no\.?|number|#|:|-)?\s*(\d{3,5})\b", 100)]
SKIP = re.compile(r"real_estate|corporate|professional|b2b|law|manufactur|event|hotel|lodg|resort|historic|park$|beach|airport"
                  r"|worship|school|education|learning|government|embassy|museum|mall$|station|hospital|industrial")
UPSTAIRS = re.compile(r"\b(office|suite|flat|apartment|apt|room|villa|warehouse|mezzanine|level \d|floor \d|online)\b", re.I)


def trade(r):
    c = r["basic_category"] or ""
    if SKIP.search(c):
        return 0
    full = c + " " + ((r["taxonomy"] or {}).get("primary") or "")
    return next((k for k, e in TRADE if re.search(e, full)), 0)


def plain(name):
    return re.sub(r"[^a-z0-9]+", "", re.sub(r"^(the|al)\b|\b(l\.?l\.?c|dubai|branch)\b", "", name.lower()))


def same(a, b):
    """Two spellings of one business: one name starts with or holds the other."""
    a, b = sorted((plain(a), plain(b)), key=len)
    return len(a) > 2 and (b.startswith(a) or len(a) > 5 and a in b)


def sighted(todo, at):
    """Shops from the street frames, and the map entries they stand for."""
    pins = shapely.STRtree(at[[t[0] for t in todo]])
    out, spent = [], set()
    for r in json.load(open(Path(__file__).parent / "facts/shops.json"))["shops"]:
        name, p = r["name"].strip(), shapely.Point(PROJ(r["lon"], r["lat"]))
        # Some frames show only part of a name, and some boards were noted twice.
        if "..." in name or any(same(name, n) and p.distance(q) < 40 for _, n, q, _ in out):
            continue
        twin = [int(i) for i in pins.query(p, predicate="dwithin", distance=90) if same(name, todo[i][2])]
        spent.update(twin)
        guess = next((k for k, e in TRADE if re.search(e, name.lower())), 14)
        out.append((todo[twin[0]][1] if twin else guess, name, p, f"\t{r['board']}{r['letters']}"))
    return out, [t for i, t in enumerate(todo) if i not in spent]


def main():
    rows, at = load("place", ["names", "addresses", "basic_category", "confidence", "operating_status", "taxonomy", "geometry"])
    brows, g = load("building", ["id", "class", "subtype", "is_underground", "geometry"])
    held = json.load(open(CACHE / "places.json"))
    H = np.load(CACHE / "heights.npz")
    use, area = H["use"], H["area"]
    shape = np.where(shapely.area(g) > 25, shapely.simplify(g, 0.22), g)
    # Shops inside a metro station have no wall on the street.
    metro = set(json.loads((CACHE / "metro_drop.json").read_text()))
    shape[[r["id"] in metro for r in brows]] = shapely.Point()
    tree = shapely.STRtree(shape)
    line, width = streets(8)
    road = shapely.STRtree(line)

    shops, seen = collections.defaultdict(list), set()
    todo = []
    for k, r in enumerate(rows):
        name = re.sub(r"\s+", " ", (r["names"] or {}).get("primary") or "").strip()
        kind = trade(r)
        if not kind or (r["confidence"] or 0) < 0.6 or r["operating_status"] in ("permanently_closed", "closed"):
            continue
        if not 2 < len(name) <= 38 or re.search(r"https?:|www\.|[|@#]|\d{6}", name):
            continue
        where = " ".join((a.get("freeform") or "") for a in r["addresses"] or [])
        # Only the ground floor shows a board to the street.
        if UPSTAIRS.search(where + " " + name) or any(int(m) // d > 0 for p, d in FLOOR for m in re.findall(p, where.lower())):
            continue
        name = re.sub(r"\s*[-–(,/].*$", "", name) if len(name) > 24 else name
        key = (name.lower(), round(at[k].x / 60), round(at[k].y / 60))
        if len(name) < 3 or key in seen:
            continue
        seen.add(key)
        todo.append((k, kind, name))
    todo.sort(key=lambda t: -(rows[t[0]]["confidence"] or 0))
    before = len(todo)
    seen, todo = sighted(todo, at)

    def walls(k, poly):
        """Walls of a building with a street or car park in front and no neighbour against them."""
        c = shapely.get_coordinates(shapely.orient_polygons(poly).exterior if hasattr(shapely, "orient_polygons") else poly.exterior)
        if not shapely.is_ccw(shapely.linearrings(c)):
            c = c[::-1]
        e = c[1:] - c[:-1]
        size = np.hypot(*e.T)
        good = size > 4.2
        if not good.any():
            return None
        p, e, size = c[:-1][good], e[good], size[good]
        e = e / size[:, None]
        n = np.column_stack([e[:, 1], -e[:, 0]])  # outwards for a counter-clockwise ring
        mid = p + e * size[:, None] / 2
        look = shapely.linestrings(np.stack([mid + n * 0.6, mid + n * 32], 1))
        hit, _ = road.query(look, predicate="intersects")
        blocked, by = tree.query(shapely.linestrings(np.stack([mid + n * 0.6, mid + n * 4], 1)), predicate="intersects")
        faces = np.isin(np.arange(len(p)), hit) & ~np.isin(np.arange(len(p)), blocked[by != k])
        return (p[faces], e[faces], n[faces], size[faces]) if faces.any() else None

    # A board somebody has seen hangs on the nearest wall towards a street, whatever the building is.
    for kind, name, pin, tint in seen:
        best = None
        for k in tree.query(pin, predicate="dwithin", distance=45):
            if brows[k]["class"] in ("roof", "carport", "mosque"):
                continue
            for poly in getattr(shape[k], "geoms", [shape[k]]):
                w = walls(k, poly)
                if w is None:
                    continue
                q = np.array([pin.x, pin.y]) - w[0]
                s = (q * w[1]).sum(1)
                far = np.hypot((q * w[2]).sum(1), np.maximum(np.maximum(-s, s - w[3]), 0)).min()
                if best is None or far < best[0]:
                    best = far, k
        if best:
            shops[best[1]].append((kind, name, pin, tint))
        else:
            print("no wall for", name)
    ids = np.array([t[0] for t in todo])
    a, b = tree.query_nearest(at[ids], max_distance=16, all_matches=False)
    for i, k in zip(a, b):
        r = brows[k]
        mall = held.get(r["id"][:8], {}).get("kind") == "mall" or r["class"] == "mall" or (area[k] > 9000 and r["class"] in ("retail", "commercial"))
        home = use[k] == "residential" and H["height"][k] < 9 and area[k] < 700 and r["class"] not in ("retail", "commercial")
        if not mall and not home and r["class"] not in ("roof", "carport", "mosque", "parking"):
            shops[k].append(todo[i][1:] + (at[ids[i]], ""))
    out = []
    for k, items in shops.items():
        for poly in getattr(shape[k], "geoms", [shape[k]]):
            found = walls(k, poly)
            if found is None:
                continue
            p, e, n, size = found
            used = [[] for _ in p]
            for kind, name, pin, tint in items:
                q = np.array([pin.x, pin.y]) - p
                s = (q * e).sum(1)
                far = np.hypot((q * n).sum(1), np.maximum(np.maximum(-s, s - size), 0))
                want = float(np.clip(len(name) * 0.34 + 1.2, 3.4, 7.5))
                done = False
                for j in np.argsort(far)[:3]:
                    if far[j] > (46 if tint else 24):
                        break
                    w = min(want, size[j] - 0.8)
                    lo, hi = w / 2 + 0.4, size[j] - w / 2 - 0.4
                    # Slide along the wall to the nearest free stretch.
                    for step in range(0, 41):
                        t = np.clip(s[j], lo, hi) + (step + 1) // 2 * (1.2 if step % 2 else -1.2)
                        if lo <= t <= hi and all(abs(t - u) > (w + v) / 2 + 0.5 for u, v in used[j]):
                            used[j].append((t, w))
                            x, y = p[j] + e[j] * t
                            out.append([round(float(x), 1), round(float(y), 1), round(float(np.arctan2(-n[j][1], n[j][0])), 3), round(w, 1), kind, name + tint])
                            done = True
                            break
                    if done:
                        break
            break
    json.dump(out, open(CACHE / "signs.json", "w"), ensure_ascii=False)
    print("boards", len(out), "of", before, "seen", sum("\t" in q[5] for q in out), "of", len(seen), collections.Counter(s[4] for s in out).most_common())


if __name__ == "__main__":
    main()
