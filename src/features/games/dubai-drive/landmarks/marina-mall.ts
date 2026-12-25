import {
  type Finish,
  facade,
  lamp,
  metal,
  paint,
  paved,
  stone,
  weave,
} from "./coat";
import { grille } from "./grille";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { arc } from "./marina-east-kit";
import { Street } from "./street-kit";
import { letters, widthOf } from "./street-signs";

export { PIER_7, pierSeven } from "./pier-seven";

export const MARINA_MALL: Point = [-13600, 13340];

/** Middle and radius of the drum that faces Sheikh Zayed Road. */
const DRUM: Point = [82, 13];
const R = 59;
const round = (heading: number, r = R): Point => {
  const a = (heading * Math.PI) / 180;
  return [DRUM[0] + Math.sin(a) * r, DRUM[1] - Math.cos(a) * r];
};
const sweep = (from: number, to: number, steps: number, r = R) =>
  Array.from({ length: steps + 1 }, (_, i) =>
    round(from + ((to - from) * i) / steps, r),
  );
/** Low wall along the promenade, with a terrace on top. */
const QUAY: Point[] = [
  [18.8, -72.3],
  [2.4, -63.4],
  [-5.7, -52.7],
  [-18.9, -29.6],
  [-26, -4.6],
  [-28.8, 16.2],
  [-28, 22],
];
/** The front above the terrace curves inwards. */
const FRONT = arc([24, -70], [-22, 17], -8, 16);
const WEST: Point[] = [
  [-28, 22],
  [-15.3, 52.1],
  [-11.5, 64.1],
  [78.9, 121.2],
  [98, 108],
];
const EAST: Point[] = [
  [155.9, 4],
  [156.9, -20.3],
  [155, -29.3],
  [146.7, -46.7],
  [138.8, -55.3],
];
const HOTEL: Point[] = [
  [136.4, -63.7],
  [124.8, -60.9],
  [109.8, -59.5],
  [101.6, -60.6],
  [87.1, -52.1],
  [52.5, -77.4],
];

