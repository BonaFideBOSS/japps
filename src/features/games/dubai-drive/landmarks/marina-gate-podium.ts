// The podium of Marina Gate: shops and two curved terraces along the water, big
// boxes of sand and rust above them that climb towards the east, an open stair,
// and at the eastern end a hollow front of copper scales over a glazed corner.
import {
  type Finish,
  facade,
  louvres,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { Faces, panel, wall } from "./jlt-kit";
import type { Point } from "./kit";
import {
  beside,
  block,
  box,
  fit,
  hoop,
  on,
  pieces,
  place,
  type Side,
  shelf,
  shop,
  sides,
  soft,
} from "./marina-north-kit";

/** Outline of the podium, from its eastern corner along the street. */
export const BASE: Point[] = [
  [867.8, -960.6],
  [724.5, -1076.7],
  [686, -1026.4],
  [698.5, -1007.5],
  [702.5, -994.6],
  [701.4, -978.5],
  [695.3, -946.2],
  [698.1, -941.1],
  [724.9, -942.1],
  [743, -938.1],
  [779.8, -920.3],
  [800.7, -922.1],
  [827.2, -932.9],
  [842.6, -931],
];
/** Floors of the terraces, and the roof out of which the towers rise. */
const [FIRST, SECOND] = [5.3, 9.9];
export const ROOF = 31;

const sand = paint("#d8b892", 0.2);
const rust = paint("#9a5a4a", 0.14);
const copper = paint("#6d4236", 0.12);
const green = metal("#8fb0a5", 0.05);
const soffit = paint("#cfc0aa", 0.3);
const pane = facade("#4d4742", "#4a6f86", {
  pane: 2.1,
  storey: 4.2,
  band: 0.05,
  pier: 0.03,
  depth: 0.1,
});
const rooms = facade("#8d8272", "#3b5a60", {
  pane: 2.4,
  storey: 4,
  band: 0.12,
  pier: 0.06,
  depth: 0.4,
});
const doors = shop("#3a3532", "#4a575a");

/** Shops on the walk below two terraces on round columns. */
function terraces(m: Model, path: Point[], arcade: boolean) {
  const f = new Faces();
  for (const s of pieces(path, arcade ? 6.2 : 8.6))
    on(m, s, () => {
      const h = s.w / 2;
      if (arcade) {
        // Square piers stand free, the shops lie in the shade behind.
        panel(m, -h, h, 0, 4.4, -4, doors);
        block(f, [-h - 0.9, -h + 0.9], [0, 4.6], [-1.8, 0]);
        block(f, [-h - 0.2, h + 0.2], [4.4, FIRST], [-4, 0.1]);
      } else {
        panel(m, -h + 1.1, h - 1.1, 0.1, 3.7, -0.5, doors);
        panel(m, -h + 1.1, h - 1.1, 3.7, 4.5, -0.45, slats);
        block(f, [-h - 1.1, -h + 1.1], [0, 4.5], [-1, 0]);
        block(f, [-h - 0.1, h + 0.1], [4.5, FIRST], [-1, 0.1]);
      }
      f.into(m, sand, soffit);
      panel(m, -h, h, FIRST, 9.3, -3.4, fit(rooms, s.w));
      m.bar(
        [
          [-h, FIRST, -1.2],
          [-h, 9.3, -1.2],
        ],
        0.6,
        sand,
        10,
      );
    });
  const line = soft(path);
  shelf(f, beside(line, 0.12), beside(line, -3.4), FIRST - 0.7, FIRST);
  wall(m, beside(line, 0.05), FIRST, FIRST + 1.1, green);
  // The upper slab swings out over the lower one.
  shelf(f, beside(line, 1.4), beside(line, -3.6), 9.2, SECOND);
  f.into(m, sand);
  wall(m, beside(line, 1.3), SECOND, SECOND + 1.15, green);
}
const slats = louvres("#6d6058", 4, 0.16, 0.1);

/** A box from the terrace up, its front of glass, its flanks blank. */
const cube = (
  m: Model,
  x: Point,
  y: Point,
  z: number,
  look: Finish,
  deep = 13,
) => box(m, x, y, z, { wall: look, glass: pane, rail: green, deep });

/**
 * Boxes above the southern terrace, from west to east: foot, top, setback and
 * colour. They keep to the grid of the towers while the front bends away, so
 * from the east one sees their blank flanks climb like stairs.
 */
const BAYS: [number, number, number, 0 | 1 | 2][][] = [
  [
    [SECOND, 18.5, 0.5, 0],
    [18.5, 22.8, 4, 2],
  ],
  [
    [SECOND, 14.2, 0, 0],
    [14.2, 22.8, 1.2, 2],
  ],
  [
    [SECOND, 18.5, 0, 2],
    [18.5, 22.8, 3.4, 0],
  ],
  [[SECOND, 23.4, 1.2, 1]],
  [
    [SECOND, 14.6, -0.2, 0],
    [14.6, 23.4, 1.6, 1],
  ],
  [
    [SECOND, 16.8, 0, 0],
    [16.8, 24, 4.2, 0],
  ],
  [
    [SECOND, 17.6, 0, 0],
    [17.6, 24.6, 3.4, 0],
    [24.6, ROOF, 6, 1],
  ],
  [[SECOND, ROOF, 3, 0]],
  [[SECOND, ROOF, 6, 1]],
];
/** Compass heading that the glass of all boxes looks to. */
const GRID = (221 * Math.PI) / 180;
const WIDE = 8.6;

function bays(m: Model, path: Point[]) {
  const all = sides(path).slice(0, -1);
  const long = all.reduce((l, s) => l + s.w, 0);
  const at = (d: number): Point => {
    let rest = d;
    for (const s of all) {
      if (rest <= s.w) return place(s, [rest - s.w / 2, -0.8]);
      rest -= s.w;
    }
    return path[path.length - 1];
  };
  const [nx, nz] = [Math.sin(GRID), -Math.cos(GRID)];
  for (const [i, list] of BAYS.entries()) {
    // The right front corner of each box touches the edge of the terrace.
    const [x, z] = at(long - 1 - (BAYS.length - 1 - i) * WIDE);
    m.at(x, 0, z, Math.atan2(nx, nz), () => {
      for (const [y0, y1, back, tone] of list)
        cube(m, [-WIDE, 0.1], [y0, y1], -back, [sand, rust, copper][tone]);
      const back = list[0][2];
      if (i > 6)
        m.box(
          [0.13, SECOND, -back - (i - 6) * 3.2],
          [0.1, ROOF - SECOND, 1.4],
          tall,
        );
      // Deep openings in the blank flank of the rust-red box.
      if (i === 3)
        for (const v of [-3, -6.6])
          m.box([0.12, 16.4, v], [0.1, 5.4, 1.2], paint("#3d2a26"));
    });
  }
}

/** Boxes in rows of frames, here sand, there copper, over the western terraces. */
function frames(m: Model, path: Point[]) {
  let roll = 11 * 7919;
  const dice = () => {
    roll = (roll * 48271) % 2147483647;
    return roll / 2147483647;
  };
  for (const s of pieces(path, 7.8)) {
    const n = 3 + Math.floor(dice() * 2.4);
    on(m, s, () => {
      const h = s.w / 2 + 0.1;
      for (let i = 0; i < n; i++) {
        const y = SECOND + i * 4.3;
        const z = 0.6 - i * 0.9 - dice() * 1.6;
        cube(m, [-h, h], [y, y + 4.3], z, dice() < 0.4 ? copper : sand, 7);
      }
    });
  }
}

/** Steps of dark stone up to the first terrace, then glass and a pier of ribs. */
function passage(m: Model, s: Side) {
  on(m, s, () => {
    const h = s.w / 2;
    const f = new Faces();
    // The flight climbs to the left behind a parapet of glass.
    const [x0, steps] = [-h + 9.4, 30];
    for (let i = 0; i < steps; i++) {
      const y = (FIRST / steps) * (i + 1);
      const x = x0 - i * 0.29;
      block(f, [x - 0.31, x], [y - 0.34, y], [-4.2, -0.9]);
    }
    f.into(m, paint("#4b4642", 0.1));
    for (let i = 0; i < 4; i++)
      block(
        f,
        [x0 - 0.2, h - 4.6],
        [i * 0.16, (i + 1) * 0.16],
        [-4.4, 1.4 - i * 0.4],
      );
    f.into(m, paint("#8a7a70", 0.15));
    f.quad(
      [x0 - 8.7, FIRST - 0.2, -0.86],
      [x0, 0, -0.86],
      [x0, 1.1, -0.86],
      [x0 - 8.7, FIRST + 1.1, -0.86],
    );
    f.into(m, green);
    panel(m, -h, h - 4.6, 0, 9.3, -4.5, sand);
    block(f, [-h - 0.6, -h + 0.6], [0, SECOND], [-4.4, 0.2]);
    block(f, [h - 5.4, h - 4.6], [0, SECOND], [-4.4, 0.4]);
    f.into(m, sand);
    // Blue-green glass over the whole height, with doors at its foot.
    panel(m, h - 4.6, h, 0, ROOF, -1.6, tall);
    panel(m, h - 4, h - 1.4, 0, 3, -1.5, doors);
    hoop(f, [h - 4.1, h - 1.3], [0, 3.1], [-1.6, -1.3], 0.14);
    f.into(m, metal("#7d868a"));
  });
}
const tall = facade("#51696c", "#6f9aa0", {
  pane: 1.6,
  storey: 3.2,
  band: 0.04,
  pier: 0.03,
  depth: 0.05,
});

/** Ribs of red-brown metal, one above the other. */
function ribs(m: Model, s: Side) {
  on(m, s, () => {
    const h = s.w / 2;
    panel(m, -h, h, 0, ROOF, 0.4, louvres("#6e3b38", 6, 0.34));
    const f = new Faces();
    for (const x of [-h, h])
      f.quad([x, 0, 0.4], [x, 0, -3], [x, ROOF, -3], [x, ROOF, 0.4]);
    f.into(m, paint("#5a302d"));
    m.fine = true;
    for (let y = 0.4; y < ROOF; y += 0.68)
      f.slab(
        [
          [-h - 0.1, 0],
          [-h - 0.1, 0.62],
          [h + 0.1, 0.62],
          [h + 0.1, 0],
        ],
        y,
        y + 0.26,
        true,
      );
    f.into(m, paint("#79423e", 0.1));
    m.fine = false;
  });
}

/** Glass, brown louvres, a stone band for names, then scales up to the roof. */
function bow(m: Model, path: Point[]) {
  const long = path
    .slice(1)
    .reduce(
      (s, p, i) => s + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]),
      0,
    );
  wall(m, path, 0, 4.8, doors);
  wall(m, path, 4.8, 7.8, fit(lights, long));
  wall(m, beside(path, 0.35), 7.8, 9.6, sand);
  const f = new Faces();
  f.slab([...beside(path, 0.35), ...[...path].reverse()], 7.8, 9.6, true);
  f.into(m, sand);
  // The band of glass above leans out a little under the scales.
  const [low, high] = [beside(path, 0.1), beside(path, 0.7)];
  m.sheet(
    path.length - 1,
    1,
    (u, v): Vec => {
      const p = (v ? high : low)[Math.round(u * (path.length - 1))];
      return [p[0], v ? 12.8 : 9.6, p[1]];
    },
    fit(windows, long),
    [long, 3.2],
  );
  f.slab([...high, ...[...path].reverse()], 12.7, 12.8, false);
  f.into(m, copper);
  wall(m, high, 12.8, ROOF, fit(scales, long));
  // Plates of 1.6 metres tilt in slanting waves.
  m.fine = true;
  let k = 0;
  for (const s of pieces(high, 1.6)) {
    on(m, s, () => {
      for (let r = 0; r < 22; r++) {
        const tilt = 0.12 + 0.13 * Math.sin((k + r * 1.7) * 0.42);
        const y = 12.9 + r * 0.82;
        f.quad(
          [-s.w / 2 + 0.03, y, 0.05 + tilt],
          [s.w / 2 - 0.03, y, 0.05 + tilt],
          [s.w / 2 - 0.03, y + 0.78, 0.05],
          [-s.w / 2 + 0.03, y + 0.78, 0.05],
        );
      }
      f.into(m, k++ % 2 ? paint("#74504c", 0.1) : paint("#6a4643", 0.1));
    });
  }
  m.fine = false;
}
const lights = facade("#7a655c", "#4b5d5c", {
  pane: 5.4,
  storey: 1,
  band: 0.3,
  pier: 0.5,
  depth: 0.2,
});
const windows = facade("#4d5a58", "#5f8480", {
  pane: 1.9,
  storey: 3.2,
  band: 0.05,
  pier: 0.05,
  depth: 0.08,
});
const scales = facade("#6b4845", "#4a2f2d", {
  pane: 1.6,
  storey: 0.82,
  band: 0.14,
  pier: 0.04,
  depth: 0.12,
});

