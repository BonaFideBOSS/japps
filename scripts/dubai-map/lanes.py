"""Lanes of every road: direction, count per direction, turn lanes and where they come from.

Every Overture road lists the OpenStreetMap ways it was made of and which part each
covers, so tags are matched by way id. What OpenStreetMap does not say stays an estimate:

    3  tagged on the way itself
    2  tagged, but how a two-way total splits is assumed
    1  carried on from the next piece of the same road, never across a junction
    0  the usual count of that class in Dubai
"""
import collections
import pickle

import numpy as np
import shapely
import shapely.ops

from common import *

TAGGED, SPLIT, CARRIED, USUAL = 3, 2, 1, 0
SAME = {"motorway": 0, "trunk": 1, "primary": 2, "secondary": 3, "tertiary": 4, "residential": 5, "living_street": 5,
        "unclassified": 6, "service": 7, "road": 7}
# Arrow codes of street.ts, by what a lane allows.
ARROWS = {"through": 1, "left": 2, "right": 3, "left;through": 4, "through;right": 5, "left;right": 6, "reverse": 7, "left;reverse": 8,
          "merge_to_left": 9, "merge_to_right": 10}


def whole(v):
    return int(v) if v and v.isdigit() and 0 < int(v) < 16 else 0


def arrow(text):
    """One lane of a turn:lanes tag as an arrow code, 0 without an arrow."""
    v = {q.replace("slight_", "").replace("sharp_", "") for q in text.split(";")} - {"none", ""}
    return ARROWS.get(";".join(sorted(v, key="left through right reverse merge_to_left merge_to_right".split().index)) if v <= {
        "left", "through", "right", "reverse", "merge_to_left", "merge_to_right"} else "", 1 if "through" in v else 0)


def turns(tags, key, n):
    """Arrows per lane from the left, () where untagged or at odds with the lane count."""
    v = tags.get(key)
    return tuple(arrow(q) for q in v.split("|")) if v and len(v.split("|")) == n else ()


def read(tags, oneway):
    """(forward, backward, arrows forward, arrows backward, trust) along the way, None if untagged."""
    n, f, b = (whole(tags.get(k)) for k in ("lanes", "lanes:forward", "lanes:backward"))
    if oneway:
        n = n or f or len((tags.get("turn:lanes") or tags.get("turn:lanes:forward") or "").split("|")) * ("turn:lanes" in tags)
        return (n, 0, turns(tags, "turn:lanes", n) or turns(tags, "turn:lanes:forward", n), (), TAGGED) if n else None
    if not n and not (f and b):
        return None
    trust = TAGGED
    if not (f and b):
        if f and n > f:
            b = n - f
        elif b and n > b:
            f = n - b
        elif n == 1:
            f, b = 1, 0  # one lane shared by both directions
        else:
            f, b = (n + 1) // 2, n // 2
            trust = SPLIT if n % 2 else TAGGED
    return f, b, turns(tags, "turn:lanes:forward", f), turns(tags, "turn:lanes:backward", b), trust


def turned(a):
    return a[1], a[0], a[3], a[2], a[4]


class Ways:
    def __init__(self):
        ways, _, _ = pickle.load(open(CACHE / "osm_ways.pkl", "rb"))
        self.of = {w[0]: w for w in ways}
        n = np.array([len(w[4]) for w in ways])
        self.line = project(shapely.linestrings([(p[1], p[2]) for w in ways for p in w[4]], indices=np.repeat(np.arange(len(ways)), n)))
        self.ids = np.array([w[0] for w in ways])
        self.at = {w: k for k, w in enumerate(self.ids.tolist())}
        self.tree = shapely.STRtree(self.line)
        self.count = collections.Counter()

    def along(self, k, line):
        """Whether way k runs the same way as the line."""
        c = shapely.get_coordinates(self.line[k])
        a, b = shapely.line_locate_point(line, shapely.points(c[[0, -1]]))
        return b >= a

    def tags(self, record, line, kind, oneway):
        """Lanes of the way a stretch of road was made from; by position if that id is gone."""
        k = self.at.get(int(record[1:].split("@")[0])) if (record or "").startswith("w") else None
        self.count["by id" if k is not None else "id gone"] += line.length
        if k is None:
            m = line.interpolate(0.5, normalized=True)
            a, b = shapely.get_coordinates([line.interpolate(max(line.length / 2 - 3, 0)), line.interpolate(line.length / 2 + 3)])
            u = (b - a) / (np.hypot(*(b - a)) + 1e-9)
            best = None
            for q in self.tree.query(m, predicate="dwithin", distance=2.5):
                t = self.of[int(self.ids[q])][3]
                if SAME.get(t["highway"].replace("_link", "")) != kind and not (kind == 8 and t["highway"] == "service"):
                    continue
                s = shapely.line_locate_point(self.line[q], m)
                c, d = shapely.get_coordinates([self.line[q].interpolate(max(s - 3, 0)), self.line[q].interpolate(s + 3)])
                v = (d - c) / (np.hypot(*(d - c)) + 1e-9)
                if abs(u @ v) > 0.98 and (not oneway or u @ v > 0):
                    best = min(best or (9, 0), (shapely.distance(self.line[q], m), int(q)))
            if best is None:
                return None
            k = best[1]
            self.count["by position"] += line.length
        got = read(self.of[int(self.ids[k])][3], oneway)
        if got and not oneway and (got[0] != got[1] or got[2] or got[3]) and not self.along(k, line):
            got = turned(got)
            self.count["turned round"] += line.length
        return got


