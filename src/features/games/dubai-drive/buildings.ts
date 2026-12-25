// Building shells: walls, parapets, roofs and crowns. The outlines and the
// division into storeys come from solids.ts.
import earcut from "earcut";
import { Boards, type Busy } from "./boards";
import type { Packed } from "./format";
import { flatsTop } from "./homes/flats";
import { hallFront, spanRoof } from "./homes/halls";
import type { House } from "./homes/massing";
import { shell } from "./homes/shell";
import { houseOf, outlines } from "./homes/tile";
import { gridOf, Look, lookOf, packFit } from "./layout";
import {
  CANOPY,
  CONCRETE,
  type Ground,
  hash,
  inside,
  Mesh,
  type MeshData,
  ringArea,
  squareOf,
  TILES,
} from "./mesh";
import { crown, roofscape, windTower } from "./roofs";
import { heap } from "./rubble";
import {
  along,
  inset,
  type Run,
  type Solid,
  solids,
  type Volume,
} from "./solids";
import { raiseTower } from "./towers/raise";
import { towersOf } from "./towers/tile";

export interface Shells {
  mesh: Mesh;
  /** x, y, z, rotation, size of every dome and minaret. */
  domes: number[];
  minarets: number[];
  /** Shop boards and tower letters, see boards.ts. */
  signs: number[];
  names: string[];
  /** Parapet insides and roof plant by squares of 500 m, drawn up close. */
  tops: Mesh[];
  /** Boulders of breakwaters: x, y, z, turn, size. */
  stones: number[];
  /** Houses with a garden to lay out, see homes/plot.ts. */
  homes: [Solid, House][];
  /** Palms on the podiums of towers: x, y, z, turn, size. */
  palms: number[];
}

const PLAIN = [0, 0, 0, 0];

