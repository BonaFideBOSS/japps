// Marina Promenade: three pairs of towers that mirror each other on both sides
// of a cascade, with rows of houses over shops along the water.
import {
  type Finish,
  facade,
  louvres,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import {
  type Bay,
  blank,
  boxOf,
  decks,
  facingOut,
  mirrored,
  type Place,
  RAIL,
  type Slab,
  sheer,
  shopGlass,
  type Tower,
  type Walls,
  windows,
} from "./marina-west-kit";
import { PLANS } from "./marina-west-plans";

const TAN = "#c6b49b";
const BLUE = "#1b4c7c";
const tan = paint(TAN, 0.16);
const pale = paint("#d8d2c4", 0.16);
const crown = louvres("#4b4a49", 6, 0.35, 0.1);
const lid = paint("#8d877d");
/** Grey veined stone with tall dark glass between, round the lobbies. */
const veined = facade("#77716b", "#22333f", {
  pane: 2.9,
  storey: 4.5,
  band: 0.09,
  pier: 0.3,
  depth: 0.35,
});
const thin = metal("#c4d0d6", 0.4);

const plain = blank(TAN);
/** Flat blue glass over many floors. */
const glass = sheer("#1a3a5c", BLUE, 1.5);
/** The strips with a white grid. */
const grid = windows("#a9b8c2", "#235682", 1.5, 0.09, 0.09, 0.1);
/** One window in each floor of a stone pier. */
const holes = windows(TAN, "#20405e", 2.6, 0.42, 0.46, 0.35);
/** Doors behind a balcony. */
const doors = windows(TAN, "#1d3446", 3, 0.14, 0.12, 0.8);

const balcony = (out = 1.5, free: Point = [0.2, 0.2], more = {}): Slab => ({
  out,
  free,
  edge: pale,
  rail: metal("#64757d"),
  ...more,
});
const bal = (w: number, out?: number, free?: Point, more = {}): Bay => ({
  w,
  look: doors,
  slab: balcony(out, free, more),
});

/** Interlaced arches in white lines over the glass that rises past the roof. */
function lattice(m: Model, x0: number, x1: number, y0: number, y1: number) {
  const n = Math.max(Math.round((x1 - x0) / 2.6), 2);
  const step = (x1 - x0) / n;
  const f = new Faces();
  const line = (points: Point[]) => {
    for (let i = 0; i + 1 < points.length; i++) {
      const [a, b] = [points[i], points[i + 1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [u, v] = [(-(b[1] - a[1]) / l) * 0.09, ((b[0] - a[0]) / l) * 0.09];
      const at = (p: Point, s: number): Vec => [p[0] + u * s, p[1] + v * s, 0];
      f.quad(at(a, -1), at(b, -1), at(b, 1), at(a, 1));
    }
  };
  for (let i = -1; i <= n; i++)
    for (const s of [-1, 1]) {
      // Each arch leans over two bays and is cut at the edges of the glass.
      const points: Point[] = [];
      for (let k = 0; k <= 8; k++) {
        const t = (k / 8) * (Math.PI / 2);
        const from = s > 0 ? x0 + i * step : x0 + (i + 1) * step;
        const x = from + s * (1 - Math.cos(t)) * step * 2;
        if (x >= x0 - 0.01 && x <= x1 + 0.01)
          points.push([x, y0 + Math.sin(t) * (y1 - y0)]);
      }
      line(points);
    }
  line([
    [x0, y0],
    [x0, y1],
  ]);
  line([
    [x1, y0],
    [x1, y1],
  ]);
  line([
    [x0, y1 - 0.1],
    [x1, y1 - 0.1],
  ]);
  m.at(0, 0, 0.12, 0, () => f.into(m, thin));
}

/** The base of a tower: stone with two rows of arched windows over a porch. */
function arches(t: Tower, k: number, y1: number, along = 0, wide?: number) {
  t.on(k, (m, all) => {
    const w = wide ?? all;
    const n = Math.max(Math.round(w / 4.4), 2);
    const x = along - w / 2;
    const step = w / n;
    const dark = facade("#8a8578", "#27343d", {
      pane: step / 4,
      storey: 3.2,
      band: 0.03,
      pier: 0.08,
      depth: 0.1,
    });
    const f = new Faces();
    const holesOf = (
      y0: number,
      top: number,
      half: number,
      round: boolean,
      z: number,
    ) => {
      for (let i = 0; i < n; i++) {
        const c = x + (i + 0.5) * step;
        const spring = round ? top - half * 0.8 : top;
        const p: Point[] = [
          [c - half, y0],
          [c + half, y0],
        ];
        for (let j = 0; j <= 6; j++) {
          const a = (j / 6) * Math.PI;
          p.push(
            round
              ? [c + Math.cos(a) * half, spring + Math.sin(a) * half * 0.8]
              : [c + (1 - (j / 6) * 2) * half, top],
          );
        }
        for (let j = 1; j + 1 < p.length; j++)
          f.quad(
            [p[0][0], p[0][1], z],
            [p[j][0], p[j][1], z],
            [p[j + 1][0], p[j + 1][1], z],
            [p[j + 1][0], p[j + 1][1], z],
          );
      }
    };
    holesOf(0.2, 5.4, step * 0.36, false, 0.05);
    holesOf(6.3, 8.9, step * 0.33, false, 0.05);
    holesOf(9.7, y1 - 0.9, step * 0.33, true, 0.05);
    f.into(m, dark);
  });
}

/** Paloma, and in the mirror Delphine: a wide blue bay towards the water. */
function bayTower(
  place: Place,
  ring: Point[],
  heading: number,
  floors: number,
  s: 1 | -1,
) {
  const t = place.tower(ring, heading);
  const F = 3.45;
  const base = 12.4;
  const top = base + floors * F;
  const { w, d } = t;
  const walls: Walls = {
    front: [
      bal(4.6, 1.3, [-1.1, 0]),
      { w: w - 14, look: glass, out: 0.9 },
      bal(6.6, 1.3, [0, 0.1]),
      { w: 2.8, look: holes },
    ],
    right: [
      { w: 2.4, look: plain },
      { w: 3, look: holes },
      { w: 3, look: holes },
      { w: 3.4, look: grid, out: 0.35 },
      { w: 1.2, look: plain },
      bal(2.8, 1.3),
      { w: 3, look: holes },
      { w: d - 18.8, look: glass, out: 0.4 },
    ],
    back: [
      { w: 6, look: glass, out: 0.4 },
      { w: 3, look: holes },
      bal(3, 1.3),
      { w: w - 21, look: holes },
      bal(3, 1.3),
      { w: 3, look: holes },
      { w: 3, look: holes },
    ],
    left: [
      { w: 3, look: holes },
      bal(3, 1.3),
      { w: d - 13.5, look: glass, out: 0.4 },
      { w: 3, look: holes },
      bal(4.5, 1.3, [0, -1.1]),
    ],
  };
  t.draw((m) => {
    t.walls(s > 0 ? walls : mirrored(walls), base - 0.4, top, F, tan);
    // Two floors set back behind a white ledge, then the box of louvres.
    const x = (a: number, b: number): Point => (s > 0 ? [a, b] : [-b, -a]);
    const ledge = boxOf(-w / 2 - 0.9, w / 2 + 0.9, -d / 2, d / 2 + 1.6);
    m.solid(ledge, top, top + 0.7, pale, pale);
    const up = facade(TAN, "#24465f", {
      pane: 2.2,
      storey: 3.4,
      band: 0.32,
      pier: 0.4,
      depth: 0.4,
    });
    m.solid(
      boxOf(-w / 2 + 0.8, w / 2 - 0.6, -d / 2 + 0.6, d / 2 - 0.4),
      top + 0.7,
      top + 7.5,
      up,
      lid,
    );
    m.solid(
      boxOf(-w / 2 - 0.2, w / 2 + 0.3, -d / 2, d / 2 + 0.9),
      top + 3.9,
      top + 4.4,
      pale,
      pale,
    );
    const [a, b] = x(-w / 2 + 0.6, w / 2 - 8);
    m.solid(
      boxOf(a, b, -d / 2 + 3, d / 2 + 0.6),
      top + 7.5,
      top + 14,
      crown,
      lid,
    );
    const [a2, b2] = x(w / 2 - 8, w / 2 - 0.4);
    m.solid(
      boxOf(a2, b2, -d / 2 + 2, d / 2 - 1),
      top + 7.5,
      top + 13,
      tan,
      lid,
    );
    // The glass corner that passes the roof.
    const [a3, b3] = x(w / 2 - 5.6, w / 2 + 0.45);
    const fin = facade("#1a3a5c", BLUE, {
      pane: 1.5,
      storey: F,
      band: 0.1,
      pier: 0.05,
      depth: 0.08,
    });
    m.solid(
      boxOf(a3, b3, -d / 2 - 0.45, -d / 2 + 5.4),
      top - 2,
      top + 15.5,
      fin,
      lid,
    );
    m.fine = true;
    m.at((a3 + b3) / 2, 0, -d / 2 - 0.45, Math.PI, () =>
      lattice(m, -3, 3, top + 7, top + 15.4),
    );
    m.at(s * (w / 2 + 0.45), 0, -d / 2 + 2.5, (s * Math.PI) / 2, () =>
      lattice(m, -2.9, 2.9, top + 7, top + 15.4),
    );
    m.fine = false;
    // Base: stone in front of the shaft, arched windows.
    m.solid(
      boxOf(-w / 2 - 0.5, w / 2 + 0.3, -d / 2 - 0.3, d / 2 + 1.4),
      -2.5,
      base,
      tan,
      lid,
    );
    m.fine = true;
    m.at(0, 0, 1.4, 0, () => arches(t, 0, base, 0, w - 2));
    m.at(0, 0, -0.3, 0, () => arches(t, 2, base, 0, w - 4));
    m.at(0.3, 0, 0, 0, () => arches(t, 1, base, 0, d - 4));
    m.at(-0.5, 0, 0, 0, () => arches(t, 3, base, 0, d - 4));
    m.fine = false;
  });
  t.sign("EMAAR", 3.6, 0, s * -3.7, top + 10.8, 0.75);
  return t;
}

/** Attessa, and in the mirror Shemara: a glass strip between stone piers. */
function shaftTower(
  place: Place,
  ring: Point[],
  heading: number,
  floors: number,
  s: 1 | -1,
) {
  const t = place.tower(ring, heading);
  const F = 3.4;
  const base = 12.4;
  const top = base + floors * F;
  const { w, d } = t;
  const walls: Walls = {
    front: [
      bal(3.4, 1.4, [-1, 0]),
      { w: 3, look: glass, out: 0.4 },
      { w: 1.7, look: plain, out: 1.5 },
      { w: 5.2, look: grid, out: 1.2 },
      { w: 2.2, look: plain, out: 1.5 },
      { w: 3, look: glass, out: 0.4 },
      bal(2.8, 1.4),
      { w: w - 21.3, look: plain },
    ],
    right: [
      { w: 2, look: plain },
      { w: 5.2, look: glass, out: 0.3 },
      { w: d - 15.4, look: holes },
      bal(3, 1.3),
      { w: 5.2, look: glass, out: 0.3 },
    ],
    back: [
      { w: 4, look: glass, out: 0.5 },
      bal(3, 1.3),
      { w: w - 14, look: holes },
      bal(3, 1.3),
      { w: 4, look: holes },
    ],
    left: [
      bal(2.6, 1.3),
      { w: 4.5, look: glass, out: 0.3 },
      bal(2.6, 1.3),
      { w: d - 15.6, look: holes },
      { w: 4.5, look: glass, out: 0.3 },
      bal(1.4, 1.4, [0, -1]),
    ],
  };
  t.draw((m) => {
    t.walls(s > 0 ? walls : mirrored(walls), base - 0.4, top, F, tan);
    // Top floors: stone frames with open corners.
    const a = w / 2 - 0.3;
    const b = d / 2 - 0.3;
    const frame = facade(TAN, "#23303a", {
      pane: 6.2,
      storey: 7.4,
      band: 0.34,
      pier: 0.42,
      depth: 1.6,
    });
    m.solid(boxOf(-a, a, -b, b), top, top + 7.4, frame, lid);
    m.solid(
      boxOf(-w / 2, w / 2, -d / 2, d / 2),
      top + 6.8,
      top + 7.6,
      tan,
      lid,
    );
    // The shaft in front climbs past them.
    const strip = facade("#a9b8c2", "#235682", {
      pane: 1.75,
      storey: F,
      band: 0.09,
      pier: 0.09,
      depth: 0.1,
    });
    const c = s * -1.5;
    m.solid(
      boxOf(c - 4.5, c + 4.5, b - 7, d / 2 + 1.5),
      top - 1,
      top + 12,
      tan,
      lid,
    );
    m.solid(
      boxOf(c - 2.6, c + 2.6, b, d / 2 + 1.62),
      top - 1,
      top + 9.6,
      strip,
      lid,
    );
    m.solid(
      boxOf(c - 5, a - 2, -b + 5, b - 3),
      top + 7.6,
      top + 13.5,
      crown,
      lid,
    );
    m.solid(
      boxOf(-a + 3, c + 4, -b + 8, b - 1.5),
      top + 7.6,
      top + 12,
      crown,
      lid,
    );
    const fin = facade("#1a3a5c", BLUE, {
      pane: 1.5,
      storey: F,
      band: 0.1,
      pier: 0.05,
      depth: 0.08,
    });
    const [x0, x1] =
      s > 0 ? [w / 2 - 4.4, w / 2 + 0.5] : [-w / 2 - 0.5, -w / 2 + 4.4];
    m.solid(
      boxOf(x0, x1, -d / 2 - 0.5, -d / 2 + 5.3),
      top - 1,
      top + 16,
      fin,
      lid,
    );
    m.solid(
      boxOf(-w / 2 - 0.4, w / 2 + 0.4, -d / 2 - 0.3, d / 2 + 1.7),
      -2.5,
      base,
      veined,
      lid,
    );
    m.fine = true;
    m.at(0, 0, -0.3, 0, () => arches(t, 2, base, 0, w - 4));
    m.fine = false;
  });
  return t;
}

/** Beauport, and in the mirror Aurora: one corner is round, dark blue glass. */
function roundTower(
  place: Place,
  ring: Point[],
  heading: number,
  floors: number,
  s: 1 | -1,
  size: [number, number],
) {
  const t = place.tower(ring, heading, size);
  const F = 3.4;
  const base = 9;
  const top = base + floors * F;
  const { w, d } = t;
  const R = 8.5;
  const walls: Walls = {
    front: [
      { w: R, look: plain, y: [base, base + 0.1] },
      { w: 1.6, look: plain },
      { w: 5.6, look: grid, out: 0.5 },
      { w: 2.6, look: holes },
      { w: 2.6, look: holes },
      { w: w - R - 12.4, look: plain },
    ],
    right: [
      { w: 2.2, look: holes },
      { w: 2.4, look: holes },
      bal(2.8, 1.3),
      { w: 2.6, look: holes },
      { w: 2.6, look: holes },
      { w: d - 15.2, look: glass, out: 0.8 },
      bal(2.6, 1.3),
    ],
    back: [
      bal(2.8, 1.3),
      { w: 3.4, look: glass, out: 0.8 },
      { w: 2.8, look: holes },
      bal(2.8, 1.3),
      { w: w - 14.6, look: holes },
      bal(2.8, 1.3),
    ],
    left: [
      bal(2.8, 1.3),
      { w: 2.8, look: holes },
      { w: d - R - 5.6, look: glass, out: 0.3 },
      { w: R, look: plain, y: [base, base + 0.1] },
    ],
  };
  // The round corner at the front left, seen left to right.
  const arc = (r: number, inset = 0): Point[] =>
    Array.from({ length: 9 }, (_, i): Point => {
      const a = Math.PI - (i / 8) * (Math.PI / 2);
      return [
        s * (-w / 2 + R + Math.cos(a) * (r - inset)),
        d / 2 - R + Math.sin(a) * (r - inset),
      ];
    });
  const seen = (p: Point[]) => (s > 0 ? p : [...p].reverse());
  t.draw((m) => {
    t.walls(s > 0 ? walls : mirrored(walls), base - 0.4, top, F, tan);
    const skin = facade("#1a3a5c", BLUE, {
      pane: 1.65,
      storey: F,
      band: 0.1,
      pier: 0.05,
      depth: 0.08,
    });
    const corner = seen(arc(R));
    const l = (R * Math.PI) / 2;
    const curved = (path: Point[], y0: number, y1: number, finish: Finish) =>
      m.sheet(
        path.length - 1,
        1,
        (u, v) => {
          const [x, z] = path[Math.round(u * (path.length - 1))];
          return [x, y0 + (y1 - y0) * v, z];
        },
        finish,
        [l, y1 - y0],
      );
    curved(corner, -2.5, top + 0.4, skin);
    // White balconies on the part of the curve towards the front.
    const out = arc(R + 1.35);
    const piece: Point[] = [arc(R)[4], ...out.slice(4), arc(R)[8]];
    m.fine = true;
    decks(
      m,
      seen(piece),
      Array.from({ length: floors - 1 }, (_, i) => base + (i + 1) * F),
      balcony(),
    );
    m.fine = false;
    // Ledge, set-back floors and the round box of louvres.
    const body = (grow: number, inset: number): Point[] => [
      ...arc(R + grow, inset),
      [s * (w / 2 + grow - inset), d / 2 + grow - inset],
      [s * (w / 2 + grow - inset), -d / 2 - grow + inset],
      [s * (-w / 2 - grow + inset), -d / 2 - grow + inset],
    ];
    m.solid(body(1, 0), top, top + 0.7, pale, pale);
    m.solid(
      body(0, 0.6),
      top + 0.7,
      top + 7.4,
      facade(TAN, "#24465f", {
        pane: 2.4,
        storey: 3.4,
        band: 0.34,
        pier: 0.45,
        depth: 0.5,
      }),
      lid,
    );
    m.solid(body(0.9, 0), top + 3.8, top + 4.3, pale, pale);
    const cap: Point[] = [
      ...arc(R - 0.3),
      [s * (w / 2 - 9), d / 2 - 0.3],
      [s * (w / 2 - 9), -d / 2 + 6],
      [s * (-w / 2 + 0.3), -d / 2 + 6],
    ];
    m.solid(cap, top + 7.4, top + 14, crown, lid);
    const fin = facade("#1a3a5c", BLUE, {
      pane: 1.5,
      storey: F,
      band: 0.1,
      pier: 0.05,
      depth: 0.08,
    });
    const [x0, x1] =
      s > 0 ? [w / 2 - 5.2, w / 2 + 0.8] : [-w / 2 - 0.8, -w / 2 + 5.2];
    m.solid(
      boxOf(x0, x1, -d / 2 - 0.8, -d / 2 + 6.4),
      top - 2,
      top + 16,
      fin,
      lid,
    );
    m.fine = true;
    m.at((x0 + x1) / 2, 0, -d / 2 - 0.8, Math.PI, () =>
      lattice(m, -3, 3, top + 7, top + 15.9),
    );
    m.at((x0 + x1) / 2, 0, -d / 2 + 6.4, 0, () =>
      lattice(m, -3, 3, top + 7, top + 15.9),
    );
    m.at(s * (w / 2 + 0.8), 0, -d / 2 + 2.8, (s * Math.PI) / 2, () =>
      lattice(m, -3.6, 3.6, top + 7, top + 15.9),
    );
    m.fine = false;
    // Base of grey veined stone with tall arched doors.
    m.solid(body(0.5, 0), -2.5, base, veined, lid);
    m.fine = true;
    m.at(0, 0, -0.5, 0, () => arches(t, 2, base + 1.6, 0, w - 4));
    m.fine = false;
  });
  return t;
}

const shopfront = facade("#c9b9a0", "#4c5a5c", {
  pane: 4.6,
  storey: 6.4,
  band: 0.24,
  pier: 0.28,
  depth: 0.7,
});
const upper = facade("#d3c7b2", "#41525a", {
  pane: 2.3,
  storey: 3.5,
  band: 0.34,
  pier: 0.34,
  depth: 0.35,
});

/** A row of houses over shops: lower parts between three-storey blocks. */
function houses(place: Place, ring: Point[], front: [Point, Point]) {
  const [a, b] = front;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const e: Point = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const n: Point = [-e[1], e[0]];
  const at = (x: number, z: number): Point => [
    a[0] + e[0] * x + n[0] * z,
    a[1] + e[1] * x + n[1] * z,
  ];
  place.solid(ring, 0, 6.4, shopfront, lid);
  // Towards the water glass down to the floor between stone piers.
  const shops = Math.round(l / 5.2);
  place.wall(
    a,
    b,
    -2.5,
    6.2,
    6.1,
    Array.from(
      { length: shops * 2 + 1 },
      (_, k): Bay =>
        k % 2
          ? { w: 3.9, look: shopGlass, y: [0, 5.6] }
          : { w: 1.2, look: blank("#c9b9a0"), out: 0.35 },
    ),
    tan,
    0.1,
  );
  place.rim(ring, 6.1, 7, 0.35, tan);
  const deep = 15;
  const part = (x0: number, x1: number, z0: number, y1: number) => {
    const p = [at(x0, -deep), at(x1, -deep), at(x1, z0), at(x0, z0)];
    place.solid(p, 6.3, y1, upper, lid);
    place.rim(p, y1 - 0.5, y1 + 0.35, 0.3, tan);
  };
  const n1 = 5;
  const step = l / n1;
  const m = place.m;
  const awning = (x: number, wide: number, hex: string) => {
    const [p, q] = place.ring([at(x, 0.1), at(x + wide, 0.1)]);
    m.sheet(
      1,
      1,
      (u, v): Vec => [
        p[0] + (q[0] - p[0]) * u + n[0] * v * 1.7,
        3.9 - v * 0.8,
        p[1] + (q[1] - p[1]) * u + n[1] * v * 1.7,
      ],
      paint(hex, 0.3),
    );
  };
  for (let i = 0; i < n1; i++) {
    const tall = i % 2 === 1;
    if (tall) {
      part(i * step - 1, (i + 1) * step + 1, -1.2, 16.8);
      // Two balconies on every floor, doors with round heads on the top one.
      const wide = step + 2;
      const arch = windows("#d3c7b2", "#33464f", 1.5, 0.2, 0.2, 0.3);
      m.fine = true;
      place.wall(
        at(i * step - 1, -1.2),
        at((i + 1) * step + 1, -1.2),
        6.9,
        16.2,
        3.2,
        [
          { w: 1, look: blank("#d3c7b2"), out: 0.5 },
          { w: 2.6, look: arch, slab: { out: 1.1, edge: tan, rail: RAIL } },
          { w: 1, look: blank("#d3c7b2"), out: 0.5 },
          { w: 2.6, look: arch, slab: { out: 1.1, edge: tan, rail: RAIL } },
          { w: 1, look: blank("#d3c7b2"), out: 0.5 },
        ],
        tan,
        0.05,
      );
      for (const k of [0.29, 0.71]) {
        const [x, z] = place.ring([at(i * step - 1 + wide * k, -0.9)])[0];
        const f = new Faces();
        const r = wide * 0.13;
        for (let j = 0; j < 6; j++) {
          const on = (h: number): Vec => {
            const c = Math.PI - (h / 6) * Math.PI;
            return [
              x + e[0] * Math.cos(c) * r,
              15 + Math.sin(c) * r * 0.75,
              z + e[1] * Math.cos(c) * r,
            ];
          };
          f.quad([x, 15, z], on(j + 1), on(j + 1), on(j));
        }
        f.into(m, paint("#33464f"));
      }
      m.fine = false;
    } else {
      part(i * step, (i + 1) * step, -3.6, 13.3);
      part(i * step, (i + 1) * step, -1.6, 10);
    }
    m.fine = true;
    awning(i * step + 0.8, step - 1.6, tall ? "#ece6d8" : "#7d2f2a");
    m.fine = false;
  }
}

/** Shops and guard rooms towards the street: stone with paired windows. */
function streetHouse(place: Place, ring: Point[], high: number) {
  place.solid(
    ring,
    0,
    high,
    facade("#bca78d", "#3d4a50", {
      pane: 3.1,
      storey: high / 3,
      band: 0.4,
      pier: 0.42,
      depth: 0.4,
    }),
    lid,
  );
  place.rim(ring, high - 0.8, high + 0.3, 0.3, tan);
  place.rim(ring, high / 3 - 0.3, high / 3 + 0.2, 0.25, tan);
}

export function marinaPromenade(place: Place) {
  const P = PLANS;
  bayTower(place, P.paloma, 158, 37, 1);
  bayTower(place, P.delphine, 99, 22, -1);
  shaftTower(place, P.attessa, 152, 33, 1);
  shaftTower(place, P.shemara, 108, 31, -1);
  roundTower(place, P.beauport, 139, 23, 1, [23.5, 24]);
  roundTower(place, P.aurora, 125, 25, -1, [23.6, 23.2]);
  const south = facingOut(P.rowSouth);
  const north = facingOut(P.rowNorth);
  houses(place, south, longest(south, 105));
  houses(place, north, longest(north, 150));
  for (const ring of [P.houseA, P.houseB, P.houseC, P.houseD])
    streetHouse(place, ring, 13);
  place.shops(P.rowSouth, 4.7, [
    [-640.9, 434.9, "Baker & Spice", "#e9e2d2", "#4a3a2c"],
  ]);
  place.shops(P.shopsNorth, 3.6, [[-548.5, 259.6, "Kebabji", "#8e2b23"]]);
  place.shops(P.houseB, 3.6, [[-681.1, 346.8, "Al Maya", "#b3202c"]]);
  place.shops(P.beauport, 5.8, [[-592.9, 358.1, "Starbucks", "#1d5b43"]], 0.8);
  streetHouse(place, P.shopsNorth, 13);
  streetHouse(place, P.shopsSouth, 11);
  place.solid(
    P.guard,
    0,
    3.6,
    facade("#c9b9a0", "#33424a", {
      pane: 3,
      storey: 3.6,
      band: 0.36,
      pier: 0.4,
      depth: 0.2,
    }),
    lid,
  );
  place.rim(P.guard, 3.3, 4, 0.8, tan);
  for (const ring of [P.kioskS, P.kioskN]) place.solid(ring, 0, 4, tan, lid);
}

/** The longest side of an outline that looks about towards a heading. */
export function longest(ring: Point[], heading: number): [Point, Point] {
  const h = (heading * Math.PI) / 180;
  let best: [Point, Point] = [ring[0], ring[1]];
  let most = 0;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const n = [-(b[1] - a[1]), b[0] - a[0]];
    const match = n[0] * Math.sin(h) - n[1] * Math.cos(h);
    if (match > most) [most, best] = [match, [a, b]];
  });
  return best;
}
