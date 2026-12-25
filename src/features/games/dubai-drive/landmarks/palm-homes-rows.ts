// Garden homes at the foot of the fronds of Palm Jumeirah: rows of sand-coloured houses
// with battlements, small wind towers and terracotta terraces over arched garages, round
// a lawn with a lagoon pool. After aerial pictures of 2019 to 2022 and pictures from the
// trunk road of 26 February 2023; nothing there changed since.
import * as THREE from "three";
import { hash } from "../hash";
import {
  type Finish,
  leaf,
  Model,
  metal,
  oval,
  paint,
  paved,
  stone,
  tile,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { type Box, DOWN, panes, Skins, sides } from "./palm-homes-kit";
import { GARDENS, type Garden } from "./palm-homes-rows-data";

const WALL = [
  paint("#d3b992", 0.08),
  paint("#cbb089", 0.08),
  paint("#dac4a2", 0.08),
];
const RIM = paint("#dcc3a0");
const ROOF = paint("#9c8872");
const PATIO = paint("#b0653f");
const PANES = panes("#d9c9b4", "#2a383f");
const DARK = paint("#4a3a2c");
const CARS = paint("#a5713f");
const LACE = weave("#dcc09a", "#8d7352", 0.24);
const UNIT = metal("#dcdcd6");
const GREY = paint("#d6cbb8");
const TAR = paint("#5f5e5c");

const LAWN = leaf("#63652e");
const SOIL = paint("#7c6a4c");
const DECK = paved("#d3b69b", 0.5, 0.5);
const EDGE = paint("#e2cfb8");
const POOL = tile("#1f7fc0", 0.35);
const DEEP = tile("#176aa8", 0.35);
const THATCH = paint("#8b7355");
const ROCK = stone("#b9a88f");
const BED = leaf("#454a28");

/** Battlements on the rim of a box. */
function battlements(mid: Skins, wall: Finish, box: Box, y: number) {
  for (const [a, b] of sides(box)) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    mid.row(
      wall,
      a,
      b,
      Math.max(Math.round(l / 0.95), 1),
      [y - 0.02, 0.55, 0.5],
      false,
      -0.1,
    );
  }
}

/** One garden home: the house itself, wings, and a garage under a terrace. */
function home(far: Skins, mid: Skins, boxes: Box[], seed: number) {
  const dice = (k: number) => hash(seed * 57.3, k * 3.7);
  const wall = WALL[Math.floor(dice(1) * 3)];
  const [main, ...rest] = boxes;
  const [x0, z0, x1, z1] = main;
  const w = x1 - x0;
  const top = 6.9 + dice(2) * 0.5;
  far.terrace(wall, RIM, ROOF, main, [DOWN, top, 0.5]);
  battlements(mid, wall, main, top + 0.5);
  // A room and a step in the roof keep one house apart from the next.
  const right = dice(3) < 0.5;
  const at = right ? x1 - 4.4 : x0 + 0.6;
  const room: Box = [at, z0 + 1.2, at + 3.8, z0 + 5.4];
  far.terrace(wall, RIM, ROOF, room, [top, top + 2.4, 0.3]);
  const low = right ? x0 : x1 - w * 0.42;
  const bay: Box = [low, z1 - 0.1, low + w * 0.42, z1 + 1.3];
  far.terrace(wall, RIM, ROOF, bay, [DOWN, top - 0.9, 0.4]);
  for (let i = 0; i < 3; i++) {
    const [x, z] = [x0 + 1.5 + dice(5 + i) * (w - 3), z0 + 6.4 + i * 1.7];
    if (z < z1 - 0.8)
      far.block(
        UNIT,
        UNIT,
        [x - 0.6, z - 0.45, x + 0.6, z + 0.45],
        top,
        top + 0.85,
      );
  }
  rest.forEach((box, i) => {
    const [a, b, c, d] = box;
    if (b + d > z0 + z1 && i < 2) {
      // Towards the street: arched garage doors, above them a terrace.
      far.terrace(wall, RIM, PATIO, box, [DOWN, 3.5, 0.95]);
      const n = c - a > 4.6 ? 2 : 1;
      mid.row(
        CARS,
        [a, d],
        [c, d],
        n,
        [0.05, Math.min((c - a) / n - 0.5, 2.7), 2.7],
        true,
      );
      mid.wall(LACE, [a + 0.4, d + 0.03], [c - 0.4, d + 0.03], 3.7, 4.3);
    } else {
      const high = dice(12 + i) < 0.5 ? 6.2 : 3.5;
      far.terrace(wall, RIM, ROOF, box, [DOWN, high, 0.6]);
      battlements(mid, wall, box, high + 0.6);
    }
  });
  if (dice(20) < 0.4) {
    // A wind tower with three slim arches on each side.
    const t: Box = [x0 + 0.3, z1 - 3, x0 + 2.8, z1 - 0.5];
    far.terrace(wall, RIM, ROOF, t, [top, top + 4, 0.3]);
    for (const [a, b] of sides(t))
      mid.row(DARK, a, b, 3, [top + 1.5, 0.5, 1.7], true);
    battlements(mid, wall, t, top + 4.3);
  }
  const n = Math.max(Math.round(w / 3.2), 2);
  mid.row(
    PANES,
    [x0, z1 + 0.03],
    [x1, z1 + 0.03],
    n,
    [3.9, 1, 1.7],
    dice(15) < 0.5,
    1.36,
  );
  mid.row(PANES, [x1, z0], [x0, z0], n, [3.8, 1.5, 2.1]);
  mid.row(PANES, [x1, z0], [x0, z0], n, [0.1, 1.9, 2.4], true);
  for (const [a, b] of [sides(main)[1], sides(main)[3]])
    mid.row(PANES, a, b, 2, [4.1, 0.8, 1.2]);
}

