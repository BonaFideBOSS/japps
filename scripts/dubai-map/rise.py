"""Stage 5b, after metro.py: heights that pictures show, for roads whose bridges the map tags much longer than they are.

sites/<name>.json, "rise": [{"axis": [[x, z], ...] the middle of the bridge, "top": [[metres along the axis, metres above the sea], ...],
 "ways": [OpenStreetMap ways that follow it], "level": [ring where everything else lies on the ground],
 "across": {way: metres to the right of the axis where its middle runs}, "from": [first and last metre of that],
 "fall": [slip roads that go down from it to the ground], "keep": [ways left as they are],
 "flat": [ways that lie on the ground all along, whatever their tags say]}], all in metres of the site.
"top" is rounded over some 24 m. An entry may instead hold corrections of the plan, without an axis:
 "lines": {way: [[x, z], ...] the course of the way between the first and the last of these points},
 "lanes": [{"way", "from": [x, z], "to": [x, z] seen in the direction of the way, "lanes": lanes that way, "back": lanes against it, "width": kerb to kerb, or [at the start, at the end],
            "turn": [arrow of every lane from the left, see lanes.py], "right": metres by which its middle lies further right, or [start, end],
            "opens": 1 where the last lane begins on the right along this stretch, 0 on the left}],
 "heights": {way: [[x, z, metres above the ground], ...]} for ramps whose course is right; between the points it rises evenly,
 "grey": [rings in which the walls under ramps are bare concrete instead of sandstone]}.
In the end `ramps.clear` parts ramps from the roads that they lie in, and `slopes.eased` rounds all rises and falls.
"""
import numpy as np
import shapely

import lanes as known
import ramps
import sites
import slopes
from common import CACHE, WORK, pq, terrain_at


def profile(top, step=2.0, soft=24.0):
    """Distance and height, the corners of the given line rounded off."""
    top = np.array(top, float)
    d = np.arange(top[0, 0] - soft, top[-1, 0] + soft + step, step)
    n = int(soft / step) | 1
    h = np.interp(d, top[:, 0], top[:, 1])
    h = np.convolve(np.pad(h, n // 2, mode="edge"), np.ones(n) / n, "valid")
    return d, h


def place(axis, p):
    """Metres along a line and to its right for every point, and the way to its right there. The ends run on."""
    a, u = axis[:-1], np.diff(axis, axis=0)
    long = np.hypot(*u.T)
    u = u / long[:, None]
    far = np.r_[0, np.cumsum(long)]
    s = ((p[:, None] - a) * u).sum(2)
    lo, hi = np.zeros(len(a)), long.copy()
    lo[0], hi[-1] = -np.inf, np.inf
    q = a + u * np.clip(s, lo, hi)[:, :, None]
    k = np.hypot(*(p[:, None] - q).transpose(2, 0, 1)).argmin(1)
    i = np.arange(len(p))
    side = np.column_stack([u[k, 1], -u[k, 0]])
    return far[k] + np.clip(s, lo, hi)[i, k], ((p - a[k]) * side).sum(1), side


def redraw(q, line):
    """The points of a road with its course between both ends of `line` replaced by it."""
    old = shapely.linestrings(q[:, :2])
    a, b = shapely.line_locate_point(old, shapely.points(line[[0, -1]]))
    if a > b:
        a, b, line = b, a, line[::-1]
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]
    t = np.linspace(a, b, len(line))
    z = np.interp(t, s, q[:, 2])
    carried = q[np.clip(np.searchsorted(s, t, "right") - 1, 0, len(q) - 1), 3]  # a bridge stays one
    return np.vstack([q[s < a - 0.5], np.column_stack([line, z, carried]), q[s > b + 0.5]])


def cut(R, parts, i, at):
    """Splits road i at `at` metres; the new road behind it is appended. Returns its number."""
    q, n = parts[i], len(parts)
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]
    p = np.array([np.interp(at, s, q[:, k]) for k in range(4)])
    p[3] = 0
    parts[i], back = np.vstack([q[s < at - 0.3], p]), np.vstack([p, q[s > at + 0.3]])
    parts.append(back)
    for k, v in R.items():
        if k not in ("pts", "start", "names"):
            R[k] = np.concatenate([v, v[i:i + 1]])
    a, b = R["span"][i]
    m = a + (b - a) * at / s[-1]
    R["span"][i], R["span"][n] = (a, m), (m, b)
    far = R["through"][i, 1].copy()
    R["through"][n, 0], R["through"][n, 1], R["through"][i, 1] = (i, 1), far, (n, 0)
    if far[0] >= 0:
        R["through"][far[0], far[1]] = n, 1
    for k in ("width", "layout"):  # both ends of the new roads get the value in between
        mid = (R[k][i, 0] + R[k][i, 1]) / 2
        R[k][i, 1] = R[k][n, 0] = mid
    return n