def cut(line, a, b):
    """The part of a line between two fractions of its length."""
    return line if a <= 0 and b >= 1 else shapely.ops.substring(line, a, b, normalized=True)


def divide(s, stops):
    """One road as several, end to end; connectors, levels and tunnels keep their place."""
    stops, L = sorted({0.0, 1.0, *stops}), s["line"].length
    out = []
    for n, (a, b) in enumerate(zip(stops[:-1], stops[1:])):
        eps, w = 0.02 / max(L, 1), b - a
        to = lambda v: float(np.clip((v - a) / w, 0, 1))
        con = [(c, to(v)) for c, v in s["con"] if a - eps <= v <= b + eps]
        for v in (a, b):
            if 0 < v < 1 and not any(abs(q - v) <= eps for _, q in s["con"]):
                con.append((f"cut {s['row']} {s['span'][0] + v * (s['span'][1] - s['span'][0]):.6f}", to(v)))
        inside = lambda rows: [(to(r[0]), to(r[1]), *r[2:]) for r in rows if r[1] > a + eps and r[0] < b - eps]
        out.append({**s, "line": cut(s["line"], a, b), "con": con, "levels": inside(s["levels"]), "tunnels": inside(s["tunnels"]),
                    "span": (s["span"][0] + a * (s["span"][1] - s["span"][0]), s["span"][0] + b * (s["span"][1] - s["span"][0]))})
    return out


def usual(seg):
    """The count that most kilometres of a class have, for roads without a tag."""
    km = collections.defaultdict(collections.Counter)
    for s in seg:
        if s["lanes"] and s["lanes"][4] >= SPLIT:
            km[s["kind"], s["link"], s["oneway"]][s["lanes"][:2] if s["oneway"] else (max(s["lanes"][0], 1), max(s["lanes"][1], 1))] += s["line"].length
    return {k: v.most_common(1)[0][0] for k, v in km.items()}


def fill(seg):
    """Untagged roads: carried on where nothing joins or leaves, the usual count elsewhere."""
    arms = collections.defaultdict(list)
    for i, s in enumerate(seg):
        if s["kind"] <= 8:
            for c, v in s["con"]:
                if v > 0.0001:
                    arms[c].append((i, 1))
                if v < 0.9999:
                    arms[c].append((i, 0))
    pairs = collections.defaultdict(list)
    for v in arms.values():
        big = [(i, e) for i, e in v if seg[i]["kind"] < 7]  # driveways do not change a road
        if len(big) == 2 and big[0][0] != big[1][0]:
            (i, e), (j, f) = big
            a, b = seg[i], seg[j]
            if a["kind"] == b["kind"] and a["link"] == b["link"] and a["oneway"] == b["oneway"]:
                pairs[i].append((j, e != f))
                pairs[j].append((i, e != f))
    todo = [i for i, s in enumerate(seg) if s["lanes"] and s["kind"] < 7]
    while todo:
        i = todo.pop()
        for j, same in pairs[i]:
            if not seg[j]["lanes"]:
                f, b = seg[i]["lanes"][:2]
                seg[j]["lanes"] = (*((f, b) if same else (b, f)), (), (), CARRIED)
                todo.append(j)
    most = usual(seg)
    for s in seg:
        if s["kind"] <= 8 and not s["lanes"]:
            s["lanes"] = (*most.get((s["kind"], s["link"], s["oneway"]), (1, 0) if s["oneway"] else (1, 1)), (), (), USUAL)
    return most


def grid(kind, oneway, width, n, strips=None):
    """Distance of the first lane from the right-hand edge, and the width of a lane.
    `strips`: asphalt beside the lanes on the right and on the left where pictures show it, else zeros."""
    spare = np.maximum(width - n * 3.5, 0.5)
    share = np.where(oneway & (kind <= 1), 0.64, 0.5)
    if strips is not None:
        both = strips.sum(1)[:, None]
        spare = np.where(both > 0, np.minimum(spare, np.maximum(both, 0.5)), spare)
        share = np.where(both > 0, strips[:, :1] / np.maximum(both, 1e-9), share)
    return spare * share, (width - spare) / np.maximum(n, 1)
