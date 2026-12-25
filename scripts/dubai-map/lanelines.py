"""Lanes that run on without a step from one piece of a road to the next.

The map draws one line per carriageway and says how many lanes it has. Where that number changes, the
middle of the asphalt moves by half a lane, and so would every painted line. `changes` decides on which
side lanes come and go: into a ramp, or over a taper of 80 m where there is none. `apart` parts the two
carriageways of a road that the map draws into each other. `settle` then shifts each piece sideways by as
little as possible, so that all lines meet at the joints, and `mouths` lets ramps begin and end in the lane
that is theirs.
"""
import collections

import numpy as np
import scipy.sparse as sp
import shapely
from scipy.sparse.linalg import spsolve

TAPER, SOFT = 80.0, 90.0
STEEP = 62.0  # metres for every lane that ends: 0.3 m aside on 5 m


def changes(seg, through, ring, node, side_of, busy):
    """What happens at every joint where the number of lanes changes. Returns
    tapers {road: {end: (lanes right, lanes left, lanes that this road gets on top there)}},
    over [(narrower road, end, lanes of the wider one on its right)], and a count of cases."""
    at_node = {(i, e): c for c, v in node.items() for i, e, _ in v}
    tapers, over, tally = {}, [], collections.Counter()
    for (i, e), (j, f) in through.items():
        a, b = seg[i], seg[j]
        # A motorway that goes on as a trunk road is still one road.
        if i > j or a["kind"] > 6 or (max(a["kind"], 1), a["link"], a["oneway"]) != (max(b["kind"], 1), b["link"], b["oneway"]) or ring[i]:
            continue
        na, nb = a["lanes"][:2], b["lanes"][:2]
        if na == (nb if e != f else nb[::-1]) or sum(na) == sum(nb):
            continue
        (big, x, u), (small, y, v) = sorted([(a, e, i), (b, f, j)], key=lambda q: -sum(q[0]["lanes"][:2]))
        c = at_node[i, e]
        other = [(k, z, h) for k, z, h in node[c] if (k, z) not in ((i, e), (j, f)) and seg[k]["kind"] < 7]
        more = sum(big["lanes"][:2]) - sum(small["lanes"][:2])
        plain = not other and busy[c] <= 2
        if big["oneway"] and other:
            way = next(h for k, z, h in node[c] if (k, z) == (v, y))  # heading away from the joint, along the smaller road
            along = 1 if y == 0 else -1
            beside = [(np.sign(np.sin(h - way)) * along, np.cos(h - way), k) for k, _, h in other]  # positive: on the left of the traffic
            if big["kind"] > 1:
                lies = {s for s, q, _ in beside if q > 0.72}
                if len(lies) != 1 or any(q < 0.72 for _, q, _ in beside) or small["line"].length <= 30:
                    # The asphalt may step at a crossing, the lines of the lanes that go on may not. The extra lanes
                    # lie where a road leaves that takes them, or arrives that brings them, else where the arrows say.
                    takes = {s for (s, q, k), (_, z, _) in zip(beside, other) if q > 0.3 and seg[k]["oneway"] and z == 1 - x}
                    over.append((v, y, (more if takes.pop() < 0 else 0) if len(takes) == 1 else more - side_of(big, small, x == 0)))
                    tally["at a crossing"] += 1
                    continue
                over.append((v, y, more if lies.pop() < 0 else 0))
                tally["beside a ramp"] += 1
                continue
            ramps = [(s, seg[k]["lanes"][0]) for s, q, k in beside if q > 0.3 and seg[k]["oneway"]]
            if ramps:
                right = min(sum(n for s, n in ramps if s < 0), more)
                left = min(sum(n for s, n in ramps if s > 0), more - right)
                rest = more - right - left
                # Lanes that no ramp takes end, or begin, on the side of the ramp a little further on.
                gain = (rest, 0) if right or not left else (0, rest)
                over.append((v, y, right))
                if rest and small["line"].length > 40:
                    tapers.setdefault(v, {})[y] = (*gain, rest)
                    tally["beside a ramp, the rest over a taper"] += 1
                elif rest:
                    over[-1] = (v, y, right + gain[0])
                    tally["left as a step"] += 1
                else:
                    tally["beside a ramp"] += 1
                continue
            plain = True
        if not plain:
            continue
        nf, nb = small["lanes"][:2] if x != y else small["lanes"][1::-1]
        if big["oneway"]:
            left = side_of(big, small, x == 0)
            gain = (big["lanes"][0] - nf - left, left)
        else:
            gain = (big["lanes"][0] - nf, big["lanes"][1] - nb)
        if min(gain) < 0 or big["line"].length < 14:
            tally["left as a step"] += 1
            if big["oneway"] and min(gain) >= 0:
                over.append((v, y, gain[0]))
            continue
        tapers.setdefault(u, {})[x] = (*gain, 0)
        tally["opens over a taper"] += 1
    return tapers, over, tally


