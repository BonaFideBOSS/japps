// The Palladium in Cluster C of Jumeirah Lakes Towers, with the front of its
// shop floor towards the street of Almas Tower. Measures: the street front
// seen straight on in photographs of December 2026; height: CTBUH.
import {
  every,
  facade,
  leaf,
  Model,
  metal,
  paint,
  rect,
  type Vec,
} from "./coat";
import { boxy, DEEP, Faces, facing, finish, name, side } from "./jlt-kit";
import { pane, ROOF, slat } from "./jlt-towers-kit";
import type { Point } from "./kit";

const STOREY = 3.74;
/** First floor of the flats, first of the wide balconies, end of the wall. */
const [FLATS, WIDE, EAVES] = [42.1, 94.5, 126.4];
const STONE = "#dcc5a8";

/** The Palladium, 140 m: pink stone, green glass, balconies like drawers. */
export function palladiumTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, 39);
  const m = new Model(700);
  const stone = paint(STONE, 0.28);
  const under = paint("#96846c");
  const pale = paint("#e9dcc6", 0.3);
  const [a, b] = [w / 2, d / 2];
  const green = facade("#7f9a8d", "#1f5a50", {
    pane: 1.05,
    storey: STOREY / 3,
    band: 0.08,
    pier: 0.07,
    depth: 0.04,
  });
  const large = facade("#8fa89a", "#2a6e60", {
    pane: 1.72,
    storey: STOREY / 2,
    band: 0.05,
    pier: 0.04,
    depth: 0.05,
  });
  const dark = facade("#4d5a54", "#16352f", {
    pane: 1.4,
    storey: STOREY / 2,
    band: 0.06,
    pier: 0.06,
    depth: 0.05,
  });
  const niche = facade("#b9a68c", "#23312c", {
    pane: 2.2,
    storey: STOREY,
    band: 0.16,
    pier: 0.16,
    depth: 0.6,
  });
  // The middle of the street front and of the rear is open 4.8 m deep.
  const [half, deep] = [4, 4.8];
  m.solid(rect(w, d - deep * 2), DEEP, EAVES, stone, ROOF);
  for (const s of [1, -1])
    for (const e of [1, -1])
      m.solid(
        boxy(half, a, deep, b - deep).map(([x, z]): Point => [x * e, z * s]),
        DEEP,
        EAVES,
        stone,
        ROOF,
      );
  const f = new Faces();
  const slabs = new Faces();
  const rails = new Faces();
  const flats = every(FLATS, WIDE - 1, STOREY);
  const upper = every(WIDE, EAVES - 2, STOREY);
  /** Drawers of stone with a low glass rail. */
  const drawers = (
    floors: number[],
    x0: number,
    x1: number,
    out: number,
    z: number,
    high: number,
  ) => {
    for (const y of floors) {
      slabs.slab(boxy(x0, x1, out, z), y - 0.4, y + high, true, y);
      rails.band(boxy(x0 + 0.06, x1 - 0.06, out - 0.06, z), y + high, y + 1.15);
    }
  };
  /** Five rows of windows, two storeys high, over the shop floor. */
  const rows = (spans: Point[]) => {
    for (let k = 0; k < 5; k++)
      for (const [p, q] of spans) {
        const y = 3.8 + k * 7.6;
        pane(m, p, q, y, y + 6.2, 0.05, large);
        slat(f, [p - 0.2, q + 0.2], [y - 0.35, y], [0, 0.14]);
      }
  };
  for (const t of [0, Math.PI])
    side(m, t, b, () => {
      rows([
        [-a + 0.6, -7.1],
        [7.1, a - 0.6],
      ]);
      // Opening in the middle: a green wall at its back, small balconies.
      pane(m, -half, half, 12, 37, -1.2, green);
      pane(m, -half, half, 37, WIDE - 1, 0.04 - deep, dark);
      for (const e of [1, -1]) {
        const x = e * (half - 0.03);
        const c: Vec[] = [
          [x, 37, -deep],
          [x, 37, -0.5],
          [x, WIDE - 1, -0.5],
          [x, WIDE - 1, -deep],
        ];
        if (e > 0) c.reverse();
        f.quad(c[0], c[1], c[2], c[3]);
      }
      slat(f, [-half, half], [36.6, 37.4], [-deep, -0.2]);
      slat(f, [-half, half], [3.6, 6], [-deep, -0.2]);
      slat(f, [-half, half], [9.6, 12], [-deep, -0.1]);
      pane(m, -half, half, 6, 9.6, -1, large);
      f.into(m, stone, under);
      drawers(flats.slice(0, -1), -1.9, 1.9, 2.4, -deep + 0.1, 0.62);
      for (const e of [1, -1]) {
        const at = (p: number, q: number): Point => (e > 0 ? [p, q] : [-q, -p]);
        pane(m, ...at(13.4, 15.7), FLATS, EAVES - 0.6, 0.05, green);
        for (let y = FLATS + 0.8; y < WIDE - 5; y += STOREY * 2)
          pane(m, ...at(10.5, 12.5), y, y + 5.9, 0.05, green);
        pane(m, ...at(5.9, 10.4), FLATS, WIDE - 0.5, 0.04, niche);
        drawers(flats, ...at(5.9, 10.4), 1.7, 0, 0.72);
        // Higher up the balconies grow wide and nearly close the wall.
        pane(m, ...at(2.4, 12.4), WIDE, EAVES, 0.04, niche);
        drawers(upper, ...at(2.4, 10.4), 2.3, 0, 1.75);
        drawers(upper, ...at(10.4, 12.4), 0.9, 0, 0.72);
      }
      pane(m, -2.4, 2.4, WIDE - 1, EAVES, 0.03, dark);
      slat(f, [-2.4, 2.4], [WIDE - 1.6, WIDE - 0.6], [-deep, 0.2]);
      f.into(m, stone, under);
      // A thin fin runs up the middle and on through the roof.
      slat(f, [-0.42, 0.42], [WIDE - 1.6, 140], [0, 3.1]);
      f.into(m, pale, under);
      slabs.into(m, pale, under);
      m.fine = true;
      rails.into(m, metal("#8f9d9c"));
      m.fine = false;
    });
  // Sides: a strip of green glass between two stacks of balconies, small
  // windows near the corners, three columns of large ones below.
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      rows([
        [-10.7, -4.5],
        [-3.1, 3.1],
        [4.5, 10.7],
      ]);
      pane(m, -3.6, 3.6, FLATS - 0.4, EAVES - 1, 0.05, green);
      for (const x of [-4, 4])
        slat(f, [x - 0.4, x + 0.4], [FLATS - 2, EAVES], [0, 0.35]);
      const holes = [...flats, ...upper];
      for (const e of [1, -1]) {
        const at = (p: number, q: number): Point => (e > 0 ? [p, q] : [-q, -p]);
        pane(m, ...at(5, 11.4), FLATS, EAVES - 1, 0.04, niche);
        drawers(holes, ...at(5.4, 11), 1.2, 0, 0.72);
        const [p, q] = at(8, 8.5);
        slat(f, [p, q], [FLATS, EAVES], [0, 1.25]);
      }
      f.into(m, stone);
      for (const y of holes)
        for (const x of [-17.6, -14.4, 14.4, 17.6])
          f.quad(
            [x - 0.45, y + 0.7, 0.03],
            [x + 0.45, y + 0.7, 0.03],
            [x + 0.45, y + 2.5, 0.03],
            [x - 0.45, y + 2.5, 0.03],
          );
      f.into(m, paint("#24423b"));
      slabs.into(m, pale, under);
      m.fine = true;
      rails.into(m, metal("#8f9d9c"));
      m.fine = false;
    });
  // Crown: a band that stands out and carries the name, an open storey with
  // posts, and a broad flat roof over it.
  const [w1, d1] = [w + 3.4, d + 4.8];
  m.solid(rect(w1, d1), EAVES + 0.2, EAVES + 4.6, pale, ROOF);
  m.plate({ y: EAVES + 0.18, p: rect(w1, d1) }, under);
  m.solid(rect(w - 8, d - 10), EAVES + 4, EAVES + 10, stone, ROOF);
  for (const s of [1, -1]) {
    for (const x of every(-a + 1.4, a - 1.4, (w - 2.8) / 5))
      m.box([x, EAVES + 4.5, s * (b - 0.5)], [0.9, 5.5, 0.9], stone);
    for (const z of every(-b + 1.4, b - 1.4, (d - 2.8) / 6))
      m.box([s * (a - 0.5), EAVES + 4.5, z], [0.9, 5.5, 0.9], stone);
  }
  m.solid(rect(w + 4.6, d + 6), EAVES + 9.8, EAVES + 11.2, pale, ROOF);
  m.plate({ y: EAVES + 9.78, p: rect(w + 4.6, d + 6) }, paint("#b59a7c"));

  // The shop floor stands on the edge of the deck, turned a little.
  const ends: Point[] = [
    [36.03, -5.56],
    [-0.51, -34.32],
  ];
  const [p, q] = ends.map(
    ([x, z]): Point => [
      x * Math.cos(turn) - z * Math.sin(turn),
      x * Math.sin(turn) + z * Math.cos(turn),
    ],
  );
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const words = shopFloor(m, p, q);
  const group = finish(
    m,
    turn,
    name("The Palladium", 15, "#3a3a42", [
      [[-9.2, EAVES + 2.4, d1 / 2 + 0.05], 0],
      [[-9.2, EAVES + 2.4, -d1 / 2 - 0.05], Math.PI],
    ]),
    name("بالاديوم", 12.5, "#3a3a42", [
      [[9, EAVES + 2.4, d1 / 2 + 0.05], 0],
      [[9, EAVES + 2.4, -d1 / 2 - 0.05], Math.PI],
    ]),
    ...words(long),
  );
  return group;
}

