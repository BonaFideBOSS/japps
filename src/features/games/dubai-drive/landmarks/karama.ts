// Karama Shopping Complex: rows of equal blocks with flats behind square
// loggias, shops under them and big murals on the blind end walls. The blocks
// stand where the map has them; storeys and colours are judged from street
// frames, and the murals are patterns of our own, not the painted ones.
import * as THREE from "three";
import {
  type Finish,
  facade,
  goods,
  lamp,
  Model,
  metal,
  paint,
  paved,
  type Vec,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import { type Board, boardMesh, TRADES } from "./market-signs";

/** Middle, length, depth and turn of each block, in four groups. */
type Spot = readonly [number, number, number, number, number];
// biome-ignore format: a table of coordinates
export const karamaRows: { at: Point; blocks: Spot[] }[] = [
  { at: [2968, -4797], blocks: [[2991.1,-4856.8,47.3,25.4,2.867],[2966.8,-4818.3,47.7,25.1,1.295],[2966.1,-4772.7,47.2,24.9,2.869],[2956.9,-4739.1,47.4,25.4,2.861]] },
  { at: [3051, -4774], blocks: [[3065.6,-4836.1,47.3,25.6,2.855],[3065.6,-4790.2,47.6,24.7,1.29],[3041.9,-4752.5,47.4,25.5,2.855],[3031.6,-4717.9,46.8,25.4,2.866]] },
  { at: [2918, -4620], blocks: [[2933.3,-4701.1,47.9,25.2,1.294],[2933.5,-4656.4,46.9,25.4,2.867],[2923.6,-4621.8,47.6,24.9,2.852],[2898.6,-4582.2,47.3,24.9,1.284],[2900.3,-4538,47.2,24.9,2.857]] },
  { at: [3002, -4596], blocks: [[3031.9,-4673,47.5,24.8,1.282],[3008.8,-4635.3,47.5,25.9,2.856],[2996.3,-4599.1,47,24.6,2.861],[2998.5,-4554.1,46.7,25.3,1.301],[2975.2,-4517.5,47.7,26.2,2.851]] },
];

const WALL = paint("#dccfb4", 0.35);
const PIER = paint("#e3d7be", 0.4);
const DARK = paint("#4c4a47");
const [SHOPS, FIRST, ROOF, TOP] = [4.3, 5.4, 15.9, 17.2];
const BAYS = 10;
const LOGGIA = facade("#cbbda2", "#6f6a5e", {
  pane: 4.7,
  storey: 3.5,
  band: 0.13,
  pier: 0.36,
  depth: 1.5,
});

const SCHEMES = [
  ["#1f6f8b", "#f2b134", "#ed553b", "#f6e7cb", "#173f5f"],
  ["#2a9d8f", "#e9c46a", "#e76f51", "#264653", "#f4a261"],
  ["#c8553d", "#f2d0a4", "#588b8b", "#ffffff", "#2d3047"],
  ["#5e548e", "#e0b1cb", "#ffb703", "#219ebc", "#f7f4ea"],
  ["#386641", "#a7c957", "#f2e8cf", "#bc4749", "#6a994e"],
  ["#0b6e99", "#8ecae6", "#fb8500", "#fdf0d5", "#023047"],
];

/**
 * A mural w by h metres standing on y, drawn on the plane z. Four designs:
 * quarter rounds, rainbow arcs, rolling bands and split squares.
 */
function mural(m: Model, w: number, h: number, [x, y, z]: Vec, seed: number) {
  const colours = SCHEMES[seed % SCHEMES.length].map((c) => paint(c, 0.7));
  const pick = (n: number) => colours[((n % 5) + 5) % 5];
  const sector = (
    cx: number,
    cy: number,
    r: number,
    from: number,
    lift: number,
    look: Finish,
    steps = 8,
  ) =>
    m.add(
      new THREE.CircleGeometry(r, steps, from, Math.PI / 2).translate(
        cx,
        cy,
        z + lift,
      ),
      look,
    );
  panel(m, x - w / 2, x + w / 2, y, y + h, z, pick(3));
  const kind = Math.floor(seed / 2) % 4;
  const n = 4;
  const rows = Math.round(h / (w / n));
  const [sx, sy] = [w / n, h / rows];
  if (kind === 0 || kind === 3) {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < rows; j++) {
        const k = (i * 7 + j * 5 + seed * 3 + ((i * j) % 3)) % 20;
        const [x0, y0] = [x - w / 2 + i * sx, y + j * sy];
        panel(m, x0, x0 + sx, y0, y0 + sy, z + 0.03, pick(k));
        const q = k % 4;
        const [cx, cy] = [
          x0 + (q === 1 || q === 2 ? sx : 0),
          y0 + (q > 1 ? sy : 0),
        ];
        if (kind === 0) {
          const r = Math.min(sx, sy);
          sector(cx, cy, r, (q * Math.PI) / 2, 0.06, pick(k + 2));
          sector(cx, cy, r * 0.5, (q * Math.PI) / 2, 0.09, pick(k + 4));
        } else {
          const g = new THREE.BufferGeometry();
          const c = [
            [x0, y0],
            [x0 + sx, y0],
            [x0 + sx, y0 + sy],
            [x0, y0 + sy],
          ];
          const p = [0, 1, 2].flatMap((t) => [...c[(q + t) % 4], z + 0.06]);
          g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
          g.setAttribute(
            "normal",
            new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3),
          );
          m.add(g, pick(k + 1 + (i % 2)));
        }
      }
  } else if (kind === 1) {
    // Rainbows rise from opposite corners.
    const r = Math.min(w, h) * 0.98;
    for (let k = 0; k < 5; k++) {
      const s = r * (1 - k * 0.19);
      sector(x - w / 2, y, s, 0, 0.03 + k * 0.03, pick(k + seed), 18);
      sector(
        x + w / 2,
        y + h,
        s * 0.62,
        Math.PI,
        0.05 + k * 0.03,
        pick(k + seed + 2),
        14,
      );
    }
  } else {
    // Bands like dunes or swell, the nearest one in front, under a sun.
    const sun = Math.min(w, h) * 0.2;
    for (let k = 0; k < 4; k++)
      sector(
        x + w * 0.16,
        y + h * 0.78,
        sun,
        (k * Math.PI) / 2,
        0.03,
        pick(seed + 1),
      );
    for (let k = 0; k < 6; k++) {
      const crest = (u: number) =>
        h * (0.72 - k * 0.12) +
        Math.sin(u * 4.4 + k * 1.7 + seed) * h * 0.055 +
        Math.sin(u * 9 + k) * h * 0.015;
      m.sheet(
        20,
        1,
        (u, v): Vec => [
          x - w / 2 + w * u,
          y + crest(u) * v,
          z + 0.06 + k * 0.03,
        ],
        pick(k + seed),
      );
    }
  }
}

