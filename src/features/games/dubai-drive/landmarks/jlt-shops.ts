// The shops of Jumeirah Lakes Towers: an arcade under the rim of each deck, as
// high as the storey below it, and the fronts in the podium walls on the deck.
import * as THREE from "three";
import { DECK } from "../decks";
import {
  type Finish,
  facade,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  stone,
} from "./coat";
import type { Point } from "./kit";

const WHITE = paint("#e8e6df", 0.12);
const SOFFIT = paint("#e4ded2", 0.5);
const BAND = paint("#5d6269", 0.2);
const STEEL = metal("#8f9499");
const TIMBER = paint("#7a5236");
const GRANITE = stone("#8f8d8a");
const VENT = louvres("#c9c8c3", 1.4, 0.12, 0.1);
const FRONT = facade("#4b4f52", "#59686a", {
  pane: 2,
  storey: DECK + 0.05,
  band: 0.03,
  pier: 0.06,
  depth: 0.12,
});

/** How deep the walk under the rim is. */
const DEEP = 3.3;
/** Underside of the slab over it. */
const CEILING = -0.66;
/** Height of a sign, and of its line in the picture of all signs. */
const SIGN = 1.05;
const LINE = 64;

/** Colours of raised letters, by trade; see scripts/dubai-map/signs.py. */
const LETTERS = ["#f5f2ea", "#f2c230", "#f5f2ea", "#e8453c", "#f5f2ea"];
const PANELS = ["#1d1f22", "#2b2f35", "#3c434c", "#1d1f22", "#53585f"];

export interface Board {
  text: string;
  trade: number;
  x: number;
  y: number;
  z: number;
  turn: number;
  width: number;
  /** Dark letters on the white edge of a porch. */
  plain?: boolean;
}

type Tenants = readonly (string | number)[];

/** Where two lines meet that run parallel to neighbouring edges, `d` further in. */
export function parallel(line: Point[], d: number): Point[] {
  const normal = (a: Point, b: Point): Point => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
  };
  return line.map((p, i) => {
    const m = i ? normal(line[i - 1], p) : null;
    const n = i < line.length - 1 ? normal(p, line[i + 1]) : null;
    const [u, v] = [m ?? n, n ?? m] as [Point, Point];
    const k = d / Math.max(1 + u[0] * v[0] + u[1] * v[1], 0.4);
    return [p[0] - (u[0] + v[0]) * k, p[1] - (u[1] + v[1]) * k];
  });
}

/** Parts along a line from a to b: `s` metres along it, `d` out from it. */
function along(m: Model, a: Point, b: Point) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [tx, tz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const turn = Math.atan2(-tz, tx);
  const at = (s: number, d: number): Point => [
    a[0] + tx * s + tz * d,
    a[1] + tz * s - tx * d,
  ];
  const slab = (
    s0: number,
    s1: number,
    d0: number,
    d1: number,
    y0: number,
    y1: number,
    finish: Finish,
  ) => {
    const [x, z] = at((s0 + s1) / 2, (d0 + d1) / 2);
    m.box([x, y0, z], [s1 - s0, y1 - y0, d1 - d0], finish, turn);
  };
  return { l, at, slab, turn, facing: Math.atan2(tz, -tx) };
}

/** Leaning steel railing: a round rail over three thin ones. */
export function railing(m: Model, a: Point, b: Point, y = 0.12) {
  const { l, at } = along(m, a, b);
  for (const [h, d, r] of [
    [0.5, 0.02, 0.018],
    [0.7, 0.07, 0.018],
    [0.9, 0.12, 0.018],
    [1.1, 0.18, 0.04],
  ]) {
    const [p, q] = [at(0, d - 0.2), at(l, d - 0.2)];
    m.bar(
      [
        [p[0], y + h, p[1]],
        [q[0], y + h, q[1]],
      ],
      r,
      STEEL,
      5,
    );
  }
  const posts = Math.max(Math.round(l / 2), 1);
  for (let i = 0; i <= posts; i++) {
    const [p, q] = [at((l * i) / posts, -0.2), at((l * i) / posts, -0.02)];
    m.bar(
      [
        [p[0], y - 0.1, p[1]],
        [q[0], y + 1.1, q[1]],
      ],
      0.03,
      STEEL,
      5,
    );
  }
}

