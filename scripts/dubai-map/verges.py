"""Builds what roadsides.py knows of the main roads of one tile: barriers, medians, lamps, hatching.

`Verges` works for street_tiles.py, which hands over its own helpers in `g`. Everything is in map metres,
heights above the ground. `kerb(points, directions, far)` measures to the next edge of the asphalt.
"""
import numpy as np
import shapely

from roadsides import CONCRETE, LOOKS, STEEL

# Barriers, shared with roads.ts: parapets of decks are 0, handrails 3, the mesh fence 4.
W_BEAM, JERSEY, MESH, CROWNS, PICKET, WAVES, BARS = 1, 2, 4, 5, 6, 7, 8
FENCES = {"welded wire mesh on posts, top bent": MESH, "black steel picket fence": PICKET, "steel railing against crossing": BARS,
          "cream steel fence, five wavy horizontal bars between posts": WAVES, "steel rails on concrete kerb": BARS}
# Lamps after pictures, shared with street.ts; heights go along in quarters of a metre.
LAMPS = {"T": 13, "single arm": 14, "crescent": 15, "twin arms": 16, "twin lanterns": 17, "long curve": 18, "leaning spots": 19}
# Ground beside and between the lanes: level with the road from 30, behind a kerb from 36.
LEVEL = {"gravel": 30, "sand": 31, "asphalt": 32, "pavers": 33, "lawn": 34, "planting": 35, "flowers": 35, None: 30}
RAISED = {"gravel": 36, "sand": 36, "asphalt": None, "pavers": None, "lawn": 37, "planting": 8, "flowers": 38, None: 8}
CHEVRONS, LINE, BOX = 0, 1, 2  # paint, shared with street.ts
RIM = 1.3  # kept free beside asphalt that ends in a barrier
WIDEST = 45.0  # further apart, two carriageways have no common median


def parts(g):
    return [q for q in shapely.get_parts(shapely.get_parts(np.atleast_1d(g))) if q.geom_type == "Polygon" and not q.is_empty]


def lines(g):
    return [q for q in shapely.get_parts(shapely.get_parts(np.atleast_1d(g))) if q.geom_type == "LineString" and q.length > 0.6]


def runs(ok):
    """First and last place of every stretch where `ok` holds for two places or more."""
    e = np.flatnonzero(np.diff(np.r_[0, ok.astype(int), 0]))
    return [(a, b - 1) for a, b in zip(e[::2], e[1::2]) if b - a > 1]