def plan(seg, *more):
    """`changes`, once pieces of highway too short for a taper have given up the lanes that would come and go in them."""
    gone = 0
    for _ in range(8):
        tapers, over, tally = changes(seg, *more)
        short = 0
        for i, t in tapers.items():
            s, n = seg[i], max((max(right, left) for right, left, extra in t.values() if not extra), default=0)
            if n and s["kind"] <= 1 and s["oneway"] and not s["link"] and s["line"].length * (0.92 if len(t) < 2 else 0.46) < STEEP * n - 2:
                less = max(right + left for right, left, extra in t.values() if not extra)
                s["lanes"] = (s["lanes"][0] - less, 0, (), (), s["lanes"][4])
                short += 1
        gone += short
        if not short:
            break
    tally["short pieces without the extra lane"] = gone
    return tapers, over, tally


def split(seg, tapers, over, divide):
    """Cuts the tapers off their roads. "open" is the end where the outer lanes have no width yet, "over" tells
    how many lanes the wider road at an end has on the right of this one."""
    over = {(v, y): n for v, y, n in over}
    out = []
    for i, s in enumerate(seg):
        t = tapers.get(i, {})
        L = max(s["line"].length, 1e-6)
        long = {e: min(max(TAPER, STEEP * max(right, left)), L * (0.92 if len(t) < 2 else 0.46)) / L for e, (right, left, _) in t.items()}
        part = divide(s, [v if e == 0 else 1 - v for e, v in long.items()]) if t else [s]
        for q in part:
            q["over"] = {}
        for e, (right, left, extra) in t.items():
            q = part[0 if e == 0 else -1]
            n = q["lanes"]
            q["open"] = (1 - e if extra else e, right, left)
            # Arrows belong to the full width.
            q["lanes"] = (n[0] + extra, n[1], (), (), n[4])
        for e in (0, 1):
            if (i, e) in over:
                part[0 if e == 0 else -1]["over"][e] = over[i, e]
        out += part
    return out


def even(seg, through, layout, lanes):
    """Gives lanes the same width on both sides of a joint: that of the narrower ones, their middle stays."""
    for (i, e), (j, f) in through.items():
        if i < j and e != f and all(seg[k]["kind"] <= 4 and seg[k]["oneway"] for k in (i, j)):
            w = min(layout[i, e, 1], layout[j, f, 1])
            for k, q in ((i, e), (j, f)):
                r, old = layout[k, q]
                if old > w:
                    # Where lanes have no room yet, the edge that they grow from stays in place.
                    open_ = seg[k]["open"]
                    n = lanes[k] / 2 if not open_ or open_[0] != q else open_[1] + (lanes[k] - open_[1] - open_[2]) / 2
                    layout[k, q] = r + (old - w) * n, w


