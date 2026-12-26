// The Kempinski at the western end of the Mall of the Emirates: a sandstone
// tower and two long wings between eight-sided corner towers, over arcades, a
// pool terrace and domed pavilions. After MOE-002, 019, 020, 043, 047, 053, 060
// and 061; the outline as mapped, the top at 82 m as surveyed there, all other
// heights solved from the photographs.
import {
  type Finish,
  facade,
  type Model,
  metal,
  paint,
  tile,
  turned,
  type Vec,
  weave,
} from "./coat";
import { sheraton } from "./emirates-hotels-sheraton";
import {
  type Arch,
  DEEP,
  domed,
  Front,
  hip,
  type Lights,
  many,
  mass,
  part,
  plot,
  sloped,
  swell,
} from "./emirates-mall-kit";
import { name } from "./jlt-kit";
import type { Point } from "./kit";

/** Metres along the hotel, towards the north-east, and across it from the
 * motorway to the back, turned into metres of the site. */
const at = (u: number, v: number): Point => [
  u * 0.8048 + v * 0.5936,
  -u * 0.5936 + v * 0.8048,
];
const TURN = Math.atan2(0.5936, 0.8048);
type Plan = readonly [number, number, number, number];
const box = (...[u0, u1, v0, v1]: Plan): Point[] => [
  at(u0, v0),
  at(u1, v0),
  at(u1, v1),
  at(u0, v1),
];
/** The four sides of such a box, each listed left to right from outside. */
const sides = (...[u0, u1, v0, v1]: Plan) => ({
  road: [at(u1, v0), at(u0, v0)] as const,
  west: [at(u0, v0), at(u0, v1)] as const,
  back: [at(u0, v1), at(u1, v1)] as const,
  east: [at(u1, v1), at(u1, v0)] as const,
});

const IVORY = "#cabfa9";
const HONEY = "#bda98c";
const CLAY = "#97836c";
const PANE = "#33404a";
const ivory = paint(IVORY, 1);
const honey = paint(HONEY, 1);
const clay = paint(CLAY, 0.8);
const TILES = paint("#96715c", 0.12);
const ROOF = paint("#b3a994");
const DARK = paint("#2e2c2b");
const STOREY = 3.45;

const grid = (wall: string, pane = 3.55, pier = 0.45, storey = STOREY) =>
  facade(wall, PANE, { pane, storey, band: 0.48, pier, depth: 0.28 });

/** Windows from floor to floor: honey below, ivory in the top storeys. */
function storeys(
  f: Front,
  y0: number,
  rows: number,
  light: number,
  { d = 0, pane = 3.55, pier = 0.45, s0 = 0, s1 = f.long } = {},
) {
  const n = Math.max(Math.round((s1 - s0) / pane), 1);
  const wide = (s1 - s0) / n;
  const y1 = y0 + (rows - light) * STOREY;
  const y2 = y0 + rows * STOREY;
  f.windows(grid(HONEY, wide, pier), s0, s1, y0, y1, d);
  if (light) f.windows(grid(IVORY, wide, pier), s0, s1, y1, y2, d);
  f.block(ivory, s0, s1, y1 - 0.3, y1 + 0.12, d + 0.3, d);
  // Flat pilasters between the windows catch the floodlight after dark.
  const half = wide * pier * 0.38;
  for (let i = 0; i <= n; i++) {
    const c = s0 + i * wide;
    const [a, b] = [Math.max(c - half, s0), Math.min(c + half, s1)];
    f.flat(honey, a, b, y0, y1 - 0.3, d + 0.07);
    if (light) f.flat(ivory, a, b, y1 + 0.12, y2, d + 0.07);
  }
  return y2;
}