class Verges:
    def __init__(self, g):
        self.g = g
        mine = [i for i in g.road if g.kind[i] <= 4 and LOOKS[g.side[i]] is not None and not g.modelled[i]]
        self.mine = set(mine)
        # Ramps between fast roads have barriers on both sides, whatever their class is called.
        self.ramp = {i for i in mine if g.link[i] and g.kind[i] <= 1}
        self.open_right = {i for i in mine if i in self.ramp or LOOKS[g.side[i]].open and not g.link[i]}
        self.open_left = {i for i in mine if i in self.ramp or not g.link[i] and (LOOKS[g.side[i]].open_median if g.oneway[i] else LOOKS[g.side[i]].open)}
        rows = []
        for i in mine:
            c, s, n = g.dense(i, 8.0, True)
            rows.append(np.column_stack([np.full(len(c), i), s, c[:, :3], n, np.array([g.wide(i, v) for v in s]) / 2]))
        self.q = np.vstack(rows) if rows else np.zeros((0, 8))
        self.i = self.q[:, 0].astype(int)
        self.first = np.r_[0, np.flatnonzero(np.diff(self.i)) + 1, len(self.i)] if len(self.i) else np.zeros(1, int)

    def bands(self):
        """The strip along open edges that no pavement may take."""
        out = []
        for a, b in zip(self.first[:-1], self.first[1:]):
            i, q = self.i[a], self.q[a:b]
            for sg, there in ((1, i in self.open_left), (-1, i in self.open_right)):
                for u, v in runs(np.abs(q[:, 4]) < 0.02) if there else ():
                    p, n, w = q[u:v + 1, 2:4], q[u:v + 1, 5:7] * sg, q[u:v + 1, 7:8]
                    out.append(shapely.make_valid(shapely.polygons(np.vstack([p + n * (w - 0.6), (p + n * (w + RIM))[::-1]]))))
        return shapely.union_all(out) if out else shapely.Polygon()

    def measure(self, kerb, room, asphalt):
        """How far the edges of the asphalt lie from the middle of the road, and how wide the strip beyond is."""
        g, q = self.g, self.q
        if not len(q):
            self.regions, self.outside = [], []
            return
        p, n, w = q[:, 2:4], q[:, 5:7], q[:, 7]
        level = np.abs(q[:, 4]) < 0.02
        self.left, self.right = kerb(p, n, 34), kerb(p, -n, 34)
        self.across = kerb(p + n * (self.left + 0.1)[:, None], n, WIDEST + 1) + 0.1
        self.beside = kerb(p - n * (self.right + 0.1)[:, None], -n, 16) + 0.1
        # What lies beyond must be the other carriageway.
        single = np.array([i for i in g.road if g.oneway[i] and g.kind[i] <= 4 and not g.link[i]])
        facing = np.zeros(len(q), bool)
        if len(single):
            e = p + n * (self.left + self.across + 2)[:, None]
            tree = shapely.STRtree(g.LN[single])
            a, k = tree.query_nearest(shapely.points(e), max_distance=24, all_matches=False)
            j = single[k]
            s = shapely.line_locate_point(g.LN[j], shapely.points(e[a]))
            x = shapely.get_coordinates(shapely.line_interpolate_point(g.LN[j], np.minimum(s + 1, g.LEN[j]))) - shapely.get_coordinates(shapely.line_interpolate_point(g.LN[j], np.maximum(s - 1, 0)))
            u = np.column_stack([n[a, 1], -n[a, 0]])  # the way of travel
            facing[a] = (x * u).sum(1) / (np.hypot(*x.T) + 1e-9) < -0.8
        self.shared = level & facing & (self.left < w + 2.6) & (self.across < WIDEST) & np.array([g.oneway[i] and not g.link[i] and LOOKS[g.side[i]].kind != "none" for i in self.i])
        self.level = level
        # Both carriageways ask for what stands in the middle; the one that heads east or north places it.
        u = np.column_stack([n[:, 1], -n[:, 0]])
        self.leads = (u[:, 0] > 0.02) | (np.abs(u[:, 0]) <= 0.02) & (u[:, 1] > 0)
        found = {}
        for a, b in zip(self.first[:-1], self.first[1:]):
            for u, v in runs(self.shared[a:b]):
                k = slice(a + u, a + v + 1)
                x, y = p[k] + n[k] * (self.left[k] - 0.3)[:, None], p[k] + n[k] * (self.left[k] + self.across[k] + 0.3)[:, None]
                found.setdefault(int(g.side[self.i[a]]), []).append(shapely.make_valid(shapely.polygons(np.vstack([x, y[::-1]]))))
        # Gravel outside of the barrier; lawns there are painted on the ground, see islands.py.
        self.outside = []
        for a, b in zip(self.first[:-1], self.first[1:]):
            i = self.i[a]
            look = LOOKS[g.side[i]]
            if look.outside != "gravel" or i in self.ramp or g.link[i] or i not in self.open_right:
                continue
            here = level[a:b] & (self.right[a:b] < w[a:b] + 1.6)
            for u, v in runs(here):
                k = slice(a + u, a + v + 1)
                wide = np.minimum(self.beside[k] - 0.4, 5)
                if wide.max() > 1.5:
                    x, y = p[k] - n[k] * (self.right[k] + 0.2)[:, None], p[k] - n[k] * (self.right[k] + np.maximum(wide, 0.4))[:, None]
                    self.outside.append((shapely.make_valid(shapely.polygons(np.vstack([x, y[::-1]]))), LEVEL[look.outside]))
        free, taken, self.regions = shapely.difference(room, asphalt), shapely.Polygon(), []
        for n_, v in found.items():
            area = shapely.difference(shapely.intersection(shapely.union_all(v), free), taken)
            taken = shapely.union(taken, area)
            self.regions.append((LOOKS[n_], area))

    def grounds(self, keepout):
        """Medians level with the road, and those behind a kerb: polygons and the number of their surface."""
        flat, raised = [], []
        for look, area in self.regions:
            area = shapely.difference(area, keepout).buffer(-0.12, join_style="mitre").buffer(0.12, join_style="mitre", mitre_limit=2)
            if not area.is_empty:
                (flat if look.open_median else raised).append((area, (LEVEL if look.open_median else RAISED)[look.surface]))
        return flat, raised

    def barriers(self, closed, noses, guarded, across_paths):
        """Lines of barriers and fences on level ground: code and coordinates, traffic on their left."""
        g, q = self.g, self.q
        out = [[], [], []]  # medians, outer edges, ramps
        if not len(q):
            return []
        P, N = q[:, 2:4], q[:, 5:7]
        nose = shapely.STRtree(shapely.points(noses)) if len(noses) else None
        near = np.zeros(len(q), bool)
        if nose is not None:
            near[nose.query(shapely.points(P), predicate="dwithin", distance=26)[0]] = True
        strong = np.zeros(len(q), bool)
        if len(guarded):  # concrete protects the posts of a gantry
            strong[shapely.STRtree(shapely.points(guarded)).query(shapely.points(P), predicate="dwithin", distance=17)[0]] = True

        def put(rank, code, ok, off, k0, sg, whole=None):
            if whole is not None:  # runs on to where the other kind of barrier begins
                ok = ok | whole & (np.r_[False, ok[:-1]] | np.r_[ok[1:], False])
            for a, b in runs(ok):
                k = slice(k0 + a, k0 + b + 1)
                c = P[k] + N[k] * (off[a:b + 1] * sg)[:, None]
                out[rank].append((code, c if sg < 0 else c[::-1]))

        for a, b in zip(self.first[:-1], self.first[1:]):
            i, k = self.i[a], slice(a, b)
            look, w = LOOKS[g.side[i]], q[k, 7]
            ramp = i in self.ramp
            if ramp:
                owner = LOOKS[g.side[g.parent.get(i, i)]]
                left_type = right_type = owner.barrier if owner.barrier != "none" and i in g.parent else CONCRETE
            else:
                left_type, right_type = look.median, look.barrier
            shared, level = self.shared[k], self.level[k]
            left, across, right, beside = self.left[k], self.across[k], self.right[k], self.beside[k]
            leads = np.where(shared.any() and self.leads[k][shared].mean() > 0.5, True, False)
            # --- between the carriageways
            if not ramp and g.oneway[i]:
                back = 0.35 if look.median_kerb else 0.0
                tight = shared & (across < 1.9)
                roomy = shared & ~tight
                if look.sides == "middle":
                    if leads:
                        put(0, JERSEY, shared & (across < 9), left + across / 2, a, 1)
                    put(0, JERSEY, shared & (across >= 9), left + 0.45 + back, a, 1)
                elif look.sides == "both":
                    if leads:
                        put(0, JERSEY, tight, left + across / 2, a, 1)
                    kind = {STEEL: W_BEAM, CONCRETE: JERSEY}.get(left_type, W_BEAM if leads else JERSEY)
                    put(0, kind, roomy & ~(strong[k] & (kind == W_BEAM)), left + 0.42 + back, a, 1, roomy)
                    if kind == W_BEAM:
                        put(0, JERSEY, roomy & strong[k], left + 0.42 + back, a, 1)
                if look.fence and leads:
                    put(0, FENCES[look.fence], shared & (across > (1.1 if look.median_kerb else 2.6)) & (across < 26), left + across / 2, a, 1)
            # --- outer edge, and both edges of a ramp
            for sg, edge, strip in ((-1, right, beside),) if not ramp and g.oneway[i] else ((-1, right, beside), (1, left, np.where(left < 33, across, 9))):
                kind = right_type
                there = level & (edge < w + 1.6)
                if kind == "none":
                    there &= near[k] & look.open
                    kind = look.at_exits
                there &= strip > 0.9
                thin = strip < 1.9
                back = 0.35 if look.kerb and not ramp else 0.0
                off = np.where(thin, edge + strip / 2, edge + 0.42 + back)
                solid = thin | strong[k] | near[k] & (look.at_exits == CONCRETE) if kind == STEEL else np.ones(len(w), bool)
                put(2 if ramp else 1, JERSEY, there & solid, off, a, sg)
                put(2 if ramp else 1, W_BEAM, there & ~solid, off, a, sg, there)
        # Joints between the two kinds share their last point; lines beside an earlier one give way to it.
        done, before = [], []
        for rank in out:
            if not rank:
                continue
            line = np.array([shapely.linestrings(c) for _, c in rank], dtype=object)
            code = np.array([k for k, _ in rank])
            tree = shapely.STRtree(line)
            m, n = tree.query(line, predicate="dwithin", distance=0.85)
            for x in np.unique(m):
                y = n[(m == x) & (n < x)]
                y = y[code[y] == code[x]]
                if len(y):
                    line[x] = shapely.difference(line[x], shapely.union_all(shapely.buffer(line[y], 0.85, cap_style="flat")))
            if before:
                old = shapely.STRtree(before)
                m, n = old.query(line, predicate="dwithin", distance=0.95)
                for x in np.unique(m):
                    line[x] = shapely.difference(line[x], shapely.union_all(shapely.buffer(np.array(before, dtype=object)[n[m == x]], 0.95, cap_style="flat")))
            line = shapely.difference(line, closed)
            before += [v for v in line if not v.is_empty]
            done += [(int(k), v, c) for k, v, (_, c) in zip(code, line, rank)]
        crossing = shapely.STRtree(across_paths) if len(across_paths) else None
        lines_ = []
        for code, line, whole in done:
            if line.is_empty:
                continue
            if crossing is not None:
                k = crossing.query(line, predicate="intersects")
                if len(k):
                    line = shapely.difference(line, shapely.buffer(shapely.intersection(line, shapely.union_all(across_paths[k])), 1.6))
            whole = shapely.linestrings(whole)
            for v in lines(shapely.line_merge(line) if line.geom_type == "MultiLineString" else line):
                if v.length < 3:
                    continue
                c = shapely.get_coordinates(v)
                x, y = shapely.line_locate_point(whole, shapely.points(c[[0, -1]]))
                lines_.append((code, c if x <= y else c[::-1]))
        return lines_

    def twin(self, i, p, u, z):
        """Whether the other carriageway of a bridge runs past p at the same height."""
        g = self.g
        for j in g.tree.query(shapely.points(p), predicate="dwithin", distance=9):
            if j != i and g.oneway[j] and g.kind[j] <= 4:
                _, v, h = g.at(j, float(shapely.line_locate_point(g.LN[j], shapely.points(p))))
                if u @ v < -0.8 and abs(h - z) < 1.2:
                    return True
        return False

    def lamps(self, mapped, ours):
        """Position, heading of the first arm, height of the foot, code, height, light box and spacing of every lamp, and
        which of the mapped ones are among them. `ours` tells whether the lamps of a road are placed here."""
        self.lit = {i for i in self.mine if LOOKS[self.g.side[i]].lamps and ours(i)}
        used = np.zeros(len(mapped), bool)
        g, q = self.g, self.q
        out = []
        for a, b in zip(self.first[:-1], self.first[1:]):
            i = self.i[a]
            if i not in self.lit:
                continue
            look = LOOKS[g.side[i]]
            s, w = q[a:b, 1], q[a:b, 7]
            shared = self.shared[a:b]
            leads = shared.any() and self.leads[a:b][shared].mean() > 0.5
            heads = self.leads[a:b].mean() > 0.5
            for lamp in look.lamps:
                gap, code = lamp["spacing"], LAMPS.get(lamp["kind"])
                if code is None:
                    continue
                middle, outside = "median" in lamp["place"], "outer" in lamp["place"] or lamp["place"] == "one side"
                for t in np.arange((-g.run[i]) % gap, g.LEN[i], gap):
                    k = min(int(np.searchsorted(s, t)), len(s) - 1)
                    p, u, z = g.at(i, t)
                    if z < -0.05:
                        continue
                    l = np.array([-u[1], u[0]])
                    turn = lambda v: float(np.arctan2(v[0], -v[1]))
                    edge = lambda sg: p + l * sg * (g.wide(i, t) / 2 + 0.2)
                    rail = lambda sg: z + 0.9 + float(g.lean(p, edge(sg), z)[0])  # on the parapet of a deck
                    if middle and g.oneway[i]:
                        if z > 0.02:
                            if z > 1.2 and not self.twin(i, p + l * (g.wide(i, t) / 2 + 3.5), u, z):
                                out.append((edge(-1), turn(l), rail(-1), LAMPS["single arm"], min(lamp["height"], 12), 0, gap))
                            elif heads and z > 1.2:
                                out.append((edge(1), turn(l), rail(1), code, lamp["height"], 0, gap))
                        elif leads and shared[k]:
                            out.append((p + l * (self.left[a + k] + self.across[a + k] / 2), turn(l), 0.0, code, lamp["height"], look.boxes, gap))
                    if outside or middle and not g.oneway[i]:
                        one = code if outside and code != LAMPS["T"] else LAMPS["single arm"]
                        high = lamp["height"] if outside else min(lamp["height"], 12)
                        both = not g.oneway[i] and not g.link[i] and lamp["place"] != "one side"
                        for sg in ((-1, 1) if both else (-1,)):
                            if z > 0.02:
                                if z > 1.2:
                                    out.append((edge(sg), turn(-l * sg), rail(sg), one, high, 0, gap))
                                continue
                            far = (self.left if sg > 0 else self.right)[a + k]
                            if far < w[k] + 5:
                                back = 1.15 if (LOOKS[g.side[i]].barrier != "none" or i in self.ramp) else 0.8
                                out.append((p + l * sg * (far + back), turn(-l * sg), 0.0, one, high, 0, gap))
        # Mapped lamps stand where they are mapped and look like those of their road.
        fixed = []
        for n, p in enumerate(mapped):
            if not len(q):
                break
            d = np.hypot(*(q[:, 2:4] - p).T)
            k = int(d.argmin())
            look = LOOKS[g.side[self.i[k]]]
            if d[k] > q[k, 7] + 14 or self.i[k] not in self.lit:
                continue
            l = q[k, 5:7]
            inside = self.shared[k] and (p - q[k, 2:4]) @ l > 0
            lamp = next((v for v in look.lamps if ("median" in v["place"]) == inside), None)
            if lamp is None:
                continue
            used[n] = True
            v = q[k, 2:4] - p
            v = -v if inside and not self.leads[k] else v
            fixed.append((np.asarray(p, float), float(np.arctan2(v[0], -v[1])), 0.0, LAMPS.get(lamp["kind"], 14), lamp["height"], look.boxes if inside else 0, lamp["spacing"]))
        kept = []
        for v in fixed + out:
            clash = False
            for o in kept:
                d = np.hypot(*(v[0] - o[0]))
                if d < (0.45 * min(v[6], o[6]) if o[3] == v[3] and np.cos(o[1] - v[1]) > 0 else 3):
                    clash = True
                    break
            if not clash:
                kept.append(v)
        return kept, used


    def bends(self):
        """Boards with an arrow outside of sharp bends of ramps: place, heading, height, whether they point right."""
        g, q = self.g, self.q
        for a, b in zip(self.first[:-1], self.first[1:]):
            i = self.i[a]
            if i not in self.ramp or not g.oneway[i] or g.LEN[i] < 30:
                continue
            for s in np.arange((8 - g.run[i]) % 16, g.LEN[i], 16):
                if not 8 < s < g.LEN[i] - 8:
                    continue
                (_, u, _), (p, v, z), (_, w, _) = g.at(i, s - 8), g.at(i, s), g.at(i, s + 8)
                bend = float(np.arctan2(u[0] * w[1] - u[1] * w[0], u @ w))  # to the left where positive
                if abs(bend) < 16 / 105 or z < -0.05:
                    continue
                out = np.array([v[1], -v[0]]) * np.sign(bend)
                k = min(a + int(np.searchsorted(q[a:b, 1], s)), b - 1)
                far = (self.right if bend > 0 else self.left)[k] if z < 0.02 else 0
                if far > g.wide(i, s) / 2 + 2:
                    continue
                e = p + out * ((far + 1.1) if z < 0.02 else g.wide(i, s) / 2 + 0.25)
                yield e, float(np.arctan2(-v[0], v[1])), 0.0 if z < 0.02 else z + 1.0 + float(g.lean(p, e, z)[0]), int(bend < 0)