def repaint(R, parts, i, v, w):
    """Lanes, arrows, width and place of the stretch of road i between two points."""
    line = shapely.linestrings(parts[i][:, :2])
    long = shapely.length(line)
    a, b = sorted(shapely.line_locate_point(line, shapely.points(w([v["from"], v["to"]]))))
    if b - a < 3:
        return 0
    if b < long - 3:
        cut(R, parts, i, b)
    if a > 3:
        i = cut(R, parts, i, a)
    back, wide = v.get("back", 0), np.ones(2) * v["width"]
    n = v["lanes"] + back
    R["pair"][i], R["lanes"][i], R["trust"][i], R["width"][i] = (n - back, back), n, known.TAGGED, wide
    R["turn"][i] = 0
    R["turn"][i, 0, :len(v.get("turn", ()))] = v.get("turn", ())
    R["layout"][i] = np.column_stack(known.grid(R["kind"][i], True, wide, n))
    if "opens" in v:  # one lane more begins here, on the right (1) or the left (0)
        first, lane = known.grid(R["kind"][i], True, wide[:1], n - 1)
        R["layout"][i, 0] = first[0] - v["opens"] * lane[0], lane[0]
    if "right" in v:
        q = parts[i].copy()
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]
        t = np.linspace(0, s[-1], max(int(s[-1] / 6), 1) + 1)
        q = np.column_stack([np.interp(t, s, q[:, k]) for k in range(4)])
        u = np.gradient(q[:, :2], axis=0)
        u /= np.hypot(*u.T)[:, None] + 1e-9
        q[:, :2] += np.column_stack([u[:, 1], -u[:, 0]]) * np.interp(t, [0, s[-1]], np.ones(2) * v["right"])[:, None]
        parts[i] = q
    return 1


