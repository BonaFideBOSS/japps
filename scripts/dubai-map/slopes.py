"""Raised and sunken roads that turn up and down as gently as real ones; `eased` is the last step of rise.py.

roads.py, rise.py and ramps.py bend a road wherever a rule asks for another height. Here all profiles together become the
smoothest ones that stay near those, keep their room over and under other roads, lie level with them where both share their
asphalt, and end where they did. Every height is one unknown of a large system of equations; what a road must keep only
counts while it would be broken.
"""
import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as spl
import shapely

from ramps import thinned

STEP = 4.0  # metres between the places whose height is looked for
TURN = 13.0  # a change of slope spreads over about three times as much
LEVEL = 0.35  # roads that share asphalt and differ by no more are meant to be level with each other
BELOW = 5.5  # so much a road keeps over the one below it, if it had as much
ROOM = 3.0  # what differs by less does not pass over the other road
FIRM = 1e7  # weight of what must hold, against 1 for a metre of road


class Places:
    """Places at even steps along some of the roads."""

    def __init__(self, R, pick):
        P, st = R["pts"], R["start"]
        self.pick = np.asarray(pick)
        parts, self.far, count = [], [], []
        for i in self.pick:
            q = P[st[i]:st[i + 1]]
            s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]
            n = max(int(np.ceil(s[-1] / STEP)), 1) + 1
            t = np.linspace(0, s[-1], n)
            k = np.clip(np.searchsorted(s, t, "right") - 1, 0, len(s) - 2)
            carried = (q[k, 3].astype(int) & q[k + 1, 3].astype(int) & 4) > 0
            half = np.interp(t, [0, max(s[-1], 1e-6)], R["width"][i] / 2)
            parts.append(np.column_stack([t, *(np.interp(t, s, q[:, c]) for c in range(3)), half, carried]))
            self.far.append(s[-1])
            count.append(n)
        a = np.vstack(parts)
        self.far, self.first = np.array(self.far), np.r_[0, np.cumsum(count)]
        self.road = np.repeat(np.arange(len(self.pick)), count)
        self.s, self.p, self.z, self.half, self.carried = a[:, 0], a[:, 1:3], a[:, 3], a[:, 4], a[:, 5] > 0
        self.gap = np.maximum(self.far / (np.array(count) - 1), 0.05)  # metres between two places of a road
        self.at = {int(i): k for k, i in enumerate(self.pick)}

    def ways(self):
        """Direction of the road at every place."""
        u = np.empty_like(self.p)
        a, b = self.first[:-1], self.first[1:]
        u[1:-1] = self.p[2:] - self.p[:-2]
        u[a], u[b - 1] = self.p[a + 1] - self.p[a], self.p[b - 1] - self.p[b - 2]
        return u / (np.hypot(*u.T)[:, None] + 1e-9)

    def between(self, k, s):
        """The two places around `s` metres along road number k, and the share of the second."""
        v = np.clip(s / self.gap[k], 0, self.first[k + 1] - self.first[k] - 1 - 1e-9)
        n = v.astype(int)
        return self.first[k] + n, v - n


