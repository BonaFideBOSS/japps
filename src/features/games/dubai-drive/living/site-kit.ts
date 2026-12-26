// What building sites are made of: pits with their shored walls, rafts with the
// steel of the next columns, raw floors, cores in their climbing screens, cabins,
// stacks and heaps. Everything stands still; cranes and hoists are in machines.ts.
import * as THREE from "three";
import {
  type Finish,
  fabric,
  grow,
  lamp,
  type Model,
  metal,
  paint,
  rect,
  type Vec,
  weave,
} from "../landmarks/coat";
import { Faces } from "../landmarks/jlt-kit";
import type { Point } from "../landmarks/kit";
import { fading } from "../layers";
import { FIRST, openingSkin } from "../openings";

export const RAW = paint("#aaa397");
const DAMP = paint("#8b857a");
const SHADE = paint("#6f6a62");
const GLOOM = paint("#26241f");
export const RUST = paint("#74503c");
export const PLY = paint("#b58b52");
export const TUBE = metal("#8f9395");
export const WHITE = paint("#e8e7e1", 0.05);
export const DARK = paint("#2b2e31");

/** Loose stones and lumps of so many times five centimetres, see coat.ts. */
export const loose = (hex: string, second: string, size = 1): Finish => ({
  color: [...paint(hex).color.slice(0, 3), 15],
  tint: [...paint(second).color.slice(0, 3), 0],
  grid: [size, 0, 0, 0],
});

/** Netting or sheeting that bellies out by up to so many metres in a gust. */
export const net = (hex: string, slack = 0.16): Finish => ({
  ...fabric(hex, 0.1),
  grid: [Math.round(slack * 20), 0, 0, 0],
});

/** The same number between 0 and 1 for the same two whole numbers. */
export const chance = (i: number, j: number, seed = 0) => {
  const v = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
export const far = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const areaOf = (p: Point[]) =>
  p.reduce((sum, [x, z], i) => {
    const [u, v] = p[(i + 1) % p.length];
    return sum + x * v - u * z;
  }, 0) / 2;
/** Corners in the order that has the inside on the left when seen from above. */
const ordered = (p: Point[]) => (areaOf(p) > 0 ? p : [...p].reverse());

/** Every side of a ring with its own axes: x along it, z out of it. */
export function sides(
  m: Model,
  ring: Point[],
  build: (long: number, i: number) => void,
) {
  const p = ordered(ring);
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    // Seen from outside, x runs to the right.
    const turn = Math.atan2(-(a[1] - b[1]), a[0] - b[0]);
    m.at(b[0], 0, b[1], turn, () => build(far(a, b), i));
  });
}

/** An upright sheet from x0 to x1 and y0 to y1 that looks along z. */
export const quad = (
  f: Faces,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number | Point,
) => {
  const [low, high] = typeof z === "number" ? [z, z] : z;
  f.quad([x0, y0, low], [x1, y0, low], [x1, y1, high], [x0, y1, high]);
};

/** Whether a place lies inside a ring. */
export function within(ring: Point[], [x, z]: Point) {
  let on = false;
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + ring.length - 1) % ring.length];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) on = !on;
  });
  return on;
}

/** A level sheet between a ring and the holes in it. */
function sheetRound(
  m: Model,
  ring: Point[],
  holes: Point[][],
  y: number,
  finish: Finish,
) {
  const all = [ring, ...holes].flat();
  const flat = (p: Point[]) => p.map(([x, z]) => new THREE.Vector2(x, z));
  const faces = THREE.ShapeUtils.triangulateShape(flat(ring), holes.map(flat));
  const g = new THREE.BufferGeometry();
  const lay = (name: string, list: number[]) =>
    g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(list), 3));
  lay(
    "position",
    all.flatMap(([x, z]) => [x, y, z]),
  );
  lay(
    "normal",
    all.flatMap(() => [0, 1, 0]),
  );
  // Seen from above, corners run against the clock.
  g.setIndex(
    faces.flatMap(([a, b, c]) => {
      const [p, q, s] = [all[a], all[b], all[c]];
      const up =
        (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]) < 0;
      return up ? [a, b, c] : [a, c, b];
    }),
  );
  m.add(g, finish);
}

/**
 * Trodden sand and gravel, with damp and dusty places. The ground ends at the rims of
 * pits, if there are any.
 */