/** Tables under a parasol. */
function terrace(m: Model, x: number, z: number, turn: number, kind: number) {
  m.at(x, -DECK, z, turn, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 2.7, 0],
      ],
      0.03,
      STEEL,
      6,
    );
    m.add(
      new THREE.ConeGeometry(1.75, 0.55, 4, 1, true)
        .rotateY(Math.PI / 4)
        .translate(0, 2.75, 0),
      paint(["#4a4f55", "#e6dcc6", "#6d4a38"][kind % 3], 0.15),
    );
    for (const k of [-1, 1]) {
      m.box([k * 0.95, 0.7, 0], [0.7, 0.05, 0.7], TIMBER);
      m.box([k * 0.95, 0, 0], [0.07, 0.7, 0.07], STEEL);
      for (const e of [-0.62, 0.62]) {
        m.box([k * 0.95, 0.4, e], [0.42, 0.05, 0.42], TIMBER);
        m.box([k * 0.95, 0, e], [0.3, 0.4, 0.3], STEEL);
        m.box([k * 0.95, 0.45, e * 1.32], [0.42, 0.42, 0.04], TIMBER);
      }
    }
  });
}

/**
 * The walk under the rim by the lake: round white columns at its edge, glass
 * and signs behind them. The line turns left around the deck.
 */
export function arcade(
  m: Model,
  rim: Point[],
  tenants: readonly Tenants[],
  wall: Finish,
): Board[] {
  const boards: Board[] = [];
  const back = parallel(rim, DEEP);
  const lip = parallel(rim, 0.36);
  const under = parallel(rim, 0.02);
  let shop = 0;
  for (let k = 0; k < rim.length - 1; k++) {
    const [a, b] = [rim[k], rim[k + 1]];
    const edge = along(m, a, b);
    // White edge of the slab, and the ceiling behind it.
    edge.slab(-0.02, edge.l + 0.02, -0.3, 0.02, -0.92, 0.2, WHITE);
    m.sheet(
      1,
      1,
      (u, v) => {
        const [p, q] = [
          [
            under[k][0] + (under[k + 1][0] - under[k][0]) * u,
            under[k][1] + (under[k + 1][1] - under[k][1]) * u,
          ],
          [
            back[k][0] + (back[k + 1][0] - back[k][0]) * u,
            back[k][1] + (back[k + 1][1] - back[k][1]) * u,
          ],
        ];
        return [p[0] + (q[0] - p[0]) * v, CEILING, p[1] + (q[1] - p[1]) * v];
      },
      SOFFIT,
      [edge.l, DEEP],
    );
    const count = (tenants[k]?.length ?? 0) / 2;
    const column = ([x, z]: Point) =>
      m.bar(
        [
          [x, -DECK - 2, z],
          [x, -0.7, z],
        ],
        0.23,
        WHITE,
        10,
      );
    column(lip[k]);
    for (let i = 1; i < count; i++) {
      const t = i / count;
      column([
        lip[k][0] + (lip[k + 1][0] - lip[k][0]) * t,
        lip[k][1] + (lip[k + 1][1] - lip[k][1]) * t,
      ]);
    }
    if (k === rim.length - 2) column(lip[k + 1]);

    const { l, at, slab, facing, turn } = along(m, back[k], back[k + 1]);
    slab(0, l, -0.3, 0, -DECK - 2, 0, wall);
    const step = l / Math.max(count, 1);
    for (let i = 0; i < count; i++, shop++) {
      const [s0, s1] = [i * step + 0.25, (i + 1) * step - 0.25];
      const text = String(tenants[k][i * 2]);
      // Some bays without a tenant are closed: a wall with an air grille.
      const shut = !text && (shop * 5) % 7 < 3;
      if (shut) {
        slab(s0 + 0.6, s0 + 2, 0, 0.05, -DECK + 0.4, -1.5, VENT);
        continue;
      }
      slab(s0, s1, 0, 0.12, -DECK - 0.05, -1.72, FRONT);
      slab(s0, s1, 0, 0.2, -1.72, CEILING, BAND);
      if (!text) continue;
      const [x, z] = at((s0 + s1) / 2, 0.22);
      boards.push({
        text,
        trade: Number(tenants[k][i * 2 + 1]),
        x,
        y: -1.19,
        z,
        turn: facing,
        width: s1 - s0 - 0.1,
      });
    }
    m.fine = true;
    railing(m, a, b);
    for (let i = 0; i < count; i++) {
      const s = (i + 0.5) * step;
      slab(
        s - step * 0.36,
        s + step * 0.36,
        0.12,
        0.4,
        -DECK - 1,
        -DECK + 0.1,
        GRANITE,
      );
      for (const e of [-0.25, 0.25])
        slab(
          s + e * step - 0.09,
          s + e * step + 0.09,
          1.5,
          1.68,
          CEILING - 0.04,
          CEILING,
          lamp("#fff3dc", 1.6),
        );
      // Tables in front of every third shop that sells food.
      const trade = Number(tenants[k][i * 2 + 1]);
      if (!tenants[k][i * 2] || trade > 2 || (shop + i) % 2) continue;
      const [x, z] = edge.at(((i + 0.5) / count) * edge.l, 2.2);
      terrace(m, x, z, turn, i + trade);
    }
    m.fine = false;
  }
  return boards;
}