/** The row of arched windows under the eaves. */
function arches(f: Front, y: number, high: number, pane = 3.55, d = 0) {
  const n = Math.max(Math.round(f.long / pane), 1);
  const w = f.long / n;
  f.flat(ivory, 0, f.long, y, y + high, d);
  for (let i = 0; i < n; i++) {
    const a: Arch = {
      mid: (i + 0.5) * w,
      half: 0.98,
      sill: y + 0.35,
      spring: y + high - 1.75,
      steps: 6,
      d: d + 0.05,
    };
    f.pane(paint("#38434b", 0.35), a);
    f.hood(ivory, a, 0.24, 0.16);
  }
}

const cornice = (f: Front, y: number, d = 0, out = 0.75) => {
  f.block(ivory, -0.4, f.long + 0.4, y - 0.95, y - 0.5, d + out * 0.55, d);
  f.block(ivory, -0.7, f.long + 0.7, y - 0.5, y, d + out, d);
};

/** Low hipped roof of clay tiles with a flat top. */
function roof(m: Model, ring: Point[], y: number, rise: number, to: number) {
  const top = hip(m, ring, y, rise, TILES, { out: 0.9, to });
  m.plate({ y: y + rise, p: top }, ROOF);
}

function wing(
  m: Model,
  [u0, u1, v0, v1]: [number, number, number, number],
  ends: { west?: boolean; east?: boolean } = {},
) {
  const s = sides(u0, u1, v0, v1);
  const top = 49.8;
  for (const [a, b] of [
    s.road,
    s.back,
    ...(ends.west ? [s.west] : []),
    ...(ends.east ? [s.east] : []),
  ]) {
    const f = new Front(m, a, b);
    f.flat(clay, 0, f.long, DEEP, 14.4);
    const y = storeys(f, 14.4, 9, 2);
    arches(f, y, 3.3);
    cornice(f, top);
    f.done();
  }
  // The roof slopes up from the eaves to a flat middle.
  const ring = box(u0, u1, v0, v1);
  const low = swell(ring, 0.8);
  const high = swell(ring, -4.6);
  sloped(m, low, top, high, top + 2.3, TILES);
  m.plate({ y: top + 2.3, p: high }, ROOF);
}

/** An open lantern of eight piers under a pointed roof. */
function lantern(
  m: Model,
  c: Point,
  r: number,
  y0: number,
  y1: number,
  rise: number,
  glow: string,
  lights: Lights,
) {
  const turn = TURN;
  const ring = many(c, r, 8, -turn);
  m.solid(ring, y0, y0 + 0.9, ivory, ROOF);
  for (const [x, z] of ring)
    m.box(
      [c[0] + (x - c[0]) * 0.9, y0 + 0.9, c[1] + (z - c[1]) * 0.9],
      [r * 0.24, y1 - y0 - 1.9, r * 0.24],
      ivory,
      Math.atan2(x - c[0], z - c[1]),
    );
  m.solid(swell(ring, 0.15), y1 - 1.2, y1, ivory, ivory);
  hip(m, ring, y1, rise, TILES, { out: 0.6 });
  // Its core is dark by day and coloured light at night.
  const core = many(c, r * 0.42, 8, -turn);
  core.forEach((a, i) => {
    const b = core[(i + 1) % 8];
    lights.wall(b, a, y0 + 0.9, y1 - 1.2, glow, "#51483f");
  });
}