def unipoles(g, mine):
    """Big advertising boards 15 m outside of highways, one every two kilometres: places and headings along the road."""
    for i in sorted(g.mine):
        v = g.g
        if not LOOKS[v.side[i]].boards or v.kind[i] > 1 or v.link[i]:
            continue
        for s in np.arange((700 - v.run[i]) % 2100, v.LEN[i], 2100):
            p, u, z = v.at(i, s)
            if abs(z) < 0.02 and mine(p):
                r = np.array([u[1], -u[0]])
                yield p + r * (v.wide(i, s) / 2 + 15), float(np.arctan2(r[0], -r[1])) + 0.2


def spikes(gap, back):
    """How far to the side the red posts of the row `back` metres behind a tip stand, as in verges.ts."""
    n = min(max(int(gap / 0.7 + 0.5), 2), 5)
    return [(i - (n - 1) / 2) * 0.62 * (1 - back * 0.09) for i in range(n) if back < 3 or i % 2 == 0]


def trimmed(gores, lanes, tree, least=4):
    """The gores whose hatching keeps off lanes in use: of each only the longest stretch that is clear, if any is long enough."""
    out = []
    for g in gores:
        if g["wedge"] is not None:
            a, b = g["wedge"]
            width = np.hypot(*(b - a).T)
            taken = np.zeros(len(a))  # metres of each cross-section that lie on lanes
            across = shapely.linestrings(np.stack([a, b], 1))
            for n, m in zip(*tree.query(across, predicate="intersects")):
                taken[n] = max(taken[n], shapely.length(shapely.intersection(across[n], lanes[m])))
            clear = max(runs(taken < np.maximum(0.15 * width, 0.3)), key=lambda v: v[1] - v[0], default=(0, 0))
            if clear != (0, len(a) - 1):
                k = slice(clear[0], clear[1] + 1)
                g = g | dict(wedge=(a[k], b[k]) if clear[1] - clear[0] >= least else None)
        out.append(g)
    return out


