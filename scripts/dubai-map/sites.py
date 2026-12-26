"""Places modelled as a whole: what the map leaves out there, and what the models add to it.

sites/<name>.json holds plants, lamps and cleared ground in metres from the middle of
the site (x east, z south); sites/index.json says where each site lies, which mapped
ways its model draws itself, and which streets and car parks are paved with blocks.
"""
import json
from pathlib import Path

import numpy as np
import shapely

HERE = Path(__file__).parent / "sites"
# Places with several files are listed in index.json; a place with one file says there where it lies ("origin").
SITES = json.loads((HERE / "index.json").read_text())
SITES += [dict(q, name=f.stem, files=[f.stem]) for f in sorted(HERE.glob("*.json")) for q in [json.loads(f.read_text())] if isinstance(q, dict) and "origin" in q]
for _s in SITES:
    for _k, _v in dict(ways=[], blocks=[], widths={}, blocked=None, clear=[], level=None).items():
        _s.setdefault(_k, _v)
WAYS = {w for s in SITES for w in s["ways"]}  # drawn by the model
BLOCKS = {w for s in SITES for w in s["blocks"]}  # paved with grey blocks


WIDTHS = {int(w): v for s in SITES for w, v in s["widths"].items()}  # kerb to kerb, measured on pictures


def paved_part(ways, line):
    """Where a ring road changes between asphalt and blocks: fractions of its length, and a test for one of them.
    Angles run clockwise from east round the middle of the site."""
    for s in SITES:
        b = s["blocked"]
        if b and b["way"] in ways:
            f = np.linspace(0, 1, max(int(line.length / 2), 2) + 1)
            p = shapely.get_coordinates(shapely.line_interpolate_point(line, f, normalized=True)) - [s["origin"][0] + b["middle"][0], -(s["origin"][1] + b["middle"][1])]
            a = np.degrees(np.arctan2(-p[:, 1], p[:, 0]))
            on = np.any([(a - lo) % 360 < hi - lo for lo, hi in b["arcs"]], 0)
            return f[1:][np.diff(on)].tolist(), lambda v: bool(on[int(round(v * (len(f) - 1)))])
    return [], None


def made_of(sources, segment):
    """OpenStreetMap ways a road was made from, or the start of its own id where it comes from elsewhere."""
    return {int(q["record_id"][1:].split("@")[0]) for q in sources or [] if (q["record_id"] or "").startswith("w") and not q["property"]} or {segment[:8]}


def _parts(key):
    for s in SITES:
        for name in s["files"]:
            f = HERE / f"{name}.json"
            if f.exists():
                yield s["origin"], json.loads(f.read_text()).get(key) or []


def _shrubs(every=20.0, kind=48):
    """Low desert shrubs on open sand, one to so many square metres, never two at one spot."""
    rng = np.random.default_rng(11)
    for n, (o, v) in enumerate(_parts("sand")):
        for ring in v:
            q = shapely.make_valid(shapely.Polygon([(o[0] + x, -(o[1] + z)) for x, z in ring]))
            x0, y0, x1, y1 = q.bounds
            step = every ** 0.5
            gx, gy = np.meshgrid(np.arange(x0, x1, step), np.arange(y0, y1, step))
            p = np.column_stack([gx.ravel(), gy.ravel()])
            p += rng.random(p.shape) * step * 0.85
            p = p[shapely.contains_xy(q, p)]
            yield np.column_stack([p, np.full(len(p), kind), 0.7 + 0.8 * rng.random(len(p)) ** 2])


def plants():
    """x, y (north), kind, turn and size of every plant, from [x, z, kind, size, turn]; the last two may be left out."""
    out = [(o[0] + p[0], -(o[1] + p[1]), *p[2:5], *[np.nan] * (5 - len(p))) for o, v in _parts("plants") for p in v]
    out = np.vstack([np.array(out, float).reshape(-1, 5), *[np.column_stack([q, np.full(len(q), np.nan)]) for q in _shrubs()]])
    r = np.random.default_rng(7).random((len(out), 2))
    size = np.where(np.isfinite(out[:, 3]), out[:, 3], np.where(np.isin(out[:, 2], (13, 45, 47, 48)), 1, 0.75 + 0.4 * r[:, 1]))
    turn = np.where(np.isfinite(out[:, 4]), out[:, 4], r[:, 0] * 2 * np.pi) % (2 * np.pi)
    return np.column_stack([out[:, :3], turn, size])


def lamps():
    return [(np.array([o[0] + p[0], -(o[1] + p[1])]), p[2]) for o, v in _parts("lamps") for p in v]


def cleared():
    """Ground where the map places no plants or furniture of its own."""
    rings = [[(o[0] + x, -(o[1] + z)) for x, z in ring] for o, v in _parts("clear") for ring in v]
    rings += [[(s["origin"][0] + x, -(s["origin"][1] + z)) for x, z in ring] for s in SITES if s["files"] != [s["name"]] for ring in s["clear"]]
    return shapely.make_valid(shapely.union_all([shapely.make_valid(shapely.Polygon(r)) for r in rings]))


def rises():
    """Heights of roads after pictures, see rise.py."""
    return [(o, v) for o, r in _parts("rise") for v in r]


def rings(key):
    """All rings of the sites under one key, in map metres."""
    return [shapely.make_valid(shapely.Polygon([(o[0] + x, -(o[1] + z)) for x, z in ring])) for o, v in _parts(key) for ring in v]


def bare():
    """Decks whose parapets, railings and piers a model brings itself."""
    return shapely.make_valid(shapely.union_all([r for key in ("bare", "bridged", "low") for r in rings(key)]))


def own():
    """Ground whose walls, pools, lawns and parking areas the model brings itself."""
    rings = [[(o[0] + x, -(o[1] + z)) for x, z in ring] for o, v in _parts("own") for ring in v]
    return shapely.make_valid(shapely.union_all([shapely.make_valid(shapely.Polygon(r)) for r in rings]))


def cut():
    """Parts of mapped outlines whose place a model takes, "cut": the building stays, without them."""
    rings = [[(o[0] + x, -(o[1] + z)) for x, z in ring] for o, v in _parts("cut") for ring in v]
    return shapely.make_valid(shapely.union_all([shapely.make_valid(shapely.Polygon(r)) for r in rings]))


def painted():
    """Ground painted after pictures, "painted": [[kind, ring], ...] with the kinds of KIND in tiles.py (1 lawn, 2 garden, 6 sand, 13 stone)."""
    return [(k, shapely.to_wkt(shapely.make_valid(shapely.Polygon([(o[0] + x, -(o[1] + z)) for x, z in ring])))) for o, v in _parts("painted") for k, ring in v]
