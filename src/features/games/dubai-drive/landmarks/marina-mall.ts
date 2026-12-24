// Pier 7 and Dubai Marina Mall. Places are
// world metres; heights and sizes are read off the storeys, so estimates.
import * as THREE from "three";
import {
  type Finish,
  facade,
  lamp,
  Model,
  metal,
  oval,
  paint,
  paved,
  stone,
  weave,
} from "./coat";
import { glowSkin, lit } from "./glow";
import { grille } from "./grille";
import { name, panel } from "./jlt-kit";
import type { Point } from "./kit";
import { arc } from "./marina-east-kit";
import { Solid } from "./solid";

export const PIER_7: Point = [-13675.4, 13388.6];

/**
 * Round tower of restaurants, about 53 m: a drum of fins, six open ring decks,
 * a crown of slats, and a shaft of glass and stone towards the mall. The height
 * is measured on two photographs, the storeys are counted.
 */
export function pierSeven() {
  const m = new Model(900);
  const black = metal("#26282b", 0.08);
  const soffit = paint("#5b5a57", 0.4);
  const tan = paint("#cdac80", 0.4);
  const fin = metal("#a9a59d", 0.2);
  const ring = (r: number, n = 48) => oval(r, r, n);
  const inside = facade("#33383c", "#2f4452", {
    pane: 1.9,
    storey: 4.9,
    band: 0.1,
    pier: 0.05,
    depth: 0.3,
  });
  const rail = metal("#8fa9ad", 0.1);
  const [low, floor, decks] = [16.4, 4.9, 6];
  const top = low + floor * decks;
  m.solid(ring(12.4), -2, 7, tan, tan);
  // Drum of upright fins over the entrance.
  m.solid(ring(13.9), 7, low, inside, black);
  m.tower(
    [
      { y: 6.6, p: ring(12) },
      { y: 6.7, p: ring(15.2) },
      { y: 7.3, p: ring(15.2) },
    ],
    soffit,
    null,
  );
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    m.box(
      [Math.cos(a) * 14.8, 7.2, Math.sin(a) * 14.8],
      [0.55, low - 7.4, 0.14],
      fin,
      -a,
    );
  }
  // Rooms set back behind six decks with black edges and glass rails.
  m.solid(ring(12.6), low, top, inside, black);
  for (let k = 0; k < decks; k++) {
    const y = low + floor * k;
    const r = 17.9 - k * 0.12;
    m.tower(
      [
        { y: y - 0.9, p: ring(13.4) },
        { y: y - 0.35, p: ring(r - 0.25) },
        { y: y - 0.3, p: ring(r) },
        { y: y + 1.05, p: ring(r) },
        { y: y + 1.06, p: ring(r - 0.3) },
        { y: y + 0.3, p: ring(r - 0.32) },
      ],
      black,
      null,
    );
    m.plate({ y: y + 0.3, p: ring(r - 0.3) }, paint("#8f8579", 0.35));
    m.tower(
      [
        { y: y + 1.05, p: ring(r - 0.1) },
        { y: y + 1.75, p: ring(r - 0.05) },
      ],
      rail,
      null,
    );
    m.fine = true;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      m.box(
        [Math.cos(a) * 15.6, y - 0.72, Math.sin(a) * 15.6],
        [0.3, 0.06, 0.3],
        lamp("#ffe0b0", 1),
      );
    }
    m.fine = false;
  }
  // Crown: slats over glass, open to the sky under a ring at the top.
  m.solid(ring(13.1), top - 0.4, top + 4.4, inside, black);
  for (let i = 0; i < 80; i++) {
    const a = (i / 80) * Math.PI * 2;
    m.box(
      [Math.cos(a) * 13.7, top + 0.4, Math.sin(a) * 13.7],
      [0.5, 7.6, 0.12],
      fin,
      -a,
    );
  }
  for (const y of [top + 4.4, top + 6.6])
    m.tower(
      [
        { y, p: ring(13.3) },
        { y: y + 0.01, p: ring(13.9) },
        { y: y + 0.35, p: ring(13.9) },
        { y: y + 0.36, p: ring(13.3) },
      ],
      fin,
      null,
    );
  // Shaft on the south-east side: black glass in a white grid, then stone.
  const grid = facade("#c3c9c9", "#1c2a33", {
    pane: 1.75,
    storey: 1.75,
    band: 0.07,
    pier: 0.07,
    depth: 0.05,
  });
  m.at(0, 0, 0, -Math.PI / 4, () => {
    m.box([11.4, -2, 0], [9, top + 10.5, 25], grid);
    m.box([19, -2, 0], [6.4, top + 8.6, 25.6], tan);
    m.box([21.4, -2, 0], [2.4, top + 6, 20], tan);
    for (const s of [-1, 1])
      for (const x of [20.6, 21.6])
        m.box([x, 9, s * 12.82], [0.35, top - 6, 0.1], paint("#4a3a26"));
    m.box([16, 0, 0], [10, 6.4, 20], paint("#c9a87c", 0.6));
    // Glass box in a white rim that juts out over the promenade.
    m.box([26.4, 6.8, 5], [9, 4.6, 11], inside);
    for (const y of [6.3, 11.4])
      m.box([26.6, y, 5], [9.6, 0.5, 11.6], paint("#e2e2dc", 0.5));
    for (const z of [0.6, 9.4]) m.box([29, -1, z], [1, 7.4, 1], tan);
  });
  // Dark glazed bridge across the walk to the mall, with a white rim.
  const to: Point = [-13628, 13358.5];
  const [dx, dz] = [to[0] - PIER_7[0], to[1] - PIER_7[1]];
  const far = Math.hypot(dx, dz) + 1.2;
  const turn = Math.atan2(-dz, dx);
  m.at(0, 0, 0, turn, () => {
    const [x0, x1] = [13, far];
    const w = x1 - x0;
    const c = (x0 + x1) / 2;
    m.box([c, 6.1, 0], [w, 0.75, 5.6], black);
    m.box(
      [c, 6.85, 0],
      [w, 3.7, 5],
      facade("#22303a", "#4f6b78", {
        pane: 2.9,
        storey: 3.7,
        band: 0.12,
        pier: 0.05,
        depth: 0.12,
      }),
    );
    m.box([c, 10.55, 0], [w, 0.4, 5.5], paint("#d9d9d4", 0.4));
    // The passage is lit all evening behind the glass.
    for (const s of [-1, 1])
      m.box([c, 9.4, s * 2.53], [w - 0.6, 0.55, 0.04], lamp("#ffc56a", 0.5));
    for (let x = x0 + 3; x < x1 - 1; x += 4)
      m.box([x, 6.05, 0], [0.35, 0.06, 0.35], lamp("#ffe9c6", 1));
  });
  const group = m.build();
  // Restaurants behind the decks glow after dark.
  const glow = new Solid().finish(lit("#94602f", "#33383c"));
  for (let k = 0; k < decks; k++)
    for (let i = 0; i < 44; i++) {
      // Every few metres a dark bay, so the rooms can be told apart.
      if ((i + k) % 5 === 0) continue;
      const [a, b] = [i, i + 0.92].map((q) => (q / 44) * Math.PI * 2);
      const y = low + floor * k;
      const at = (t: number, up: number) =>
        new THREE.Vector3(Math.cos(t) * 12.68, up, Math.sin(t) * 12.68);
      glow.polygon([
        at(b, y + 1.2),
        at(a, y + 1.2),
        at(a, y + 3.6),
        at(b, y + 3.6),
      ]);
    }
  // The crown shines magenta behind its slats.
  glow.finish(lit("#a336c4", "#33383c"));
  for (let i = 0; i < 40; i++) {
    const [a, b] = [i, i + 1].map((q) => (q / 40) * Math.PI * 2);
    const at = (t: number, up: number) =>
      new THREE.Vector3(Math.cos(t) * 13.2, top + up, Math.sin(t) * 13.2);
    glow.polygon([at(b, 0.6), at(a, 0.6), at(a, 4.2), at(b, 4.2)]);
  }
  group.add(glow.build(glowSkin()));
  // The name runs up the stone shaft, towards the promenade on both sides.
  const [c, s] = [Math.SQRT1_2, Math.SQRT1_2];
  for (const side of [-1, 1])
    group.add(
      name(
        "PIER 7",
        11,
        "#6a4a2a",
        [
          [
            [18.4 * c - side * 12.95 * s, 36, 18.4 * s + side * 12.95 * c],
            side > 0 ? -Math.PI / 4 : (Math.PI * 3) / 4,
          ],
        ],
        { down: true },
      ),
    );
  return group;
}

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
  const m = new Model(700);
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
  const group = m.build();
  const bend = (r: number) => (x: number) => Math.sqrt(r * r - x * x) - r;
  const sign = (
    text: string,
    w: number,
    color: string,
    h: number,
    y: number,
    r: number,
  ) => {
    const [x, z] = round(h, r);
    group.add(
      name(text, w, color, [[[x, y, z], Math.PI - (h * Math.PI) / 180]], {
        bend: bend(r),
        reach: 1500,
      }),
    );
  };
  sign("DUBAI MARINA MALL", 30, "#1f9a94", 140, 32.7, R + 0.1);
  sign("REEL CINEMAS", 16, "#2c2a28", 82, 32.7, R + 0.1);
  sign("EMAAR", 30, "#6b4a2c", 126, 37.6, R - 1);
  return group;
}
