"""The state of every place that is compared with reality, checked and counted.

    python scripts/dubai-map/ledger/ledger.py            counts, and what is wrong with the tables
    python scripts/dubai-map/ledger/ledger.py next AREA  the scenes with the most open details

scenes.csv holds one row per viewpoint: a camera at a known place, the evidence it was compared with (numbers of the
pictures, never the pictures), who built it and who looked at it afterwards. open.csv holds what is still missing or
different there, gaps.csv real places that the game lacks or has in the wrong place. Rows keep their name when the map
is built again; places are found by coordinates, not by index."""

import csv
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
STATES = ("open", "in_progress", "needs_evidence", "built", "verified", "duplicate", "outside")
GAPS = ("open", "in_progress", "needs_evidence", "built", "verified", "outside")


def table(name):
    with (HERE / name).open(encoding="utf-8", newline="") as file:
        return list(csv.DictReader(file))


def faults(scenes, details, gaps):
    """What breaks the rules: nobody checks their own work, and nothing counts as done while something is open."""
    known = {row["record"]: row for row in scenes}
    if len(known) != len(scenes):
        yield "a scene stands in the table twice"
    left = Counter(row["record"] for row in details if int(row["weight"]) > 1)
    for name, row in known.items():
        state = row["status"]
        if state not in STATES:
            yield f"{name}: unknown state {state!r}"
        if state == "verified":
            if not all(row[k] for k in ("owner", "source", "comparison", "reviewer", "revision")):
                yield f"{name}: verified without evidence"
            if row["reviewer"] == row["owner"]:
                yield f"{name}: verified by its builder"
            if left[name]:
                yield f"{name}: verified, but {left[name]} details are open"
        if state in ("needs_evidence", "duplicate", "outside") and not row["reason"]:
            yield f"{name}: no reason given"
        if state == "duplicate" and row["canonical"] not in known:
            yield f"{name}: duplicate of nothing"
    for name in left.keys() - known.keys():
        yield f"{name}: open details without a scene"
    for row in gaps:
        if row["status"] not in GAPS:
            yield f"gap {row['record']}: unknown state {row['status']!r}"
        if not row["source"]:
            yield f"gap {row['record']}: no source"


def main():
    scenes, details, gaps = table("scenes.csv"), table("open.csv"), table("gaps.csv")
    if sys.argv[1:2] == ["next"]:
        weight = Counter()
        for row in details:
            weight[row["record"]] += int(row["weight"])
        rows = [r for r in scenes if r["area"] == sys.argv[2] and r["status"] in ("open", "in_progress")]
        for r in sorted(rows, key=lambda r: -weight[r["record"]])[:20]:
            print(f"{weight[r['record']]:4d}  {r['record']:18s} {r['lat']},{r['lon']} {r['place']}")
        return 0
    for area in sorted({row["area"] for row in scenes}):
        mine = [row for row in scenes if row["area"] == area]
        names = {row["record"] for row in mine}
        states = Counter(row["status"] for row in mine)
        print(f"{area:16s} {len(mine):4d} scenes  " + "  ".join(f"{k} {states[k]}" for k in STATES if states[k])
              + f"  open details {sum(row['record'] in names for row in details)}")
    print(f"{'gaps':16s} {len(gaps):4d}         " + "  ".join(f"{k} {n}" for k, n in Counter(r['status'] for r in gaps).items()))
    wrong = list(faults(scenes, details, gaps))
    print("\n".join(wrong[:40]) if wrong else "no faults in the tables")
    return bool(wrong)


if __name__ == "__main__":
    sys.exit(main())