export function yard(
  m: Model,
  ring: Point[],
  hex = "#b8a486",
  seed = 1,
  ...holes: Point[][]
) {
  const ground = loose(hex, hex);
  const pitted = (p: Point) => holes.some((hole) => within(hole, p));
  if (holes.length) sheetRound(m, ring, holes, 0.05, ground);
  else m.plate({ y: 0.05, p: ring }, ground);
  const [cx, cz] = [0, 1].map(
    (k) => ring.reduce((s, p) => s + p[k], 0) / ring.length,
  );
  const wide = Math.sqrt(Math.abs(areaOf(ring)));
  m.fine = true;
  for (let i = 0; i < 12; i++) {
    const [u, v] = [chance(i, 1, seed), chance(i, 2, seed)];
    const [x, z] = [cx + (u - 0.5) * wide * 0.7, cz + (v - 0.5) * wide * 0.7];
    const r = wide * (0.05 + 0.08 * chance(i, 3, seed));
    // Clear of the fence and of a pit.
    const clear = [0, 1, 2, 3, 4, 5].every((k) => {
      const p: Point = [x + Math.cos(k) * r * 1.8, z + Math.sin(k) * r * 1.4];
      return within(ring, p) && !pitted(p);
    });
    if (!clear || pitted([x, z])) continue;
    const p = Array.from({ length: 11 }, (_, k): Point => {
      const a = (k / 11) * Math.PI * 2;
      const q = r * (0.7 + 0.5 * chance(i, k, seed + 4));
      return [x + Math.cos(a) * q * 1.4, z + Math.sin(a) * q];
    });
    m.plate(
      { y: 0.056 + i * 0.004, p },
      loose(["#a3917a", "#c0b098", "#97866f"][i % 3], "#8f8069", 1 + (i % 2)),
    );
  }
  m.fine = false;
}

/** Where lorries have driven: two dark bands along a way. */
export function tracks(m: Model, way: Point[], hex = "#8f7d62") {
  m.fine = true;
  for (const side of [-1, 1])
    m.run(
      way.map(([x, z], i): Vec => [x, 0.085 + i * 0.0005, z]),
      [
        [side * 1 + 0.24, 0],
        [side * 1 - 0.24, 0],
      ],
      paint(hex),
    );
  m.fine = false;
}

/** Leaves the ground of the map out over a pit, see openings.ts. */
export function lid(ring: Point[], y = 0.07) {
  const shape = new THREE.ShapeGeometry(
    new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z))),
  );
  const mesh = new THREE.Mesh(
    shape.rotateX(-Math.PI / 2).translate(0, y, 0),
    openingSkin(),
  );
  mesh.renderOrder = FIRST;
  mesh.userData.ghost = true;
  return fading(mesh, 1600);
}

/**
 * A deep pit: walls of piles with their beams and the heads of the anchors that
 * hold them, a floor, and a low kerb with rails round the rim.
 */
export function pit(
  m: Model,
  ring: Point[],
  deep: number,
  { wall = "#a8a49b", floor = "#93897a", beams = 2 } = {},
) {
  const inner = ordered(ring);
  const concrete = paint(wall);
  const f = new Faces();
  const [beam, heads, rails] = [new Faces(), new Faces(), new Faces()];
  inner.forEach((a, i) => {
    const b = inner[(i + 1) % inner.length];
    const long = far(a, b);
    // Seen from inside the pit, x runs to the right.
    m.at(a[0], 0, a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => {
      quad(f, [0, long], [-deep, 0.35], 0);
      f.into(m, concrete);
      for (let k = 1; k <= beams; k++) {
        const y = -deep * (k / (beams + 0.6));
        quad(beam, [0, long], [y - 0.32, y + 0.32], 0.35);
        beam.quad(
          [0, y + 0.32, 0],
          [0, y + 0.32, 0.35],
          [long, y + 0.32, 0.35],
          [long, y + 0.32, 0],
        );
      }
      beam.into(m, RUST);
      m.fine = true;
      const n = Math.round(long / 1.05);
      for (let k = 0; k < n; k++)
        if (k % 2) quad(heads, [k * 1.05, k * 1.05 + 0.07], [-deep, 0.2], 0.03);
      heads.into(m, DAMP);
      for (let k = 1; k <= beams; k++)
        for (let x = 1.6; x < long; x += 3.15)
          m.box(
            [x, -deep * (k / (beams + 0.6)) - 0.18, 0.42],
            [0.36, 0.36, 0.16],
            TUBE,
          );
      quad(rails, [0, long], [0.86, 0.92], -0.06);
      quad(rails, [0, long], [1.36, 1.42], -0.06);
      for (let x = 0; x < long; x += 2.4)
        quad(rails, [x, x + 0.05], [0.3, 1.42], -0.05);
      rails.into(m, paint("#d9a52b"));
      m.fine = false;
    });
  });
  m.tower(
    [
      { y: 0.02, p: grow(ring, 0.45) },
      { y: 0.35, p: grow(ring, 0.45) },
    ],
    concrete,
    null,
  );
  m.tower(
    [
      { y: 0.35, p: grow(ring, 0.45) },
      { y: 0.351, p: ring },
    ],
    concrete,
    null,
  );
  m.plate({ y: -deep, p: ring }, paint(floor));
}