/** Eight-sided corner tower at either end of the hotel. */
function corner(m: Model, lights: Lights, u: number, v: number) {
  const [half, cut] = [9, 5.2];
  const e = half - cut;
  const ring = (
    [
      [-half, -e],
      [-half, e],
      [-e, half],
      [e, half],
      [half, e],
      [half, -e],
      [e, -half],
      [-e, -half],
    ] as Point[]
  ).map(([a, b]) => at(u + a, v + b));
  ring.forEach((a, i) => {
    const f = new Front(m, a, ring[(i + 1) % 8]);
    const main = i % 2 === 0;
    const o = main
      ? { pane: 7.6, pier: 0.56 }
      : { pane: f.long / 2, pier: 0.62 };
    f.flat(clay, 0, f.long, DEEP, 9.4);
    f.windows(
      facade(CLAY, PANE, {
        pane: main ? 7.6 : f.long / 2,
        storey: STOREY,
        band: 0.52,
        pier: main ? 0.62 : 0.7,
        depth: 0.25,
      }),
      0,
      f.long,
      9.4,
      19.75,
    );
    f.block(ivory, -0.2, f.long + 0.2, 19.6, 20.1, 0.3);
    storeys(f, 19.75, 7, 1, o);
    f.flat(ivory, 0, f.long, 43.9, 49);
    f.block(ivory, 0, f.long, 43.8, 44.1, 0.22);
    // Round window with a mullion.
    const r = main ? 1.15 : 0.9;
    f.quad(
      DARK,
      ...Array.from({ length: 12 }, (_, k): Vec => {
        const t = (k / 12) * Math.PI * 2;
        return [f.long / 2 + Math.cos(t) * r, 46.3 + Math.sin(t) * r, 0.06];
      }),
    );
    f.flat(ivory, f.long / 2 - 0.14, f.long / 2 + 0.14, 45, 47.6, 0.1);
    cornice(f, 49, 0, 0.6);
    f.done();
  });
  m.plate({ y: 49, p: swell(ring, 0.4) }, ROOF);
  lantern(m, at(u, v), 7.1, 49, 54, 2.5, "#d9a75a", lights);
}

/**
 * Two lanes of the drive run through the hall, between its arcade towards the motorway
 * and a row of dark fronts at this distance; whatever stands above begins on the ceiling.
 */
const INNER = -256.4;
const CEILING = 10.2;
/** Foot of one of the four walls of a block whose front stands at v0. */
function footing(f: Front, side: number, v0: number, wall: Finish, y1: number) {
  const w = v0 < INNER ? INNER - v0 + 0.06 : 0;
  f.flat(wall, 0, f.long, CEILING, y1);
  if (side === 0 && w) return;
  const [a, b] = [side === 1 ? w : 0, side === 3 ? f.long - w : f.long];
  f.flat(wall, a, b, DEEP, CEILING);
}

