// Hotels and offices south-west and south of the Mall of the Emirates, after
// photographs of their fronts. Plans in metres from the middle of the mall.
import {
  type Finish,
  facade,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  paved,
} from "./coat";
import { PLANS } from "./emirates-around-data";
import { Faces, panel, plank } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  body,
  floors,
  hoop,
  ledge,
  looks,
  middle,
  on,
  plot,
  type Side,
  type Strip,
  shop,
  sides,
  swell,
  type Tower,
} from "./marina-north-kit";

/** Walls of stripes; the fronts follow the walls of the plan in its order. */
const shell = (
  m: Model,
  ring: Point[],
  y0: number,
  y1: number,
  fronts: Strip[][],
  trim: Finish,
  lid: Finish | null,
) => body(m, ring, y0, y1, fronts, trim, lid, sides(ring)[0].heading);
const all = (f: Finish): Strip[][] => [[{ w: 1, f }]];

/** Foot of every wall, below the lowest ground round the building. */
const FOOT = -2.5;

const dark = paint("#2b2d30");
const roof = paint("#b5afa3");

/** Machines on a roof, away from its edges. */
function plant(
  m: Model,
  ring: Point[],
  y: number,
  k = 1,
  [x, z] = middle(ring),
) {
  const s = sides(ring)[0];
  for (const [u, v, w, d, h] of [
    [-8, -3, 7, 5, 3.2],
    [3, -4, 9, 4, 2.4],
    [11, -2, 4, 4, 1.8],
  ])
    m.box(
      [
        x + (Math.cos(s.turn) * u + Math.sin(s.turn) * v) * k,
        y,
        z + (Math.cos(s.turn) * v - Math.sin(s.turn) * u) * k,
      ],
      [w * k, h, d * k],
      metal("#aaa79f"),
      s.turn,
    );
}

const WHITE = "#e4ded4";
const STOREY = 3.25;
const { punch, ribbon, glass } = looks(STOREY);
/** Narrow windows in white panels, as on the sides of the three wings. */
const slots = punch(WHITE, "#2a3341", 3.3, 0.62, 0.4);
/** Brown and dark panes between thin frames, eight storeys in one field. */
const field = facade("#5f5348", "#27334a", {
  pane: 1.75,
  storey: STOREY,
  band: 0.1,
  pier: 0.42,
  depth: 0.12,
});
const white = paint(WHITE, 0.22);

/**
 * Street end of a wing: a white blade that leans out towards its top and
 * turns into a canopy, with a line of light on its edge.
 */