/** A concrete raft with mats of steel, and the bars that columns will grow from. */
export function raft(m: Model, ring: Point[], y: number, seed = 1, apart = 8) {
  m.solid(ring, y - 0.6, y, RAW, RAW);
  const xs = ring.map((p) => p[0]);
  const zs = ring.map((p) => p[1]);
  const inside = (p: Point) => within(ring, p);
  const inner = grow(ring, 2);
  let k = 0;
  for (let x = Math.min(...xs) + 3; x < Math.max(...xs); x += apart)
    for (let z = Math.min(...zs) + 3; z < Math.max(...zs); z += apart) {
      if (
        ![-1.5, 1.5].every(
          (d) => inside([x + d, z - d]) && inside([x + d, z + d]),
        )
      )
        continue;
      k++;
      if (chance(k, 1, seed) > 0.62) {
        // Mats of steel lie ready for the next pour.
        m.box(
          [x + 2, y, z + 2],
          [apart * 0.86, 0.12, apart * 0.7],
          weave("#7d5740", "#4b3a31", 0.5),
        );
        continue;
      }
      if (chance(k, 2, seed) > 0.8) {
        m.box([x, y, z], [0.8, 3.1, 0.8], RAW);
        continue;
      }
      m.fine = true;
      for (const [u, v] of [
        [-0.32, -0.32],
        [0.32, -0.32],
        [0.32, 0.32],
        [-0.32, 0.32],
        [0, -0.34],
        [0, 0.34],
      ])
        m.blade(
          [x + u, y, z + v],
          0.05,
          1.3 + 0.3 * chance(k, 3, seed),
          u * 3,
          RUST,
        );
      m.box([x, y + 0.55, z], [0.74, 0.04, 0.74], RUST);
      m.fine = false;
    }
  return inner;
}

export interface FrameLook {
  storey?: number;
  foot?: number;
  /** Metres between columns, and to the dark inside. */
  apart?: number;
  deep?: number;
  /** Youngest floors that still stand on props. */
  props?: number;
  /** Colour of the rails at open edges, and of nets that hang before floors. */
  rails?: string;
  net?: string;
  /** Share of the bays with a net or a block wall. */
  nets?: number;
  walls?: number;
  seed?: number;
}

