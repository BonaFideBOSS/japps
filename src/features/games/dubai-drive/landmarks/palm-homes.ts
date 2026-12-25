// The villas on the sixteen fronds of Palm Jumeirah with their plots: drive, garden,
// terrace, pool, walls and the steps down to the beach. A handful of house types,
// also in their mirror image, stands on the mapped outlines (palm-homes-data.ts).
// Built after aerial films of 2019 to 2023 and pictures from the water; which plots
// are built, bare or under construction follows the satellite in December 2026.
import * as THREE from "three";
import { hash } from "../hash";
import { type Finish, leaf, Model, paint, paved, tile, type Vec } from "./coat";
import type { Point } from "./kit";
import { type Part, PLOTS } from "./palm-homes-data";
import { DOWN, Skins } from "./palm-homes-kit";
import { closeUp, stairs, sunbed } from "./palm-homes-near";
import { BLACK, framed, raw, slabs, stacked, WIDE } from "./palm-homes-new";
import {
  arabic,
  crossed,
  DOOR,
  fan,
  flat,
  GARAGE,
  gabled,
  type House,
  long,
  PALE,
  PANES,
  twins,
} from "./palm-homes-old";
import { palmSigns, palmTrunk } from "./palm-homes-road";
import { palmGardens } from "./palm-homes-rows";
import { MOSQUE_AT, palmMosque } from "./palm-mosque";

/** Builders in the order of the numbers in the data. */
const KINDS = [
  ...[crossed, gabled, flat, twins, fan, long, arabic],
  ...[stacked, framed, slabs, raw],
];
const EMPTY = KINDS.length;
const FIRST_NEW = KINDS.indexOf(stacked);
const RAW = KINDS.indexOf(raw);

const WALLS = [
  "#e2d2b0",
  "#d8c096",
  "#dcbd7c",
  "#eadfc8",
  "#ece8de",
  "#c9a580",
  "#d0a88a",
  "#b9b5ad",
  "#bfae95",
  "#3c3d3f",
].map((hex) => paint(hex, 0.05));
const TILES = [
  "#6b6259",
  "#5a5049",
  "#776a5b",
  "#806f60",
  "#9a7861",
  "#926a53",
  "#a86a42",
  "#9c5640",
  "#927d62",
].map((hex) => paved(hex, 0.34, 0.4));

const GARDEN = leaf("#474a2b");
const LAWN = leaf("#656c31");
const SOIL = paint("#a08a68");
const DRIVE = paved("#a99b8c", 0.4, 0.2);
const TERRACE = paved("#cdbb9d", 0.6, 0.6);
const POOL = tile("#2c9ccb", 0.3);
const SAND = paint("#d8c19a");
const BARE = paint("#cdb690");
const BANK = paint("#c9b697");
const STEP = paint("#d9cbb2");
const HOARDING = paint("#3f7fb3");
const PARASOL = paint("#eee9dc");
const POLE = paint("#d8d4ca");

/** Frames of windows, of the first villas and of the new ones. */
const SURROUND = paint("#eadfca", 0.05);
const FRAME = paint("#4a4a48");
/** What an opening is, by the surface that fills it. */
const kindOf = (finish: Finish) =>
  finish === GARAGE || finish === BLACK
    ? "garage"
    : finish === DOOR
      ? "door"
      : finish === PANES || finish === WIDE
        ? "window"
        : null;

type Corner = [x: number, z: number];