function prow(m: Model, s: Side, top: number, light: string, base: Finish) {
  const w = s.w;
  const l = -w / 2;
  on(m, s, () => {
    const blade = new Faces();
    plank(
      blade,
      [
        [l - 0.35, 3.6],
        [l + 0.45, 3.6],
        [l + 0.45, top + 1.6],
        [l - 0.35, top + 1.6],
      ],
      0,
      0.35,
    );
    // Seen from the side the blade is a wedge.
    for (const [x, d] of [
      [l - 0.35, 1],
      [l + 0.45, -1],
    ]) {
      const a: [number, number, number] = [x, 3.6, 0.35];
      const b: [number, number, number] = [x, top + 1.6, 3.1];
      const c: [number, number, number] = [x, top + 1.6, 0.35];
      if (d > 0) blade.quad(a, b, c, c);
      else blade.quad(a, c, b, b);
    }
    blade.quad(
      [l - 0.35, 3.6, 0.36],
      [l + 0.45, 3.6, 0.36],
      [l + 0.45, top + 1.6, 3.1],
      [l - 0.35, top + 1.6, 3.1],
    );
    // The canopy grows shallower towards the far end.
    blade.slab(
      [
        [l - 0.35, -3],
        [l - 0.35, 3.1],
        [w / 2 + 0.6, 1.5],
        [w / 2 + 0.6, -3],
      ],
      top + 0.9,
      top + 1.6,
      true,
    );
    blade.into(m, paint(WHITE, 0.4), paint("#c9c2b6", 0.4));
    const line = new Faces();
    plank(
      line,
      [
        [l + 0.45, top + 0.82],
        [w / 2 + 0.6, top + 0.82],
        [w / 2 + 0.6, top + 0.98],
        [l + 0.45, top + 0.98],
      ],
      1.5,
      1.62,
    );
    line.quad(
      [l + 0.46, 4, 0.5],
      [l + 0.62, 4, 0.5],
      [l + 0.62, top + 0.9, 3.12],
      [l + 0.46, top + 0.9, 3.12],
    );
    plank(
      line,
      [
        [l + 6.2, top - 2],
        [w / 2 - 1.5, top - 2],
        [w / 2 - 1.5, top - 1.85],
        [l + 6.2, top - 1.85],
      ],
      0.1,
      0.2,
    );
    line.into(m, lamp(light, 1));
    // Slats behind the blade, a line of light on every floor.
    panel(
      m,
      l + 0.45,
      l + 4,
      3.8,
      top + 0.9,
      0.03,
      louvres("#6e675e", 3.5, 0.28, 0.1),
    );
    const rungs = new Faces();
    for (const y of floors(5.6, STOREY, 7))
      block(rungs, [l + 0.7, l + 3.9], [y, y + 0.12], [0.03, 0.16]);
    rungs.into(m, lamp("#ffe2b0", 0.9));
    panel(
      m,
      l + 5.4,
      l + 7,
      5,
      top - 1.2,
      0.05,
      facade("#26303e", "#1f3a78", {
        pane: 1.6,
        storey: STOREY,
        band: 0.12,
        pier: 0.04,
        depth: 0.05,
      }),
    );
    panel(m, l + 0.4, w / 2, 0, 3.7, 0.06, base);
  });
}

/** Roof over the drop-off in the court between two wings. */
function porch(m: Model, s: Side, high: number, deep = 28) {
  on(m, s, () => {
    const f = new Faces();
    block(f, [-s.w / 2, s.w / 2], [high, high + 0.7], [6, deep]);
    f.into(m, paint("#4a4540"), lamp("#ffe8c2", 0.5));
    panel(m, -s.w / 2, s.w / 2, 0, high, deep - 4, shop());
    for (const x of [-s.w / 2 + 1, s.w / 2 - 1])
      m.box([x, 0, deep - 0.6], [0.7, high, 0.7], paint("#6b5f52"));
  });
}

/** Novotel Suites: two wings to the street, a long back towards the lane. */
export const novotel: Tower = (m, signs) => {
  const ring = PLANS.novotel;
  const top = 4.6 + STOREY * 7 + 1.4;
  const side: Strip[] = [
    { w: 0.13, f: slots },
    { w: 0.1, f: white },
    { w: 0.62, f: field, z: -0.35 },
    { w: 0.15, f: white },
  ];
  const back: Strip[] = [
    { w: 0.05, f: white },
    { w: 0.06, f: ribbon(WHITE, "#22304e", 0.05, 1.6) },
    { w: 0.05, f: white },
    { w: 0.56, f: ribbon("#e0d2c4", "#22304e", 0.52, 5) },
    { w: 0.08, f: white },
    { w: 0.04, f: ribbon(WHITE, "#22304e", 0.05, 1.6) },
    { w: 0.05, f: white },
    { w: 0.04, f: ribbon(WHITE, "#22304e", 0.05, 1.6) },
    { w: 0.07, f: white },
  ];
  const face: Strip[] = [{ w: 1, f: white }];
  const inner: Strip[] = [{ w: 1, f: slots }];
  // The plan starts with the north-east wall and goes round by the street.
  shell(
    m,
    ring,
    4.6,
    top,
    [side, face, inner, inner, side, face, inner, back],
    white,
    roof,
  );
  shell(m, ring, FOOT, 4.6, all(paved("#8a7c6c", 2, 1.1)), white, null);
  const s = sides(ring);
  const base = facade("#3b352f", "#3d4a4c", {
    pane: 2.4,
    storey: 3.7,
    band: 0.08,
    pier: 0.06,
    depth: 0.2,
  });
  for (const q of [s[1], s[5]]) prow(m, q, top, "#4a78ff", base);
  porch(m, s[3], 4.2);
  waves(m, s[7], top);
  plant(m, ring, top);
  signs.push(
    ["NOVOTEL SUITES", 9, "#ffffff", s[0], s[0].w / 2 - 9, top - 2.2],
    ["N", 1.9, "#cfe0ff", s[1], 4.6, top - 4.4, 0.25, 500],
    ["NOVOTEL SUITES", 11, "#1c2f66", s[7], 20, top - 1.9],
  );
};