function wallsOf(
  mesh: Mesh,
  s: Solid,
  v: Volume,
  /** Height above the roof for each ring of walls. */
  parapets: number[],
  foot: number,
) {
  const { seed, low } = s;
  let top = 0;
  // Upright strips in several colours, as wide as whole bays.
  const { tones, width } = s.block?.strips ?? { tones: [], width: 0 };
  let wall = 0;
  let step = 0;
  let pier = 0;
  const paint = (u: number) => {
    if (tones.length < 2 || !step) return s.wall;
    let roll = hash(seed + wall * 3.7, Math.floor((u - pier) / step));
    for (const { color, share } of tones) {
      roll -= share;
      if (roll < 0) return [...color, s.wall[3]];
    }
    return [...tones[0].color, s.wall[3]];
  };
  const quad = (
    a: readonly number[],
    b: readonly number[],
    y0: number,
    y1: number,
    u0: number,
    u1: number,
    fit: number[],
    na?: [number, number, number],
    nb?: [number, number, number],
  ) => {
    mesh.fit = fit;
    const H = v.to;
    const tone = paint((u0 + u1) / 2);
    const p = mesh.vertex(a[0], y0, a[1], [u0, y0 - low, H, seed], tone);
    mesh.vertex(b[0], y0, b[1], [u1, y0 - low, H, seed], tone);
    mesh.vertex(b[0], y1, b[1], [u1, y1 - low, H, seed], tone);
    mesh.vertex(a[0], y1, a[1], [u0, y1 - low, H, seed], tone);
    mesh.quad(p, p + 1, p + 2, p + 3);
    if (na && nb) {
      mesh.smooth.set(p, na);
      mesh.smooth.set(p + 1, nb);
      mesh.smooth.set(p + 2, nb);
      mesh.smooth.set(p + 3, na);
    }
  };
  for (const [k, ring] of v.runs.entries()) {
    top = low + v.to + parapets[k];
    for (let r = 0; r < ring.length; r++) {
      const run = ring[r];
      const profile = run.profile;
      const m = run.nx.length;
      const bays = run.bay || 3.4;
      wall = r;
      pier = run.pier;
      step = width ? Math.max(Math.round(width / bays), 1) * bays : 0;
      const look = mesh.look;
      if (run.end && run.n && look)
        mesh.look = [Look.punched, ...look.slice(1)];
      let u = 0;
      const split = profile && v.lift ? low + v.lift : foot;
      if (!profile || v.lift)
        for (let i = 0; i < m; i++) {
          const a = [run.p[i * 2], run.p[i * 2 + 1]];
          const b = [run.p[i * 2 + 2], run.p[i * 2 + 3]];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          // Neighbouring short walls on a curve share their normal.
          const bend = (h: number): [number, number, number] => {
            const x = run.nx[i] + (run.nx[h] ?? run.nx[i]);
            const z = run.nz[i] + (run.nz[h] ?? run.nz[i]);
            const k = 127 / (Math.hypot(x, z) || 1);
            return [x * k, 0, z * k];
          };
          const cuts = [0];
          if (tones.length > 1 && step)
            for (let c = pier + step; c < l - step * 0.4; c += step)
              cuts.push(c);
          cuts.push(l);
          for (let c = 1; c < cuts.length; c++) {
            const at = (t: number) => [
              a[0] + ((b[0] - a[0]) * t) / l,
              a[1] + ((b[1] - a[1]) * t) / l,
            ];
            quad(
              at(cuts[c - 1]),
              at(cuts[c]),
              foot,
              profile ? split : top,
              u + cuts[c - 1],
              u + cuts[c],
              run.fit,
              bend(i - 1),
              bend(i + 1),
            );
          }
          u += l;
        }
      if (profile) stepped(run, profile, split, quad, top, mesh, s, v);
      mesh.look = look;
      // Notched corners leave a gap between the walls that meet there.
      const next = ring[(r + 1) % ring.length];
      if (!profile && !next.profile) continue;
      const end = profile
        ? along(run, ...profile[profile.length - 1])
        : along(run, run.length, 0);
      const begin = next.profile
        ? along(next, ...next.profile[0])
        : along(next, 0, 0);
      if (Math.hypot(end[0] - begin[0], end[1] - begin[1]) > 0.03)
        quad(end, begin, split, top, 0, 0, PLAIN);
    }
  }
}

const same = (p: number[], q: number[] = []) =>
  p.length === q.length && p.every((v, i) => Math.abs(v - q[i]) < 0.02);

function stepped(
  run: Run,
  profile: [number, number][],
  y0: number,
  quad: (
    a: readonly number[],
    b: readonly number[],
    y0: number,
    y1: number,
    u0: number,
    u1: number,
    fit: number[],
    na?: [number, number, number],
    nb?: [number, number, number],
  ) => void,
  top: number,
  mesh: Mesh,
  s: Solid,
  v: Volume,
) {
  const [nx, nz] = [run.nx[0], run.nz[0]];
  const facing = (i: number, h: number): [number, number, number] => {
    // Normals flow along a bowed bay but break where it meets the wall.
    const slope = (k: number) => {
      const [a, b] = [profile[k], profile[k + 1]];
      return a && b && b[0] - a[0] > 0.01 && a[1] + b[1] !== 0
        ? (b[1] - a[1]) / (b[0] - a[0])
        : null;
    };
    const mine = slope(i) ?? 0;
    const k = slope(h) === null ? mine : (mine + (slope(h) ?? 0)) / 2;
    const l = 127 / Math.hypot(1, k);
    return [(nx - nz * k) * l, 0, (nz + nx * k) * l];
  };
  for (let i = 1; i < profile.length; i++) {
    const [u0, d0] = profile[i - 1];
    const [u1, d1] = profile[i];
    const a = along(run, u0, d0);
    const b = along(run, u1, d1);
    if (u1 - u0 < 0.01) {
      quad(a, b, y0, top, 0, 0, PLAIN);
      continue;
    }
    quad(
      a,
      b,
      y0,
      top,
      u0,
      u1,
      run.fit,
      facing(i - 1, i - 2),
      facing(i - 1, i),
    );
    if (!v.lift || !(d0 + d1)) continue;
    // Ledge above the ground floor, or the underside of an overhang.
    mesh.fit = PLAIN;
    const tone = [...s.trim, CONCRETE];
    const e = along(run, u0, 0);
    const f = along(run, u1, 0);
    const corner = [e, f, b, a].map(([x, z], k) =>
      mesh.vertex(x, y0, z, [k, 0, 1, s.seed], tone),
    );
    if (d0 + d1 > 0) mesh.quad(corner[0], corner[1], corner[2], corner[3]);
    else mesh.quad(corner[3], corner[2], corner[1], corner[0]);
  }
}