/** Raw floors on columns, as many as have been cast. */
export function frame(
  m: Model,
  ring: Point[],
  floors: number,
  look: FrameLook = {},
) {
  const {
    storey = 3.6,
    foot = 0,
    apart = 7.6,
    deep = 5,
    props = 2,
    rails = "#c9502f",
    net: cloth = "",
    nets = 0,
    walls = 0.16,
    seed = 1,
  } = look;
  const top = foot + storey * floors;
  const inner = grow(ring, -deep);
  m.solid(inner, foot, top - 0.3, GLOOM, RAW);
  for (let j = 1; j <= floors; j++) {
    const y = foot + j * storey;
    m.tower(
      [
        { y: y - 0.3, p: ring },
        { y, p: ring },
      ],
      j > floors - 2 ? DAMP : RAW,
      null,
    );
    m.plate({ y: y - 0.3, p: ring }, SHADE);
  }
  m.plate({ y: top, p: ring }, RAW);
  const [columns, bricks, bars, stands, tubes] = [0, 1, 2, 3, 4].map(
    () => new Faces(),
  );
  sides(m, ring, (long, i) => {
    const n = Math.max(Math.round(long / apart), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.min(Math.max((long * k) / n, 0.5), long - 0.5);
      quad(columns, [x - 0.4, x + 0.4], [foot, top - 0.3], -0.6);
      columns.quad(
        [x + 0.4, foot, -0.6],
        [x + 0.4, foot, -1.4],
        [x + 0.4, top - 0.3, -1.4],
        [x + 0.4, top - 0.3, -0.6],
      );
      columns.quad(
        [x - 0.4, foot, -1.4],
        [x - 0.4, foot, -0.6],
        [x - 0.4, top - 0.3, -0.6],
        [x - 0.4, top - 0.3, -1.4],
      );
      if (k === n) break;
      const wide = long / n;
      for (let j = 0; j < floors; j++) {
        const y = foot + j * storey;
        const c = chance(k + i * 17, j, seed);
        if (c < walls && j < floors - 2)
          quad(
            bricks,
            [x + 0.4, x + wide * (0.5 + 0.5 * chance(j, k, seed)) - 0.4],
            [y, y + storey - 0.3],
            -0.9,
          );
        else if (c > 0.86 && j < floors - 1)
          quad(
            tubes,
            [x + wide * 0.4, x + wide * 0.4 + 1.2],
            [y + storey - 0.5, y + storey - 0.42],
            -2.4,
          );
        if (cloth && chance(j, k + i * 5, seed + 2) < nets)
          m.sheet(
            Math.round(wide * 1.1),
            4,
            (u, v): Vec => [
              x + wide * u,
              y + storey * (0.05 + v),
              // Tied at every floor, slack between, with folds down its length.
              0.36 -
                0.2 * Math.sin(v * Math.PI) +
                0.07 * Math.sin(u * wide * 2.7 + k) * (0.4 + Math.sin(v * 3)),
            ],
            net(cloth),
            [wide, storey],
          );
      }
    }
    columns.into(m, RAW);
    bricks.into(m, paint("#96908a"));
    tubes.into(m, lamp("#eef3ff", 1));
    m.fine = true;
    for (let j = 1; j <= floors; j++) {
      const y = foot + j * storey;
      quad(bars, [0, long], [y + 1.04, y + 1.1], 0.02);
      quad(bars, [0, long], [y + 0.52, y + 0.57], 0.02);
      quad(bars, [0, long], [y, y + 0.16], 0.03);
      for (let x = 0; x < long; x += 2.4)
        quad(bars, [x, x + 0.05], [y, y + 1.1], 0.03);
    }
    bars.into(m, paint(rails));
    for (let j = floors - props; j < floors; j++)
      for (let x = 0.7; x < long; x += 1.25)
        for (const z of [-0.35, -2.1])
          quad(
            stands,
            [x, x + 0.07],
            [foot + j * storey, foot + (j + 1) * storey - 0.42],
            z,
          );
    for (let j = floors - props; j < floors; j++)
      quad(
        stands,
        [0, long],
        [foot + (j + 1) * storey - 0.46, foot + (j + 1) * storey - 0.3],
        0.04,
      );
    stands.into(m, PLY);
    m.fine = false;
  });
  // Bars stand up for the next columns.
  m.fine = true;
  for (const [x, z] of grow(ring, -1))
    for (let k = 0; k < 5; k++)
      m.blade(
        [x + (k % 3) * 0.3 - 0.3, top, z + (k > 2 ? 0.3 : -0.3)],
        0.05,
        1.5,
        k,
        RUST,
      );
  m.fine = false;
  return top;
}

/** A core of lifts and stairs that climbs ahead inside its screens. */
export function core(
  m: Model,
  [x, z]: Point,
  [w, d]: Point,
  turn: number,
  [y0, y1]: Point,
  { screen = "#2c2e31", over = 7, trim = "#d6a32a" } = {},
) {
  m.at(x, 0, z, turn, () => {
    m.box([0, y0, 0], [w, y1 - y0, d], RAW);
    m.fine = true;
    // Marks of the forms on the concrete.
    for (let y = y0 + 3.6; y < y1 - over; y += 3.6)
      m.box([0, y, 0], [w + 0.03, 0.07, d + 0.03], DAMP);
    m.fine = false;
    const ring = rect(w + 2.6, d + 2.6);
    const skin = paint(screen);
    m.tower(
      [
        { y: y1 - over, p: ring },
        { y: y1 + 1.7, p: ring },
      ],
      skin,
      null,
    );
    m.tower(
      [
        { y: y1 - over, p: grow(ring, -0.12) },
        { y: y1 + 1.7, p: grow(ring, -0.12) },
      ],
      skin,
      null,
    );
    m.plate({ y: y1 - 0.1, p: grow(ring, -0.13) }, PLY);
    sides(m, ring, (long) => {
      const f = new Faces();
      for (const y of [y1 - over, y1 - over / 2, y1 + 1.6])
        quad(f, [0, long], [y, y + 0.14], 0.05);
      f.into(m, paint(trim));
      m.fine = true;
      for (let u = 0; u <= long; u += 2.4)
        quad(f, [u - 0.05, u + 0.05], [y1 - over, y1 + 1.7], 0.04);
      f.into(m, DARK);
      m.fine = false;
    });
    m.fine = true;
    for (let u = -w / 2 + 0.3; u < w / 2; u += 0.7)
      for (const v of [-d / 2 + 0.2, d / 2 - 0.2])
        m.blade([u, y1, v], 0.05, 2.1, u, RUST);
    m.fine = false;
  });
}