function tower(m: Model, lights: Lights) {
  const [u0, u1, v0, v1] = [-200, -179, -259, -204.5];
  const s = sides(u0, u1, v0, v1);
  const low = 14.4;
  const rows = 13;
  const split = 58.9;
  for (const [k, [a, b]] of [s.road, s.west, s.back, s.east].entries()) {
    const f = new Front(m, a, b);
    footing(f, k, v0, clay, low);
    storeys(f, low, rows, 8, f.long > 30 ? { pane: 3.9 } : { pane: 4.2 });
    f.flat(ivory, 0, f.long, low + rows * STOREY, split);
    f.block(ivory, -0.3, f.long + 0.3, split - 0.3, split + 0.25, 0.55);
    if (f.long > 30) {
      // Bay window hung on the long side.
      f.windows(grid(IVORY, 3.9, 0.3), 24, 31.8, 45.2, 48.65, 1.3);
      f.block(ivory, 23.8, 32, 48.6, 49.2, 1.7);
      f.block(ivory, 23.8, 32, 44.4, 45.2, 1.6);
      f.flat(ivory, 23.8, 24, 45.2, 48.65, 1.2);
    }
    f.done();
  }
  // Two set-back storeys, then a coved roof that carries the open crown.
  const front = [u0 + 0.7, u1 - 0.7, v0 + 0.7, -241.6] as Plan;
  const rear = [u0 + 0.7, u1 - 0.7, -241.6, v1 - 0.7] as Plan;
  m.plate({ y: split + 0.2, p: box(u0, u1, v0, v1) }, ROOF);
  for (const [q, y] of [
    [front, 64.8],
    [rear, 62.6],
  ] as const) {
    const w = sides(...q);
    for (const [a, b] of [w.road, w.west, w.back, w.east]) {
      const f = new Front(m, a, b);
      const n = Math.max(Math.round(f.long / 3.8), 1);
      f.windows(
        facade(IVORY, PANE, {
          pane: f.long / n,
          storey: y - split - 0.9,
          band: 0.42,
          pier: 0.5,
          depth: 0.25,
        }),
        0,
        f.long,
        split,
        y - 0.9,
      );
      f.flat(ivory, 0, f.long, y - 0.9, y);
      f.block(ivory, -0.3, f.long + 0.3, y - 0.45, y, 0.5);
      f.done();
    }
    m.plate({ y, p: box(...q) }, ROOF);
  }
  const c = at(-189.5, -249.6);
  const foot = box(-198.4, -180.6, -257.4, -242.4);
  const wide = (k: number) =>
    foot.flatMap((p, i): Point[] => {
      const [a, b] = [foot[(i + 3) % 4], foot[(i + 1) % 4]];
      const to = (q: Point): Point => [
        p[0] + (q[0] - p[0]) * k,
        p[1] + (q[1] - p[1]) * k,
      ];
      return [to(a), to(b)];
    });
  m.tower(
    [
      { y: 64.8, p: wide(0.04) },
      { y: 66.6, p: wide(0.1).map((p) => pull(p, c, 0.97)) },
      { y: 68, p: wide(0.2).map((p) => pull(p, c, 0.88)) },
      { y: 68.8, p: wide(0.29).map((p) => pull(p, c, 0.8)) },
    ],
    ivory,
    ROOF,
  );
  lantern(m, c, 7, 68.8, 75.6, 3.6, "#6b63ff", lights);
  turned(
    m,
    [c[0], 79, c[1]],
    [
      [0.35, 0],
      [0.12, 1.4],
      [0.02, 3],
    ],
    metal("#d9d3c4", 0.4),
    8,
  );
  // Smaller cupola on the rear half.
  const [x, z] = at(-193, -233.6);
  cupola(m, [x, z], 62.6, 4.2, 9);
}

const pull = (p: Point, c: Point, k: number): Point => [
  c[0] + (p[0] - c[0]) * k,
  c[1] + (p[1] - c[1]) * k,
];

/** Little temple with arches on eight sides and a tiled cone. */
function cupola(m: Model, c: Point, y: number, r: number, high: number) {
  const ring = many(c, r, 8, -TURN);
  ring.forEach((a, i) => {
    const f = new Front(m, ring[(i + 1) % 8], a);
    f.arch(ivory, [0, f.long, y, y + high - 1], {
      half: f.long * 0.3,
      sill: y + 1.2,
      spring: y + high - 3.4,
      steps: 6,
      depth: 0.5,
    });
    f.block(ivory, -0.2, f.long + 0.2, y + high - 1.3, y + high - 0.9, 0.4);
    f.done();
  });
  m.solid(many(c, r * 0.4, 8, -TURN), y, y + high - 1, DARK, DARK);
  hip(m, ring, y + high - 0.95, 2.2, TILES, { out: 0.55 });
}

/** Balustrade: a rail on turned posts. */
function balustrade(m: Model, f: Front, y: number, d = 0) {
  f.block(ivory, 0, f.long, y, y + 0.2, d + 0.1, d - 0.2);
  f.block(ivory, 0, f.long, y + 0.95, y + 1.15, d + 0.1, d - 0.2);
  f.done();
  m.fine = true;
  const n = Math.round(f.long / 0.42);
  for (let i = 0; i <= n; i++) {
    const s = (f.long * i) / n;
    f.flat(ivory, s - 0.09, s + 0.09, y + 0.2, y + 0.95, d);
  }
  f.done();
  m.fine = false;
}

