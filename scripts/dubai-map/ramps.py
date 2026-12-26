"""Ramps beside the roads that they leave or join; `clear` is the last step of rise.py.

The map draws a ramp from the middle of its road, so for a hundred metres both lie in each other. Once one of them climbs
or sinks, its wall would stand in the lanes of the other. Here such roads move apart as fast as a car can follow, and as
long as they share their asphalt both keep one height. Main roads stay where they are; ramps and side streets move.
"""
import numpy as np
import shapely

STEP = 4.0  # metres between the places that are looked at
LEVEL = 0.35  # so much two surfaces in one plane may differ
ROOM = 3.6  # from here on something passes below, see `passages` in roadtiles.py
BELOW = 5.5  # so much a bridge keeps above the street below it, if it had as much
HIGH = 5.6  # as high as the usual flyover
ASIDE = 1 / 6  # metres sideways on a metre of road
CLIMB, STEEP = 0.1, 0.16  # slopes: the usual one, and the most where a street below needs its room
FAR = 130.0  # metres from the fork within which both roads can keep one height


class Net:
    """Places every few metres along some of the roads, and which of them lie beside each other."""

    def __init__(self, R, pick):
        P, st = R["pts"], R["start"]
        parts = []
        for i in pick:
            q = P[st[i]:st[i + 1]]
            s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]
            t = np.linspace(0, s[-1], max(int(np.ceil(s[-1] / STEP)), 1) + 1)
            k = np.clip(np.searchsorted(s, t), 1, len(s) - 1)
            t = np.sort(np.r_[s, t[np.minimum(np.abs(t - s[k - 1]), np.abs(s[k] - t)) > 1]])
            t = t[np.r_[True, np.diff(t) > 0.02]]
            t[-1] = s[-1]
            k = np.clip(np.searchsorted(s, t, "right") - 1, 0, len(s) - 2)
            parts.append(np.column_stack([np.full(len(t), i), t, *(np.interp(t, s, q[:, c]) for c in range(3)), q[k, 3]]))
        a = np.vstack(parts)
        self.R, self.pick = R, np.asarray(pick)
        self.first = np.r_[0, np.cumsum([len(p) for p in parts])]
        self.at = {int(i): k for k, i in enumerate(pick)}
        self.road, self.s, self.p, self.z, self.f = a[:, 0].astype(int), a[:, 1], a[:, 2:4].copy(), a[:, 4].copy(), a[:, 5].astype(int)
        long = self.s[self.first[1:] - 1]
        t = self.s / np.maximum(np.repeat(long, np.diff(self.first)), 0.1)
        mix = lambda v: v[self.road, 0] + (v[self.road, 1] - v[self.road, 0]) * t
        self.half, lane = mix(R["width"]) / 2, mix(R["layout"][:, :, 1])
        self.right = np.clip(self.half - mix(R["layout"][:, :, 0]), 0, self.half)  # to the outer line of the lanes
        self.left = np.clip(lane * R["lanes"][self.road] - self.right, 0, self.half)

    def ways(self):
        """Direction of every place and what lies to its right."""
        u = np.empty_like(self.p)
        a, b = self.first[:-1], self.first[1:]
        u[1:-1] = self.p[2:] - self.p[:-2]
        u[a], u[b - 1] = self.p[a + 1] - self.p[a], self.p[b - 1] - self.p[b - 2]
        u /= np.hypot(*u.T)[:, None] + 1e-9
        return u, np.column_stack([u[:, 1], -u[:, 0]])

    def beside(self, moving, reach=24.0):
        """Pairs (x, y): the place y of another road next to every x in `moving`, how far x lies to the right of it, and
        the cosine between both."""
        u, right = self.ways()
        tree, out = shapely.STRtree(shapely.points(self.p)), []
        for part in np.array_split(np.flatnonzero(moving), max(int(moving.sum()) // 4000, 1)):
            k, y = tree.query(shapely.points(self.p[part]), predicate="dwithin", distance=reach)
            x = part[k]
            m = self.road[x] != self.road[y]
            x, y = x[m], y[m]
            d = self.p[x] - self.p[y]
            along = np.abs((d * u[y]).sum(1))
            m = along < STEP * 0.6
            x, y, d, along = x[m], y[m], d[m], along[m]
            order = np.lexsort((along, self.road[y], x))
            x, y, d = x[order], y[order], d[order]
            m = np.r_[True, (np.diff(x) != 0) | (np.diff(self.road[y]) != 0)][:len(x)]
            x, y, d = x[m], y[m], d[m]
            out.append((x, y, (d * right[y]).sum(1), (u[x] * u[y]).sum(1)))
        return tuple(np.concatenate(v) for v in zip(*out))

    def clash(self, x, y, off, cos, by):
        """Which pairs lie in each other: side by side at different heights, without the room of a bridge between them.
        Near its fork a ramp also keeps from hanging above its own road."""
        dz, short = np.abs(self.z[x] - self.z[y]), self.short(x, y, off, cos)
        return (np.abs(cos) > 0.9) & (dz > LEVEL) & ((dz < ROOM) | (dz < HIGH) & self.own(x, y)) & (short > by), short

    def own(self, x, y):
        """Whether two places lie on roads that meet at a fork close by."""
        if not hasattr(self, "kin"):
            return np.zeros(len(x), bool)
        a, b = self.chain[x], self.chain[y]
        return np.isin(a.astype(np.int64) * len(self.pick) + b, self.kin) & (np.minimum(self.way[x], self.way[y]) < FAR)

    def short(self, x, y, off, cos):
        """By how much two roads lie too close, so that the wall of one stands in the lanes of the other."""
        edge = lambda a, to_right: np.where(to_right, self.right[a], self.left[a])
        up = self.z[x] >= self.z[y]
        # The higher one is x or y; which side of the other it lies on, seen from that one.
        x_right, y_right = off > 0, off * np.sign(cos) < 0
        wall = np.where(up, self.half[x] + 0.42 + edge(y, x_right), self.half[y] + 0.42 + edge(x, y_right))
        trench = np.where(up, self.half[y] + edge(x, y_right), self.half[x] + edge(y, x_right))
        high, low = np.maximum(self.z[x], self.z[y]), np.minimum(self.z[x], self.z[y])
        need = np.maximum(np.where(high > LEVEL, wall, 0), np.where(low < -LEVEL, trench, 0)) + 0.3
        return need - np.abs(off)


def around(net, lines, pick):
    """The roads that lie in each other at different heights, those that they go on in, and all others close by."""
    x, y, off, cos = net.beside(np.abs(net.z) > LEVEL)
    m = net.clash(x, y, off, cos, 0.05)[0]
    mine = np.unique(np.r_[net.road[x[m]], net.road[y[m]]])
    th = net.R["through"]
    for _ in range(3):
        on = th[mine][:, :, 0].ravel()
        mine = np.unique(np.r_[mine, on[on >= 0]])
    near = shapely.STRtree(lines[pick]).query(lines[mine], predicate="dwithin", distance=30)[1]
    return np.intersect1d(np.r_[mine, pick[near]], pick)


def spread(v, s, slope):
    """The least profile above `v` that rises and falls by no more than `slope`."""
    return np.maximum(np.maximum.accumulate(v + slope * s) - slope * s, np.maximum.accumulate((v - slope * s)[::-1])[::-1] + slope * s)


def joined(net, v, slope, flip, rounds=6):
    """`spread` over whole chains of roads: what one asks for at its end goes on in the next. With `flip` the values
    are metres aside: they end at 0 and do not go on where two roads are drawn against each other."""
    v, th, first = v.copy(), net.R["through"], net.first
    least = 0.01 if flip else -1e8
    todo = np.flatnonzero(np.maximum.reduceat(v, first[:-1]) > least).tolist()
    for _ in range(rounds):
        later = set()
        for k in todo:
            m = slice(first[k], first[k + 1])
            v[m] = spread(v[m], net.s[m], slope)
            for e in (0, 1):
                j, f = th[net.pick[k], e]
                n = net.at.get(int(j), -1) if j >= 0 and not (flip and e == f) else -1
                if n < 0:
                    continue
                a, b = first[k] if e == 0 else first[k + 1] - 1, first[n] if f == 0 else first[n + 1] - 1
                if v[a] > max(v[b] + 0.01, least):
                    v[b] = v[a]
                    later.add(n)
        todo = sorted(later)
    return v


def forks(net, ends_of):
    """How far each place may move aside: hardly at all where roads meet, further on by `ASIDE`. The second value tells
    the way to the next fork, the third which chains of roads meet at one."""
    R = net.R
    P, st, th = R["pts"], R["start"], R["through"]
    ends = np.vstack([P[st[ends_of], :3], P[st[ends_of + 1] - 1, :3]])
    who, side = np.r_[ends_of, ends_of], np.repeat([0, 1], len(ends_of))
    tree = shapely.STRtree(shapely.points(ends[:, :2]))
    free, slide = np.full(len(net.p), 1e9), np.full(len(net.p), -1.0)
    # At its own end a ramp may slide to the outer lane of the road that it leaves; the widest road there counts.
    tips = np.r_[net.first[:-1], net.first[1:] - 1]
    tip = np.repeat([0, 1], len(net.pick))
    mate = th[net.road[tips], tip, 0]
    x, k = tree.query(shapely.points(net.p[tips]), predicate="dwithin", distance=16)
    m = (who[k] != net.road[tips[x]]) & (who[k] != mate[x]) & (np.abs(ends[k, 2] - net.z[tips[x]]) < 1.5)
    x, k = x[m], k[m]
    np.maximum.at(slide, tips[x], np.where(mate[x] >= 0, 0.0, np.maximum(R["width"][who[k], side[k]] / 2 - net.half[tips[x]], 0)))
    of = chains(net)
    kin = {(int(of[net.at[i]]), int(of[net.at[j]])) for i, j in zip(net.road[tips[x]].tolist(), who[k].tolist()) if j in net.at}
    free = np.where(slide >= 0, slide, free)
    lone = tips[(mate < 0) & (slide[tips] < 0)]
    free[lone] = 0
    # A street that ends on a road holds it there.
    inner = np.ones(len(net.p), bool)
    inner[tips] = False
    for part in np.array_split(np.flatnonzero(inner), max(len(net.p) // 40000, 1)):
        x, k = tree.query(shapely.points(net.p[part]), predicate="dwithin", distance=np.maximum(net.half[part], 0.5))
        x = part[x]
        m = (who[k] != net.road[x]) & (np.abs(ends[k, 2] - net.z[x]) < 1.5)
        free[x[m]] = np.minimum(free[x[m]], 1.0)
    return -joined(net, -free, ASIDE, False), -joined(net, np.where(free < 1e8, 0.0, -1e9), 1.0, False), kin | {(b, a) for a, b in kin}


def thinned(q, slack=0.02):
    """A road without the points that say nothing, in plan or in height."""
    w = q * [1, 1, 1, 9]
    keep, todo = {0, len(q) - 1}, [(0, len(q) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2:
            continue
        way, off = w[b] - w[a], w[a + 1:b] - w[a]
        far = np.linalg.norm(off - np.clip(off @ way / max(way @ way, 1e-9), 0, 1)[:, None] * way, axis=1)
        k = a + 1 + int(far.argmax())
        if far[k - a - 1] > slack:
            keep.add(k)
            todo += [(a, k), (k, b)]
    return q[sorted(keep)]


def lowest(n, pairs):
    """The lowest number in each group of numbers below n that `pairs` tie together."""
    of = np.arange(n)
    while True:
        new = of.copy()
        low = np.minimum(of[pairs[:, 0]], of[pairs[:, 1]])
        np.minimum.at(new, pairs[:, 0], low)
        np.minimum.at(new, pairs[:, 1], low)
        if (new == of).all():
            return of
        of = new


def chains(net):
    """A number for every road that it shares with all roads it goes on in."""
    a = [(k, net.at[int(j)]) for k, i in enumerate(net.pick) for j in net.R["through"][i, :, 0] if int(j) in net.at]
    return lowest(len(net.pick), np.array(a or [(0, 0)]))


def flat(net, link, fixed):
    """A main road does not rise to meet its ramp: low humps go where one lands on them and nothing passes below."""
    x, y, off, cos = net.beside(net.z > LEVEL)
    under = np.zeros(len(net.p), bool)
    under[x[(net.z[x] - net.z[y] > 2.4) & (np.abs(off) < net.half[x] + net.half[y])]] = True
    up = net.z > 0.02
    run = np.cumsum(np.r_[True, (up[1:] != up[:-1]) | (net.road[1:] != net.road[:-1])]) - 1  # one number per hump and road
    ends = {(int(i), e): (net.first[k] if e == 0 else net.first[k + 1] - 1) for i, k in net.at.items() for e in (0, 1)}
    a = np.array([(run[p], run[ends[int(j), int(f)]]) for (i, e), p in ends.items() for j, f in [net.R["through"][i, e]] if (int(j), int(f)) in ends and up[p] and up[ends[int(j), int(f)]]] or [(0, 0)])
    run = lowest(run.max() + 1, a)[run]
    high, busy = np.zeros(run.max() + 1), np.zeros(run.max() + 1, bool)
    np.maximum.at(high, run, net.z)
    np.logical_or.at(busy, run, under | link | fixed | (net.f & 1 > 0))
    cut = [p for (i, e), p in ends.items() if up[p] and net.R["through"][i, e, 0] >= 0 and int(net.R["through"][i, e, 0]) not in net.at]
    busy[run[cut]] = True  # it goes on in a road that is not looked at
    tips = np.r_[net.first[:-1], net.first[1:] - 1]
    tips = tips[link[tips] & up[tips]]
    lands = np.zeros(run.max() + 1, bool)
    lands[run[shapely.STRtree(shapely.points(net.p)).query(shapely.points(net.p[tips]), predicate="dwithin", distance=9)[1]]] = True
    m = up & (high[run] < 4.5) & ~busy[run] & lands[run]
    print("humps of main roads taken away", len(np.unique(run[m])))
    net.z[m] = 0
    net.f[m] &= ~3


def sides(net, x, y, off, cos, chain, sure=2.5):
    """On which side of y each x lies: where both nearly coincide, that of the nearest place where they do not."""
    side = np.sign(off)
    pair = net.road[x].astype(np.int64) * len(net.p) + chain[y]
    order = np.argsort(pair, kind="stable")  # x goes up within each pair, and with it the way along the road
    clear_ = (np.abs(off) > sure) & (np.abs(cos) > 0.8)
    for g in np.split(order, np.flatnonzero(np.diff(pair[order])) + 1):
        good = g[clear_[g]]
        if len(good) and len(good) < len(g):
            s, t = net.s[x[good]], net.s[x[g]]
            k = np.clip(np.searchsorted(s, t), 1, len(s) - 1) if len(s) > 1 else np.zeros(len(t), int)
            k = np.where((k > 0) & (np.abs(s[k - 1] - t) < np.abs(s[k] - t)), k - 1, k)
            side[g] = np.where(clear_[g], side[g], side[good][k])
    return side


def part(net, home, rank, fixed, cap, chain, rounds, tell):
    """Moves roads aside, from where the map has them, until no wall stands in the lanes beside it."""
    move = np.zeros(len(net.p))
    net.p = home.copy()
    ends = np.zeros(len(net.p), bool)
    ends[net.first[:-1]] = ends[net.first[1:] - 1] = True
    for turn in range(rounds):
        x, y, off, cos = net.beside(np.abs(net.z) > LEVEL)
        m, short = net.clash(x, y, off, cos, 0.05)
        turned, side = np.sign(cos), sides(net, x, y, off, cos, chain)
        x, y, short, turned, side = (v[m] for v in (x, y, short, turned, side))
        tell.append(len(np.unique(x)))
        if not len(x):
            return
        give = np.clip((rank[x] - rank[y]) / 2 + 0.5, 0, 1)
        give = np.where(fixed[x], 0.0, np.where(fixed[y], 1.0, give))
        # A road that a better one pushes to one side does not yield to the other: there its neighbour has to.
        better = {sg: np.full(len(net.p), 99.0) for sg in (1, -1)}
        for a, b, to in ((x, y, side * turned), (y, x, -side)):
            for sg in better:
                np.minimum.at(better[sg], a[to == sg], np.where(fixed[b], -1.0, rank[b])[to == sg])
        held_x = np.where(side * turned > 0, better[-1][x], better[1][x]) < rank[y] - 0.2
        held_y = np.where(side < 0, better[-1][y], better[1][y]) < rank[x] - 0.2
        give = np.where(held_x & ~held_y & ~fixed[y], 0.0, np.where(held_y & ~held_x & ~fixed[x], 1.0, give))
        ask = [np.zeros(len(net.p)), np.zeros(len(net.p))]  # to the right, to the left
        for a, share, to in ((x, give, side * turned), (y, np.where(fixed[y], 0.0, 1 - give), -side)):
            for w, sg in ((0, 1), (1, -1)):
                v = to == sg
                np.maximum.at(ask[w], a[v], (short * share)[v])
        ask = [joined(net, np.where(v > 0, v, -1e9), ASIDE, True).clip(0) for v in ask]
        move = np.clip(move + ask[0] - ask[1], -cap, cap)
        move[fixed] = 0
        for _ in range(4):  # no kinks
            move[1:-1] = np.where(ends[1:-1], move[1:-1], (move[:-2] + 2 * move[1:-1] + move[2:]) / 4)
        net.p = home.copy()
        net.p = home + net.ways()[1] * move[:, None]


def settle(net, way, fixed, last):
    """Heights: what still lies in each other near a fork stays level, bridges keep their room over what they cross.
    A road that runs along below one can still yield, until the `last` time."""
    x, y, off, cos = net.beside(np.abs(net.z) > LEVEL)
    m, short = net.clash(x, y, off, cos, 0.4)
    dz = net.z[x] - net.z[y]
    m &= (way[x] < FAR) & ~fixed[x] & (np.abs(net.z[x]) >= np.abs(net.z[y]))
    top, floor, need = (np.full(len(net.p), v) for v in (1e9, -1e9, -1e9))
    up, down = m & (dz > 0), m & (dz < 0)
    np.minimum.at(top, x[up], net.z[y[up]])
    np.maximum.at(floor, x[down], net.z[y[down]])
    over = (dz > 4) & (short > 0) & ~net.own(x, y) & (last | (np.abs(cos) < 0.9))
    np.maximum.at(need, x[over], np.minimum(net.z[x[over]], net.z[y[over]] + BELOW))
    top, floor, need = -joined(net, -top, CLIMB, False), joined(net, floor, CLIMB, False), joined(net, need, STEEP, False)
    high = np.maximum(np.minimum(net.z, np.maximum(top, 0)), np.minimum(need, net.z))
    low = np.maximum(net.z, np.minimum(floor, 0))
    # Where a road goes on in one that keeps its height, so does this one.
    tips, tip = np.r_[net.first[:-1], net.first[1:] - 1], np.repeat([0, 1], len(net.pick))
    on = net.R["through"][net.road[tips], tip]
    stiff = np.array([j >= 0 and (int(j) not in net.at or fixed[net.first[net.at[int(j)]]]) for j in on[:, 0]])
    free = np.full(len(net.p), 1e9)
    free[tips[stiff]] = 0
    free = -joined(net, -free, CLIMB, False)
    net.z = np.where(fixed, net.z, np.clip(np.where(net.z > 0, high, low), net.z - free, net.z + free))


def clear(R, held=(), rounds=5):
    """`R` as in roads2.npz with roads moved apart and heights kept where they share their asphalt. `held` stay as they are."""
    R = dict(R)
    P, st, kind, flag = R["pts"], R["start"], R["kind"].astype(int), R["flag"].astype(int)
    n = len(kind)
    own = np.repeat(np.arange(n), np.diff(st))
    street = (kind <= 8) & (np.diff(st) > 1)
    tall = street[own] & (np.abs(P[:, 2]) > LEVEL)
    # Roads with a point or a stretch within 60 m of something raised or sunken.
    lines = shapely.linestrings(P[:, :2], indices=own)
    ids = np.flatnonzero(street)
    hot = shapely.union_all(shapely.box(*(np.unique(np.floor(P[tall, :2] / 40), axis=0) * 40 - 40).T, *(np.unique(np.floor(P[tall, :2] / 40), axis=0) * 40 + 80).T))
    shapely.prepare(hot)
    pick = ids[shapely.intersects(hot, lines[ids])]
    print("roads near raised or sunken ones", len(pick), flush=True)
    pick = around(Net(R, pick), lines, pick)
    print("roads looked at", len(pick), flush=True)
    net = Net(R, pick)
    fixed = np.isin(net.road, list(held)) | (net.f & 4 > 0)
    link, cls = flag[net.road] & 2 > 0, kind[net.road]
    rank = np.where(cls <= 3, 2.0 * link + cls * 0.25, 3 + cls)  # who has to give way: side streets, then ramps
    start_p, start_z = net.p.copy(), net.z.copy()
    flat(net, link, fixed)
    cap, way, kin = forks(net, ids)
    chain = net.chain = np.repeat(chains(net), np.diff(net.first))
    net.way, net.kin = way, np.array([a * len(pick) + b for a, b in kin], np.int64)
    tell = []
    for last in (False, True):  # once the heights are settled, less has to move
        part(net, start_p, rank, fixed, cap, chain, rounds, tell)
        settle(net, way, fixed, last)
    x, y, off, cos = net.beside(np.abs(net.z) > LEVEL)
    m = net.clash(x, y, off, cos, 0.4)[0]
    moved, sunk = np.hypot(*(net.p - start_p).T), np.abs(net.z - start_z)
    f = net.f.copy()
    f[(sunk > 0.05) & (np.abs(net.z) < 1.5)] &= ~3  # neither a bridge nor a tunnel so close to the ground
    changed = [k for k in range(len(pick)) if max(moved[net.first[k]:net.first[k + 1]].max(), sunk[net.first[k]:net.first[k + 1]].max()) > 0.03]
    table = np.column_stack([net.p, net.z, f])
    new = {int(pick[k]): thinned(table[net.first[k]:net.first[k + 1]]) for k in changed}
    print("places where a wall stands in the lanes beside it", tell[0], "in the end", len(np.unique(x[m])), "by rounds", tell)
    print("roads moved aside or kept at one height", len(changed), "at most by", round(float(moved.max()), 1), "m and", round(float(sunk.max()), 1), "m")
    out, last = [], 0
    for i in sorted(new):
        out += [P[st[last]:st[i]], new[i]]
        last = i + 1
    count = np.diff(st)
    for i, q in new.items():
        count[i] = len(q)
    R["pts"] = np.vstack([*out, P[st[last]:]])
    R["start"] = np.r_[0, np.cumsum(count)].astype(st.dtype)
    return R