def neighbours(R, places, reach=0.5):
    """What lies beside or across the places: (place, road, metres along that road, its height, asphalt that both share)."""
    P, st, kind = R["pts"], R["start"], R["kind"].astype(int)
    own = np.repeat(np.arange(len(kind)), np.diff(st))
    a = np.flatnonzero((own[:-1] == own[1:]) & (kind[own[:-1]] <= 24) & ~np.isin(kind[own[:-1]], (9, 23)))
    level = (np.abs(P[a, 2]) < 0.02) & (np.abs(P[a + 1, 2]) < 0.02)
    a = a[~(level & (kind[own[a]] >= 9))]  # a path or track on the ground asks for nothing
    lines = shapely.linestrings(np.stack([P[a, :2], P[a + 1, :2]], 1))
    near = shapely.STRtree(shapely.points(places.p)).query(lines, predicate="dwithin", distance=28)[0]
    a, lines = a[np.unique(near)], lines[np.unique(near)]
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:, :2], axis=0).T))]
    s -= s[st[:-1]][own]
    long = s[st[1:] - 1]
    d = P[a + 1, :2] - P[a, :2]
    size = np.hypot(*d.T)
    wide = R["width"] / 2
    # The way out of each road at both ends, over a few metres: its first piece may be tiny and askew.
    ends = P[np.array([st[:-1], st[1:] - 1]), :2]
    walk = own * 1e7 + s  # grows along the whole table
    most = np.minimum(long, 3.0)
    begin = np.arange(len(kind)) * 1e7
    a0, a1 = np.searchsorted(walk, begin + most - 1e-6), np.searchsorted(walk, begin + long - most + 1e-6, "right") - 1
    lead = np.array([ends[0] - P[np.maximum(a0, st[:-1]), :2], ends[1] - P[np.clip(a1, st[:-1], st[1:] - 1), :2]])
    lead /= np.linalg.norm(lead, axis=2)[:, :, None] + 1e-9
    tree, out, u = shapely.STRtree(lines), [], places.ways()
    for part in np.array_split(np.arange(len(places.p)), max(len(places.p) // 8000, 1)):
        x, k = tree.query(shapely.points(places.p[part]), predicate="dwithin", distance=places.half[part] + 20.5)
        x = part[x]
        j = own[a[k]]
        m = j != places.pick[places.road[x]]
        x, k, j = x[m], k[m], j[m]
        off = places.p[x] - P[a[k], :2]
        t = ((off * d[k]).sum(1) / (size[k] ** 2 + 1e-9)).clip(0, 1)
        off -= d[k] * t[:, None]
        along = s[a[k]] + t * size[k]
        half = wide[j, 0] + (wide[j, 1] - wide[j, 0]) * along / np.maximum(long[j], 0.1)
        dist = np.hypot(*off.T)
        shared = places.half[x] * np.abs((u[x] * d[k]).sum(1)) / (size[k] + 1e-9) + half - dist
        order = np.lexsort((dist, j, x))
        order = order[np.r_[True, (np.diff(x[order]) != 0) | (np.diff(j[order]) != 0)][:len(x)]]  # the nearest place of every road
        x, k, j, along, shared, t, off = (v[order] for v in (x, k, j, along, shared, t, off))
        # Beyond the end of a road there is none.
        way = np.where((along < long[j] / 2)[:, None], lead[0][j], lead[1][j])
        beyond = (np.minimum(along, long[j] - along) < 0.5) & ((off * way).sum(1) > 0.3)
        m = ~beyond & (shared > -reach)
        x, k, j, along, shared, t = (v[m] for v in (x, k, j, along, shared, t))
        out.append((x, j, along, P[a[k], 2] + (P[a[k] + 1, 2] - P[a[k], 2]) * t, shared))
    return tuple(np.concatenate(v) for v in zip(*out))


class Rows:
    """Equations: sums of heights times factors that shall come to a value."""

    def __init__(self):
        self.i, self.j, self.v, self.b, self.w, self.n = [], [], [], [], [], 0

    def add(self, columns, factors, value, weight):
        n = len(columns[0])
        row = self.n + np.arange(n)
        for c, f in zip(columns, factors):
            self.i.append(row)
            self.j.append(c)
            self.v.append(np.broadcast_to(f, n))
        self.b.append(np.broadcast_to(value, n).astype(float))
        self.w.append(np.broadcast_to(weight, n).astype(float))
        self.n += n

    def matrix(self, size):
        cat = np.concatenate
        return sp.csr_matrix((cat(self.v), (cat(self.i), cat(self.j))), (self.n, size)), cat(self.b), cat(self.w)


def bends(p, R, rows):
    """How much the slope turns at every place, also where a road goes on in the next one."""
    th = R["through"]
    a, b = p.first[:-1], p.first[1:]
    inner = np.setdiff1d(np.arange(len(p.z)), np.r_[a, b - 1])
    h = p.gap[p.road[inner]]
    rows.add((inner - 1, inner, inner + 1), (1 / h, -2 / h, 1 / h), 0, TURN ** 4 / h)
    loose = np.zeros(len(p.z), bool)  # ends that go on in no other road
    one, two = [], []
    for k, i in enumerate(p.pick):
        for e in (0, 1):
            j, f = (int(v) for v in th[i, e])
            end, back = (a[k], a[k] + 1) if e == 0 else (b[k] - 1, b[k] - 2)
            n = p.at.get(j, -1)
            if j < 0:
                loose[end] = True
            elif n < 0:
                one.append((end, back, p.gap[k]))
            elif (k, e) < (n, f):
                two.append((end, back, p.gap[k], *((a[n], a[n] + 1) if f == 0 else (b[n] - 1, b[n] - 2)), p.gap[n]))
    if two:
        end, back, g, end2, back2, g2 = (np.array(v) for v in zip(*two))
        rows.add((end, end2), (1, -1), 0, FIRM)
        m = (g + g2) / 2
        rows.add((back, end, back2), (1 / g / m ** 0.5, -(1 / g + 1 / g2) / m ** 0.5, 1 / g2 / m ** 0.5), 0, TURN ** 4)
    if one:  # it goes on at ground level
        end, back, g = (np.array(v) for v in zip(*one))
        rows.add((back, end), (1 / g ** 1.5, -1 / g ** 1.5), 0, TURN ** 4)
    return loose, np.array([v[0] for v in one], int)


def eased(R, held=()):
    """`R` as in roads2.npz with rounded profiles. Roads in `held` and what a model carries stay as they are."""
    R = dict(R)
    P, st, kind = R["pts"], R["start"], R["kind"].astype(int)
    count = np.diff(st)
    tall = np.maximum.reduceat(np.abs(P[:, 2]), st[:-1]) > 0.02
    p = Places(R, np.flatnonzero((kind <= 8) & tall & (count > 1)))
    fixed = np.isin(p.pick, list(held))[p.road] | p.carried | (np.abs(p.z) < 0.005)
    rows, keep = Rows(), Rows()
    h = p.gap[p.road]
    every = np.arange(len(p.z))
    rows.add((every,), (1,), p.z, h)
    loose, ground = bends(p, R, rows)
    x, j, along, zj, shared = neighbours(R, p)
    dz, k = p.z[x] - zj, np.array([p.at.get(int(v), -1) for v in j], int)
    # Level with each other: every place with one road only, the more important one. Two that follow each other would both be
    # flat, as what lies beside a place of one is not quite what lies beside that of the other.
    link = R["flag"].astype(int) & 2 > 0
    rank = np.where(kind <= 3, 2.0 * link + kind * 0.25, 3 + kind) + np.arange(len(kind)) * 1e-7
    m = np.flatnonzero((np.abs(dz) <= LEVEL) & (shared > 0.3) & (kind[j] <= 8) & ((k < 0) | (rank[j] < rank[p.pick[p.road[x]]])))
    m = m[np.lexsort((np.where(k[m] < 0, -1, rank[j[m]]), x[m]))]
    m = m[np.r_[True, np.diff(x[m]) != 0][:len(m)]]
    tied = np.zeros(len(p.z), bool)
    tied[x[m]] = True
    v = m[k[m] >= 0]
    n, t = p.between(k[v], along[v])
    rows.add((x[v], n, n + 1), (1, t - 1, -t), 0, FIRM)
    v = m[k[m] < 0]
    rows.add((x[v],), (1,), zj[v], FIRM)
    fixed |= loose & ~tied
    fixed[ground] = True
    # Room above and below.
    m = np.abs(dz) > ROOM
    sign = np.sign(dz)
    need = np.minimum(np.abs(dz), BELOW)
    v = m & (k >= 0)
    n, t = p.between(k[v], along[v])
    keep.add((x[v], n, n + 1), (sign[v], (t - 1) * sign[v], -t * sign[v]), need[v], FIRM)
    v = m & (k < 0)
    keep.add((x[v],), (sign[v],), need[v] + sign[v] * zj[v], FIRM)
    free = ~fixed
    keep.add((every[free],), (np.sign(p.z[free]),), 0, FIRM)  # never through the ground
    z = solve(rows, keep, p.z, free)
    print("roads with rounded heights", len(p.pick), "places", len(p.z), "held", int(fixed.sum()), "level with others", int(tied.sum()), "over or under others", int(m.sum()),
          "moved by at most", round(float(np.abs(z - p.z).max()), 1), "m, half of them by less than", round(float(np.median(np.abs(z - p.z)[free])), 2), "m", flush=True)
    new = {}
    for k, i in enumerate(p.pick):
        a, b = p.first[k], p.first[k + 1]
        if np.abs(z[a:b] - p.z[a:b]).max() < 0.01:
            continue
        q = P[st[i]:st[i + 1]]
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]
        t = p.s[a:b][np.abs(p.s[a:b][:, None] - s).min(1) > 0.6]
        t = np.sort(np.r_[s, t])
        n = np.clip(np.searchsorted(s, t, "right") - 1, 0, len(s) - 2)
        both = q[n, 3].astype(int) & q[n + 1, 3].astype(int)
        f = np.column_stack([np.interp(t, s, q[:, 0]), np.interp(t, s, q[:, 1]), np.interp(t, p.s[a:b], z[a:b]), both])
        f[np.isin(t, s), 3] = q[:, 3]
        new[int(i)] = thinned(f, 0.01)
    out, last = [], 0
    for i in sorted(new):
        out += [P[st[last]:st[i]], new[i]]
        last = i + 1
        count[i] = len(new[i])
    R["pts"] = np.vstack([*out, P[st[last]:]])
    R["start"] = np.r_[0, np.cumsum(count)].astype(st.dtype)
    return R


def solve(rows, keep, z0, free, rounds=40):
    """The heights that fit `rows` best while every sum in `keep` comes to its value at least."""
    size = len(z0)
    A, b, w = rows.matrix(size)
    K, c, _ = keep.matrix(size)
    set_ = np.where(free, 0, z0)
    b, c = b - A @ set_, c - K @ set_
    A, K = A.tocsc()[:, free].tocsr(), K.tocsc()[:, free].tocsr()
    N, r = A.T @ sp.diags(w) @ A, A.T @ (w * b)
    on = np.zeros(K.shape[0], bool)
    for n in range(rounds):
        k = K[on]
        x = spl.splu((N + FIRM * (k.T @ k)).tocsc(), permc_spec="MMD_AT_PLUS_A", options=dict(SymmetricMode=True), diag_pivot_thresh=0.0).solve(r + FIRM * (k.T @ c[on]))
        short = c - K @ x
        now = np.where(on, short > -1e-7, short > 2e-3)  # held as long as it pushes back
        change = int((now != on).sum())
        if not change:
            break
        on = now
    print("rounds", n + 1, "kept by force", int(on.sum()), "still short", round(float(short.max()), 3), "last change", change, flush=True)
    z = z0.copy()
    z[free] = x
    return z
