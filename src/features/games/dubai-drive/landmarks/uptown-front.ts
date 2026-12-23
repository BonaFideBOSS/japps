// The podium's front to the plaza: a long folded fascia over leaning glass,
// terraces above it and a tall frame of coloured glass in the middle.
import {
  facade,
  lamp,
  leaf,
  type Model,
  metal,
  paint,
  panels,
  paved,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { shrub } from "./uptown-deck";
import {
  at,
  face,
  floor,
  HIGH,
  PALE,
  p3,
  SILVER,
  TURN,
  wall,
} from "./uptown-kit";
import { signs } from "./uptown-signs";

const FASCIA = panels("#9b9da1", 1.5, 3);
const FOLD = panels("#777b80", 1.5, 3);
const SHADE = panels("#54595e", 1.5, 3);
const STONE = panels("#bdb9ae", 1.5, 3);
const grid = { pane: 1.6, band: 0.03, pier: 0.05, depth: 0.1 };
/** Leaning panes mirror the plaza; the wall behind shows three lit floors. */
const MIRROR = facade("#31373b", "#54707f", { ...grid, storey: 3.4 });
const SHOPS = facade("#3f4345", "#76878a", { ...grid, storey: 4.55 });
const LINE = lamp("#ffe9cd", 1);
const HEDGE = leaf("#53703a");

const TERRACE = 26;
const on = (list: Point[]) => list.map(([u, v]) => at(u, v));

export function uptownFront(m: Model) {
  // Corners of the fascia, from Jumeirah Lakes Towers to the south.
  const top = [
    p3(-68.9, 66, 24.9),
    p3(-74, 48.5, 26.1),
    p3(-74.8, 5, 26.4),
    p3(-75.4, -37, 25.7),
    p3(-70, -50, 25.4),
  ];
  const low = {
    n: p3(-78, 57, 22.6),
    dn: p3(-77.8, 15, 20.4),
    ds: p3(-76.8, -13, 19.5),
    s: p3(-78.8, -38.5, 21.4),
  };
  // At the northern end the leaning glass stops over the cafe tables.
  const [apexN, apexS] = [p3(-78.4, 41, 5), p3(-79.2, -45, 0)];
  const edge = p3(-78.3, 56, 9);
  const [footN, footS] = [p3(-71.5, 12, 0), p3(-71.5, -8, 0)];
  const inside = p3(-40, 5, 12);
  const f = (points: Vec[], finish: Parameters<typeof face>[2]) =>
    face(m, points, finish, inside);
  f([top[0], low.n, low.dn, top[1]], FASCIA);
  f([top[1], low.dn, low.ds, top[2]], FASCIA);
  f([top[2], low.ds, low.s, top[3]], FASCIA);
  f([low.n, low.dn, apexN, edge], MIRROR);
  f([low.s, low.ds, apexS], MIRROR);
  f([low.dn, apexN, p3(-73, 41, 5), p3(-71.5, 14, 5)], SHOPS);
  f([low.dn, p3(-71.5, 14, 5), footN], SHOPS);
  f([p3(-72, 57, 0), footN, p3(-71.5, 12, 6.5), p3(-72, 57, 8.6)], SHOPS);
  face(
    m,
    [edge, apexN, p3(-71.5, 14, 5), p3(-72, 57, 8.6)],
    SHADE,
    p3(-74, 40, 60),
  );
  f([low.ds, apexS, footS], SHOPS);
  f([low.dn, low.ds, footS, footN], SHOPS);
  // Panelled corners fold back to the side walls.
  const south = p3(-70, -50, 0);
  f([top[3], low.s, apexS, south, top[4]], FOLD);
  f([top[4], south, p3(-55, -49.6, 0), p3(-55, -49.6, 25.4)], STONE);
  const north = p3(-68.9, 66, 0);
  f([top[0], top[1], low.n], FOLD);
  f([top[0], low.n, north], FOLD);
  f([low.n, edge, p3(-71.8, 57.4, 0), north], SHADE);
  // Lines of light along every fold.
  for (const line of [
    [low.n, low.dn, low.ds, low.s],
    [low.dn, apexN],
    [low.ds, apexS],
    [low.s, apexS],
    [p3(-70.1, -50.2, 25.4), p3(-70.1, -50.2, 0.5)],
  ])
    m.bar(line, 0.16, LINE, 4);
  // The way in: a tall triangle of polished steel.
  const steel = metal("#c9cdcf", 0.3);
  for (const s of [-1, 1])
    m.bar(
      [p3(-78.6, 1 + s * 6.4, 0), p3(-77.8, 1, 13.6)],
      s < 0 ? 0.35 : 0.95,
      steel,
      4,
    );
  f([p3(-77.8, -4.6, 0), p3(-77.8, 6.6, 0), p3(-79, -2, 12.6)], SHOPS);

  // Terrace with its glass rail and beds, then the wall up to the deck.
  const floorAt = TERRACE - 0.1;
  floor(
    m,
    on([
      [-68.9, 65.8],
      [-73.8, 48.5],
      [-74.6, 5],
      [-75.2, -37],
      [-69.8, -49.8],
      [-55, -49.4],
      [-55, 64],
    ]),
    floorAt,
    paved("#837e75", 0.6, 0.3),
  );
  const upper: Point[] = [
    [-64.6, 65.6],
    [-74.8, 64],
    [-68, 47],
    [-67.6, 6.4],
  ];
  const lower: Point[] = [
    [-67.6, -3.6],
    [-68, -31],
    [-73, -45],
    [-64.6, -49.4],
  ];
  for (const [path, high] of [
    [upper, 31.8],
    [lower, 32.2],
  ] as const) {
    const pts = on(path);
    pts.slice(1).forEach((b, i) => {
      wall(m, [pts[i], b], floorAt, high, i === 1 ? STONE : SILVER);
    });
    const inner = path.map(([, v]): Point => [-64.6, v]);
    m.solid([...pts, ...on(inner).reverse()], high - 0.02, high, SILVER, PALE);
    wall(m, [...on(inner)].reverse(), HIGH, high, SILVER);
    // Rooms behind the wall look onto the deck through a slot of light.
    m.bar(
      on(inner).map(([x, z]): Vec => [x + 0.2, high - 1.2, z]),
      0.22,
      LINE,
      4,
    );
  }
  // Windows of the restaurants under the wall.
  for (const [v, w] of [
    [27, 26],
    [-22, 22],
  ])
    m.box(
      p3(-67.9, v, floorAt),
      [0.5, 3.4, w],
      facade("#6d6b66", "#a8906c", { ...grid, storey: 4.55 }),
      TURN,
    );

  // The frame of green and yellow glass, wider at its foot.
  const frame = panels("#c4c6c4", 1.5, 1.5);
  const [u0, u1] = [-71, -65.5];
  const g = (u: number, v: number, y: number) => p3(u, v + 1.4, y);
  const middle = g(-69, 0, 30);
  const outer = [
    [-5.4, floorAt],
    [5.4, floorAt],
    [4.7, 37],
    [-4.7, 37],
  ];
  const hole = [
    [-3.8, floorAt],
    [3.8, floorAt],
    [2, 35],
    [-2, 35],
  ];
  const ring = (q: number[][], u: number) => q.map(([v, y]) => g(u, v, y));
  const [oa, ha] = [ring(outer, u0), ring(hole, u0)];
  for (const [i, j] of [
    [1, 2],
    [2, 3],
    [3, 0],
  ])
    face(m, [oa[i], oa[j], ha[j], ha[i]], frame, middle);
  const back = ring(outer, u1);
  for (const [i, j] of [
    [1, 2],
    [2, 3],
    [3, 0],
  ])
    face(m, [oa[i], oa[j], back[j], back[i]], SHADE, middle);
  const glass = (i: number, j: number) => {
    const y = floorAt + ((35 - floorAt) * j) / 6;
    const half = 3.8 - (1.8 * j) / 6;
    return g(u0 + 0.6, half * (i - 1), y);
  };
  const tones = [
    "#3f8f5c",
    "#d9c94a",
    "#7fbf6a",
    "#2f7f78",
    "#e6d879",
    "#5aa86a",
  ];
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 2; i++) {
      const [a, b, c, d] = [
        glass(i, j),
        glass(i + 1, j),
        glass(i + 1, j + 1),
        glass(i, j + 1),
      ];
      const k = j * 2 + i;
      const [p, q] =
        k % 3
          ? [
              [a, b, c],
              [a, c, d],
            ]
          : [
              [a, b, d],
              [b, c, d],
            ];
      face(m, p, lamp(tones[k % 6], 0.7), middle);
      face(m, q, lamp(tones[(k * 5 + 2) % 6], 0.7), middle);
    }
  // Stairs climb to the deck on both sides of it.
  for (const s of [-1, 1]) {
    const n = 12;
    for (let i = 0; i < n; i++) {
      const y = floorAt + ((HIGH - floorAt) * i) / n;
      m.box(
        p3(-66.6, 1 + s * (15 - i * 0.7), floorAt - 0.4),
        [3.2, y - floorAt + 0.6, 0.72],
        PALE,
        TURN,
      );
    }
  }
  const list = signs();
  list.write(m, "sur", p3(-68.5, -25, 29.2), TURN - Math.PI / 2, 2.8);

  // Hedges and pots along the rail.
  for (const [v0, v1] of [
    [44, 10],
    [-7, -34],
  ])
    m.box(p3(-73.4, (v0 + v1) / 2, floorAt), [1.4, 1.5, v0 - v1], HEDGE, TURN);
  for (let i = 0; i < 9; i++) {
    const v = i < 5 ? 42 - i * 7.6 : -10 - (i - 5) * 7.2;
    shrub(m, p3(-71.8, v, floorAt), 3, i);
  }
  m.fine = true;
  m.bar(
    top.map(([x, y, z]): Vec => [x, Math.max(y, TERRACE - 0.6) + 1.1, z]),
    0.05,
    paint("#9aa0a3"),
    4,
  );
  m.fine = false;
}