/** The arcades, forecourt gates, terrace and pavilions at the foot. */
function base(m: Model, lights: Lights) {
  const top = 13;
  const deck = paint("#c8b391", 0.1);
  // Two storeys high arcade towards the motorway, gilded fans in its arches.
  const hall = [-212, -136, -268.15, -222] as Plan;
  m.plate({ y: top, p: box(...hall) }, deck);
  const w = sides(...hall);
  // Its bays: even ones in front, at the ends a wide one for the drive, whose inner edge
  // stands a little before the dark fronts.
  for (const [from, to, bays] of [
    [...w.road, null],
    [at(-212, -268.15), at(-212, -250), [0, 12.75, 18.15]],
    [at(-136, -251), at(-136, -268.15), [0, 4.4, 17.15]],
  ] as const) {
    const f = new Front(m, from, to);
    const back = new Front(m, to, from);
    const n = Math.round(f.long / 7);
    const cuts =
      bays ?? Array.from({ length: n + 1 }, (_, i) => (i * f.long) / n);
    for (const [i, s] of cuts.slice(0, -1).entries()) {
      const e = cuts[i + 1];
      const half = (e - s) / 2 - 1.05;
      const a: Arch = {
        half,
        spring: 6.4,
        tall: Math.min(half, 3.4),
        depth: 1.2,
        steps: 10,
      };
      f.arch(honey, [s, e, DEEP, 11.4], a);
      f.pane(weave("#e8c27a", "#5b4630", 0.95, 0.75), {
        ...a,
        mid: (s + e) / 2,
        sill: 5.9,
        d: -0.9,
      });
      f.block(clay, s - 0.2, s + 1.2, DEEP, 1.6, 0.25);
      f.block(ivory, s - 0.1, s + 1.1, 5.7, 6.3, 0.2);
      if (half < 2) {
        // Beside the wide one there are only doors.
        const [p, q] = [f.at(s, 0, -1.24), f.at(e, 0, -1.24)];
        lights.wall([p[0], p[2]], [q[0], q[2]], DEEP, 10, "#c98a3c", "#4b3826");
        continue;
      }
      // A beam below the fan, and the same arch from inside.
      f.block(ivory, s + 1.05, e - 1.05, 5.62, 5.92, -0.72, -1.08);
      const [p, q] = [f.long - e + 1.05, f.long - s - 1.05];
      back.flat(ivory, p, q, 5.62, 5.92, 1.08);
      back.arch(honey, [f.long - e, f.long - s, DEEP, CEILING], {
        ...a,
        depth: 0.02,
        d: 1.2,
      });
    }
    f.block(ivory, 0, f.long, 11.4, 12, 0.35);
    f.flat(honey, 0, f.long, 12, top);
    if (!bays) {
      const d = INNER - hall[2];
      const [a, b] = [f.at(0, 0, -d), f.at(f.long, 0, -d)];
      lights.wall(
        [a[0], a[2]],
        [b[0], b[2]],
        DEEP,
        CEILING,
        "#c98a3c",
        "#4b3826",
      );
      f.quad(
        paint("#cdb48c", 0.5),
        [0, CEILING, -d],
        [f.long, CEILING, -d],
        [f.long, CEILING, -1.1],
        [0, CEILING, -1.1],
      );
    }
    back.done();
    balustrade(m, f, top);
  }
  mass(m, box(-136, -95, -251, -222), DEEP, 11.6, honey, deck, { trim: ivory });
  // Gate over the drive in front of the lobby, back from the lane beside it.
  const g = sides(-229.5, -212, -256.3, -250);
  for (const [from, to] of [g.road, g.west, g.east]) {
    const f = new Front(m, from, to);
    f.arch(honey, [0, f.long, DEEP, 9.6], {
      half: f.long / 2 - 1.5,
      spring: Math.max(9 - (f.long / 2 - 1.5) - 0.7, 2.4),
      tall: Math.min(f.long / 2 - 1.5, 5.6),
      depth: 1.2,
      steps: 12,
    });
    f.block(ivory, 0, f.long, 9.6, 10.1, 0.3);
    balustrade(m, f, 10.1);
  }
  m.plate({ y: 10.1, p: box(-229.5, -212, -256.3, -250) }, deck);
  // Terrace with the two pools between the wing and the pavilions.
  const terrace = box(-258, -212, -250, -222.5);
  mass(m, terrace, DEEP, 13, clay, deck, { edge: 0.05, trim: ivory });
  const f = new Front(m, at(-212, -250), at(-242, -250));
  for (let i = 0; i < 4; i++)
    f.pane(DARK, {
      mid: 4 + i * 7.2,
      half: 2.3,
      sill: DEEP,
      spring: 4.6,
      d: 0.06,
    });
  f.done();
  balustrade(m, f, 13);
  const water = tile("#3f8a92", 0.5);
  for (const q of [
    [-249, -231, -245, -236.5],
    [-228, -215, -244, -230],
  ] as Plan[]) {
    m.solid(box(...q), 12.9, 13.32, ivory, ivory);
    const [a, b, c, d] = q;
    m.plate({ y: 13.36, p: box(a + 0.5, b - 0.5, c + 0.5, d - 0.5) }, water);
  }
  m.solid(box(-231, -228.4, -243, -237), 13, 16, clay, clay);
  roof(m, box(-232, -227.6, -244, -236), 16, 1.3, 0.1);
  mass(m, box(-216, -201, -245, -232), 12.9, 18.2, clay, TILES);
  // Lodge with an arcaded upper floor beside the western tower.
  const l = [-274, -258.4, -246.6, -221] as Plan;
  mass(m, box(...l), DEEP, 13.2, clay, ROOF);
  const lodge = sides(...l);
  const lf = new Front(m, ...lodge.west);
  for (let s = 1.6; s < lf.long - 1; s += 2.55) {
    const a: Arch = {
      mid: s,
      half: 0.85,
      sill: 8.6,
      spring: 11,
      d: 0.06,
      steps: 6,
    };
    lf.pane(DARK, a);
    lf.hood(ivory, a, 0.26, 0.16);
  }
  lf.block(ivory, 0, lf.long, 7.4, 7.8, 0.9);
  balustrade(m, lf, 7.5, 0.9);
  roof(m, box(...l), 13.2, 3, 0.28);
  rotunda(m, lights, at(-251, -250.6));
  // Belvedere with a small dome at the edge of the terrace.
  const c = at(-243, -231);
  cupolaOf(m, c, 13);
  // Clay wall that winds up to the forecourt.
  const wall = (
    r: number,
    y0: number,
    y1: number,
    from: number,
    to: number,
  ) => {
    const [x, z] = at(-251, -250.6);
    const n = 16;
    const p = Array.from({ length: n + 1 }, (_, i): Point => {
      const a = from + ((to - from) * i) / n;
      return [x + Math.cos(a) * r, z + Math.sin(a) * r];
    });
    const high = (u: number) => y0 + (y1 - y0) * u;
    for (const k of [0, -0.35])
      m.sheet(
        n,
        1,
        (u, v) => {
          const q = p[Math.round(u * n)];
          const e = 1 + k / r;
          return [x + (q[0] - x) * e, v ? high(u) : DEEP, z + (q[1] - z) * e];
        },
        clay,
      );
    m.sheet(
      n,
      1,
      (u, v) => {
        const q = p[Math.round(u * n)];
        const e = 1 - (v * 0.35) / r;
        return [x + (q[0] - x) * e, high(u), z + (q[1] - z) * e];
      },
      ivory,
    );
  };
  // The drive to the rotunda passes through a gap in it.
  wall(13.4, 1.2, 1.7, Math.PI * 0.62, 2.35);
  wall(13.4, 2.3, 4.4, 2.83, Math.PI * 1.45);
}