/** Everything of the podium but its street front. */
export function podium(m: Model) {
  const west = BASE.slice(3, 7);
  const south = BASE.slice(7, 10);
  const all = sides(BASE);
  // The southern front ends where the stair begins.
  const turn = BASE[10];
  const stair: Point = [788.6, -921];
  terraces(m, west, true);
  terraces(m, [...south, turn, stair], false);
  frames(m, [...west, BASE[7]]);
  frames(m, [BASE[7], [724, -942.1]]);
  bays(m, [BASE[8], BASE[9], turn, stair]);
  const span = (a: Point, b: Point): Side => sides([a, b])[0];
  passage(m, span(stair, [801.6, -922.4]));
  ribs(m, span([801.6, -922.4], [808.8, -925.4]));
  // From here the front is hollow, then turns the corner to the street.
  const [p, q, r]: Point[] = [[809, -925.5], [827.4, -937.6], BASE[13]];
  const hollow = Array.from({ length: 11 }, (_, i): Point => {
    const t = i / 10;
    return [0, 1].map(
      (k) => p[k] * (1 - t) ** 2 + 2 * q[k] * t * (1 - t) + r[k] * t * t,
    ) as Point;
  });
  bow(m, hollow);
  bow(m, [BASE[13], BASE[0]]);
  const f = new Faces();
  for (const s of [sides(hollow)[0], sides([BASE[13], BASE[0]])[0]])
    on(m, s, () => {
      block(f, [-s.w / 2 - 0.8, -s.w / 2 + 0.8], [0, 9.6], [-0.4, 0.5]);
      f.into(m, sand);
    });
  // Behind the boxes the body is lower in the west, where the terraces are.
  const roof = paint("#a59c8b");
  const inner = beside([...west, ...south, turn, stair], -10);
  const low: Point[] = [
    [716, -1070],
    [689, -1030],
    ...inner.slice(0, -2),
    [774, -940],
    [774, -1012],
  ];
  const high: Point[] = [
    BASE[0],
    BASE[1],
    [714, -1064],
    [774, -1012],
    [774, -940],
    inner[inner.length - 1],
    [801.6, -924],
    ...hollow,
  ];
  m.solid(low, SECOND, 22.6, sand, roof);
  m.solid(high, SECOND, ROOF - 0.4, sand, roof);
  // The north-western flank by Al Shorta Street: glass on the ground, frames above.
  const flank = all[2];
  on(m, flank, () => {
    const h = flank.w / 2;
    panel(m, -h, h, 0, FIRST, 0, doors);
    panel(m, -h, h, FIRST, SECOND, -0.6, fit(rooms, flank.w));
    const g = new Faces();
    block(g, [-h, h], [4.6, 5.6], [-0.6, 1]);
    block(g, [-h, h], [9.2, SECOND], [-0.6, 1.4]);
    for (const x of [-h, -h / 3, h / 3, h])
      block(g, [x - 0.5, x + 0.5], [0, SECOND], [-0.6, 0.3]);
    g.into(m, sand);
  });
  frames(m, [BASE[2], BASE[3]]);
}
