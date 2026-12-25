"""Columns under raised roads, planned for the whole network at once, so that all squares of the map agree.

A deck rests on a column about every 30 m. Where a street, a track or a house below leaves no room, the column moves along
the deck or to its side; where that does not help either, two columns stand beside what is below, with a beam between them, or one that holds the deck on
an arm. Only where nothing fits at all does a deck go on for more than 45 m. A house below a deck carries it.
"""
import numpy as np
import shapely
from scipy.spatial import cKDTree

SPAN, MOST = 30.0, 45.0  # metres from column to column: wished for, and at most where there is room
STEP = 2.0  # metres between the places that are tried
LOW = 3.0  # a lower deck rests on its walls
REACH, ARM = 16, 9.0  # so many metres beyond the edge of a deck a frame may stand, and so far from its middle a single leg
COLUMN, LEG = 1.4, 1.1  # room that a column and the leg of a frame need around their middle


def decks(R):
    """Stretches that roads.ts draws as girders, across all roads that follow each other: x, y, height, half width."""
    P, st, kind, th = R["pts"], R["start"], R["kind"].astype(int), R["through"]
    ids = np.flatnonzero((kind <= 8) & (np.maximum.reduceat(P[:, 2], st[:-1]) > LOW) & (np.diff(st) > 1))
    left = set(ids.tolist())

    def points(i, back):
        q = P[st[i]:st[i + 1]]
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]
        a = np.column_stack([q[:, :3], np.interp(s, [0, max(s[-1], 1e-6)], R["width"][i] / 2), q[:, 3]])
        return a[::-1] if back else a

    for first in ids.tolist():
        if first not in left:
            continue
        left.discard(first)
        chain = [(first, False)]
        for end in (1, 0):
            i, e = first, end
            while True:
                j, f = (int(v) for v in th[i, e])
                if j not in left:
                    break
                left.discard(j)
                chain.insert(len(chain) if end else 0, (j, f == end))
                i, e = j, 1 - f
        a = np.vstack([points(*v) for v in chain])
        a = a[np.r_[True, np.hypot(*np.diff(a[:, :2], axis=0).T) > 0.01]]
        f, z = a[:, 4].astype(int), a[:, 2]
        both = f[1:] & f[:-1]
        girder = ((both & 1 > 0) | (np.minimum(z[1:], z[:-1]) > 5.6)) & (both & 4 == 0) & (np.maximum(z[1:], z[:-1]) > 0.02)
        for k in np.split(np.arange(len(girder)), np.flatnonzero(np.diff(girder)) + 1):
            if len(k) and girder[k[0]] and z[k[0]:k[-1] + 2].max() > LOW:
                yield a[k[0]:k[-1] + 2, :4]