/** The round pavilion with the painted dome over the drive. */
function rotunda(m: Model, lights: Lights, c: Point) {
  const [x, z] = c;
  const lower = many(c, 7.2, 16);
  m.solid(lower, DEEP, 9.2, clay, ROOF);
  m.solid(many(c, 6.9, 16), 9.2, 16.6, honey, ROOF);
  lower.forEach((a, i) => {
    if (i % 2) return;
    const f = new Front(m, lower[(i + 1) % 16], a);
    for (const [y, s] of [
      [1.2, 5.2],
      [9.6, 13.2],
    ]) {
      const q: Arch = {
        mid: f.long / 2,
        half: 1.05,
        sill: y + 0.4,
        spring: s,
        d: 0.06,
        steps: 6,
      };
      f.pane(DARK, q);
      f.hood(ivory, q, 0.3, 0.14);
    }
    f.done();
  });
  for (const [y, r] of [
    [9, 8.6],
    [16.4, 8.1],
  ])
    turned(
      m,
      [x, y, z],
      [
        [r - 1.4, -0.7],
        [r, -0.2],
        [r, 0.7],
        [r - 0.3, 0.7],
        [r - 0.3, 0],
        [r - 2, 0],
      ],
      ivory,
      28,
    );
  const ring = many(c, 5.3, 8);
  for (const [a, b] of ring) {
    m.bar(
      [
        [a, 16.4, b],
        [a, 20.6, b],
      ],
      0.5,
      ivory,
      8,
    );
    // Scrolls lean against the columns.
    const [p, q] = [x + (a - x) * 1.42, z + (b - z) * 1.42];
    m.box([p, 16.4, q], [0.8, 1.2, 0.8], ivory, Math.atan2(a - x, b - z));
    m.bar(
      [
        [p, 17.6, q],
        [(a + p) / 2, 18.6, (b + q) / 2],
        [a, 20.2, b],
      ],
      0.26,
      ivory,
      5,
    );
  }
  turned(
    m,
    [x, 20.2, z],
    [
      [4.6, 0],
      [6.2, 0.1],
      [6.4, 1],
      [5.4, 1.1],
      [5.4, 3.5],
      [6.1, 3.7],
      [6.1, 4.3],
      [5.6, 4.4],
    ],
    ivory,
    24,
  );
  const drum = many(c, 5.45, 12);
  drum.forEach((a, i) => {
    const b = drum[(i + 1) % 12];
    const s = 0.3;
    const cut = (k: number): Point => [
      a[0] + (b[0] - a[0]) * k,
      a[1] + (b[1] - a[1]) * k,
    ];
    lights.wall(cut(1 - s), cut(s), 21.6, 23.6, "#caa25c", "#3a3631");
  });
  // Bands of pale, teal and red tiles on the dome.
  const dome = (from: number, to: number): Point[] =>
    Array.from({ length: 4 }, (_, i): Point => {
      const t = ((from + ((to - from) * i) / 3) * Math.PI) / 2;
      return [Math.max(5.7 * Math.cos(t), 0.01), 5.4 * Math.sin(t)];
    });
  for (const [a, b, hex] of [
    [0, 0.12, "#7da3a4"],
    [0.12, 0.24, "#e7e1d0"],
    [0.24, 0.34, "#b0826f"],
    [0.34, 0.86, "#e2dcc9"],
    [0.86, 1, "#c9ba95"],
  ] as [number, number, string][])
    turned(m, [x, 24.6, z], dome(a, b), tile(hex, 0.8), 24);
  turned(
    m,
    [x, 29.7, z],
    [
      [1.2, 0],
      [1.1, 1.4],
      [0.9, 2],
      [0.02, 2.6],
    ],
    ivory,
    10,
  );
}