/** Openings of the front from its lake end, metres along it. */
const BAYS: Point[] = [
  [0.7, 4.9],
  [6.1, 12.4],
  [14.3, 23],
  [27.2, 36],
  [38.3, 45.4],
];

/** Front of the supermarket between two points of the deck's edge. */
function shopFloor(m: Model, p: Point, q: Point) {
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const turn = Math.atan2(-(q[1] - p[1]), q[0] - p[0]);
  const wall = paint("#e2d3bb", 0.14);
  const edge = paint("#d3c2a8", 0.1);
  const steel = metal("#8b8f93", 0.05);
  const foil = paint("#39316b", 0.25);
  const poster = paint("#d8cbb6", 0.3);
  const board = paint("#f4f3ef", 0.55);
  const [cx, cz] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const place = (build: () => void) => m.at(cx, 0, cz, turn, build);
  const [street, top, z] = [-4.5, 7.5, 0.16];
  const f = new Faces();
  place(() => {
    const at = (s: number) => s - long / 2;
    // Wall below, frieze above, and the piers between the openings.
    slat(f, [at(0), at(long)], [street, 0.1], [-0.5, z]);
    slat(f, [at(0), at(long)], [3.1, 6.3], [-0.5, z]);
    const piers: Point[] = [
      [0, BAYS[0][0]],
      ...BAYS.slice(0, -1).map((b, i): Point => [b[1], BAYS[i + 1][0]]),
      [BAYS[4][1], long],
    ];
    for (const [s0, s1] of piers)
      slat(f, [at(s0), at(s1)], [street, top + 0.35], [-0.5, z + 0.42]);
    f.into(m, wall);
    for (const y of [2.98, 3.5, 5.35])
      for (const [s0, s1] of BAYS)
        slat(f, [at(s0), at(s1)], [y, y + 0.14], [0, z + 0.16]);
    f.into(m, edge);
    BAYS.forEach(([s0, s1], i) => {
      const n = Math.max(Math.round((s1 - s0) / 1.45), 3);
      const step = (s1 - s0) / n;
      for (let k = 0; k < n; k++)
        pane(
          m,
          at(s0 + k * step + 0.05),
          at(s0 + (k + 1) * step - 0.05),
          0.15,
          2.98,
          0.03,
          (k * 3 + i) % 4 === 1 ? poster : foil,
        );
      // White glazing bars, then the railing on the edge of the floor.
      for (let k = 0; k <= n; k++)
        slat(
          f,
          [at(s0 + k * step) - 0.05, at(s0 + k * step) + 0.05],
          [0.1, 3],
          [0, 0.08],
        );
      slat(f, [at(s0), at(s1)], [2.3, 2.4], [0, 0.09]);
      f.into(m, board);
      m.fine = true;
      for (const y of [0.32, 0.56, 0.8, 1.04])
        slat(f, [at(s0), at(s1)], [y, y + 0.05], [z + 0.2, z + 0.25]);
      for (const s of every(s0 + 0.1, s1, (s1 - s0 - 0.2) / 4))
        slat(f, [at(s) - 0.03, at(s) + 0.03], [0.1, 1.09], [z + 0.14, z + 0.2]);
      // The same rails before the plant troughs on the roof.
      for (const y of [6.5, 6.75, 7, 7.25])
        slat(f, [at(s0), at(s1)], [y, y + 0.06], [z - 0.1, z - 0.04]);
      f.into(m, steel);
      m.fine = false;
      for (let k = 0; k < (s1 - s0) / 1.3; k++) {
        const h = 0.6 + ((k * 7 + i * 3) % 5) * 0.13;
        m.box(
          [at(s0 + 0.65 + k * 1.3), 6.3, -0.35],
          [1.24, h, 0.8],
          leaf(k % 3 ? "#5d6f3a" : "#7a7a45"),
          0.05 * ((k % 3) - 1),
        );
      }
    });
    // Two white boards over the first openings, a grey door in the wall below.
    slat(f, [at(0.8), at(4.8)], [3.72, 5.2], [z, z + 0.12]);
    slat(f, [at(6.2), at(12.3)], [3.72, 5.2], [z, z + 0.12]);
    f.into(m, board);
    slat(f, [at(29.5), at(32.4)], [street, street + 2.9], [z, z + 0.06]);
    f.into(m, paint("#b9bab8"));
    slat(f, [at(30.93), at(30.97)], [street, street + 2.85], [z, z + 0.075]);
    f.into(m, paint("#8d8f8e"));
  });
  /** Words on the boards, in the frame of the tower. */
  return (length: number) => {
    const spot = (s: number, y: number): [Vec, number][] => {
      const [u, o] = [s - length / 2, z + 0.15];
      const [c, n] = [Math.cos(turn), Math.sin(turn)];
      return [[[cx + u * c + o * n, y, cz - u * n + o * c], turn]];
    };
    const near = { reach: 260 };
    return [
      name("Carrefour", 3.1, "#22306f", spot(2.8, 4.7), near),
      name("market", 1.7, "#c22a2f", spot(3.4, 4.1), near),
      name("كارفور", 2.8, "#22306f", spot(10, 4.72), near),
      name("ماركت", 1.7, "#c22a2f", spot(9.5, 4.1), near),
    ];
  };
}
