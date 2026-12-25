// LIV Marina between Marina Terrace and Grosvenor House: a square tower whose
// corner towards the basin is cut off, white fins up to an open crown.
import {
  type Finish,
  facade,
  lamp,
  leaf,
  louvres,
  type Model,
  metal,
  oval,
  paint,
  panels,
  type Vec,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  floors,
  from,
  on,
  type Side,
  shop,
  type Tower,
  balconies as terraces,
} from "./marina-north-kit";

/** Middle of the tower, seen from two places; it leans to the basin's grid. */
const [X, Z] = [479, -767];
const AXIS = 79;
const FOOT = 17;
const STOREY = 3.82;
const ROOF = 177.5;
const TOP = 204;
/** Half its width, and what the corners lose along each side. */
const HALF = 14;
const [CUT, TRIM] = [4.95, 3.2];

const WHITE = "#dfe4e9";
const white = paint(WHITE, 0.16);
const edge = paint("#aebcc3", 0.1);
/** Pale mirror glass; the edges of the floors run through as grey lines. */
const pane = facade("#93a6af", "#c4dfe6", {
  pane: 1.2,
  storey: STOREY,
  band: 0.15,
  pier: 0.05,
  depth: 0.06,
});
/** Balconies from afar: a pale rail before a dark room. */
const deep = facade("#b9cac9", "#46585c", {
  pane: 4.2,
  storey: STOREY,
  band: 0.42,
  pier: 0.02,
  depth: 1.2,
});
const rail = metal("#b7d3cd", 0.04);

/** A wall that looks towards a heading, `off` metres to the right. */
function look(heading: number, out: number, off: number, w: number): Side {
  const h = (heading * Math.PI) / 180;
  const n: Point = [Math.sin(h), -Math.cos(h)];
  return {
    x: X + n[0] * out + n[1] * off,
    z: Z + n[1] * out - n[0] * off,
    turn: Math.atan2(n[0], n[1]),
    w,
    heading,
  };
}

type Span = [number, number, "fin" | "glass" | "deep" | "pier"];
/** Metres of a front towards the basin, counted from its fin. */
const SPANS: Span[] = [
  [0, 2.2, "fin"],
  [2.2, 7, "glass"],
  [7, 11.2, "deep"],
  [11.2, 12.9, "pier"],
  [12.9, 15.3, "glass"],
  [15.3, 16.3, "pier"],
  [16.3, 19.85, "deep"],
];
/** The two fronts on the back have a broader field of glass. */
const REAR: Span[] = [
  [0, 1.6, "fin"],
  [1.6, 9.8, "glass"],
  [9.8, 14, "deep"],
  [14, 14.7, "pier"],
  [14.7, 19.15, "glass"],
  [19.15, 19.85, "pier"],
];

/** The four broad fronts; `s` is 1 where the fin stands at the left end. */
const FRONTS = [
  [-45, 1],
  [45, -1],
  [135, 1],
  [225, -1],
].map(([turn, s], i) => {
  const w = 2 * HALF - CUT - TRIM;
  const side = look(AXIS + turn, HALF, ((CUT - TRIM) / 2) * s, w);
  return { s, side, spans: i < 2 ? SPANS : REAR };
});
function front(m: Model, w: number, s: number, spans: Span[]) {
  const at = (u: number) => (u - w / 2) * s;
  const [f, slab, glass] = [new Faces(), new Faces(), new Faces()];
  const ys = floors(FOOT, STOREY, 42);
  const span = (a: number, b: number): Point =>
    s > 0 ? [at(a), at(b)] : [at(b), at(a)];
  for (const [a, b, what] of spans) {
    const [x0, x1] = span(a, b);
    if (what === "fin") block(f, [x0, x1], [FOOT, TOP], [-2.2, 0.55]);
    else if (what === "pier") block(f, [x0, x1], [FOOT, ROOF], [-0.2, 0.3]);
    else if (what === "glass") panel(m, x0, x1, FOOT, ROOF, 0, pane);
    else {
      panel(m, x0, x1, FOOT, ROOF, -0.35, deep);
      for (const x of [x0, x1])
        f.quad(
          [x, FOOT, 0.3],
          [x, FOOT, -0.4],
          [x, ROOF, -0.4],
          [x, ROOF, 0.3],
        );
      const path: Point[] = [
        [x0, 0],
        [x0, 0.75],
        [x1, 0.75],
        [x1, 0],
      ];
      terraces(slab, glass, path, ys, { thick: 0.3, high: 1.1 });
    }
  }
  // The crown: a white frame with an open field above and slots below.
  const [l, r] = span(0, w);
  const [a, b] = span(2.2, w - 2.9);
  const [c, d] = span(w - 2.9, w);
  block(f, [c, d], [ROOF, TOP], [-2.2, 0.55]);
  block(f, [l, r], [TOP - 2.5, TOP], [-1, 0.55]);
  block(f, [a, b], [ROOF, ROOF + 0.9], [-0.6, 0.4]);
  panel(m, a, b, ROOF + 0.9, ROOF + 14.2, 0, crownGlass);
  block(f, [a, b], [ROOF + 14.2, ROOF + 14.8], [-0.6, 0.3]);
  for (let i = 1; i < 8; i++) {
    const x = a + ((b - a) * i) / 8;
    block(f, [x - 0.16, x + 0.16], [ROOF + 14.8, TOP - 2.5], [-0.5, 0.1]);
  }
  for (let i = 0; i < 5; i++) {
    const x = a + ((b - a) * (i + 1.2)) / 6.4;
    const y = ROOF + 12.4 - (i % 2) * 1.6;
    panel(m, x - 0.36, x + 0.36, ROOF + 1.6, y, 0.05, slot);
  }
  f.into(m, white);
  m.fine = true;
  slab.into(m, edge);
  glass.into(m, rail);
  m.fine = false;
}
const crownGlass = facade(WHITE, "#c3dbe3", {
  pane: 1.7,
  storey: 3.4,
  band: 0.04,
  pier: 0.04,
  depth: 0.03,
});
const slot = paint("#4d5a64");