/** Coping along the top of the walls and the inside face of the parapet. */
function parapetOf(
  mesh: Mesh,
  loop: number[],
  top: number,
  y: number,
  thick: number,
  tone: number[],
  seed: number,
) {
  const m = loop.length / 2;
  const lip = inset(loop, thick);
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % m;
    const [ax, az, bx, bz] = [
      loop[i * 2],
      loop[i * 2 + 1],
      loop[j * 2],
      loop[j * 2 + 1],
    ];
    const [cx, cz, dx, dz] = [
      lip[i * 2],
      lip[i * 2 + 1],
      lip[j * 2],
      lip[j * 2 + 1],
    ];
    const uv = [0, 9, 1, seed];
    const q = mesh.vertex(ax, y, az, uv, tone);
    mesh.vertex(bx, y, bz, uv, tone);
    mesh.vertex(dx, y, dz, uv, tone);
    mesh.vertex(cx, y, cz, uv, tone);
    mesh.quad(q, q + 1, q + 2, q + 3);
    const s = mesh.vertex(dx, top, dz, uv, tone);
    mesh.vertex(cx, top, cz, uv, tone);
    mesh.vertex(cx, y, cz, uv, tone);
    mesh.vertex(dx, y, dz, uv, tone);
    mesh.quad(s, s + 1, s + 2, s + 3);
  }
}

/** Direction of the longest wall, so roof panels line up with it. */
export function turnOf(p: ArrayLike<number>, n: number) {
  let longest = 0;
  let turn = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const dx = p[j * 2] - p[i * 2];
    const dz = p[j * 2 + 1] - p[i * 2 + 1];
    const l = Math.hypot(dx, dz);
    if (l > longest) {
      longest = l;
      turn = Math.atan2(dz, dx);
    }
  }
  return turn;
}

function roofOf(
  mesh: Mesh,
  loops: number[][],
  y: number,
  turn: number,
  height: number,
  seed: number,
  tone: number[],
  under: number | null,
) {
  const flat = loops.flat();
  const holes: number[] = [];
  let total = 0;
  for (const p of loops) {
    if (total) holes.push(total);
    total += p.length / 2;
  }
  const [ca, sa] = [Math.cos(turn), Math.sin(turn)];
  const triangles = earcut(flat, holes.length ? holes : null);
  const p = mesh.count;
  for (let i = 0; i < total; i++) {
    const [x, z] = [flat[i * 2], flat[i * 2 + 1]];
    mesh.vertex(
      x,
      y,
      z,
      [x * ca + z * sa, z * ca - x * sa, height, seed],
      tone,
    );
  }
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = [triangles[i], triangles[i + 1], triangles[i + 2]];
    const cross =
      (flat[b * 2] - flat[a * 2]) * (flat[c * 2 + 1] - flat[a * 2 + 1]) -
      (flat[b * 2 + 1] - flat[a * 2 + 1]) * (flat[c * 2] - flat[a * 2]);
    if (Math.abs(cross) < 2e-3) continue;
    // Face up, whichever way the ring was wound.
    if (cross > 0) mesh.index.push(p + a, p + c, p + b);
    else mesh.index.push(p + a, p + b, p + c);
    if (under === null) continue;
    const q = mesh.count;
    for (const i of [a, b, c])
      mesh.vertex(
        flat[i * 2],
        under,
        flat[i * 2 + 1],
        [0, 0, height, seed],
        tone,
      );
    if (cross > 0) mesh.index.push(q, q + 1, q + 2);
    else mesh.index.push(q, q + 2, q + 1);
  }
}