/** The roof edge that rises in two flat waves over the back. */
function waves(m: Model, s: Side, top: number) {
  on(m, s, () =>
    [-0.27, 0.22].forEach((k) => {
      const w = s.w * 0.42;
      const line = (u: number) =>
        top + 0.3 + 2.3 * Math.max(0, Math.sin(u * Math.PI)) ** 1.3;
      m.sheet(
        12,
        1,
        (u, v) => [k * s.w + (u - 0.5) * w, v ? line(u) : top - 0.2, -0.4],
        paint(WHITE, 0.1),
      );
      m.sheet(
        12,
        1,
        (u, v) => [k * s.w + (u - 0.5) * w, line(u), 0.5 - v * 9],
        metal("#c9c6be"),
      );
    }),
  );
}

/** ibis: one wing with its blade to the street, a lower back building. */
export const ibis: Tower = (m, signs) => {
  const ring = PLANS.ibis;
  const top = 4.6 + STOREY * 7 + 1.4;
  const long: Strip[] = [
    { w: 0.05, f: white },
    { w: 0.95, f: slots },
  ];
  const face: Strip[] = [{ w: 1, f: white }];
  shell(m, ring, 4.6, top, [long, long, long, long, long, face], white, roof);
  shell(m, ring, FOOT, 4.6, all(paved("#8d857a", 2, 1.1)), white, null);
  const street = sides(ring)[5];
  prow(m, street, top, "#ff3a40", paint("#22428f", 0.25));
  porch(m, sides(ring)[3], 4.2, 25);
  plant(m, ring, top, 0.7);
  signs.push(["ibis", 2.6, "#ff4a4a", street, 6.6, top - 3.4, 0.25, 500]);
};

/** Hilton Garden Inn: beige wings and a green glass middle in a red frame. */
export const hiltonGarden: Tower = (m, signs) => {
  const ring = PLANS.hilton;
  const beige = "#cbb79a";
  const windows = punch(beige, "#39474b", 3.5, 0.5, 0.42);
  const top = 4.6 + STOREY * 6 + 1.6;
  const front: Strip[] = [
    { w: 0.33, f: windows },
    { w: 0.34, f: glass("#2c4a41", "#5c7a70", 1.7, 0.08), z: 0.5 },
    { w: 0.33, f: windows },
  ];
  const rest: Strip[] = [{ w: 1, f: windows }];
  const walls = sides(ring).map(() => rest);
  walls[11] = front;
  shell(m, ring, 4.6, top, walls, paint(beige), roof);
  shell(
    m,
    ring,
    FOOT,
    4.6,
    all(shop("#4c443a", "#3a4c4c")),
    paint(beige),
    null,
  );
  const s = sides(ring)[11];
  on(m, s, () => {
    const f = new Faces();
    // Two by three large panes behind red bars, over the entrance.
    for (const x of [-7.5, 0])
      for (let k = 0; k < 3; k++)
        hoop(f, [x, x + 7.5], [5 + k * 6.6, 11.6 + k * 6.6], [0.4, 1.3], 0.55);
    f.into(m, paint("#a8242b", 0.3));
    const roofOver = new Faces();
    block(roofOver, [-9, 9], [4.1, 4.8], [0.4, 5.5]);
    roofOver.into(m, paint("#8f1f26"), lamp("#ffe2b0", 0.5));
  });
  plant(m, ring, top);
  signs.push(
    ["Hilton Garden Inn", 13, "#b5232c", s, -32, top - 1],
    ["Hilton Garden Inn", 13, "#b5232c", s, 32, top - 1],
  );
};

