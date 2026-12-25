"""Where one-way roads part or join: the gore between their yellow lines and the gap in the edge line.

Used by street.py. A ramp is drawn from the middle of the road that it leaves, so its outer line crosses
the edge line of that road first (`opens`), its inner line some way later (`tip`), and at the `nose` the
asphalt of both has parted for good. Hatching fills the wedge behind the tip, for 60 m or until a concrete
wall fits between the two yellow lines; where a ramp keeps beside its road for longer, that wall parts them.
"""
import numpy as np
import shapely

STEP, FAR, NOSE, LONG = 3.0, 420.0, 2.4, 84.0
HATCHED, WALL = 60.0, 1.5  # metres of paint at least, metres between the lines where a wall fits


class Chain:
    """The course of a road away from a junction, over as many pieces as it takes."""

    def __init__(self, net, i, s, d, far=FAR):
        xy, hw, right, left, z, t, self.parts = [], [], [], [], [], [], []
        at = 0.0
        while at < far:
            L = net.LEN[i]
            a, b = (s, L) if d > 0 else (s, 0.0)
            if abs(b - a) > 0.05:
                S, c = net.S[i], net.P[i]
                k = (S > min(a, b) + 1e-6) & (S < max(a, b) - 1e-6)
                q = np.r_[min(a, b), S[k], max(a, b)]
                p = np.column_stack([np.interp(q, S, c[:, m]) for m in range(3)])
                f = q / L
                w = net.width[i, 0] + (net.width[i, 1] - net.width[i, 0]) * f
                first = net.layout[i, 0, 0] + (net.layout[i, 1, 0] - net.layout[i, 0, 0]) * f
                lane = net.layout[i, 0, 1] + (net.layout[i, 1, 1] - net.layout[i, 0, 1]) * f
                last = w - first - lane * net.lanes[i]
                r, l = (first, last) if d > 0 else (last, first)
                along = at + np.abs(q - a)
                if d < 0:
                    p, w, r, l, along = p[::-1], w[::-1], r[::-1], l[::-1], along[::-1]
                xy.append(p[:, :2])
                z.append(p[:, 2])
                hw.append(w / 2)
                right.append(r)
                left.append(l)
                t.append(along)
                self.parts.append((i, a, d, at, at + abs(b - a)))
                at += abs(b - a)
            j, e = net.through[i, 1 if d > 0 else 0]
            if j < 0 or not net.D[j] or not net.oneway[j] or any(j == q[0] for q in self.parts):
                break
            i, d = int(j), 1 if e == 0 else -1
            s = 0.0 if d > 0 else net.LEN[i]
        self.ok = bool(xy) and at > 6
        if not self.ok:
            return
        self.xy, self.z, self.hw, self.right, self.left, self.t = (np.concatenate(v) for v in (xy, z, hw, right, left, t))
        keep = np.r_[True, np.diff(self.t) > 1e-6]
        self.xy, self.z, self.hw, self.right, self.left, self.t = (v[keep] for v in (self.xy, self.z, self.hw, self.right, self.left, self.t))
        self.far = self.t[-1]
        self.line = shapely.linestrings(self.xy)

    def at(self, t):
        """Position, direction, half width, strips on the walker's right and left, height."""
        get = lambda v, q: np.interp(q, self.t, v)
        p = np.column_stack([get(self.xy[:, 0], t), get(self.xy[:, 1], t)])
        a, b = np.maximum(t - 2, 0), np.minimum(t + 2, self.far)
        u = np.column_stack([get(self.xy[:, m], b) - get(self.xy[:, m], a) for m in (0, 1)])
        u /= np.hypot(*u.T)[:, None] + 1e-9
        return p, u, get(self.hw, t), get(self.right, t), get(self.left, t), get(self.z, t)

    def ranges(self, a, b):
        """The roads between two distances: road, from, to, direction of the walk."""
        for i, s, d, t0, t1 in self.parts:
            lo, hi = max(a, t0), min(b, t1)
            if hi - lo > 0.05:
                v = sorted((s + d * (lo - t0), s + d * (hi - t0)))
                yield i, v[0], v[1], d