/** The crown code for a pyramid: on a villa, a roof with four tiled slopes. */
const HIPPED = 8;
/** The crown code for a roof known to be flat, which never gets tiles. */
const FLAT = 1;

/** Tiled hip roof with eaves for a villa with four corners. */
function hip(mesh: Mesh, p: number[], y: number, seed: number, pale: boolean) {
  const out = inset(p, -0.55);
  const tone = (
    pale
      ? [
          [197, 138, 108],
          [188, 126, 96],
          [176, 118, 92],
        ]
      : [
          [178, 104, 72],
          [164, 112, 84],
          [150, 92, 66],
        ]
  )[seed % 3];
  const color = [...tone, TILES];
  const at = (i: number) => [out[i * 2], out[i * 2 + 1]];
  const len = (i: number, j: number) =>
    Math.hypot(at(i)[0] - at(j)[0], at(i)[1] - at(j)[1]);
  // Ridge along the longer side.
  const o = len(0, 1) > len(1, 2) ? 0 : 1;
  const c = [0, 1, 2, 3].map((i) => at((i + o) % 4));
  const half = len((o + 1) % 4, (o + 2) % 4) / 2;
  const span = len(o, (o + 1) % 4);
  const rise = half * 0.42;
  const mid = (a: number[], b: number[], t: number) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
  ];
  const [e0, e1] = [mid(c[1], c[2], 0.5), mid(c[3], c[0], 0.5)];
  const t = Math.min(half / span, 0.5);
  const [r0, r1] = [mid(e0, e1, t), mid(e1, e0, t)];
  const face = (pts: [number[], number][]) => {
    const [a, b] = [pts[0][0], pts[1][0]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const first = mesh.count;
    for (const [q, h] of pts) {
      const u =
        ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / l;
      mesh.vertex(q[0], y + h, q[1], [u, h * 2.6, 1, seed], color);
    }
    mesh.index.push(first, first + 1, first + 2);
    if (pts.length > 3) mesh.index.push(first, first + 2, first + 3);
  };
  face([
    [c[0], 0],
    [c[1], 0],
    [r0, rise],
    [r1, rise],
  ]);
  face([
    [c[2], 0],
    [c[3], 0],
    [r1, rise],
    [r0, rise],
  ]);
  face([
    [c[1], 0],
    [c[2], 0],
    [r0, rise],
  ]);
  face([
    [c[3], 0],
    [c[0], 0],
    [r1, rise],
  ]);
  // Soffit.
  const q = mesh.count;
  for (const [x, z] of c)
    mesh.vertex(x, y, z, [0, 0, 1, seed], [236, 228, 212, CONCRETE]);
  mesh.quad(q + 3, q + 2, q + 1, q);
}