/** Flora: a long white block, its end to the highway all of dark glass. */
export const flora: Tower = (m, signs) => {
  const ring = PLANS.flora;
  const F = 3.5;
  const wallOf = "#d3d5d8";
  const squares = facade(wallOf, "#20242b", {
    pane: 4.9,
    storey: F,
    band: 0.46,
    pier: 0.52,
    depth: 0.12,
  });
  const dim = facade("#3a3f46", "#1c222b", {
    pane: 1.8,
    storey: F,
    band: 0.1,
    pier: 0.05,
    depth: 0.06,
  });
  const top = 4.8 + F * 6 + 1.2;
  // Seen from the north-east the glass end is on the right.
  const long: Strip[] = [
    { w: 0.76, f: squares },
    { w: 0.06, f: dim, z: -0.3 },
    { w: 0.06, f: squares },
    { w: 0.12, f: dim, z: 0.3 },
  ];
  shell(
    m,
    ring,
    4.8,
    top,
    [all(dim)[0], [...long].reverse(), all(squares)[0], long],
    paint(wallOf),
    roof,
  );
  shell(m, ring, FOOT, 4.8, all(shop("#24262a", "#4b565c")), dark, null);
  const s = sides(ring);
  ledge(m, ring, 4.7, 0.5, 0.35, paint("#26282c"));
  plant(m, ring, top, 1.2);
  signs.push(
    ["FLORA AL BARSHA HOTEL", 15, "#ffffff", s[3], s[3].w / 2 - 14, top - 0.9],
    ["FLORA", 7, "#ffffff", s[0], 0, top - 1.2],
  );
};

/** Office block of Deyaar at the corner: green glass in a beige grid. */
export const deyaar: Tower = (m, signs) => {
  const ring = PLANS.deyaar;
  const F = 3.7;
  const beige = "#a99a80";
  const grid = facade(beige, "#3b5c54", {
    pane: 4.2,
    storey: F,
    band: 0.16,
    pier: 0.12,
    depth: 0.2,
  });
  const attic = facade(beige, "#446a60", {
    pane: 4.2,
    storey: F,
    band: 0.42,
    pier: 0.32,
    depth: 0.25,
  });
  const top = 5 + F * 5;
  shell(m, ring, FOOT, 5, all(shop("#3b352c", "#33403f")), paint(beige), null);
  shell(m, ring, 5, top, all(grid), paint(beige), null);
  ledge(m, ring, top, 0.6, 0.7, paint("#b8aa92"));
  shell(m, ring, top + 0.6, top + 0.6 + F, all(attic), paint(beige), roof);
  ledge(m, ring, top + 0.6 + F, 0.5, 0.5, paint("#b8aa92"));
  plant(m, ring, top + F + 0.6, 1.2);
  const s = sides(ring);
  signs.push(["DEYAAR", 7, "#f4f4f2", s[5], 8, top - 0.6]);
};

/** The block beside it: bands of beige stone and grey glass. */
export const cornerOffices: Tower = (m) => {
  const ring = PLANS.corner;
  const F = 3.6;
  const band = facade("#b9ac98", "#4b5a60", {
    pane: 2.6,
    storey: F,
    band: 0.42,
    pier: 0.05,
    depth: 0.25,
  });
  const top = 5 + F * 6 + 1;
  shell(
    m,
    ring,
    FOOT,
    5,
    all(shop("#4a4238", "#3f4a4c")),
    paint("#b9ac98"),
    null,
  );
  shell(m, ring, 5, top, all(band), paint("#b9ac98"), roof);
  ledge(m, ring, top - 0.4, 0.5, 0.5, paint("#c6bba8"));
  plant(m, ring, top, 1.2);
};

/** Upright slats: the pattern of `louvres` turned by a quarter. */
const upright = (
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  f: Finish,
) =>
  m.sheet(1, 1, (u, v) => [x1 + (x0 - x1) * v, y0 + (y1 - y0) * u, z], f, [
    y1 - y0,
    x1 - x0,
  ]);