/** The plot round a house, in the coordinates of the house. */
function grounds(
  { far, mid, near, a, b, wall, dice }: House,
  [fl, fr, br, bl]: Corner[],
  kind: number,
  /** 1 if it is mirrored, and 2, 4 or 6 for a pool on the left to the right. */
  garden: number,
) {
  // Across the plot from left to right, and from the street to the beach.
  const q = (u: number, v: number, y: number): [number, number, number] => {
    const l = [fl[0] + (bl[0] - fl[0]) * v, fl[1] + (bl[1] - fl[1]) * v];
    const r = [fr[0] + (br[0] - fr[0]) * v, fr[1] + (br[1] - fr[1]) * v];
    return [l[0] + (r[0] - l[0]) * u, y, l[1] + (r[1] - l[1]) * u];
  };
  const field = (
    finish: Finish,
    [u0, v0, u1, v1]: number[],
    y: number,
    part: Skins = far,
  ) =>
    part.face(finish, q(u0, v0, y), q(u1, v0, y), q(u1, v1, y), q(u0, v1, y));
  const deep = fl[1] - bl[1];
  const built = kind < RAW;
  const front = (fl[1] - b) / deep;
  const back = (fl[1] + b) / deep;
  field(
    kind >= RAW ? BARE : kind < FIRST_NEW ? GARDEN : TERRACE,
    [0, 0, 1, 1],
    0.1,
  );
  if (built) {
    // The drive leads to the garage, a path to the door.
    const left = garden & 1 ? 0.52 : 0.06;
    field(DRIVE, [left, 0, left + 0.42, front + 0.02], 0.13);
    field(TERRACE, [0.04, back - 0.01, 0.96, back + (1 - back) * 0.45], 0.13);
    const green = kind < FIRST_NEW ? dice(11) < 0.6 : dice(11) < 0.75;
    if (green) field(LAWN, [0.04, back + (1 - back) * 0.45, 0.96, 0.985], 0.13);
    if (kind >= FIRST_NEW)
      field(
        GARDEN,
        [left > 0.3 ? 0.04 : 0.5, 0.01, left > 0.3 ? 0.5 : 0.96, front],
        0.12,
      );
    const pool = garden >> 1;
    if (pool) {
      // Pools lie along the beach, some of them at one side.
      const wide = Math.min(
        ((kind < FIRST_NEW ? 7.5 : 11) + dice(13) * 3) / (a * 2),
        0.72,
      );
      const u = 0.08 + ((pool - 1) / 2) * (0.84 - wide);
      const [v0, v1] = [back + (1 - back) * 0.32, back + (1 - back) * 0.86];
      field(PALE, [u - 0.02, v0 - 0.012, u + wide + 0.02, v1 + 0.012], 0.17);
      field(POOL, [u, v0, u + wide, v1], 0.2);
    }
    for (let i = 0; i < 2; i++) {
      const u = 0.14 + dice(15 + i) * 0.7;
      const [x, , z] = q(u, back + (1 - back) * 0.91, 0);
      mid.cap(PARASOL, [x, z], 1.35, 2.3, 0.5, 6);
      near.drum(POLE, [x, z], 0.035, 0.13, 2.6, 5);
      for (const e of [-0.75, 0.75]) sunbed(near, x + e, z, Math.PI, 0.14);
    }
  }
  if (built && dice(19) < 0.6) {
    // A wall with a gate before the drive; which plots have one is a guess.
    const [x0, x1] = garden & 1 ? [0.58, 0.88] : [0.12, 0.42];
    const at = (u: number, v: number): Point => {
      const [x, , z] = q(u, v, 0);
      return [x, z];
    };
    const v = 0.35 / deep;
    for (const [u0, u1] of [
      [0, x0],
      [x1, 1],
    ]) {
      const [c, d] = [at(u0, v), at(u1, v)];
      const [e, f] = [at(u0, v * 2), at(u1, v * 2)];
      mid.wall(wall, c, d, 0, 1.9);
      mid.wall(wall, f, e, 0, 1.9);
      const lid = ([x, z]: Point): Vec => [x, 1.9, z];
      mid.face(PALE, lid(c), lid(d), lid(f), lid(e));
    }
    for (const u of [x0, x1]) {
      const [x, z] = at(u, v * 1.5);
      mid.block(wall, PALE, [x - 0.26, z - 0.26, x + 0.26, z + 0.26], 0, 2.25);
    }
    const gate = kind < FIRST_NEW && dice(20) < 0.6 ? DOOR : BLACK;
    mid.wall(gate, at(x0, v * 1.5), at(x1, v * 1.5), 0.17, 1.85);
    mid.wall(gate, at(x1, v * 1.7), at(x0, v * 1.7), 0.17, 1.85);
  }
  // Walls between the plots; each house brings the one on its left.
  const w = 0.12;
  const [p, r] = [q(0, 0.02, 0), q(0, 1, 0)];
  const high = kind >= RAW ? 1.1 : 1.9;
  const stone = kind >= RAW ? BANK : wall;
  far.wall(stone, [p[0] - w, p[2]], [r[0] - w, r[2]], DOWN, high);
  far.wall(stone, [r[0] + w, r[2]], [p[0] + w, p[2]], DOWN, high);
  far.face(
    stone,
    [p[0] - w, high, p[2]],
    [p[0] + w, high, p[2]],
    [r[0] + w, high, r[2]],
    [r[0] - w, high, r[2]],
  );
  if (kind === RAW)
    far.face(HOARDING, ...[q(0, 0, 0), q(1, 0, 0), q(1, 0, 2.3), q(0, 0, 2.3)]);
  // Low walls hold the garden above the beach, with beds between them.
  const bank = (out: number, y: number, bed: Finish) => {
    const [g0, g1] = [q(0, 1 + out / deep, y), q(1, 1 + out / deep, y)];
    const [h0, h1] = [
      q(0, 1 + (out - 1.3) / deep, y),
      q(1, 1 + (out - 1.3) / deep, y),
    ];
    far.wall(BANK, [g1[0], g1[2]], [g0[0], g0[2]], DOWN, y);
    if (out) far.face(bed, g0, g1, h1, h0);
  };
  bank(0, 0.55, SAND);
  if (built) {
    bank(1.3, -0.15, kind < FIRST_NEW ? GARDEN : SOIL);
    bank(2.6, -0.55, kind < FIRST_NEW ? GARDEN : SOIL);
    const s = 0.2 + dice(18) * 0.6;
    const half = 1.1 / (a * 2);
    const [e0, e1] = [q(s - half, 0.99, 0.2), q(s + half, 0.99, 0.2)];
    const [e2, e3] = [
      q(s + half, 1 + 4.6 / deep, -1),
      q(s - half, 1 + 4.6 / deep, -1),
    ];
    far.face(STEP, e0, e1, e2, e3);
    const middle = (p: number[], r: number[]) =>
      p.map((v, k) => (v + r[k]) / 2) as [number, number, number];
    stairs(near, middle(e0, e1), middle(e3, e2), 2.3, 7);
  }
}