export function buildings(
  data: Packed,
  ground: Ground,
  busy: Busy = () => 0,
): Shells {
  const mesh = new Mesh();
  const chunks = Array.from({ length: 16 }, () => new Mesh());
  const domes: number[] = [];
  const minarets: number[] = [];
  mesh.look = PLAIN;
  mesh.fit = PLAIN;
  for (const top of chunks) top.look = top.fit = PLAIN;
  const boards = new Boards(data, ground, busy);
  const stones: number[] = [];
  const homes: Shells["homes"] = [];
  const sold = (run: Run) => boards.on(run).length > 0;
  for (const s of solids(data, ground, undefined, sold)) {
    const part = (v: number) =>
      Math.min(Math.max(Math.floor(v / 500) + 2, 0), 3);
    const tops = chunks[part(s.z) * 4 + part(s.x)];
    const house = houseOf(data, s);
    if (house) {
      shell(mesh, tops, house, s);
      homes.push([s, house]);
      continue;
    }
    boards.hang(s);
    const { style, seed, height, base, low, area, wall } = s;
    mesh.look = s.look;
    const canopy = style === CANOPY;
    // Copings and plant rooms of glass towers are metal or render, not glass.
    const trim =
      style === 2
        ? hash(seed, 3) < 0.5
          ? [196, 194, 188, CONCRETE]
          : [122, 124, 126, CONCRETE]
        : s.trimCode === 1 || hash(seed, 8) < 0.3
          ? [...s.trim, CONCRETE]
          : [wall[0], wall[1], wall[2], CONCRETE];
    const solid = !canopy && height - base > 2.6 && area > 45;
    const last = s.volumes.length - 1;
    const turn = turnOf(
      s.volumes[0].loops[0],
      s.volumes[0].loops[0].length / 2,
    );
    if (style === 8) {
      // Boulders make the slope; a lower core shows between them and from afar.
      const [v] = s.volumes;
      heap(v.loops[0], low, v.to, stones);
      v.to *= 0.42;
    }
    s.volumes.forEach((v, i) => {
      mesh.look = v.look === s.look[0] ? s.look : [v.look, ...s.look.slice(1)];
      // Flat roofs hide behind a parapet; towers end in a taller screen.
      const pitched =
        !!s.hall && s.hall.roof !== "flat" && v.loops.length === 1;
      const parapet = s.hall
        ? pitched
          ? 0
          : s.hall.parapet
        : !solid || style === 4 || style === 8 || style === 11
          ? 0
          : i < last
            ? 1.2
            : v.to > 70 && s.crown < 2
              ? 2.4 + hash(seed, 5) * 4.2
              : v.to > 14
                ? 1.4
                : style === 3
                  ? 0.7
                  : 0.9;
      const rect =
        style === 0 &&
        v.loops.length === 1 &&
        v.loops[0].length === 8 &&
        area > 60;
      const tiled =
        rect &&
        (s.crown === HIPPED ||
          (s.crown !== FLAT &&
            hash(seed, 6) < (v.look === Look.arabic ? 0.4 : 0.16)));
      const y = low + v.to;
      // Where the next part goes straight on, there is no roof edge.
      const above = s.volumes[i + 1];
      const parapets = v.tops.map((loop, k) =>
        tiled || (above && (above.hangs || same(loop, above.tops[k])))
          ? 0
          : parapet,
      );
      wallsOf(
        mesh,
        s,
        v,
        parapets,
        i || base > 0 || canopy ? low + v.from : low - 1.5,
      );
      mesh.fit = PLAIN;
      for (const [k, loop] of v.tops.entries())
        if (parapets[k])
          parapetOf(
            tops,
            loop,
            y,
            y + parapet,
            v.to > 14 ? Math.min(0.45, Math.sqrt(area) * 0.02) : 0.22,
            trim,
            seed,
          );
      const under = canopy || v.hangs || (!i && base > 2) ? low + v.from : null;
      if (s.hall) {
        const rise = pitched
          ? spanRoof(mesh, s.hall, s, v.loops[0], y, turn)
          : 0;
        if (base === 0)
          hallFront(mesh, s.hall, s, v, rise, (x, z) =>
            outlines(data).other(s.index, x, z),
          );
        if (pitched) return;
      }
      if (tiled) hip(mesh, v.loops[0], y, seed, s.crown === HIPPED);
      else roofOf(mesh, v.tops, y, turn, v.to, seed, s.roof, under);
      if (i < last || !solid || tiled) return;
      const flat = v.tops[0];
      if (s.block) flatsTop(mesh, tops, s, v, y, parapet, trim);
      if (style === 4) {
        mosque(s, v, y, turn, domes, minarets);
        return;
      }
      if (style === 8 || style === 11 || style === 12) return;
      const size = Math.abs(ringArea(flat, 0, flat.length / 2));
      if (v.look === Look.arabic && v.to < 26 && size > 90 && seed % 3 === 0)
        windTower(mesh, flat, y, turn, s.wall);
      if (!crown(mesh, s, flat, size, turn, y, trim))
        roofscape(
          tops,
          flat,
          flat.length / 2,
          size,
          turn,
          y,
          height,
          style,
          seed,
          trim,
          v.tops.slice(1),
        );
    });
  }
  // Towers that somebody described after their pictures, see towers/words.ts.
  const palms: number[] = [];
  for (const tower of towersOf(data)) {
    const tops = chunks[squareOf(tower.x, tower.z)];
    const { place: signs, names } = boards;
    raiseTower(tower, ground, mesh, { tops, signs, names, palms });
  }
  mesh.look = mesh.fit = PLAIN;
  return {
    mesh,
    domes,
    minarets,
    signs: boards.place,
    names: boards.names,
    tops: chunks,
    stones,
    homes,
    palms,
  };
}