/** Millennium: glass behind orange and green slats in a white frame. */
export const millennium: Tower = (m, signs) => {
  const ring = PLANS.millennium;
  const F = 3.7;
  const foot = 5.2;
  const rows = 7;
  const top = foot + F * rows + 1.4;
  const pane = facade("#5a554c", "#46525a", {
    pane: 2.2,
    storey: F,
    band: 0.12,
    pier: 0.06,
    depth: 0.1,
  });
  const far = looks(F).punch("#dfe0de", "#39424a", 3, 0.5, 0.4);
  const chalk = paint("#e9e9e6", 0.12);
  const [orange, green] = sides(ring).slice(2);
  shell(m, ring, FOOT, foot, all(shop("#2a2d30", "#3d4a4c")), dark, null);
  shell(
    m,
    ring,
    foot,
    top,
    [
      all(far)[0],
      all(far)[0],
      all(pane)[0],
      [
        { w: 0.5, f: pane },
        { w: 0.5, f: far },
      ],
    ],
    chalk,
    roof,
  );
  // Slats before the glass: closed fields and open ones, never the same twice.
  const cloth = (side: Side, x0: number, x1: number, hues: string[]) =>
    on(m, side, () => {
      const cols = Math.round((x1 - x0) / 4.4);
      const w = (x1 - x0) / cols;
      for (let i = 0; i < cols; i++)
        for (let k = 0; k < rows; k++) {
          const pick =
            (Math.imul(i * 7 + 3, 2654435761) ^
              Math.imul((k >> 1) * 13 + (i >> 1), 40503)) >>>
            0;
          const hue = hues[pick % hues.length];
          if (hue)
            upright(
              m,
              [x0 + i * w, x0 + (i + 1) * w],
              [foot + k * F, foot + (k + 1) * F],
              0.55,
              louvres(hue, F, 0.42, 0.04),
            );
        }
    });
  cloth(orange, -orange.w / 2 + 1, orange.w / 2 - 6, [
    "#dd7f22",
    "#e38a2c",
    "#d97a20",
    "#8a5a2c",
    "",
  ]);
  cloth(green, -green.w / 2 + 6, 0, [
    "#5d8a34",
    "#668f3c",
    "#557f30",
    "#5d8a34",
  ]);
  // White frame: a leaning pier at the corner and a roof edge over both walls.
  for (const [k, side] of [orange, green].entries())
    on(m, side, () => {
      const f = new Faces();
      const x = k ? -side.w / 2 : side.w / 2;
      const in_ = k ? x + 5 : x - 5;
      plank(
        f,
        [
          [Math.min(x, in_), 0],
          [Math.max(x, in_), 0],
          [Math.max(x, in_), top + 2.4],
          [Math.min(x, in_), top + 2.4],
        ],
        -0.2,
        1.5,
      );
      block(
        f,
        k ? [-side.w / 2, 0] : [-side.w / 2, side.w / 2],
        [top - 0.2, top + 1],
        [-0.5, 1.6],
      );
      if (!k)
        block(f, [-side.w / 2, -side.w / 2 + 0.8], [foot, top], [-0.2, 1.6]);
      f.into(m, chalk);
    });
  plant(m, ring, top, 1.8);
  signs.push(
    [
      "MILLENNIUM",
      4.4,
      "#23262a",
      orange,
      orange.w / 2 - 2.5,
      top - 5,
      1.6,
      600,
    ],
    ["MILLENNIUM", 9, "#c23b32", orange, -2, top + 0.4, 1.7, 700],
  );
};

