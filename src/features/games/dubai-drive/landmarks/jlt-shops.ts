// The shops at the foot of the decks of Jumeirah Lakes Towers: a row of
// columns, glass fronts behind it, grey sign bands and a terrace on top.
import * as THREE from "three";
import { DECK } from "../decks";
import { facade, lamp, type Model, metal, paint, stone } from "./coat";
import type { Point } from "./kit";

const CREAM = paint("#dcd3c3", 0.12);
const WHITE = paint("#e8e6df", 0.12);
const SOFFIT = paint("#e4ded2", 0.5);
const BAND = paint("#5d6269", 0.2);
const STEEL = metal("#8f9499");
const TIMBER = paint("#7a5236");
const GRANITE = stone("#8f8d8a");
const FRONT = facade("#4b4f52", "#59686a", {
  pane: 2,
  storey: DECK + 0.05,
  band: 0.03,
  pier: 0.06,
  depth: 0.12,
});

/** How far the terrace reaches out over the pavement. */
const OUT = 3.3;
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
}

/** One stretch of shops from a to b; `out` points away from the deck. */
export function shopFront(
  m: Model,
  a: Point,
  b: Point,
  out: Point,
  tenants: readonly (string | number)[],
): Board[] {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [tx, tz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const turn = Math.atan2(-tz, tx);
  const facing = Math.atan2(out[0], out[1]);
  const count = tenants.length / 2;
  const at = (s: number, d: number): Point => [
    a[0] + tx * s + out[0] * d,
    a[1] + tz * s + out[1] * d,
  ];
  const slab = (
    s0: number,
    s1: number,
    d0: number,
    d1: number,
    y0: number,
    y1: number,
    finish: Parameters<Model["box"]>[2],
  ) => {
    const [x, z] = at((s0 + s1) / 2, (d0 + d1) / 2);
    m.box([x, y0, z], [s1 - s0, y1 - y0, d1 - d0], finish, turn);
  };
  const boards: Board[] = [];
  const step = l / count;
  // The wall of the deck, the glass in front of it and the terrace above.
  slab(0, l, -0.15, 0.12, -DECK - 2, 0.1, CREAM);
  slab(0.3, l - 0.3, 0.12, 0.3, -DECK - 0.05, -0.5, FRONT);
  slab(-0.1, l + 0.1, 0, OUT, -0.62, -0.12, SOFFIT);
  slab(-0.1, l + 0.1, OUT - 0.3, OUT, -0.62, 0.42, WHITE);
  for (const e of [0.12, l - 0.12])
    slab(e - 0.15, e + 0.15, 0, OUT - 0.3, -0.12, 0.42, CREAM);
  slab(0, l, OUT - 0.26, OUT - 0.04, -1.72, -0.62, BAND);
  // Square piers at the ends, round white columns between them.
  for (const s of [0.28, l - 0.28])
    slab(s - 0.28, s + 0.28, OUT - 0.5, OUT + 0.06, -DECK - 1, 0.42, CREAM);
  for (let i = 1; i < count; i++) {
    const [x, z] = at(i * step, OUT - 0.27);
    m.bar(
      [
        [x, -DECK - 1, z],
        [x, -0.6, z],
      ],
      0.23,
      WHITE,
      10,
    );
  }
  m.fine = true;
  // Leaning steel railing round the terrace.
  for (const [y, d, r] of [
    [0.62, 0.02, 0.018],
    [0.8, 0.07, 0.018],
    [0.98, 0.12, 0.018],
    [1.2, 0.18, 0.04],
  ]) {
    const [p, q] = [at(0, OUT - 0.2 + d), at(l, OUT - 0.2 + d)];
    m.bar(
      [
        [p[0], y, p[1]],
        [q[0], y, q[1]],
      ],
      r,
      STEEL,
      5,
    );
  }
  const posts = Math.max(Math.round(l / 2), 1);
  for (let i = 0; i <= posts; i++) {
    const [p, q] = [
      at((l * i) / posts, OUT - 0.2),
      at((l * i) / posts, OUT - 0.02),
    ];
    m.bar(
      [
        [p[0], 0.4, p[1]],
        [q[0], 1.2, q[1]],
      ],
      0.03,
      STEEL,
      5,
    );
  }
  for (let i = 0; i < count; i++) {
    const s = (i + 0.5) * step;
    // Piers between the shops, a step along the glass, lights in the ceiling.
    slab(i * step - 0.2, i * step + 0.2, 0.1, 0.42, -DECK - 1, -0.6, CREAM);
    slab(
      s - step * 0.4,
      s + step * 0.4,
      0.3,
      0.52,
      -DECK - 1,
      -DECK + 0.1,
      GRANITE,
    );
    for (const k of [-0.25, 0.25])
      slab(
        s + k * step - 0.09,
        s + k * step + 0.09,
        1.5,
        1.68,
        -0.64,
        -0.6,
        lamp("#fff3dc", 1.6),
      );
    const [x, z] = at(s, OUT - 0.02);
    const text = String(tenants[i * 2]);
    if (text)
      boards.push({
        text,
        trade: Number(tenants[i * 2 + 1]),
        x,
        y: -1.17,
        z,
        turn: facing,
        width: step - 0.9,
      });
    if (i % 3 !== 1) continue;
    // Tables under a parasol in front of every third shop.
    const [ux, uz] = at(s, OUT + 2);
    m.at(ux, -DECK, uz, turn, () => {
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
        paint(i % 2 ? "#4a4f55" : "#e6dcc6", 0.15),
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
  m.fine = false;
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
    const h = SIGN;
    const long = (w / SIGN) * LINE;
    const k = board.trade + board.text.length;
    if (ctx) {
      ctx.font = `700 ${LINE * 0.56}px 'Helvetica Neue', Arial, sans-serif`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.fillStyle = PANELS[(k * 3) % 5];
      ctx.fillRect(0, i * LINE, 512, LINE);
      ctx.fillStyle = LETTERS[k % 5];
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