/** The cut corner: balconies that swell out between the two fins. */
function corner(m: Model, w: number) {
  const h = w / 2;
  panel(m, -h, h, FOOT, ROOF, -0.5, deep);
  const [slab, glass] = [new Faces(), new Faces()];
  const path: Point[] = Array.from({ length: 7 }, (_, i): Point => {
    const t = i / 3 - 1;
    return [t * h, 0.5 + 0.9 * (1 - t * t)];
  });
  const ys = floors(FOOT, STOREY, 42);
  terraces(slab, glass, [[-h, -0.4], ...path, [h, -0.4]], ys, {
    thick: 0.34,
    high: 1.1,
  });
  m.fine = true;
  slab.into(m, edge);
  glass.into(m, rail);
  m.fine = false;
  // Curved glass closes the crown; the sign is a door drawn in dark lines.
  m.sheet(
    6,
    1,
    (u, v): Vec => [
      (u * 2 - 1) * h,
      ROOF + v * (TOP - ROOF - 1.6),
      0.35 * (1 - (u * 2 - 1) ** 2),
    ],
    crownGlass,
    [w, TOP - ROOF - 1.6],
  );
  const f = new Faces();
  const y = ROOF + 11;
  for (const [x0, x1, y0, y1] of [
    [-1.5, -1.1, 0, 7],
    [-1.5, 1.5, 6.6, 7],
    [1.1, 1.5, 0, 7],
    [-1.9, 1.9, -0.7, -0.2],
    [-0.5, 0.1, 0.9, 1.6],
  ])
    block(f, [x0, x1], [y + y0, y + y1], [0.3, 0.55]);
  f.into(m, paint("#39454d"));
}

/** Podium behind the walk: car park with lying slats along the street. */
const PLOT: Point[] = [
  [457.4, -762.6],
  [489.4, -797.4],
  [541.6, -769.6],
  [532, -758.8],
  [512, -760.6],
  [470, -753.8],
];

export const liv: Tower = (m) => {
  for (const { side, s, spans } of FRONTS)
    on(m, side, () => front(m, side.w, s, spans));
  const cutWide = CUT * Math.SQRT2;
  const cutOut = HALF * Math.SQRT2 - CUT / Math.SQRT2;
  for (const turn of [0, 180])
    on(m, look(AXIS + turn, cutOut, 0, cutWide), () => corner(m, cutWide));
  // The two sharper corners only show the ends of the balconies.
  const trimWide = TRIM * Math.SQRT2;
  for (const turn of [90, 270])
    on(
      m,
      look(AXIS + turn, HALF * Math.SQRT2 - TRIM / Math.SQRT2, 0, trimWide),
      () => {
        const [slab, glass] = [new Faces(), new Faces()];
        const h = trimWide / 2;
        panel(m, -h, h, FOOT, ROOF, -0.35, deep);
        const path: Point[] = [
          [-h, 0],
          [-h + 0.4, 0.8],
          [h - 0.4, 0.8],
          [h, 0],
        ];
        terraces(slab, glass, path, floors(FOOT, STOREY, 42), { thick: 0.3 });
        m.fine = true;
        slab.into(m, edge);
        glass.into(m, rail);
        m.fine = false;
        const f = new Faces();
        block(f, [-h, h], [ROOF, TOP], [-0.8, 0.3]);
        f.into(m, white);
      },
    );
  // Roof and the round core that shows through the open crown.
  const turn = (AXIS * Math.PI) / 180;
  const ring = oval(HALF * 0.99, HALF * 0.99, 24, -turn, 6);
  const put = (p: Point[]) => p.map(([x, z]): Point => [x + X, z + Z]);
  m.plate({ y: ROOF, p: put(ring) }, paint("#8d9599"));
  m.solid(
    put(oval(7.2, 7.2, 14)),
    ROOF,
    ROOF + 18.4,
    panels("#a7b0b5", 2.2, 3.4, 0, 0.1),
    paint("#8a9297"),
  );
  podium(m);
  gatehouse(m);
};