def settle(seg, through, w_end, layout, lanes, held):
    """Metres to the left by which both ends of every one-way road move, so that its lanes run on.
    `held` keeps the roads that belong to a hand-made place where the map has them."""
    use = np.array([s["kind"] <= 4 and s["oneway"] and s["line"].length > 0.5 for s in seg])
    length = np.array([s["line"].length for s in seg])
    row, col, val, rhs, m = [], [], [], [], 0

    def ask(terms, want, weight):
        nonlocal m
        for k, q in terms:
            row.append(m)
            col.append(k)
            val.append(q * weight)
        rhs.append(want * weight)
        m += 1

    def middle(i, e, skip, n):
        """Where the middle of n lanes lies, to the left of the line, `skip` lanes from the right-hand one."""
        r, w = layout[i, e]
        return -w_end[i, e] / 2 + r + (skip + n / 2) * w

    joints = 0
    for (i, e), (j, f) in through.items():
        if i > j or not (use[i] and use[j]) or e == f:
            continue
        ni, nj = lanes[i], lanes[j]
        small, y, big = (i, e, j) if ni <= nj else (j, f, i)
        if ni == nj:
            skip = 0
        elif y in seg[small].get("over", {}):
            skip = seg[small]["over"][y]
        elif seg[big]["open"] and seg[big]["open"][0] == (f if big == j else e):
            skip = seg[big]["open"][1]
        else:
            continue
        n = min(ni, nj)
        a, b = middle(i, e, skip if i == big and ni != nj else 0, n), middle(j, f, skip if j == big and ni != nj else 0, n)
        ask([(2 * i + e, 1), (2 * j + f, -1)], b - a, 300.0)
        joints += 1
    for i in np.flatnonzero(use):
        L = max(length[i], 2.0)
        ask([(2 * i, 1), (2 * i + 1, -1)], 0, (1 / L) ** 0.5)
        k = 30.0 if i in held else (min(L, 2 * SOFT) / 2) ** 0.5 / SOFT
        ask([(2 * i, 1)], 0, k)
        ask([(2 * i + 1, 1)], 0, k)
    A = sp.csr_matrix((val, (row, col)), (m, 2 * len(seg)))
    H = (A.T @ A + sp.identity(2 * len(seg)) * 1e-9).tocsc()
    x = spsolve(H, A.T @ np.array(rhs)).reshape(-1, 2)
    print("joints where lanes run on", joints, "ends moved by more than half a metre", int((np.abs(x) > 0.5).sum()), "at most", round(float(np.abs(x).max()), 1))
    return x