/** A dome over the prayer hall, small ones around it, a minaret at a corner. */
function mosque(
  s: Solid,
  v: Volume,
  y: number,
  turn: number,
  domes: number[],
  minarets: number[],
) {
  const p = v.loops[0];
  const n = p.length / 2;
  const [ca, sa] = [Math.cos(turn), Math.sin(turn)];
  let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < n; i++) {
    const a = p[i * 2] * ca + p[i * 2 + 1] * sa;
    const b = p[i * 2 + 1] * ca - p[i * 2] * sa;
    [x0, x1, z0, z1] = [
      Math.min(x0, a),
      Math.max(x1, a),
      Math.min(z0, b),
      Math.max(z1, b),
    ];
  }
  const [w, d] = [x1 - x0, z1 - z0];
  const at = (a: number, b: number) => [a * ca - b * sa, b * ca + a * sa];
  if (s.area < 60) return;
  // The middle of the widest part of the roof, however the hall is shaped.
  const room = (x: number, z: number) => {
    if (!inside(p, n, x, z)) return 0;
    let least = 1e9;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [ax, az] = [p[j * 2], p[j * 2 + 1]];
      const [ex, ez] = [p[i * 2] - ax, p[i * 2 + 1] - az];
      const t = ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1);
      const k = Math.min(Math.max(t, 0), 1);
      least = Math.min(least, Math.hypot(x - ax - ex * k, z - az - ez * k));
    }
    return least;
  };
  let [cx, cz] = at((x0 + x1) / 2, (z0 + z1) / 2);
  let most = room(cx, cz) * 1.25;
  for (let i = 1; i < 12; i++)
    for (let j = 1; j < 12; j++) {
      const [x, z] = at(x0 + (w * i) / 12, z0 + (d * j) / 12);
      const free = room(x, z);
      if (free > most) [cx, cz, most] = [x, z, free];
    }
  const r = Math.min(Math.max(Math.min(w, d) * 0.24, 1.8), 12, most * 0.78);
  if (r < 1) return;
  domes.push(cx, y, cz, -turn, r);
  if (s.area > 380)
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const [x, z] = at(
        (x0 + x1) / 2 + i * w * 0.34,
        (z0 + z1) / 2 + j * d * 0.34,
      );
      if (room(x, z) > r * 0.38 && Math.hypot(x - cx, z - cz) > r * 1.4)
        domes.push(x, y, z, -turn, r * 0.34);
    }
  const size = Math.min(Math.max(Math.sqrt(s.area) / 26, 0.62), 1.8);
  const spots = s.area > 1500 ? 2 : 1;
  for (let i = 0; i < spots; i++) {
    const [x, z] = at(
      (i ? x0 : x1) + (i ? -1 : 1) * size * 0.6,
      z1 - size * 1.5,
    );
    let spot = [x, z];
    // An odd-shaped hall may have no wall there: use its nearest corner.
    if (!room(x, z)) {
      let best = 1e9;
      for (let k = 0; k < n; k++) {
        const far = Math.hypot(p[k * 2] - x, p[k * 2 + 1] - z);
        if (far >= best) continue;
        best = far;
        spot = [p[k * 2], p[k * 2 + 1]];
      }
    }
    minarets.push(spot[0], s.low, spot[1], -turn, size);
  }
}