/** Sand walls round a curved terrace, and a drum of pierced screens. */
export function marinaMall() {
  const m = new Street(700);
  const sand = paint("#d0b78f", 0.35);
  const edge = paint("#c0a279", 0.35);
  const grey = metal("#a3a5a4", 0.15);
  const roof = paint("#8f8c86", 0.2);
  const lace = weave("#d3b27c", "#7d6039", 0.8, 0.3);
  const TOP = 25.3;
  const body = [...FRONT, ...WEST, ...sweep(165, 75, 10), ...EAST, ...HOTEL];
  // The car park lies on the roof, so the lid stays just below its lanes.
  m.plate({ y: TOP, p: body }, roof);
  const run = (path: Point[], y0: number, y1: number, finish: Finish) =>
    m.sheet(
      path.length - 1,
      1,
      (u, v) => {
        const [x, z] = path[Math.round(u * (path.length - 1))];
        return [x, y0 + (y1 - y0) * v, z];
      },
      finish,
    );
  /** Everything on one wall: x runs along it, z points away from it. */
  const along = (a: Point, b: Point, build: (length: number) => void) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    m.at(
      (a[0] + b[0]) / 2,
      0,
      (a[1] + b[1]) / 2,
      Math.atan2(a[1] - b[1], b[0] - a[0]),
      () => build(l),
    );
  };
  // Plant rooms and rows of coolers behind the parapet.
  const pale = paint("#d9d7cf", 0.1);
  for (const [x, z, w, h, d, f] of [
    [30, 62, 30, 4.6, 14, sand],
    [44, -8, 26, 3.4, 9, pale],
    [98, -30, 18, 5, 12, sand],
    [12, 30, 12, 3, 8, pale],
  ] as const)
    m.box([x, TOP, z], [w, h, d], f, 0.6);
  m.fine = true;
  for (let i = 0; i < 12; i++)
    m.box([4 + (i % 6) * 4.4, TOP, -2 + (i % 2) * 5], [2.6, 2, 2.6], grey, 0.6);
  m.fine = false;
  // Promenade wall of thin bricks under the restaurants' terrace.
  run(QUAY, -2, 4.6, paved("#cdb594", 0.6, 0.2));
  m.plate({ y: 4.6, p: [...QUAY, ...[...FRONT].reverse()] }, stone("#c9b796"));
  run(
    QUAY,
    4.6,
    5.7,
    facade("#c3cdcb", "#93aeac", {
      pane: 1.6,
      storey: 1.1,
      band: 0.04,
      pier: 0.04,
      depth: 0.02,
    }),
  );
  // Curved front: shops, two floors of tall paired windows, a glass top floor.
  run(FRONT, 4.6, 20.4, sand);
  const bays = 8;
  const at = (t: number): Point => {
    const k = Math.min(Math.floor(t * 16), 15);
    const [a, b] = [FRONT[k], FRONT[k + 1]];
    const s = t * 16 - k;
    return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
  };
  const shop = facade("#3d342a", "#5f6a68", {
    pane: 2.2,
    storey: 4.4,
    band: 0.06,
    pier: 0.05,
    depth: 0.3,
  });
  const tall = facade("#4b4a44", "#4f6a72", {
    pane: 1.7,
    storey: 3.9,
    band: 0.1,
    pier: 0.06,
    depth: 0.2,
  });
  for (let i = 0; i < bays; i++)
    along(at(i / bays), at((i + 1) / bays), (l) => {
      panel(m, -l / 2 + 1.1, l / 2 - 1.1, 4.8, 9.2, 0.4, shop);
      m.box([0, 9.2, 0.7], [l, 0.7, 1.6], sand);
      m.box([0, 9.9, 1.4], [l, 1, 0.07], paint("#9db5b2"));
      for (const s of [-1, 1]) {
        panel(m, s * l * 0.22 - 1.7, s * l * 0.22 + 1.7, 10, 18.6, 0.4, tall);
        m.box([s * l * 0.22, 14.1, 0.5], [3.4, 0.5, 0.4], edge);
        m.box([(s * l) / 2, 4.6, 0.3], [1.5, 15.6, 0.9], sand);
      }
      m.box([0, 4.6, 0.3], [0.9, 15, 0.6], sand);
      m.box([0, 19.6, 0.4], [l + 0.4, 1, 1.4], sand);
      // A warm line under the ledge lights the terrace.
      m.box([0, 9.1, 1], [l - 3, 0.08, 0.2], lamp("#ffd9a0", 1));
      m.box([0, 20.6, -2.8], [l + 0.6, 4.4, 0.4], tall);
      m.box([0, 25, -1.8], [l + 0.8, 1.7, 3.4], grey);
    });
  m.plate({ y: 20.6, p: [...FRONT, ...WEST.slice(0, 1), [20, -20]] }, roof);
  // West corner by the bridge from Pier 7, and the lane to Marina Plaza.
  const screen = {
    step: 0.95,
    bar: 0.4,
    finish: paint("#bfa27e", 0.45),
    back: "#5b452d",
  };
  const louvre = {
    step: 0.3,
    bar: 0.14,
    finish: paint("#bfa685", 0.3),
    back: "#6e573a",
    level: true,
  };
  WEST.slice(1).forEach((b, k) => {
    along(WEST[k], b, (l) => {
      m.box([0, -2, -0.3], [l, TOP + 2.8, 0.6], sand);
      for (const y of [4.4, 11.6, 24.4])
        m.box([0, y, 0.1], [l + 0.6, 0.7, 0.8], sand);
      if (k === 3) {
        // The corner to the road is wrapped in upright slats.
        panel(
          m,
          -l / 2,
          l / 2,
          7,
          26,
          0.3,
          facade("#bfa279", "#6e573a", {
            pane: 0.9,
            storey: 20,
            band: 0,
            pier: 0.4,
            depth: 0.3,
          }),
        );
        return;
      }
      if (l < 14) return;
      const n = Math.max(Math.round(l / 24), 1);
      const w = l / n;
      for (let i = 0; i < n; i++) {
        const c = -l / 2 + (i + 0.5) * w;
        const half = Math.min(w / 2 - 2, 9);
        // Seen from afar only the shade of the openings counts.
        const shade = paint("#8f7a58", 0.35);
        const open = k === 0 || i % 2 === 0;
        if (open) panel(m, c - half, c + half, 13, 22.4, 0.06, shade);
        panel(m, c - half, c + half, 2.4, 4, 0.06, shade);
        m.fine = true;
        if (open) grille(m, [c - half, c + half], [13, 22.4], 0.14, screen);
        grille(m, [c - half, c + half], [2.4, 4], 0.14, louvre);
        m.fine = false;
      }
    });
  });
  // Outside stair down to the promenade.
  along(WEST[0], WEST[1], (l) => {
    for (let i = 0; i < 10; i++)
      m.box([-l / 2 + 6 + i * 1.1, -1, 2.4], [1.1, 11.4 - i, 2.6], sand);
  });
  // North-east block with small square openings.
  [...EAST, HOTEL[0]].slice(1).forEach((b, k) => {
    along(EAST[k], b, (l) => {
      m.box(
        [0, -1, -0.3],
        [l, 28, 0.6],
        facade("#cfb48a", "#6a5233", {
          pane: 1.7,
          storey: 1.7,
          band: 0.5,
          pier: 0.5,
          depth: 0.3,
        }),
      );
      m.box([0, 27, 0], [l + 0.4, 1, 1.2], sand);
      m.box([0, -1, 0.1], [l, 6.6, 0.4], sand);
    });
  });
  // Drum: lattice with upright slots, floating over a glazed ground floor.
  const [low, high, wide] = [9.4, 31, 34.4];
  const slots = 46;
  run(sweep(200, 60, 40), low, high, lace);
  run(sweep(230, 40, 48, R - 0.4), high, wide, paint("#dcc397", 0.45));
  run(sweep(40, 230, 48, R - 1.2), TOP, wide, sand);
  run(sweep(172, 70, 24, R - 7), -1, low, shop);
  m.tower(
    [
      { y: 7.4, p: sweep(0, 354, 59, R - 7.2) },
      { y: 7.9, p: sweep(0, 354, 59, R + 5.4) },
      { y: 8.6, p: sweep(0, 354, 59, R + 5.4) },
      { y: 9.4, p: sweep(0, 354, 59, R - 0.2) },
    ].map(({ y, p }) => ({
      y,
      // Only the side towards the road has the canopy.
      p: p.map(
        (q, i): Point => (i * 6 > 66 && i * 6 < 176 ? q : round(i * 6, R - 8)),
      ),
    })),
    grey,
    null,
  );
  for (let i = 0; i < slots; i++) {
    const h = 62 + (i * 136) / slots;
    const [x, z] = round(h, R + 0.06);
    m.box(
      [x, 13.4, z],
      [1.05, 13.6, 0.16],
      weave("#8f7347", "#17120c", 1, 0.1),
      Math.PI - (h * Math.PI) / 180,
    );
    m.fine = true;
    for (const s of [-0.62, 0.62]) {
      const [u, v] = round(h + s, R + 0.1);
      m.box([u, 13.2, v], [0.16, 14, 0.3], edge, Math.PI - (h * Math.PI) / 180);
    }
    m.fine = false;
  }
  for (let h = 76; h < 172; h += 12) {
    const [x, z] = round(h, R + 1.4);
    m.bar(
      [
        [x, -1, z],
        [x, 7.6, z],
      ],
      0.75,
      paint("#b9b4a8", 0.4),
      12,
    );
    const [u, v] = round(h + 6, R - 2);
    m.box([u, 7.3, v], [0.6, 0.1, 0.6], lamp("#ffe2b0", 1));
  }
  // Names on the plain band under the roof edge, bent with the drum.
  const sign = (
    text: string,
    w: number,
    color: string,
    h: number,
    y: number,
  ) => {
    const [x, z] = round(h, R + 0.06);
    letters(m, text, [x, y, z], Math.PI - (h * Math.PI) / 180, {
      high: w / widthOf(text, { high: 1, font: "bold" }),
      wide: w,
      font: "bold",
      color,
      deep: 0.22,
      bend: R,
      light: "front",
      strong: 0.9,
    });
  };
  sign("DUBAI MARINA MALL", 40, "#1fa3a6", 157, 32.7);
  sign("دبي مارينا مول", 25, "#1fa3a6", 122.5, 32.7);
  sign("REEL CINEMAS", 16, "#2c2a28", 82, 32.7);
  return m.build();
}