function cupolaOf(m: Model, c: Point, y: number) {
  const ring = many(c, 3.6, 8, -TURN);
  m.solid(ring, y, y + 1.2, honey, ivory);
  const p = many(c, 3.3, 8, -TURN);
  p.forEach((a, i) => {
    const f = new Front(m, p[(i + 1) % 8], a);
    f.arch(honey, [0, f.long, y + 1.2, y + 6], {
      half: f.long * 0.32,
      sill: y + 1.8,
      spring: y + 4.4,
      depth: 0.4,
      steps: 6,
    });
    f.block(ivory, -0.2, f.long + 0.2, y + 5.8, y + 6.2, 0.35);
    f.done();
  });
  m.solid(plot(c, 3.6, 3.6, TURN), y + 6, y + 9.6, honey, ivory);
  for (let i = 0; i < 4; i++) {
    const q = plot(c, 3.6, 3.6, TURN);
    const f = new Front(m, q[(i + 1) % 4], q[i]);
    f.pane(DARK, {
      mid: 1.8,
      half: 0.9,
      sill: y + 6.6,
      spring: y + 8,
      d: 0.05,
      steps: 6,
    });
    f.done();
  }
  domed(m, [c[0], y + 9.6, c[1]], 1.9, 1.6, tile("#dcd6c4", 0.6), null, {
    sides: 14,
  });
}

