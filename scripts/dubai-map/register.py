"""The register: every building, name, board and stretch of road of the map, what its look rests on, and what comes next.

`basis` is called by tiles.py, the only place that knows where a building has its look from. After the build

    python register.py [FOLDER]

joins that with the names, the boards, the roads and the ledger. FOLDER is the owner's inventory of an earlier state
(Game search.csv, Game buildings.csv, Game storefronts.csv, Street context.csv, Reference leads.csv): records are matched
with today's by place and name, never by number. The whole lists go to WORK/register, one row per item; the repository
keeps the counts per tile, ledger/coverage.csv. How to read them: ledger/README.md.
"""
import collections
import csv
import gzip
import json
import re
import sys
from pathlib import Path

import numpy as np
import shapely
from scipy.spatial import cKDTree

from common import *

HERE = Path(__file__).resolve().parent / "ledger"
OUT = WORK / "register"
# What the look of a building rests on, from the firmest ground to the loosest.
RESTS = ["model",  # it has a model of its own
         "single",  # somebody looked at pictures or pages of this very building
         "group",  # one description, given to several buildings of one project
         "card",  # the kinds of houses, blocks or halls seen on pictures of its community
         "alike",  # the kinds of a community like it
         "typical",  # what is usual for its type
         "rule"]  # footprint, height and use from the map, everything else by rule
CELL = 100  # metres: the owner's inventory counts streets in squares of this size


def basis(rows, g, built, kinds, info, book, facts, gone):
    """Writes CACHE/basis.npz: one row for every building of the map, hand-made ones last."""
    spot = shapely.point_on_surface(np.array([b[0] for b in built]))
    x, y = shapely.get_x(spot), shapely.get_y(spot)
    of = np.full(len(built), -1)
    a, b = shapely.STRtree(g).query(spot, predicate="within")
    of[a[::-1]] = b[::-1]
    for i, v in info.items():
        of[i] = v["k"]
    card = {group: book.at(x, y, group) for group in ("houses", "blocks", "halls")}
    told = collections.Counter((f.get("name"), f.get("source")) for f in facts.values() if len(f) > 2)
    out = []
    for i, b in enumerate(built):
        r = rows[of[i]] if of[i] >= 0 else {}
        fact = facts.get((r.get("id") or "")[:8], {})
        shown = any(fact.get(k) for k in ("wall", "look", "style", "crown", "trim", "front"))
        group = "houses" if b[3] == 0 else "halls" if b[3] == 3 else "blocks"
        which = ""
        if shown and told[(fact.get("name"), fact.get("source"))] <= 5:
            rests = "single"
        elif shown:
            rests = "group"
        elif kinds[i]:
            entry = book.cards[card[group][i]] if card[group][i] >= 0 else {}
            which = entry.get("id", "typical")
            rests = {"seen": "card", "similar": "alike"}.get(entry.get("evidence"), "typical")
        else:
            which = (info.get(i) or {}).get("typed", "")
            rests = "typical" if which else "rule"
        out.append((r.get("id", "")[:8], x[i], -y[i], b[0].area, b[1], b[2], b[3], bool((info.get(i) or {}).get("known") or fact.get("height")),
                    RESTS.index(rests), which, (fact.get("name") or english(r.get("names")) or "")[:80]))
    for name, px, pz, area, high in gone:
        fact = facts.get(name, {})
        out.append((name, px, pz, area, 0, high, 255, True, 0, "", (fact.get("name") or "")[:80]))
    keys = "id", "x", "z", "area", "base", "height", "style", "measured", "rests", "card", "name"
    np.savez_compressed(CACHE / "basis.npz", **{k: np.array(v) for k, v in zip(keys, zip(*out))})