def fork(main, branch, most=FAR, walled=True):
    """Lines and distances of one fork, or None where the two never lie side by side. It ends `most` metres
    from the joint, before the next signals; only highways part their ramps by a wall."""
    if not (main.ok and branch.ok):
        return None
    t = np.arange(0, min(main.far, FAR, max(most, 4 * STEP)), STEP)
    p, u, hw, right, left, z = main.at(t)
    q = shapely.line_locate_point(branch.line, shapely.points(p))
    far = shapely.distance(branch.line, shapely.points(p))
    b, v, bw, bright, bleft, bz = branch.at(q)
    r = np.column_stack([u[:, 1], -u[:, 0]])
    side = ((b - p) * r).sum(1)
    probe = np.flatnonzero(far > 2)
    if not len(probe):
        return None
    sg = 1 if side[probe[0]] > 0 else -1
    # The nearest point of the branch lies square to it: go on until it is square to the main road.
    for _ in range(3):
        q = np.clip(q + ((p - b) * u).sum(1) / np.maximum((v * u).sum(1), 0.3), 0, branch.far)
        b, v, bw, bright, bleft, bz = branch.at(q)
    r *= sg
    rb = np.column_stack([v[:, 1], -v[:, 0]]) * sg
    strip, inner, outer = (right, bleft, bright) if sg > 0 else (left, bright, bleft)
    own = p + r * (hw - strip)[:, None]
    near = b - rb * (bw - inner)[:, None]
    rim = b + rb * (bw - outer)[:, None]
    edge, rim_in = p + r * hw[:, None], b - rb * bw[:, None]
    along = lambda a, c: ((a - c) * r).sum(1)
    good = (np.abs(z - bz) < 0.45) & (q < branch.far - 0.5) & ((v * u).sum(1) > 0.5) & (np.abs(z) < 0.03)
    stop = np.argmin(good[2:]) + 2 if not good[2:].all() else len(t)
    if stop < 4:
        return None
    n = np.arange(len(t)) < stop
    opens = np.flatnonzero(n & (along(rim, own) > 0))
    tips = np.flatnonzero(n & (along(near, own) > 0.3))  # a ramp may run in line with its road for a while
    if not len(opens):
        return None
    k0 = int(opens[0])
    k1 = int(tips[0]) if len(tips) else stop
    nose = np.flatnonzero(n & (np.arange(len(t)) >= k1) & (along(rim_in, edge) > NOSE))
    k2 = int(nose[0]) if len(nose) else stop - 1
    # Two roads that run on a metre apart are parted by a barrier, not by paint.
    parted = np.flatnonzero(n & (np.arange(len(t)) >= k1) & (along(rim_in, edge) > 0.5))
    if len(parted) and k2 > parted[0] + LONG / STEP:
        k2, nose = int(parted[0] + LONG / STEP), parted
    out = dict(side=sg, gap=(max(t[k0] - STEP, 0), t[min(k1, len(t) - 1)]), rim=None, wedge=None, fill=None, nose=None, wall=None, inner=None)
    if k2 > k0 + 1:
        out["rim"] = (rim[k0:k2 + 1], rb[k0:k2 + 1])
    if k1 < stop and k2 - k1 >= 2:
        fits = np.flatnonzero(n & (np.arange(len(t)) >= k1 + HATCHED / STEP) & (along(near, own) > WALL))
        k3 = min(int(fits[0]) if len(fits) else k1 + int(90 / STEP), k2)
        k = np.arange(k1, k3 + 1)
        out["wedge"] = (own[k], near[k])
        if k2 - k3 > 4:
            out["inner"] = (near[k3:k2 + 1], rb[k3:k2 + 1])
            if len(fits) and walled:  # as long as there is room for it between the lines
                tight = np.flatnonzero(along(near, own)[k3:k2 + 1] < WALL - 0.15)
                last = k3 + int(tight[0]) if len(tight) else k2 + 1
                if last - k3 > 4:
                    out["wall"] = (own[k3:last] + near[k3:last]) / 2
        k = np.arange(k1, k2 + 1)
        out["fill"] = shapely.make_valid(shapely.polygons(np.vstack([(p + r * (hw * 0.8)[:, None])[k], (b - rb * (bw * 0.6)[:, None])[k][::-1]])))
        # The tip, and the way the wedge itself runs there: a ramp may leave at an angle.
        course = lambda c, a, b: (c[b] - c[a]) / (np.hypot(*(c[b] - c[a])) + 1e-9)
        if out["wall"] is not None:
            out["nose"] = (out["wall"][0] - u[k3] * 2, course(out["wall"], 0, 1), 1.4)
        elif len(nose):
            out["nose"] = ((edge[k2] + rim_in[k2]) / 2, course((edge + rim_in) / 2, max(k2 - 2, 0), k2), float(along(rim_in, edge)[k2]))
    return out