function podium(m: Model) {
  const stone = paint("#d7d3cc", 0.18);
  const slats = louvres("#8b837c", 4, 0.62, 0.25);
  m.solid(PLOT, 0, FOOT, stone, paint("#a8a49b"));
  for (const s of from(PLOT, 313))
    on(m, s, () => {
      const h = s.w / 2;
      const f = new Faces();
      if (s.heading > 270) {
        // Towards Al Daal Street: grey-brown slats that stand out in turn.
        for (let k = 0; k < 15; k++) {
          const y = 4.6 + k * 0.8;
          const z = 0.35 + 0.35 * (k % 2);
          f.slab(
            [
              [-h, 0.05],
              [-h, z],
              [h, z],
              [h, 0.05],
            ],
            y,
            y + 0.5,
            true,
          );
        }
        panel(m, -h, h, 4.2, FOOT - 0.4, 0.05, slats);
        f.into(m, paint("#9b918a", 0.1));
        panel(m, -h * 0.72, -h * 0.2, 0.1, 3.8, 0.05, paint("#25282a"));
        panel(m, h * 0.1, h * 0.62, 0.1, 3.8, 0.05, garage);
      } else if (s.w > 20) panel(m, -h, h, 3, FOOT - 2, 0.05, slats);
    });
  // Beam and posts in red over the terrace towards the bay.
  const [s] = from(PLOT, 28);
  on(m, s, () => {
    const f = new Faces();
    const h = s.w / 2;
    for (const z of [-0.8, -3.2])
      block(f, [-h, h - 6], [20, 20.35], [z, z + 0.2]);
    for (let i = 0; i <= 12; i++) {
      const x = -h + ((s.w - 6) * i) / 12;
      block(f, [x - 0.08, x + 0.08], [20.2, 20.4], [-3.6, -0.4]);
      if (i % 3 === 0) block(f, [x - 0.1, x + 0.1], [FOOT, 20], [-0.8, -0.6]);
    }
    f.into(m, paint("#8f3a40", 0.1));
    m.box([0, FOOT, -1.6], [s.w * 0.8, 0.9, 1.1], leaf("#4b6b34"));
  });
}
const garage: Finish = louvres("#c9ccce", 5, 0.12);

/** White cube on the walk with a window of mirrors high up: the way in. */
function gatehouse(m: Model) {
  const plates = panels("#dfe2e4", 2.4, 2.6, 0, 0.2);
  const glass = facade("#8fa3a6", "#4f8d8c", {
    pane: 1.3,
    storey: 1.55,
    band: 0.05,
    pier: 0.04,
    depth: 0.05,
  });
  m.at(542.6, 0, -763.4, Math.atan2(0.978, 0.208), () => {
    m.box([0, 0, -7], [9.6, 15.8, 13], plates);
    // The way back to the tower runs behind the glass halls of the Terrace.
    m.box([1.5, 0, -24], [7.4, 14.4, 22], plates);
    panel(m, -4.1, 4.1, 8.9, 15.1, -0.45, glass);
    panel(m, -3.6, 3.6, 0.06, 4.6, -0.46, shop("#7d868a", "#4a6a70"));
    const f = new Faces();
    block(f, [-4.6, 4.6], [4.7, 5.05], [-0.5, 1.1]);
    f.into(m, white);
    // Dark sign with an open square in turquoise.
    m.box([-0.2, 9.8, -0.4], [2.7, 4.6, 0.16], paint("#1f2a30", 0.15));
    const teal = lamp("#27b7cf", 0.7);
    for (const [x, y, w, h] of [
      [-0.95, 11.5, 0.34, 2.4],
      [-0.2, 11.5, 1.15, 0.34],
      [0.5, 11.5, 0.34, 1.2],
      [-0.1, 13.56, 0.9, 0.34],
    ])
      m.box([x, y, -0.3], [w, h, 0.05], teal);
  });
}