def hatching(gores, mine):
    """Paint of the wedges between roads that part or join: kind, left and right edge."""
    out = []
    for v in gores:
        if v["wedge"] is not None:
            out.append((CHEVRONS, *v["wedge"]))
        for edge in ("rim", "inner"):
            if v[edge] is not None:
                rim, r = v[edge]
                out.append((LINE, rim - r * 0.1, rim + r * 0.1))
    for kind, a, b in out:
        for x, y in runs(np.array([mine(q) for q in (a + b) / 2])):
            y = min(y + 1, len(a) - 1)
            yield kind, a[x:y + 1], b[x:y + 1]


def boxes(at, near, LN, wide, asphalt, done):
    """Yellow boxes where the carriageways of a junction with signals cross: four corners each."""
    out = []
    for n, i in enumerate(near):
        for j in near[n + 1:]:
            x = shapely.intersection(LN[i], LN[j])
            for p in shapely.get_parts(x):
                if p.geom_type != "Point" or shapely.distance(p, shapely.points(at)) > 34:
                    continue
                u, v = (np.subtract(*(np.array(LN[k].interpolate(np.clip(LN[k].project(p) + d, 0, LN[k].length)).coords[0]) for d in (2, -2))) for k in (i, j))
                u, v = u / (np.hypot(*u) + 1e-9), v / (np.hypot(*v) + 1e-9)
                sin = u[0] * v[1] - u[1] * v[0]
                if abs(sin) < 0.75:
                    continue
                c = np.array(p.coords[0])
                a, b = wide(i, LN[i].project(p)) / 2 - 0.3, wide(j, LN[j].project(p)) / 2 - 0.3  # half widths of both roads
                if min(a, b) < 2.4 or any(np.hypot(*(c - o)) < max(a, b) for o, *_ in done):
                    continue
                # Along road i as far as road j is wide, and across it.
                e, f = u * b / abs(sin), v * a / abs(sin)
                f = f if sin > 0 else -f
                q = np.array([c - e + f, c - e - f, c + e + f, c + e - f])
                if shapely.contains_xy(asphalt, q[:, 0], q[:, 1]).sum() < 3:
                    continue
                done.append((c, q))
                out.append((BOX, q[[0, 2]], q[[1, 3]]))
    return out