class Below:
    """What a column must not stand in: lower roads, tracks and houses."""

    def __init__(self, R, houses, places):
        P, st, kind = R["pts"], R["start"], R["kind"].astype(int)
        own = np.repeat(np.arange(len(kind)), np.diff(st))
        a = np.flatnonzero((own[:-1] == own[1:]) & ((kind <= 8) | (kind >= 20) & (kind <= 22))[own[:-1]])
        code = lambda c: c[:, 0] * 1000003 + c[:, 1]
        cells = np.unique(np.floor(places / 40).astype(np.int64), axis=0)
        known = np.unique(np.concatenate([code(cells + (i, j)) for i in (-1, 0, 1) for j in (-1, 0, 1)]))
        near = np.zeros(len(a), bool)
        for t in np.linspace(0, 1, 9):
            near |= np.isin(code(np.floor((P[a, :2] + (P[a + 1, :2] - P[a, :2]) * t) / 40).astype(np.int64)), known)
        a = a[near]
        self.a, self.d = P[a, :3], P[a + 1, :3] - P[a, :3]
        self.half = R["width"][own[a]].max(1) / 2
        self.tree = shapely.STRtree(shapely.linestrings(np.stack([P[a, :2], P[a + 1, :2]], 1)))
        self.houses = shapely.STRtree(houses)

    def carried(self, q):
        """Which places lie on a house."""
        out = np.zeros(len(q), bool)
        out[self.houses.query(shapely.points(q), predicate="within")[0]] = True
        return out

    def free(self, q, z):
        """Metres from each place to the nearest of them, at most 4, below a deck `z` metres up."""
        out = np.full(len(q), 4.0)
        for part in np.array_split(np.arange(len(q)), max(len(q) // 20000, 1)):
            at = shapely.points(q[part])
            k, j = self.tree.query(at, predicate="dwithin", distance=self.half.max() + 4)
            u, d = q[part[k]] - self.a[j, :2], self.d[j]
            t = ((u * d[:, :2]).sum(1) / ((d[:, :2] ** 2).sum(1) + 1e-9)).clip(0, 1)
            m = self.a[j, 2] + d[:, 2] * t < z[part[k]] - 1.5
            np.minimum.at(out, part[k[m]], (np.hypot(*(u - d[:, :2] * t[:, None]).T) - self.half[j])[m])
            k = self.houses.query(at, predicate="dwithin", distance=1.0)[0]
            out[part[k]] = 0
        return out


def cost(long):
    """How bad a stretch without a column is."""
    return np.where(long > MOST, 60 + 6 * (long - MOST), np.where(long < 18, 2 + (18 - long) / 2, ((long - SPAN) / 10) ** 2))


def plan(R, houses, bare):
    """Every column as (x, y, height of the deck, its angle, size, kind) as roads.ts takes them: kind 0 is a column whose head
    reaches `size` to both sides, kind 3 a frame, with the way to its left and right leg in one number. Of kind 4 only the
    farther end has a leg."""
    runs = []
    for a in decks(R):
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(a[:, :2], axis=0).T))]
        t = np.arange(0, s[-1] + STEP / 2, STEP)
        v = np.column_stack([np.interp(t, s, a[:, c]) for c in range(4)])
        u = np.gradient(v[:, :2], axis=0) if len(t) > 1 else np.zeros((len(t), 2))
        runs.append(np.column_stack([v, u / (np.hypot(*u.T)[:, None] + 1e-9)]))
    runs.sort(key=lambda v: -len(v))
    first = np.r_[0, np.cumsum([len(v) for v in runs])]
    a = np.vstack(runs)
    p, z, half, u = a[:, :2], a[:, 2], a[:, 3], a[:, 4:]
    side = np.column_stack([-u[:, 1], u[:, 0]])  # to the left
    below = Below(R, houses, p)
    twin = np.where(half > 5.2, half * 0.55, 0.0)
    price = np.where(np.minimum(*(below.free(p + side * (sign * twin)[:, None], z) for sign in (1, -1))) < COLUMN, np.inf, 0.0)
    price[z < LOW] = np.inf
    # To the side or with a frame, looked for only where the usual columns leave more than a span free.
    more = np.zeros(len(p), bool)
    for f, e in zip(first[:-1], first[1:]):
        good = np.r_[f - 1, np.flatnonzero(np.isfinite(price[f:e])) + f, e]
        for b, c in zip(good[:-1], good[1:]):
            if (c - b) * STEP > MOST:
                more[b + 1:c:2] = True
    more &= z >= LOW
    k = np.flatnonzero(more)
    off = np.arange(-(int(half.max()) + REACH), int(half.max()) + REACH + 1.0)
    n, o = (v.ravel() for v in np.meshgrid(k, off, indexing="ij"))
    m = np.abs(o) <= half[n] + REACH
    room = np.full(len(n), -1.0)
    room[m] = below.free(p[n[m]] + side[n[m]] * o[m, None], z[n[m]])
    room = room.reshape(len(k), len(off))
    way = np.zeros((len(p), 2))  # to the left and right leg of a frame, or twice the same for one column
    h = half[k][:, None]
    one = np.where((room >= COLUMN) & (np.abs(off) <= np.maximum(h * 0.5, 0)), 1 + 0.4 * np.abs(off), np.inf)
    legs = [np.where((room >= LEG) & (off * sign >= np.minimum(h * 0.5, 2.5)), np.abs(np.abs(off) - h * 0.55), np.inf) for sign in (1, -1)]
    arm = np.where((room >= LEG) & (np.abs(off) > 1) & (np.abs(off) <= ARM), 9 + 0.6 * np.abs(off), np.inf)
    kindly = np.zeros(len(p), int)
    if len(k):
        choice = np.column_stack([one.min(1), 4 + 0.25 * (legs[0].min(1) + legs[1].min(1)), arm.min(1)])
        price[k], pick = choice.min(1), choice.argmin(1)
        a1, a2 = off[one.argmin(1)], off[arm.argmin(1)]
        frame = np.column_stack([off[legs[0].argmin(1)], off[legs[1].argmin(1)]])
        end = -np.sign(a2) * np.minimum(h[:, 0] * 0.5, np.abs(a2) * 0.9)  # nearer than the leg
        held = np.column_stack([np.where(a2 > 0, a2, end), np.where(a2 > 0, end, a2)])
        way[k] = np.where((pick == 0)[:, None], a1[:, None], np.where((pick == 1)[:, None], frame, held))
        kindly[k] = np.array([0, 3, 4])[pick]
    kept = shapely.contains_xy(bare, p) | below.carried(p)  # there a model has columns of its own, or a house is below
    out, stood = [], np.zeros((0, 3))
    for f, e in zip(first[:-1], first[1:]):
        q = np.arange(f, e)
        c = price[q].copy()
        served = kept[q].copy()
        near = np.zeros((0, 3))
        if len(stood):  # columns of a deck beside this one carry it too; others keep off them
            hit = cKDTree(stood[:, :2]).query_ball_point(p[q], half[q] + 3)
            for v, w in enumerate(hit):
                if not w:
                    continue
                g = stood[w]
                along = np.abs((g[:, :2] - p[q[v]]) @ u[q[v]])
                across = np.abs((g[:, :2] - p[q[v]]) @ side[q[v]])
                if ((along <= STEP / 2) & (across < half[q[v]] * 0.8) & (np.abs(g[:, 2] - z[q[v]]) < 1.2)).any():
                    served[v] = True
                elif (along < 4).any():
                    c[v] = np.inf
        c[served] = 0
        c[0] = c[-1] = 0  # the deck begins and ends on an abutment
        total, back = np.full(len(q), np.inf), np.zeros(len(q), int)
        total[0] = 0
        for v in range(1, len(q)):
            if not np.isfinite(c[v]):
                continue
            w = np.arange(max(v - 300, 0), v)
            y = total[w] + cost((v - w) * STEP)
            back[v] = w[y.argmin()]
            total[v] = y.min() + c[v]
        v = len(q) - 1
        mine = []
        while v > 0:
            v = back[v]
            if v > 0 and not served[v]:
                mine.append(q[v])
        for g in mine:
            turn = float(np.arctan2(u[g, 0], -u[g, 1]))
            if kindly[g]:
                left, right = (min(round(abs(w) * 100), 4095) for w in way[g])
                out.append((*p[g], z[g], turn, (left + 4096 * right) / 100, int(kindly[g])))
                feet = [p[g] + side[g] * w for w in way[g] if kindly[g] == 3 or abs(w) == np.abs(way[g]).max()]
            else:
                shift = way[g, 0] if more[g] else 0
                spots = (shift,) if more[g] or not twin[g] else (twin[g], -twin[g])
                size = half[g] * 0.42 if len(spots) > 1 else max(min(half[g] * 0.86, half[g] * 0.97 - abs(shift)), 1.0)
                feet = [p[g] + side[g] * w for w in spots]
                out += [(*w, z[g], turn, size, 0) for w in feet]
            near = np.vstack([near, *[[[*w, z[g]]] for w in feet]])
        stood = np.vstack([stood, near])
    return out