const AT: Point = at(-190, -232);
const kempinski = part(
  "Kempinski Hotel Mall of the Emirates",
  AT,
  3.6,
  650,
  (m, lights, drop) => {
    wing(m, [-256, -199, -223.5, -206]);
    wing(m, [-180, -144, -226.5, -206.6]);
    wing(m, [-144.5, -111, -221, -206]);
    corner(m, lights, -264.4, -215);
    corner(m, lights, -104, -217.4);
    tower(m, lights);
    const [x, z] = at(-147.6, -222.4);
    cupola(m, [x, z], 49.6, 4.1, 8.6);
    // Lower blocks on both sides of the tower's foot.
    for (const [q, h, rows] of [
      [[-211.6, -199.5, -266.6, -250.6], 31.4, 5],
      [[-179.6, -164, -266.6, -250.6], 28, 4],
      [[-179.6, -168, -250.7, -226], 38, 7],
    ] as [[number, number, number, number], number, number][]) {
      const s = sides(...q);
      for (const [k, [a, b]] of [s.road, s.west, s.back, s.east].entries()) {
        const f = new Front(m, a, b);
        footing(f, k, q[2], honey, 13.2);
        const y = storeys(f, 13.2, rows, 0, { pane: 3.8 });
        f.flat(honey, 0, f.long, y, h);
        cornice(f, h, 0, 0.6);
        f.done();
        balustrade(m, f, h);
      }
      m.plate({ y: h, p: box(...q) }, ROOF);
    }
    base(m, lights);
    // Plant on the roofs.
    for (const [u, v, w] of [
      [-240, -214.6, 6],
      [-218, -214.6, 8],
      [-160, -216, 7],
      [-128, -213.5, 6],
      [-189, -214, 8],
    ]) {
      const [a, b] = at(u, v);
      const y = u === -189 ? 62.6 : 52.1;
      m.box([a, y, b], [w, 2, 4], metal("#a9adad"), TURN);
    }
    const word = (
      text: string,
      wide: number,
      f: Front,
      s: number,
      y: number,
      d: number,
      reach = 1500,
    ) => {
      const [a, b, c] = f.at(s, y, d);
      return name(
        text,
        wide,
        "#efeade",
        [[[a - AT[0], b + drop, c - AT[1]], f.turn]],
        { reach },
      );
    };
    const hall = new Front(m, at(-136, -268.15), at(-212, -268.15));
    const e = sides(-271, -257.8, -222, -208);
    const end = new Front(m, ...e.west);
    return [
      word("KEMPINSKI", 6.6, end, 7, 53.4, 0.75),
      word("Kempinski", 7, hall, 38, 14.4, 0.3, 500),
    ];
  },
);
export const HOTELS = [kempinski, sheraton];