/** Outline of a lagoon pool: a wide bay with a narrower arm. */
const lagoon = (grow: number) =>
  Array.from({ length: 28 }, (_, i): Point => {
    const a = (-i / 28) * Math.PI * 2;
    const r = 1 + 0.2 * Math.cos(a * 2 + 0.6) + 0.13 * Math.cos(a * 3 - 1.1);
    return [Math.cos(a) * (8.2 * r + grow) + 1, Math.sin(a) * (5.6 * r + grow)];
  });

/** A mapped outline that grows or shrinks by so many metres. */
const mapped = (ring: Point[]) => (grow: number) =>
  ring.map(([x, z]): Point => {
    const k = 1 + grow / (Math.hypot(x, z) || 1);
    return [x * k, z * k];
  });

function pool(m: Model, x: number, z: number, turn: number, water: Point[]) {
  const shape = water.length ? mapped(water) : lagoon;
  m.at(x, 0, z, turn, () => {
    const deck = oval(28, 16, 36, 0, 2.3).map(([a, b]): Point => {
      const k = 1 + 0.09 * Math.sin(a * 0.21 + 1) + 0.07 * Math.cos(b * 0.4);
      return [a * k, b * k];
    });
    m.plate({ y: 0.2, p: deck }, DECK);
    m.plate({ y: 0.24, p: shape(0.7) }, EDGE);
    m.plate({ y: 0.27, p: shape(0) }, POOL);
    m.plate({ y: 0.285, p: shape(-2.1) }, DEEP);
    // A round hut of straw stands at the water.
    const [a, b] = [-0.8, -0.6];
    const far = Math.max(...shape(0).map(([u, v]) => u * a + v * b)) - 0.6;
    const at: Point = [a * far, b * far];
    m.plate(
      {
        y: 0.42,
        p: oval(2.9, 2.9, 12).map(([u, v]): Point => [u + at[0], v + at[1]]),
      },
      EDGE,
    );
    const hut = new Skins();
    hut.cap(THATCH, at, 3.1, 2.6, 1.9, 10);
    hut.drum(THATCH, at, 0.35, 0.4, 3, 6);
    hut.into(m);
  });
}

function garden({ at: [x0, z0], ground, pool: lake, homes, grey }: Garden) {
  return () => {
    const [outer, inner] = [new Model(), new Model()];
    const ring = Array.from(
      { length: ground.length / 2 },
      (_, i): Point => [ground[i * 2] / 10, ground[i * 2 + 1] / 10],
    );
    outer.solid(ring, DOWN, 0.07, SOIL, LAWN);
    const [px, pz, pt, ...shore] = lake.map((v) => v / 10);
    const water = Array.from(
      { length: shore.length / 2 },
      (_, i): Point => [shore[i * 2], shore[i * 2 + 1]],
    );
    pool(outer, px, pz, pt / 100, water);
    homes.forEach(([x, z, turn, ...flat], k) => {
      const [far, mid] = [new Skins(), new Skins()];
      const boxes = Array.from(
        { length: flat.length / 4 },
        (_, i) => flat.slice(i * 4, i * 4 + 4).map((v) => v / 10) as Box,
      );
      home(far, mid, boxes, hash(x0 + x, z0 + z) + k * 0.01);
      outer.at(x / 10, 0, z / 10, turn / 1000, () => far.into(outer));
      inner.at(x / 10, 0, z / 10, turn / 1000, () => mid.into(inner));
    });
    for (const [x, z, turn, w, d] of grey) {
      const far = new Skins();
      const box: Box = [-w / 20, -d / 20, w / 20, d / 20];
      far.terrace(GREY, RIM, TAR, box, [DOWN, 4.4, 0.6]);
      outer.at(x / 10, 0, z / 10, turn / 1000, () => far.into(outer));
    }
    rocks(outer, ring, [px, pz]);
    const group = new THREE.Group();
    group.add(outer.build(), inner.fineOnly(700));
    return group;
  };
}

/** Boulders and low beds between the pool and the water. */
function rocks(m: Model, ring: Point[], [x, z]: Point) {
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    const l = Math.hypot(c - a, d - b);
    for (let s = 1; s < l; s += 2.1) {
      const [u, v] = [a + ((c - a) * s) / l, b + ((d - b) * s) / l];
      if (Math.hypot(u - x, v - z) > 34) continue;
      const k = hash(u, v);
      const r = 0.8 + k * 0.9;
      m.box([u, -1.3, v], [r * 1.6, 1.5 + k * 0.7, r * 1.3], ROCK, k * 6, 0.12);
    }
  });
}

/** Name, place and builder of every garden between two fronds. */
export const palmGardens = GARDENS.map((one) => ({
  name: `Garden homes of fronds ${one.name}`,
  at: one.at as Point,
  build: garden(one),
}));
/** Planting beds beside walks, also used along the trunk. */
export const PLANTED: Finish = BED;