def replan(R, parts, o, v, made_of):
    """Corrections of the plan. Returns how many roads they reached."""
    w = lambda q: np.array([[o[0] + a[0], -(o[1] + a[1])] for a in q], float)
    lines, done = {int(k): w(q) for k, q in v.get("lines", {}).items()}, 0
    wanted = {*lines, *(q["way"] for q in v.get("lanes", ()))}
    near = shapely.box(*shapely.total_bounds(shapely.multipoints(np.vstack([*lines.values(), *[w([q["from"], q["to"]]) for q in v.get("lanes", ())]])))).buffer(60).bounds
    first = [None if p is None else p[0] for p in parts]
    P, st = R["pts"], R["start"]
    lo, hi = np.minimum.reduceat(P[:, :2], st[:-1]), np.maximum.reduceat(P[:, :2], st[:-1])
    for i in np.flatnonzero((hi[:, 0] > near[0]) & (lo[:, 0] < near[2]) & (hi[:, 1] > near[1]) & (lo[:, 1] < near[3])):
        own = made_of(i) & wanted
        if not own:
            continue
        if parts[i] is None:
            parts[i] = P[st[i]:st[i + 1]].copy()
        for way in own & set(lines):
            if shapely.distance(shapely.linestrings(parts[i][:, :2]), shapely.points(lines[way][len(lines[way]) // 2])) < 12:
                parts[i] = redraw(parts[i], lines[way])
                done += 1
        for q in v.get("lanes", ()):
            if q["way"] in own:  # also on the roads that a cut has made of this one
                for j in [i, *[k for k in range(len(first), len(parts)) if R["row"][k] == R["row"][i]]]:
                    done += repaint(R, parts, j, q, w)
    return done


def relevel(R, items, made_of):
    """`R` as in roads2.npz, `items` gives (origin, rise), `made_of` the ways of a road. Returns R with new heights and points."""
    R = dict(R)
    P, st = R["pts"], R["start"]
    n = len(st) - 1
    parts = [None] * n
    lo = np.minimum.reduceat(P[:, :2], st[:-1])
    hi = np.maximum.reduceat(P[:, :2], st[:-1])
    done = 0
    items = list(items)
    for o, v in items:
        if "axis" not in v:
            continue
        w = lambda q: np.array([[o[0] + a[0], -(o[1] + a[1])] for a in q], float)
        axis = w(v["axis"])
        d, h = profile(v["top"])
        ring = shapely.make_valid(shapely.Polygon(w(v["level"])))
        shapely.prepare(ring)
        x0, y0, x1, y1 = ring.bounds
        ways, keep, fall = set(v["ways"]), set(v.get("keep", ())), set(v.get("fall", ()))
        flat = set(v.get("flat", ()))
        across, (r0, r1) = {int(k): m for k, m in v.get("across", {}).items()}, v.get("from", (0, 0))
        for i in np.flatnonzero((hi[:, 0] > x0) & (lo[:, 0] < x1) & (hi[:, 1] > y0) & (lo[:, 1] < y1)):
            q = parts[i] if parts[i] is not None else P[st[i]:st[i + 1]]
            own = made_of(i)
            if own & keep or int(R["kind"][i]) in (20, 22):
                continue
            if own & flat:
                parts[i] = q.copy()
                parts[i][:, 2:] = 0
                continue
            if own & (ways | fall):  # finer, so that the ramp is round
                s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]
                along = np.unique(np.r_[s, np.arange(0, s[-1], 6.0)])
                along = along[np.r_[True, np.diff(along) > 0.4]]
                along[-1] = s[-1]
                f = np.column_stack([np.interp(along, s, q[:, k]) for k in range(3)] + [np.zeros(len(along))])
                m = shapely.contains_xy(ring, f[:, :2])
                if not m.any():
                    continue
                f[:, 3] = q[np.clip(np.searchsorted(s, along, "right") - 1, 0, len(q) - 1), 3]
                e, off, side = place(axis, f[:, :2])
                for way in own & set(across):  # carriageways and track lie beside each other, not on each other
                    t = np.clip(np.minimum(e - r0, r1 - e) / 28, 0, 1)
                    f[:, :2] += side * (t * t * (3 - 2 * t) * (across[way] - off) * m)[:, None]
                over = np.interp(e, d, h) - terrain_at(f[:, :2])
                if own & ways:
                    over = np.where(over < 0.06, 0, over)
                    up = np.convolve(np.pad(over, 2, mode="edge") > 0, np.ones(5), "valid") > 0
                    f[m & up, 3] = 4  # the model carries it: no girders, walls or trough of the map
                else:  # from the height of its joint down to the ground
                    t = along / s[-1]
                    if abs(off[-1]) < abs(off[0]):
                        t = 1 - t
                    over = max(over[t.argmin()], 0) * (1 - t * t * (3 - 2 * t))
                    over = np.where(over < 0.06, 0, over)
                    f[m, 3] = 0
                f[m, 2] = over[m]
                # Points on the ground say nothing.
                need = np.r_[True, (f[1:-1, 2] > 0) | (f[:-2, 2] > 0) | (f[2:, 2] > 0) | np.isin(along[1:-1], s), True]
                parts[i] = f[need]
            else:
                m = shapely.contains_xy(ring, q[:, :2])
                if not m.any() or not np.abs(q[m, 2]).max():
                    continue
                if (q[:, 3].astype(int) & 3).any():  # a bridge or tunnel of its own
                    continue
                f = q.copy()
                f[m, 2:] = 0
                parts[i] = f
            done += 1
    plans = sum(replan(R, parts, o, v, made_of) for o, v in items if "lines" in v or "lanes" in v)
    for o, v in items:
        for way, line in v.get("heights", {}).items():
            line = np.array(line, float)
            c = np.column_stack([o[0] + line[:, 0], -(o[1] + line[:, 1])])
            along, line_ = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))], shapely.linestrings(c)
            x0, y0, x1, y1 = shapely.bounds(line_)
            near = np.flatnonzero((hi[:, 0] > x0) & (lo[:, 0] < x1) & (hi[:, 1] > y0) & (lo[:, 1] < y1))
            near = [i for i in near if int(way) in made_of(i)]
            cuts = [k for k in range(n, len(parts)) if R["row"][k] in set(R["row"][near])]  # pieces that `lanes` has made
            for i in [*near, *cuts]:
                q = parts[i] if parts[i] is not None else P[st[i]:st[i + 1]]
                s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]
                t = np.unique(np.r_[s, np.arange(3, s[-1] - 1.5, 4.0)])  # finer, so that the ramp is round
                f = np.column_stack([*(np.interp(t, s, q[:, k]) for k in range(3)), q[np.clip(np.searchsorted(s, t, "right") - 1, 0, len(q) - 1), 3]])
                at = shapely.points(f[:, :2])
                m = shapely.distance(line_, at) < 3
                f[m, 2] = np.interp(shapely.line_locate_point(line_, at[m]), along, line[:, 2])
                f[m & (f[:, 2] < 0.02), 3] = 0
                parts[i] = f
    for o, v in items:
        for ring in v.get("grey", ()):
            ring = shapely.make_valid(shapely.Polygon([(o[0] + x, -(o[1] + z)) for x, z in ring]))
            shapely.prepare(ring)
            for i in range(len(parts)):
                if R["kind"][i] > 8 or parts[i] is None and not shapely.box(*lo[i], *hi[i]).intersects(ring):
                    continue
                q = parts[i] if parts[i] is not None else P[st[i]:st[i + 1]].copy()
                m = shapely.contains_xy(ring, q[:, 0], q[:, 1])
                if m.any() and q[m, 2].max() > 0.05:
                    q[m, 3] = q[m, 3].astype(int) | 8  # see deck() in roads.ts
                    parts[i] = q
    count = np.array([st[i + 1] - st[i] if p is None else len(p) for i, p in enumerate(parts)])
    out = []
    last = 0
    for i, p in enumerate(parts):
        if p is not None:
            out += [P[st[min(last, n)]:st[min(i, n)]], p]
            last = i + 1
    R["pts"] = np.vstack([*out, P[st[min(last, n)]:]])
    R["start"] = np.r_[0, np.cumsum(count)].astype(st.dtype)
    print("roads with heights after pictures", done, "with another course or lanes", plans)
    return R


def names():
    """Which OpenStreetMap ways each road was made from."""
    t = pq.read_table(WORK / "data/d_segment.parquet", columns=["sources", "id"])
    ids, src = t["id"], t["sources"]
    return lambda row: sites.made_of(src[int(row)].as_py(), ids[int(row)].as_py()) if row >= 0 else set()


def modelled(R):
    """Roads at places that are modelled as a whole."""
    room = shapely.union_all([sites.cleared(), sites.own(), *sites.rings("plain")])
    shapely.prepare(room)
    lines = shapely.linestrings(R["pts"][:, :2], indices=np.repeat(np.arange(len(R["kind"])), np.diff(R["start"])))
    return np.flatnonzero((R["kind"] <= 8) & shapely.intersects(room, lines))


if __name__ == "__main__":
    roads = dict(np.load(CACHE / "roads2.npz", allow_pickle=True))
    of = names()
    roads = relevel(roads, sites.rises(), lambda i: of(roads["row"][i]))
    held = modelled(roads)
    np.savez(CACHE / "roads2.npz", **slopes.eased(ramps.clear(roads, held), held))