/** One storey-high ring of a hand-made tower: height and corner points. */
export interface Ring {
  y: number | ((x: number, z: number) => number);
  p: [number, number][];
}

/** Skin a stack of rings with the shared building shader, in local metres. */
export function loft(
  rings: Ring[],
  color: number[],
  roof: number[],
  seed: number,
): MeshData {
  const mesh = new Mesh();
  const style = color[3];
  const around = rings[0].p.reduce((sum, [x, z], i) => {
    const [u, v] = rings[0].p[(i + 1) % rings[0].p.length];
    return sum + Math.hypot(u - x, v - z);
  }, 0);
  const look = lookOf(0, style);
  const g = gridOf(look, style, seed);
  mesh.look = [look, 2 + 4 * 16, 4, 0];
  mesh.fit = style < 40 ? packFit(around + 1, g.bay, g.storey, 0, 0, 0) : PLAIN;
  const height = (r: Ring, [x, z]: [number, number]) =>
    typeof r.y === "number" ? r.y : r.y(x, z);
  const H = Math.max(...rings.flatMap((r) => r.p.map((q) => height(r, q))));
  for (let k = 1; k < rings.length; k++) {
    const [low, high] = [rings[k - 1], rings[k]];
    const n = low.p.length;
    let u = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const l = Math.hypot(
        rings[0].p[j][0] - rings[0].p[i][0],
        rings[0].p[j][1] - rings[0].p[i][1],
      );
      const p = mesh.count;
      for (const [r, q, s] of [
        [low, i, u],
        [low, j, u + l],
        [high, j, u + l],
        [high, i, u],
      ] as [Ring, number, number][]) {
        const y = height(r, r.p[q]);
        const v = mesh.vertex(r.p[q][0], y, r.p[q][1], [s, y, H, seed], color);
        const [a, c] = [r.p[(q + n - 1) % n], r.p[(q + 1) % n]];
        const b = r.p[q];
        const e = [b[0] - a[0], b[1] - a[1], c[0] - b[0], c[1] - b[1]];
        const la = Math.hypot(e[0], e[1]) || 1;
        const lb = Math.hypot(e[2], e[3]) || 1;
        if ((e[0] * e[2] + e[1] * e[3]) / la / lb < 0.8) continue;
        const x = -(e[1] / la + e[3] / lb);
        const z = e[0] / la + e[2] / lb;
        const m = Math.hypot(x, z) || 1;
        mesh.smooth.set(v, [(x / m) * 127, 0, (z / m) * 127]);
      }
      mesh.quad(p, p + 1, p + 2, p + 3);
      u += l;
    }
  }
  mesh.fit = PLAIN;
  const last = rings[rings.length - 1];
  const flat = last.p.flat();
  const p = mesh.count;
  for (const q of last.p)
    mesh.vertex(q[0], height(last, q) - 0.4, q[1], [q[0], q[1], H, seed], roof);
  const t = earcut(flat);
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]];
    const cross =
      (flat[b * 2] - flat[a * 2]) * (flat[c * 2 + 1] - flat[a * 2 + 1]) -
      (flat[b * 2 + 1] - flat[a * 2 + 1]) * (flat[c * 2] - flat[a * 2]);
    if (cross > 0) mesh.index.push(p + a, p + c, p + b);
    else mesh.index.push(p + a, p + b, p + c);
  }
  return mesh.build("aWall", 4, "aColor") as MeshData;
}