def apart(seg, through, w_end, held, room=1.2, step=8.0, slope=1 / 40, start=1 / 6):
    """Where the map draws both carriageways of one road into each other, each moves aside until a barrier fits
    between them, `room` metres wide. Along the road that grows and fades by no more than `slope`. Where the road
    goes on as another one, or a street splits in two, the ends stay in place and part by `start`."""
    pick = np.array([i for i, s in enumerate(seg) if s["kind"] <= 4 and s["oneway"] and not s["link"] and s["line"].length > 1 and i not in held])
    lines = np.array([seg[i]["line"] for i in pick])
    tree, length, wide = shapely.STRtree(lines), shapely.length(lines), w_end[pick].mean(1)
    own = np.repeat(np.arange(len(pick)), np.maximum((length / step).astype(int), 1) + 1)
    s = np.concatenate([np.linspace(0, L, max(int(L / step), 1) + 1) for L in length])
    at = lambda d: shapely.get_coordinates(shapely.line_interpolate_point(lines[own], np.clip(s + d, 0, length[own])))
    p, u = at(0), at(1.5) - at(-1.5)
    u /= np.hypot(*u.T)[:, None] + 1e-9
    left = np.column_stack([-u[:, 1], u[:, 0]])
    ray, other = tree.query(shapely.linestrings(np.stack([p, p + left * 26], 1)), predicate="intersects")
    ok = own[ray] != other
    ray, other = ray[ok], other[ok]
    hit = shapely.intersection(shapely.linestrings(np.stack([p[ray], p[ray] + left[ray] * 26], 1)), lines[other])
    ok = shapely.get_type_id(hit) == 0
    ray, other, hit = ray[ok], other[ok], hit[ok]
    t = shapely.line_locate_point(lines[other], hit)
    v = shapely.get_coordinates(shapely.line_interpolate_point(lines[other], np.minimum(t + 1.5, length[other]))) - shapely.get_coordinates(shapely.line_interpolate_point(lines[other], np.maximum(t - 1.5, 0)))
    level = lambda k, f: max((q for a, b, q in seg[pick[k]]["levels"] if a - 1e-6 <= f <= b + 1e-6), key=abs, default=0)
    ok = (v * u[ray]).sum(1) / (np.hypot(*v.T) + 1e-9) < -0.95  # the traffic comes towards us
    ok &= [seg[pick[own[a]]]["name"] == seg[pick[b]]["name"] and level(own[a], s[a] / length[own[a]]) == level(b, c / length[b]) for a, b, c in zip(ray, other, t)]
    ray, other = ray[ok], other[ok]
    shared = (wide[own[ray]] + wide[other]) / 2 - np.hypot(*(shapely.get_coordinates(hit[ok]) - p[ray]).T)
    aside = np.zeros(len(p))
    np.maximum.at(aside, ray, np.where(shared > 0.2, (shared + room) / 2, 0))
    # One profile for a whole chain of roads.
    first = np.r_[0, np.cumsum(np.bincount(own))]
    number = {int(i): k for k, i in enumerate(pick)}
    follow = lambda k, e: number.get(through.get((int(pick[k]), e), (-1, 0))[0], -1) if through.get((int(pick[k]), e), (-1, 1 - e))[1] == 1 - e else -1
    done, moved, most = np.zeros(len(pick), bool), 0, 0.0
    for k in np.flatnonzero(np.maximum.reduceat(aside, first[:-1]) > 0):
        if done[k]:
            continue
        chain = [int(k)]
        for e in (1, 0):
            while True:
                j = follow(chain[-1 if e else 0], e)
                if j < 0 or j in chain or done[j]:
                    break
                chain.insert(len(chain) if e else 0, j)
        done[chain] = True
        idx = np.concatenate([np.arange(first[j], first[j + 1]) for j in chain])
        far = s[idx] + np.repeat(np.r_[0, np.cumsum(length[chain])[:-1]], np.diff(first)[chain])
        a = aside[idx].copy()
        for order in (slice(None), slice(None, None, -1)):  # up and down as gently as lanes can follow
            x, v = far[order], a[order].copy()
            for n in range(1, len(v)):
                v[n] = max(v[n], v[n - 1] - abs(x[n] - x[n - 1]) * slope)
            a[order] = v
        for j in chain:
            m = slice(first[j], first[j + 1])
            here = far[0] + np.r_[0, np.cumsum(length[chain])][chain.index(j)] + s[m]
            by = np.mean([np.interp(here + d, far, a) for d in np.linspace(-24, 24, 9)], 0)
            by = np.minimum(by, np.minimum(here - far[0], far[-1] - here) * start)
            if by.max() < 0.05:
                continue
            q = np.unique(np.r_[s[m], shapely.line_locate_point(lines[j], shapely.points(shapely.get_coordinates(lines[j])))])
            q = q[np.r_[True, np.diff(q) > 0.5]]
            q[-1] = length[j]
            c, f, b = (shapely.get_coordinates(shapely.line_interpolate_point(lines[j], np.clip(q + d, 0, length[j]))) for d in (0, 1, -1))
            w = f - b
            w /= np.hypot(*w.T)[:, None] + 1e-9
            seg[pick[j]]["line"] = shapely.linestrings(c + np.column_stack([w[:, 1], -w[:, 0]]) * np.interp(q, s[m], by)[:, None])
            moved += length[j]
            most = max(most, by.max())
    print("carriageways moved apart, km", round(moved / 1000, 1), "at most by", round(float(most), 1))