/**
 * All plots along a stretch of one frond. What shows within 200 m is a model of its
 * own (`close`), as it takes more memory than all the rest.
 */
function stretch({ rows, at: [x0, z0] }: Part, close: boolean) {
  return () => {
    const [outer, middle] = [new Model(), new Model()];
    rows.forEach((row, k) => {
      const [x, z, turn, w, d, ...rest] = row.map((v) => v / 10);
      const [kind, colours, garden] = row.slice(13);
      const seed = hash(x0 + x, z0 + z);
      const dice = (n: number) => hash(seed * 91.7 + n * 7.31, k + n);
      const [far, mid, near] = [new Skins(), new Skins(), new Skins()];
      const wall = WALLS[colours >> 4];
      const house: House = {
        ...{ far, mid, near, a: w / 2, b: d / 2, wall },
        ...{ tiles: TILES[colours & 15], trim: WALLS[7 + ((k * 5) % 3)], dice },
      };
      const parts = [far, mid, near];
      if (kind !== EMPTY) {
        for (const part of parts) part.flip = (garden & 1) > 0;
        KINDS[kind](house);
        if (close && kind !== RAW) {
          const trim = kind < FIRST_NEW ? SURROUND : FRAME;
          closeUp(near, [...far.notes, ...mid.notes], trim, kindOf);
        }
        for (const part of parts) part.flip = false;
      }
      const corners = [0, 2, 4, 6].map((i): Corner => [rest[i], rest[i + 1]]);
      grounds(house, corners, kind, garden);
      for (const [m, part] of close
        ? ([[outer, near]] as const)
        : ([
            [outer, far],
            [middle, mid],
          ] as const))
        m.at(x, 0, z, turn / 100, () => part.into(m));
    });
    if (close) return outer.fineOnly(200);
    const group = new THREE.Group();
    // Windows, doors and cooling units go at 700 m.
    group.add(outer.build(), middle.fineOnly(700));
    return group;
  };
}

/**
 * Name, place and builder of every stretch of a frond, of its close-up parts, of the
 * garden homes at the foot of the fronds, of the trunk road and the mosque beside it.
 */
export const palmHomes = [
  ...[false, true].flatMap((close) =>
    PLOTS.map((part) => ({
      name: `Frond ${part.frond}${close ? ", close" : ""}`,
      at: part.at as Point,
      build: stretch(part, close),
    })),
  ),
  ...palmGardens,
  ...palmSigns,
  ...palmTrunk,
  { name: "Abdulrahman Siddik Mosque", at: MOSQUE_AT, build: palmMosque },
];