/** DoubleTree: two round towers of blue glass with orange floors. */
export const doubleTree: Tower = (m, signs) => {
  const ring = PLANS.doubletree;
  const F = 3.75;
  const top = 5 + F * 15;
  const blue = facade("#8d6a4c", "#25548f", {
    pane: 1.7,
    storey: F,
    band: 0.1,
    pier: 0.04,
    depth: 0.06,
  });
  const ribbed = facade("#c3c7ca", "#53687a", {
    pane: 6,
    storey: F / 2,
    band: 0.55,
    pier: 0.02,
    depth: 0.12,
  });
  const pale = facade("#aeb9c0", "#54799c", {
    pane: 1.9,
    storey: F,
    band: 0.2,
    pier: 0.05,
    depth: 0.06,
  });
  const round = [{ w: 1, f: blue }];
  const pier = [{ w: 1, f: ribbed }];
  // From the west wall on, as the plan runs.
  const order: Strip[][] = [
    [
      { w: 0.75, f: pale },
      { w: 0.25, f: ribbed },
    ],
    pier,
    round,
    round,
    round,
    [
      { w: 0.8, f: pale },
      { w: 0.2, f: ribbed },
    ],
    pier,
    round,
    round,
    round,
    round,
    round,
    [{ w: 1, f: pale }],
    [{ w: 1, f: pale }],
    [
      { w: 0.72, f: blue, bow: 1.6 },
      { w: 0.28, f: ribbed },
    ],
  ];
  shell(m, ring, FOOT, 5, all(shop("#3a3d40", "#46555c")), dark, null);
  shell(m, ring, 5, top, order, paint("#c3c7ca"), roof);
  // Orange slabs stand out from the round fronts on every floor.
  const s = sides(ring);
  const edge = new Faces();
  for (const list of [s.slice(2, 5), s.slice(7, 12)])
    for (const y of floors(5 + F, F, 14)) {
      const path = list.flatMap((q, i): Point[] => {
        const p = plot(q, [-q.w / 2, q.w / 2], [0.7, 0.7]);
        return i ? [p[1]] : [p[0], p[1]];
      });
      edge.slab(path, y - 0.2, y + 0.25, false);
    }
  edge.into(m, paint("#c76a2a", 0.15));
  const north = s[14];
  on(m, north, () => {
    const f = new Faces();
    for (const y of floors(5 + F, F, 14))
      f.slab(
        swell(-north.w / 2, north.w * 0.22, 0.6, 1.6, 6),
        y - 0.2,
        y + 0.25,
      );
    f.into(m, paint("#c76a2a", 0.15));
  });
  // The ribbed walls rise above the glass.
  for (const q of [s[1], s[6]])
    on(m, q, () => {
      const f = new Faces();
      plank(
        f,
        [
          [-q.w / 2, top],
          [q.w / 2, top],
          [q.w / 2, top + 4],
          [-q.w / 2, top + 4],
        ],
        -1.2,
        0.1,
      );
      f.into(m, paint("#c3c7ca", 0.1));
    });
  plant(m, ring, top, 1);
  signs.push(
    ["DOUBLETREE", 9.5, "#20242a", s[6], 0, top + 2, 0.3, 900],
    ["DOUBLETREE", 14, "#20242a", s[1], 0, top + 2, 0.3, 900],
  );
};

/** Citymax: two white slabs that meet in a fold of dark glass. */
export const citymax: Tower = (m, signs) => {
  const ring = PLANS.citymax;
  const F = 3.3;
  const top = 8 + F * 15;
  const chalk = "#dcdcd9";
  const lines = facade(chalk, "#2b3542", {
    pane: 3.5,
    storey: F,
    band: 0.4,
    pier: 0.55,
    depth: 0.15,
  });
  const night = facade("#262c36", "#2f3e55", {
    pane: 1.6,
    storey: F,
    band: 0.12,
    pier: 0.05,
    depth: 0.06,
  });
  const plainWall = [{ w: 1, f: paint(chalk, 0.12) }];
  const long: Strip[] = [
    { w: 0.12, f: paint(chalk, 0.12) },
    { w: 0.6, f: lines },
    { w: 0.14, f: night, z: -0.4 },
    { w: 0.14, f: paint(chalk, 0.12) },
  ];
  const [front, fold] = [all(lines)[0], all(night)[0]];
  shell(
    m,
    ring,
    8,
    top,
    [long, long, front, fold, fold, fold, front, plainWall],
    paint(chalk),
    roof,
  );
  shell(
    m,
    ring,
    FOOT,
    8,
    all(
      facade(chalk, "#3a4650", {
        pane: 3.2,
        storey: 4,
        band: 0.3,
        pier: 0.4,
        depth: 0.2,
      }),
    ),
    paint(chalk),
    null,
  );
  const s = sides(ring);
  // White walls rise above the roofs at both ends.
  for (const q of [s[2], s[7]])
    on(m, q, () => {
      const f = new Faces();
      block(f, [-q.w / 2, q.w / 2], [top - 0.1, top + 4], [-1.4, 0]);
      f.into(m, paint(chalk, 0.15));
    });
  const [[cx, cz], [ex, ez]] = [middle(ring), ring[1]];
  plant(m, ring, top, 0.6, [cx * 0.45 + ex * 0.55, cz * 0.45 + ez * 0.55]);
  signs.push(
    ["citymax", 7, "#f2c21c", s[7], 0, top - 3, 0.3, 700],
    ["citymax", 7, "#f2c21c", s[2], 0, top - 3, 0.3, 700],
  );
};