def unpack(path):
    """The opposite of pack in tiles.py."""
    raw = gzip.decompress(path.read_bytes())
    n = int.from_bytes(raw[:4], "little")
    head, at, out = json.loads(raw[4:4 + n]), 4 + n, {}
    for k, kind, size in head["a"]:
        kind = np.dtype(kind)
        out[k] = np.frombuffer(raw, kind, size, at)
        at += -(-kind.itemsize * size // 4) * 4
    return head, out


KINDS = ["other", "food", "stay", "shop", "health", "learn", "faith", "travel", "leisure", "building", "district", "street"]
# What stands on its own ground and is known by its body, not by a board on somebody else's.
OWN_BODY = {"stay", "learn", "faith", "travel", "leisure", "building"}
# Named in a building, but nothing on the street shows it.
INSIDE = re.compile(r"\b(llc|l\.l\.c|fzc|fze|fzco|fz|dmcc|consult\w*|advoca\w*|holding|trading|invest\w*|broker\w*|solutions?|services?|technolog\w*|"
                    r"contracting|management|media|marketing|software|studio|apartment|suite|floor|office)\b", re.I)


def plain(name):
    return re.sub(r"[\W_]+", " ", name.lower()).strip()


def alike(a, b):
    """Whether two names mean the same shop: one holds the words of the other."""
    a, b = set(plain(a).split()), set(plain(b).split())
    return bool(a and b) and len(a & b) >= max(min(len(a), len(b)) * 0.6, 1)


def cells(x, z):
    return np.floor(np.column_stack([x, z]) / CELL).astype(int)


def table(path, head, rows):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(head)
        w.writerows(rows)


def roads():
    """Middle of every stretch of up to 100 m of each street people drive on: x, z, class, name."""
    R = np.load(CACHE / "roads2.npz")
    pts, start, kind, name, names = R["pts"], R["start"], R["kind"], R["name"], R["names"]
    out = []
    for k in np.flatnonzero(kind <= 8):
        p = pts[start[k]:start[k + 1], :2]
        step = np.hypot(*np.diff(p, axis=0).T)
        far = np.concatenate([[0], np.cumsum(step)])
        n = max(int(np.ceil(far[-1] / CELL)), 1)
        at = (np.arange(n) + 0.5) / n * far[-1]
        out.append(np.column_stack([np.interp(at, far, p[:, 0]), -np.interp(at, far, p[:, 1]), np.full(n, kind[k]), np.full(n, name[k])]))
    return np.vstack(out), names


def main():
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    OUT.mkdir(exist_ok=True)
    B = dict(np.load(CACHE / "basis.npz"))
    here = np.column_stack([B["x"], B["z"]])
    tree = cKDTree(here)
    report = {"buildings": {RESTS[k]: int(n) for k, n in enumerate(np.bincount(B["rests"], minlength=len(RESTS)))}}
    print("buildings and parts", len(here), report["buildings"], "height known", int(B["measured"].sum()))

    # --- names: which building holds them, and whether a board shows them
    head, S = unpack(PUBLIC / "search.bin")
    names = S["t"].tobytes().decode().split("\n")
    at, kind = S["xy"].reshape(-1, 2).astype(float), S["k"]
    boards = json.load(open(CACHE / "signs.json"))
    shown = np.array([[b[0], -b[1]] for b in boards])
    btree = cKDTree(shown)
    host = tree.query(at, k=6, distance_upper_bound=90)
    near = btree.query_ball_point(at, 60)
    rows, tally = [], collections.Counter()
    for k, name in enumerate(names):
        what = KINDS[kind[k]]
        if what in ("district", "street"):
            tally[what] += 1
            continue
        found = [j for j in host[1][k] if j < len(here)]
        # The nearest middle is not always the right house: a large one reaches further.
        j = min(found, key=lambda j: np.hypot(*(here[j] - at[k])) - np.sqrt(B["area"][j]) / 2, default=-1)
        board = any(alike(name, boards[q][5]) for q in near[k])
        shows = "body" if what in OWN_BODY else "board" if board else "inside" if what in ("other", "health") or INSIDE.search(name) else "unseen"
        tally[shows] += 1
        rows.append((k, name, what, int(at[k][0]), int(at[k][1]), B["id"][j] if j >= 0 else "", RESTS[B["rests"][j]] if j >= 0 else "", shows))
    table(OUT / "names.csv", "id,name,kind,x,z,building,rests,shows".split(","), rows)
    report["names"] = dict(tally)
    print("names", len(names), dict(tally))
    table(OUT / "buildings.csv", "id,x,z,area,base,height,style,measured,rests,card,name".split(","),
          ((B["id"][k], round(here[k][0], 1), round(here[k][1], 1), round(B["area"][k]), round(B["base"][k], 1), round(B["height"][k], 1), B["style"][k], int(B["measured"][k]),
            RESTS[B["rests"][k]], B["card"][k], B["name"][k]) for k in range(len(here))))
    table(OUT / "boards.csv", "x,z,turn,width,colour,name".split(","), ((round(b[0], 1), round(-b[1], 1), round(b[2], 3), b[3], b[4], b[5]) for b in boards))

    # --- streets in squares of 100 m, with everything around them
    line, called = roads()
    cell = cells(line[:, 0], line[:, 1])
    squares, first, inverse = np.unique(cell, axis=0, return_index=True, return_inverse=True)
    inverse = inverse.ravel()
    best = np.full(len(squares), 9.0)
    np.minimum.at(best, inverse, line[:, 2])
    middle = (squares + 0.5) * CELL
    scenes = list(csv.DictReader(open(HERE / "scenes.csv", encoding="utf-8")))
    cam = np.array([PROJ(float(s["lon"]), float(s["lat"])) for s in scenes if s["lat"]]) * [1, -1]
    state = [s["status"] for s in scenes if s["lat"]]
    leads = np.zeros((0, 2))
    if folder:
        lead = [r for r in csv.DictReader(open(folder / "Reference leads.csv", encoding="utf-8-sig")) if r["location_type"] == "camera" and r["lat"]]
        leads = np.array([PROJ(float(r["lon"]), float(r["lat"])) for r in lead]) * [1, -1]
    count = lambda pts, far=CELL * 0.75: np.array([len(v) for v in cKDTree(pts).query_ball_point(middle, far)]) if len(pts) else np.zeros(len(middle), int)
    seen = {s: count(cam[[q == s for q in state]]) for s in ("verified", "built", "open")}
    lead = count(leads, CELL)
    houses, body = tree.query_ball_point(middle, 90), np.array([k <= 9 for k in kind])
    label = count(at[body], 90)
    board = count(shown, 90)
    firm = np.array([(np.array(B["rests"])[v] <= 3).mean() if len(v) else 1.0 for v in houses])
    # Roads that many people know come first, then what has names and boards but nobody has looked at yet.
    traffic = np.array([8, 7, 6, 5, 4, 3, 2, 1.5, 1])[best.astype(int).clip(0, 8)]
    looked = 1.0 * (seen["verified"] > 0) + 0.6 * (seen["built"] > 0)
    rank = traffic * (1 + np.log1p(label + 3 * board)) * (1.35 - firm) * (1 - looked.clip(0, 1))
    order = np.argsort(-rank)
    word = [str(called[int(line[first[k], 3])]) for k in range(len(squares))]
    table(OUT / "streets.csv", "rank,x,z,road_class,street,names,boards,buildings,firm,verified,built,open,leads".split(","),
          ((round(rank[k], 2), *(int(v) for v in middle[k]), int(best[k]), word[k], int(label[k]), int(board[k]), len(houses[k]), round(firm[k], 2),
            *(int(seen[s][k]) for s in ("verified", "built", "open")), int(lead[k])) for k in order))
    any_ = sum(seen.values()) + lead
    report["streets"] = dict(squares=len(squares), viewpoints=2 * len(line), scene_verified=int((seen["verified"] > 0).sum()), scene_built=int((seen["built"] > 0).sum()),
                             scene_open=int((seen["open"] > 0).sum()), picture_near=int((any_ > 0).sum()), no_picture=int((any_ == 0).sum()))
    print("streets", report["streets"])

    # --- per tile
    T = lambda x, z: (np.floor((x - X0) / TILE).astype(int), np.floor((z + Y0 + NY * BLOCK) / TILE).astype(int))
    per = collections.defaultdict(collections.Counter)
    for i, j, r in zip(*T(B["x"], B["z"]), B["rests"]):
        per[i, j][RESTS[r]] += 1
    for i, j in zip(*T(at[body, 0], at[body, 1])):
        per[i, j]["names"] += 1
    for i, j in zip(*T(shown[:, 0], shown[:, 1])):
        per[i, j]["boards"] += 1
    for k, (i, j) in enumerate(zip(*T(middle[:, 0], middle[:, 1]))):
        per[i, j]["squares"] += 1
        for s in ("verified", "built"):
            per[i, j][s] += int(seen[s][k] > 0)
        per[i, j]["pictures"] += int(any_[k] > 0)
    keys = [*RESTS, "names", "boards", "squares", "pictures", "built", "verified"]
    table(HERE / "coverage.csv", ["tile", *keys], ([f"{i}_{j}", *(per[i, j][k] for k in keys)] for i, j in sorted(per)))

    if folder:
        report["inventory"] = reconcile(folder, names, at, here, B, boards, shown)
        print("inventory", json.dumps(report["inventory"]))
    (OUT / "report.json").write_text(json.dumps(report, indent=1))


def reconcile(folder, names, at, here, B, boards, shown):
    """What became of every record of an older inventory: same, moved or changed, gone. New ones are counted too."""
    out = {}
    old = list(csv.DictReader(open(folder / "Game search.csv", encoding="utf-8-sig")))
    here_, rows, stat, used = collections.defaultdict(list), [], collections.Counter(), set()
    for k, n in enumerate(names):
        here_[plain(n)].append(k)
    for r in old:
        p = np.array([float(r["x"]), float(r["z"])])
        same = sorted((np.hypot(*(at[k] - p)), k) for k in here_.get(plain(r["name"]), []) if k not in used)
        what = "gone" if not same or same[0][0] > 400 else "same" if same[0][0] < 3 else "moved"
        if what != "gone":
            used.add(same[0][1])
        stat[what] += 1
        rows.append((f"place/{r['id']}", what, same[0][1] if what != "gone" else ""))
    out["place"] = dict(stat, new=len(names) - len(used))
    old = list(csv.DictReader(open(folder / "Game buildings.csv", encoding="utf-8-sig")))
    p = np.array([[float(r["x"]), float(r["z"])] for r in old])
    high = np.array([float(r["height_field_m"]) for r in old])
    far, k = cKDTree(here).query(p)
    stat = collections.Counter()
    for q, r in enumerate(old):
        what = "gone" if far[q] > 12 else "model" if B["rests"][k[q]] == 0 else "height" if abs(B["height"][k[q]] - high[q]) > 1 else "same"
        stat[what] += 1
        rows.append((f"solid/{r['tile']}/{r['solid_index']}", what, B["id"][k[q]] if what != "gone" else ""))
    out["solid"] = dict(stat, new=int((cKDTree(p).query(here)[0] > 12).sum()))
    old = list(csv.DictReader(open(folder / "Game storefronts.csv", encoding="utf-8-sig")))
    stat, tree = collections.Counter(), cKDTree(shown)
    for r in old:
        far = [k for k in tree.query_ball_point([float(r["x"]), float(r["z"])], 40) if plain(boards[k][5]) == plain(r["name"])]
        stat["same" if far else "gone"] += 1
        rows.append((f"sign/{r['tile']}/{r['sign_index']}", "same" if far else "gone", far[0] if far else ""))
    out["sign"] = dict(stat)
    table(OUT / "inventory.csv", ["record", "state", "now"], rows)
    return out


if __name__ == "__main__":
    main()