def mouths(seg, through, node, w_end, layout, lanes, held, far=160.0, step=4.0, soft=1.2):
    """Where a road has a lane more before a ramp leaves, or after one has joined, that lane is the ramp. The map draws
    ramps from the middle of the road, which would leave a bite of sand beside the last lane: here a ramp runs straight
    on in the lanes that it takes over until it comes to where the map has it."""
    at_node = {(i, e): c for c, v in node.items() for i, e, _ in v}
    points = lambda i, e: shapely.get_coordinates(seg[i]["line"])[:: 1 if e == 0 else -1]
    strips = lambda i, e: (layout[i, e, 0], w_end[i, e] - layout[i, e].sum() - layout[i, e, 1] * (lanes[i] - 1))  # right and left of the lanes, as it is drawn
    seen = lambda i, e: strips(i, e) if e == 0 else strips(i, e)[::-1]  # the same for someone who walks away from end e
    done = 0
    for (i, e), (j, f) in through.items():
        if i > j or e == f or lanes[i] == lanes[j] or held & {i, j} or not all(seg[k]["oneway"] and seg[k]["kind"] <= 4 for k in (i, j)):
            continue
        (s, y), (big, x) = ((i, e), (j, f)) if lanes[i] < lanes[j] else ((j, f), (i, e))
        course = [points(s, y)]
        at, out = s, y
        while shapely.length(shapely.linestrings(np.vstack(course))) < far:  # over several pieces, as long as they meet end to end
            at, out = through.get((at, 1 - out), (-1, 0))
            if at < 0 or np.hypot(*(points(at, out)[0] - course[-1][-1])) > 0.5 or len(course) > 6:
                break
            course.append(points(at, out)[1:])
        main = shapely.linestrings(np.vstack(course))
        reach = shapely.length(main)

        def frame(q):
            """How far along the main road, which point of it, and the way to its right."""
            t = shapely.line_locate_point(main, shapely.points(q))
            a, b = (shapely.get_coordinates(shapely.line_interpolate_point(main, np.clip(t + d, 0, reach))) for d in (-1, 1))
            u = (b - a) / (np.hypot(*(b - a).T)[:, None] + 1e-9)
            return t, shapely.get_coordinates(shapely.line_interpolate_point(main, t)), np.column_stack([u[:, 1], -u[:, 0]])

        for k, z, _ in node.get(at_node.get((s, y)), ()):
            ramp = seg[k]
            if (k, z) in through or z != y or not ramp["oneway"] or ramp["kind"] > 5 or k in held:  # a road that goes on here is no ramp
                continue
            L = shapely.length(ramp["line"])
            d = np.arange(0, min(far, 0.8 * L, reach), step)
            if len(d) < 4:
                continue
            line = shapely.linestrings(points(k, z))
            q = shapely.get_coordinates(shapely.line_interpolate_point(line, d))
            t, foot, right = frame(q)
            off = ((q - foot) * right).sum(1)
            wide = np.flatnonzero(np.abs(off) > 2)
            if not len(wide):
                continue
            sg = 1 if off[wide[0]] > 0 else -1
            side = 0 if sg > 0 else 1
            # Outer line of the lanes of the wider road and of the narrower one, seen from the middle of the latter.
            _, origin, across = frame(points(s, y)[:1])
            outer = (points(big, x)[0] - origin[0]) @ across[0] * sg + w_end[big, x] / 2 - strips(big, x)[side if y == 0 else 1 - side]
            own = w_end[s, y] / 2 - seen(s, y)[side]
            if outer - own < 1.5:
                continue
            place = outer - (w_end[k, z] / 2 - seen(k, z)[side])  # where the middle of the ramp has its lines in line with those
            off = off * sg - place
            meets = np.flatnonzero(off > soft)
            if off[0] > -0.3 or not len(meets):
                continue
            m = meets[0]
            off = np.where(off[:m] > -soft, (off[:m] + soft) ** 2 / (4 * soft), 0)  # one course glides into the other
            new = foot[:m] + right[:m] * (sg * (place + off))[:, None]
            old = shapely.get_coordinates(line)
            c = np.vstack([new, q[m:m + 1], old[shapely.line_locate_point(line, shapely.points(old)) > d[m] + 0.5]])
            ramp["line"] = shapely.linestrings(c if z == 0 else c[::-1])
            done += 1
    print("ramps that begin or end in a lane of their road", done)


def shift(line, a, b, shapely):
    """A line moved to its left by `a` metres at its start and `b` at its end, back in its place in between."""
    L = line.length
    s = shapely.line_locate_point(line, shapely.points(shapely.get_coordinates(line)))
    near = min(SOFT, L / 2)
    s = np.unique(np.r_[s, np.linspace(0, near, 13), L - np.linspace(0, near, 13)])
    s = s[np.r_[True, np.diff(s) > 0.5]]
    s = np.r_[s[:-1], L] if len(s) > 1 else np.array([0, L])
    p, q, o = (shapely.get_coordinates(shapely.line_interpolate_point(line, np.clip(s + d, 0, L))) for d in (0, 1, -1))
    d = q - o
    d /= np.hypot(*d.T)[:, None] + 1e-9
    ease = lambda t: 1 - np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    by = a * ease(s / SOFT) + b * ease((L - s) / SOFT) if L > 2 * SOFT else a + (b - a) * (1 - ease(s / L))
    return shapely.linestrings(p + np.column_stack([-d[:, 1], d[:, 0]]) * by[:, None])