/** Al Murad Towers: bronze glass under ochre frames, cars in the foot. */
export const alMurad: Tower = (m, signs) => {
  const ring = PLANS.murad;
  const F = 3.55;
  const ochre = "#b39460";
  const foot = 15;
  const top = foot + F * 13;
  const skin = facade("#8f7a57", "#2e2a26", {
    pane: 1.5,
    storey: F,
    band: 0.16,
    pier: 0.03,
    depth: 0.12,
  });
  const cars = facade("#8d857b", "#1f1f20", {
    pane: 7,
    storey: 3.4,
    band: 0.62,
    pier: 0.05,
    depth: 0.5,
  });
  shell(m, ring, FOOT, 4.8, all(shop("#3b3833", "#6b7474")), dark, null);
  shell(m, ring, 4.8, foot, all(cars), paint("#8d857b"), null);
  shell(m, ring, foot, top, all(skin), paint(ochre), roof);
  const gold = paint(ochre, 0.14);
  const at = (k: number) => sides(ring)[k];
  // Piers from the pavement to above the roof, and beams between them.
  const pier = (q: Side, x0: number, x1: number) =>
    on(m, q, () => {
      const f = new Faces();
      plank(
        f,
        [
          [x0, FOOT],
          [x1, FOOT],
          [x1, top + 3],
          [x0, top + 3],
        ],
        -2.5,
        0.9,
      );
      f.into(m, gold);
    });
  const beam = (q: Side) =>
    on(m, q, () => {
      const f = new Faces();
      block(
        f,
        [-q.w / 2 - 0.9, q.w / 2 + 0.9],
        [top + 0.4, top + 3],
        [-0.9, 0.9],
      );
      f.into(m, gold);
    });
  pier(at(0), at(0).w / 2 - 6, at(0).w / 2 + 0.9);
  pier(at(0), -at(0).w / 2 - 0.9, -at(0).w / 2 + 1);
  pier(at(5), at(5).w / 2 - 1, at(5).w / 2 + 0.9);
  pier(at(5), -at(5).w / 2 - 0.9, -at(5).w / 2 + 6);
  pier(at(8), -at(8).w / 2 - 0.9, -at(8).w / 2 + 6);
  pier(at(8), at(8).w / 2 - 1, at(8).w / 2 + 0.9);
  for (const k of [0, 5, 6, 8]) beam(at(k));
  // Sun shades stand out from single panes, thicker towards the top.
  const shade = new Faces();
  for (const k of [0, 5, 6, 8]) {
    const q = at(k);
    on(m, q, () => {
      m.fine = true;
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < Math.floor(q.w / 3); j++)
          if ((i * 5 + j * 3 + k) % 7 < 2 && (j + 1) * 3 < q.w - 7)
            block(
              shade,
              [-q.w / 2 + 1.5 + j * 3, -q.w / 2 + 4 + j * 3],
              [foot + (i + 4) * F + 0.9, foot + (i + 4) * F + 1.05],
              [0, 1],
            );
      shade.into(m, metal("#b9bcbc"));
      m.fine = false;
    });
  }
  plant(m, ring, top, 1);
  signs.push(
    ["AL MURAD TOWERS", 5.2, "#4a3a20", at(5), -at(5).w / 2 + 2.8, 9, 1, 300],
    ["AL MURAD TOWERS", 5.2, "#4a3a20", at(8), -at(8).w / 2 + 2.8, 9, 1, 300],
  );
};