function block(m: Model, l: number, d: number, seed: number): Board[] {
  const boards: Board[] = [];
  const bay = l / BAYS;
  const [first, count] = TRADES.bargains;
  const inner = d - 5.4;
  // Shops stand back behind the columns; the flats reach out over the walk.
  m.box([0, -0.3, 0], [l + 0.6, 0.5, d + 0.6], paved("#a19c94", 0.4, 0.4, 0.6));
  m.box([0, 0, 0], [l - 0.4, SHOPS, inner], WALL);
  m.box([0, SHOPS, 0], [l, 0.12, d], paint("#efeadd", 1));
  m.box([0, SHOPS + 0.12, 0], [l - 0.02, FIRST - SHOPS, d - 0.02], WALL);
  m.box([0, ROOF, 0], [l, 0.6, d], WALL);
  for (const s of [-1, 1]) {
    m.box([0, ROOF, s * (d / 2 - 0.12)], [l, TOP - ROOF, 0.24], WALL);
    m.box([s * (l / 2 - 0.12), ROOF, 0], [0.24, TOP - ROOF, d], WALL);
    // Pale band over the shops, washed with lilac light in the evening.
    m.box(
      [0, SHOPS - 0.1, s * (d / 2 + 0.1)],
      [l + 0.1, FIRST - SHOPS + 0.1, 0.3],
      lamp("#cfc6ea", 0.3),
    );
  }
  for (const s of [0, 1])
    m.at(0, 0, 0, s * Math.PI, () => {
      const z = d / 2;
      m.sheet(
        1,
        1,
        (u, v): Vec => [(u - 0.5) * l, FIRST + (ROOF - FIRST) * v, z],
        { ...LOGGIA, grid: [bay * 20, 70, 33, 92].map(Math.round) },
        [l, ROOF - FIRST],
      );
      for (let i = 0; i <= BAYS; i++) {
        const x = Math.min(
          Math.max((i - BAYS / 2) * bay, 0.4 - l / 2),
          l / 2 - 0.4,
        );
        const w = i % BAYS ? bay * 0.36 : 0.8;
        m.box([x, FIRST, z], [w, TOP - FIRST, 0.24], PIER);
        m.box([x, 0, z - 0.2], [w * 0.7, SHOPS, 0.45], PIER);
      }
      for (let i = 0; i < BAYS; i++) {
        const x = (i - (BAYS - 1) / 2) * bay;
        const k = seed * 13 + s * 5 + i * 4;
        panel(
          m,
          x - bay / 2 + 0.12,
          x + bay / 2 - 0.12,
          0.25,
          2.95,
          inner / 2 + 0.06,
          goods(
            "#e9e2d2",
            k % 3 ? "#a8583c" : "#3c5f86",
            0.55,
            0.9,
            k % 5 ? 0.85 : 0.2,
            0.75,
          ),
        );
        const turn = s * Math.PI;
        const out = (inner / 2 + 0.14) * (s ? -1 : 1);
        boards.push({
          name: first + (k % count),
          at: [s ? -x : x, 3.55, out],
          turn,
          w: bay - 0.12,
          h: 1.05,
        });
      }
      m.fine = true;
      const bars = new Faces();
      const cool = paint("#d9dad6", 0.2);
      for (let f = 0; f < 3; f++) {
        const y = FIRST + f * 3.5 + 0.46;
        for (const h of [0.08, 1])
          m.box([0, y + h, z + 0.04], [l, 0.06, 0.05], PIER);
        for (let i = 0; i < BAYS; i++) {
          const x = (i - (BAYS - 1) / 2) * bay;
          const free = bay * 0.64;
          for (let k = 0; k < 13; k++) {
            const u = x + ((k + 0.5) / 13 - 0.5) * free;
            bars.posts([u], y + 0.1, y + 1, z + 0.05, 0.035);
          }
          // An air conditioner hangs in the corner of each loggia.
          if ((i * 5 + f * 3 + seed) % 7) {
            const at = (i % 2 ? 1 : -1) * free * 0.28;
            m.box([x + at, y + 1.75, z - 0.35], [0.75, 0.55, 0.5], cool);
            m.box([x + at, y + 1.82, z - 0.09], [0.5, 0.4, 0.03], DARK);
          }
        }
      }
      bars.into(m, paint("#eceae3", 0.2));
      for (let i = 0; i < BAYS * 2; i++)
        m.box(
          [((i + 0.5) / BAYS / 2 - 0.5) * l, SHOPS - 0.03, z - 1.3],
          [0.22, 0.04, 0.22],
          lamp("#f1f6ff", 1),
        );
      for (const x of [-l * 0.3, l * 0.3]) {
        m.box([x, TOP, z - 0.3], [0.08, 0.7, 0.08], metal("#8d9092"));
        m.box(
          [x, TOP + 0.6, z - 0.2],
          [0.55, 0.4, 0.2],
          lamp("#eaf3ff", 1),
          0,
          0.5,
        );
      }
      m.fine = false;
    });
  // Blind ends: two painted fields with a dark pierced slot between them.
  for (const s of [0, 1])
    m.at(0, 0, 0, Math.PI / 2 + s * Math.PI, () => {
      const z = l / 2;
      panel(m, -d / 2, d / 2, FIRST, TOP, z + 0.01, WALL);
      const wide = d / 2 - 1.2;
      for (const k of [-1, 1])
        mural(
          m,
          wide,
          TOP - FIRST - 0.7,
          [k * (d / 4 + 0.1), FIRST + 0.35, z + 0.03],
          seed * 2 + s * 5 + (k > 0 ? 1 : 0) * (seed % 3 ? 0 : 2),
        );
      m.box([0, FIRST, z], [1.2, TOP - FIRST, 0.16], DARK);
      panel(m, -d / 2, d / 2, 0, FIRST, z + 0.01, WALL);
      for (const k of [-1, 1]) {
        const x = k * (d / 4 + 0.1);
        panel(
          m,
          x - wide / 2,
          x + wide / 2,
          0.3,
          3.1,
          z + 0.08,
          goods("#e9e2d2", "#9a4c3a", 0.6, 1.2, 0.8, 0.7),
        );
        const turn = Math.PI / 2 + s * Math.PI;
        const name = first + ((seed * 3 + s * 4 + k + 1) % count);
        const [c, q] = [Math.cos(turn), Math.sin(turn)];
        boards.push({
          name,
          at: [x * c + (z + 0.3) * q, 3.95, (z + 0.3) * c - x * q],
          turn,
          w: wide,
          h: 1.5,
        });
        m.box([x, 3.15, z + 0.12], [wide, 1.6, 0.3], paint("#cfc9bd", 0.3));
      }
    });
  return boards;
}

/** One group of blocks, placed around the group's own middle. */
export function karamaBlocks({ at, blocks }: (typeof karamaRows)[number]) {
  const m = new Model(260);
  const boards: Board[] = [];
  for (const [x, z, l, d, turn] of blocks) {
    const [u, v] = [x - at[0], z - at[1]];
    const seed = Math.abs(Math.round(x + z * 3)) % 24;
    m.at(u, 0, v, turn, () => {
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      for (const b of block(m, l, d, seed))
        boards.push({
          ...b,
          at: [
            u + b.at[0] * c + b.at[2] * s,
            b.at[1],
            v + b.at[2] * c - b.at[0] * s,
          ],
          turn: b.turn + turn,
        });
    });
  }
  const group = m.build();
  group.add(boardMesh(boards));
  return group;
}