/** Shops in a podium wall on the deck, which looks to the right of a to b. */
export function podiumFront(
  m: Model,
  a: Point,
  b: Point,
  tenants: Tenants,
  high: number,
): Board[] {
  const { l, at, slab, facing } = along(m, a, b);
  const boards: Board[] = [];
  const count = tenants.length / 2;
  const step = l / Math.max(count, 1);
  const top = Math.min(high - 2.2, 4.4);
  for (let i = 0; i < count; i++) {
    const text = String(tenants[i * 2]);
    const [s0, s1] = [i * step + 0.35, (i + 1) * step - 0.35];
    if (!text && i % 3 === 1) continue;
    slab(s0, s1, -0.02, 0.07, 0.12, top, FRONT);
    if (!text) continue;
    slab(s0 - 0.1, s1 + 0.1, 0, 0.16, top + 0.1, top + 1.25, BAND);
    const [x, z] = at((s0 + s1) / 2, 0.18);
    boards.push({
      text,
      trade: Number(tenants[i * 2 + 1]),
      x,
      y: top + 0.67,
      z,
      turn: facing,
      width: s1 - s0,
    });
  }
  return boards;
}

/** All names of one deck on a single picture. */
export function shopNames(boards: Board[]) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [512, LINE * boards.length];
  const ctx = canvas.getContext("2d");
  const parts: number[][] = [[], [], []];
  const index: number[] = [];
  boards.forEach((board, i) => {
    // Every board fills its bay: dark, with raised letters in the middle.
    const w = Math.min(board.width, (512 / LINE) * SIGN);
    const h = board.plain ? SIGN * 0.8 : SIGN;
    const long = (w / SIGN) * LINE;
    const k = board.trade + board.text.length;
    if (ctx) {
      ctx.font = `700 ${LINE * 0.56}px 'Helvetica Neue', Arial, sans-serif`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.fillStyle = board.plain ? "#e7e4dc" : PANELS[(k * 3) % 5];
      ctx.fillRect(0, i * LINE, 512, LINE);
      ctx.fillStyle = board.plain ? "#3a3f44" : LETTERS[k % 5];
      ctx.fillText(board.text, long / 2, (i + 0.54) * LINE, long - 24);
    }
    const [c, s] = [Math.cos(board.turn), Math.sin(board.turn)];
    const first = parts[0].length / 3;
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const x = (u * w) / 2;
      parts[0].push(
        board.x + x * c + 0.01 * s,
        board.y + (v * h) / 2,
        board.z - x * s + 0.01 * c,
      );
      parts[1].push(s, 0, c);
      parts[2].push(
        u < 0 ? 0 : long / 512,
        1 - (i + (v < 0 ? 0.98 : 0.02)) / boards.length,
      );
    }
    index.push(first, first + 1, first + 2, first, first + 2, first + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(parts[0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(parts[1], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(parts[2], 2));
  g.setIndex(index);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({
      map,
      emissive: "#ffffff",
      emissiveMap: map,
      emissiveIntensity: 0,
      roughness: 0.6,
    }),
  );
}
