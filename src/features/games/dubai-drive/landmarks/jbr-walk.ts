// The Walk and The Beach: bands of dark setts, black lanterns, kiosks and
// flags along the street; running track, lamps, huts and umbrellas by the sea.
import * as THREE from "three";
import { diamonds, planks, shop, washed } from "./blue-skin";
import {
  type Finish,
  fabric,
  facade,
  lamp,
  leaf,
  Model,
  oval,
  paint,
  paved,
  stone,
  turned,
  type Vec,
} from "./coat";
import { along, around, outward, PLAN, parasol, square } from "./jbr-kit";
import { PLAZA, PROMENADE, SAND, TRACK, WALK } from "./jbr-walk-data";
import type { Point } from "./kit";
import { clipped, dress, ribs } from "./marina-walk-skin";

const place = ([x, z]: Point): Point => [x + PLAN[0], z + PLAN[1]];

/** Spots every `step` metres along a line, with the way's direction there. */
function spots(line: Point[], step: number, start = step / 2) {
  const out: { at: Point; dir: Point }[] = [];
  let next = start;
  let run = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!l) continue;
    const dir: Point = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    while (next <= run + l) {
      const t = next - run;
      out.push({ at: [a[0] + dir[0] * t, a[1] + dir[1] * t], dir });
      next += step;
    }
    run += l;
  }
  return out;
}

/** Flat strip between two distances to the right of a line. */
const strip = (
  m: Model,
  line: Point[],
  x0: number,
  x1: number,
  y: number,
  look: Finish,
) =>
  m.run(
    line.map(([x, z]): Vec => [x, y, z]),
    [
      [x1, 0],
      [x0, 0],
    ],
    look,
  );

const black = paint("#1c1f1e", 0.05);
const setts = paved("#4c4e52", 0.18, 0.18, 0.25);
const pale = paved("#75726b", 0.18, 0.18, 0.25);
const granite = paved("#9d9a92", 0.9, 0.4, 0.3);

/** Black cast-iron lamp with two lanterns on curved arms. */
function lantern(m: Model, [x, z]: Point, turn: number) {
  m.at(x, 0, z, turn, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 0.9, 0],
      ],
      0.17,
      black,
      6,
      0.12,
    );
    m.bar(
      [
        [0, 0.9, 0],
        [0, 4.6, 0],
      ],
      0.075,
      black,
      5,
    );
    m.box([0, 2.9, 0], [0.26, 0.22, 0.26], black);
    for (const s of [-1, 1]) {
      m.bar(
        [
          [0, 3.7, 0],
          [s * 0.42, 4.05, 0],
          [s * 0.72, 4.55, 0],
        ],
        0.04,
        black,
        4,
      );
      // Glass between a cap and a small dish.
      m.box([s * 0.72, 4.55, 0], [0.2, 0.1, 0.2], black);
      m.box([s * 0.72, 4.65, 0], [0.3, 0.52, 0.3], lamp("#ffe0a8", 1));
      m.tower(
        [
          { y: 5.17, p: square(s * 0.72, 0.46) },
          { y: 5.42, p: square(s * 0.72, 0.1) },
        ],
        black,
        black,
      );
    }
  });
}
/** One stretch of the street: what lies on it and stands along it. */
function street(group: string) {
  const lines = WALK[group];
  const all = lines.flat();
  const [ox, oz] = [
    all.reduce((n, p) => n + p[0], 0) / all.length,
    all.reduce((n, p) => n + p[1], 0) / all.length,
  ];
  const m = new Model(420);
  const half = 3.3;
  // Old lanterns stand near the hotels at both ends of the street.
  const old = group !== "Rimal" && group !== "Bahar";
  lines.forEach((plan, k) => {
    let line = around(plan, [ox, oz]);
    // The sea lies to the right of the way when it runs north-east.
    const [a, b] = [line[0], line[line.length - 1]];
    if (b[0] - a[0] > 0) line = [...line].reverse();
    m.fine = false;
    for (const s of [-1, 1])
      strip(
        m,
        line,
        s < 0 ? -half : half - 0.85,
        s < 0 ? -half + 0.85 : half,
        0.17,
        setts,
      );
    m.fine = true;
    strip(m, line, -half + 0.85, half - 0.85, 0.12, pale);
    // Panels of pale setts, each in a dark frame, with a pale joint between.
    for (const { at, dir } of spots(line, 14.5, 5))
      for (const k of [-0.62, 0.62])
        m.box(
          [at[0] + dir[0] * k, 0.13, at[1] + dir[1] * k],
          [0.85, 0.045, half * 2 - 1.6],
          setts,
          Math.atan2(-dir[1], dir[0]),
        );
    for (const s of [-1, 1])
      strip(
        m,
        line,
        s < 0 ? -half - 1.35 : half + 0.25,
        s < 0 ? -half - 0.25 : half + 1.35,
        0.2,
        granite,
      );
    const out = (p: Point, d: Point, off: number): Point => [
      p[0] - d[1] * off,
      p[1] + d[0] * off,
    ];
    if (old)
      spots(line, 24, 9 + k * 3).forEach(({ at, dir }, i) => {
        lantern(
          m,
          out(at, dir, (i % 2 ? 1 : -1) * (half + 1.9)),
          Math.atan2(-dir[1], dir[0]),
        );
      });
    // Banners in the colours of the country on tall dark posts.
    spots(line, 48, 20).forEach(({ at, dir }) => {
      const [x, z] = out(at, dir, -half - 1.7);
      m.at(x, 0, z, Math.atan2(-dir[1], dir[0]), () => {
        m.box([0, 0, 0], [0.2, 6.8, 0.2], black);
        m.box([0.65, 6.45, 0], [1.2, 0.06, 0.06], black);
        const f = (x0: number, x1: number, y0: number, y1: number, c: string) =>
          m.box(
            [(x0 + x1) / 2, y0, 0],
            [x1 - x0, y1 - y0, 0.03],
            fabric(c, 0.4),
          );
        f(0.2, 0.52, 3.2, 5.5, "#17181a");
        f(0.52, 0.84, 3.2, 5.5, "#f1f1ee");
        f(0.84, 1.16, 3.2, 5.5, "#1f7a43");
        f(0.2, 1.16, 5.5, 6.45, "#c1272d");
      });
    });
    // Slabs of the wide footway along the arcades.
    strip(
      m,
      line,
      -half - 11,
      -half - 1.35,
      0.145,
      planks("#a4907c", "#626266", 0.6, 0.3, { turn: k * 0.2, glow: 0.6 }),
    );
    // Beds in clay and stone before the terraces, some with a shrub.
    spots(line, 5.4, 3).forEach(({ at, dir }, i) => {
      if ((i * 7 + k * 3) % 11 > 5) return;
      const [x, z] = out(at, dir, -half - 6.9);
      m.at(x, 0.15, z, Math.atan2(-dir[1], dir[0]), () => {
        const pot = [
          paint("#a4624a", 0.35),
          paint("#d2cabb", 0.4),
          paint("#33353a", 0.3),
        ][(i >> 2) % 3];
        m.box([0, 0, 0], [2.3, 0.72, 0.7], pot);
        m.box([0, 0.7, 0], [2.1, 0.5, 0.62], clipped("#5d8a3c", "#d9c24f"));
      });
    });
    // Dark square posts with a flat head, bulbs on a wire between them.
    const poles = spots(line, 26, 13).map(({ at, dir }) => ({
      at: out(at, dir, -half - 2),
      dir,
    }));
    if (!old)
      poles.forEach(({ at: [x, z], dir }, i) => {
        m.at(x, 0, z, Math.atan2(-dir[1], dir[0]), () => {
          m.box([0, 0, 0], [0.16, 7.6, 0.16], black);
          m.box([0, 7.5, 0.55], [0.14, 0.1, 1.2], black);
          m.box([0, 7.44, 1], [0.34, 0.07, 0.5], lamp("#fff1dc", 1));
        });
        const next = poles[i + 1]?.at;
        if (!next) return;
        for (let q = 1; q < 14; q++) {
          const t = q / 14;
          m.box(
            [
              x + (next[0] - x) * t,
              6.6 - 4 * t * (1 - t),
              z + (next[1] - z) * t,
            ],
            [0.09, 0.12, 0.09],
            lamp("#ffd08a", 1),
          );
        }
      });
    if (old) return;
    // Kiosks of timber slats between the two roundabouts.
    spots(line, 31, 16).forEach(({ at, dir }, i) => {
      const [x, z] = out(at, dir, -half - 4.6);
      m.at(x, 0, z, Math.atan2(-dir[1], dir[0]), () => {
        const light = i % 2 === 0;
        const shell = light ? paint("#e6e2d8", 0.4) : paint("#8b6a4c", 0.4);
        m.box([0, 0, 0], [3.4, 1.05, 2.6], shell);
        m.box([0, 2.5, 0], [3.7, 0.55, 2.9], shell);
        m.box(
          [0, 1.05, 0.2],
          [3.1, 1.45, 2],
          facade("#3b3a36", "#ffdf9d", {
            pane: 1.1,
            storey: 1.45,
            band: 0.05,
            pier: 0.08,
            depth: 0.1,
          }),
        );
        for (let s = -1.6; s <= 1.6; s += 0.2)
          m.box([s, 0.05, -1.33], [0.07, 0.95, 0.06], paint("#6e5239"));
      });
    });
  });
  m.fine = false;
  return { at: [ox, oz] as Point, group: dress(m.build()) };
}

// ----- The Beach -----

const BEACH: Point = [-800, 40];

/** Restaurants under a barrel of dark timber slats beside the track. */
function barrel(m: Model, a: Point, b: Point, deep: number) {
  along(m, a, b, (l) => {
    const n = 9;
    const rib = (x: number) =>
      0.55 + 0.45 * Math.sin((Math.min(x / l, 1) * 0.86 + 0.1) * Math.PI);
    const line = (x: number): Point[] =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = (i / n) * Math.PI;
        const r = rib(x);
        return [
          -deep / 2 + (Math.cos(t) * deep * r) / 2,
          Math.sin(t) ** 0.8 * 5.4 * r,
        ];
      });
    const slat = facade("#5a4334", "#1d1713", {
      pane: 3,
      storey: 0.42,
      band: 0.42,
      pier: 0.02,
      depth: 0.12,
    });
    m.sheet(
      14,
      n,
      (u, v): Vec => {
        const [z, y] = line(u * l)[Math.round(v * n)];
        return [u * l, y, z];
      },
      slat,
      [l, 14],
    );
    for (const x of [0.02, l - 0.02])
      m.sheet(
        1,
        n,
        (u, v): Vec => {
          const [z, y] = line(x)[Math.round(v * n)];
          return [x, u * y, z];
        },
        facade("#2a221c", "#c8995a", {
          pane: 1.6,
          storey: 3,
          band: 0.1,
          pier: 0.1,
          depth: 0.2,
        }),
        [6, 4],
      );
    // Terrace with benches towards the track.
    m.box([l / 2, 0, 2.6], [l, 0.14, 5], paint("#8c6b4a", 0.3));
    m.fine = true;
    for (let x = 2; x < l - 1; x += 3.4)
      parasol(m, [x, 3.4], 2.6, 0, fabric("#20201f", 0.2));
    m.fine = false;
  });
}

/** Round bathing hut: open shower below a white cone. */
function hut(m: Model, [x, z]: Point, look: Finish) {
  turned(
    m,
    [x, 0, z],
    [
      [1.9, 0],
      [1.9, 0.35],
      [1.7, 0.4],
      [1.7, 2.7],
    ],
    look,
    14,
  );
  turned(
    m,
    [x, 2.7, z],
    [
      [2.3, 0],
      [2.3, 0.15],
      [0.3, 1.3],
      [0, 1.35],
    ],
    paint("#f0efea", 0.4),
    14,
  );
}

/** Watch post on four legs with a ramp and a red roof. */
function lifeguard(m: Model, [x, z]: Point, turn: number) {
  m.at(x, 0, z, turn, () => {
    const post = paint("#e9e6dd", 0.2);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        m.box([a * 1.1, -0.6, b * 1.1], [0.16, 2.6, 0.16], post);
    m.box([0, 1.9, 0], [3.4, 0.14, 3.4], post);
    m.box(
      [0, 2.04, -0.2],
      [2.3, 2.1, 2.2],
      facade("#e8e4d8", "#51656b", {
        pane: 1.15,
        storey: 2.1,
        band: 0.42,
        pier: 0.12,
        depth: 0.1,
      }),
    );
    m.tower(
      [
        { y: 4.14, p: square(0, 3.4) },
        { y: 5, p: square(0, 0.3) },
      ],
      paint("#c63a2c", 0.2),
      paint("#c63a2c"),
    );
    m.box([0, 0.85, 3], [1.1, 0.1, 3.2], post, 0, 0.62);
  });
}

/** Stalls, signs and seats along the promenade, and the arch at the beach bar. */
function stalls(m: Model, at: (p: Point) => Point) {
  const track = TRACK.map(at);
  const colors = [
    "#c02a7a",
    "#1f5f4c",
    "#8a5a34",
    "#e9e4d8",
    "#7a2430",
    "#efe9dc",
    "#2c2e33",
    "#2f8f9a",
  ];
  m.fine = true;
  spots(track, 34, 14).forEach(({ at: [x, z], dir }, i) => {
    const turn = Math.atan2(-dir[1], dir[0]);
    const c = colors[i % colors.length];
    m.at(x - dir[1] * 3.6, 0.1, z + dir[0] * 3.6, turn, () => {
      m.box(
        [0, 0, 0],
        [3, 1.05, 2.2],
        i % 3 ? ribs("#8a6242", 0.12, "#3a2718") : paint(c, 0.6),
      );
      m.box(
        [0, 1.05, 0],
        [2.7, 1.35, 1.9],
        shop("#2b2724", "#fff0d0", 1.35, 1.35, i),
      );
      m.box([0, 2.4, 0], [3.3, 0.42, 2.5], paint(c, 0.7));
    });
    // Next to it a dark block to sit on, a bin and a lit board.
    m.at(
      x - dir[1] * 4.4 + dir[0] * 9,
      0.1,
      z + dir[0] * 4.4 + dir[1] * 9,
      turn,
      () => {
        m.box([0, 0, 0], [2.2, 0.48, 0.7], stone("#77736d", 0.3));
        m.box([2.4, 0, 0], [0.6, 0.95, 0.45], paint("#4a4b4d", 0.2));
        m.box([-7, 0, 0.5], [1.05, 2.7, 0.32], paint("#1f3a5c", 0.4));
        m.box(
          [-7, 0.8, 0.68],
          [0.85, 1.7, 0.03],
          lamp(i % 2 ? "#cfe3f0" : "#e8ddc8", 0.6),
        );
      },
    );
  });
  // White twisted arch before palms in violet light.
  const [ax, az] = at([-917, 214]);
  const shell = washed("#f0efeb", "#b58cff", 1.2, {
    at: 0,
    foot: true,
    fall: 7,
    w: 9,
    h: 9,
  });
  m.at(ax, 0, az, 0.8, () => {
    m.sheet(
      16,
      6,
      (u, v): Vec => {
        const t = u * Math.PI;
        const thick = 0.5 + 0.55 * Math.abs(Math.cos(t * 1.5));
        const a = v * Math.PI * 2 + t * 1.3;
        const r = 2.7 + Math.cos(a) * thick;
        return [
          -Math.cos(t) * r * 1.35,
          Math.sin(t) * r * 1.25,
          Math.sin(a) * thick * 0.8,
        ];
      },
      shell,
    );
    for (const e of [-3.7, 3.7]) m.box([e, 0, 0], [1.8, 1.1, 1.6], shell, 0.3);
  });
  m.fine = false;
}

function beach() {
  const m = new Model(620);
  const at = (p: Point): Point => [p[0] - BEACH[0], p[1] - BEACH[1]];
  const track = TRACK.map(at);
  const prom = PROMENADE.map(at);
  // Plum-red running track with a pale edge on both sides.
  strip(m, track, -1.6, 1.6, 0.315, paint("#8c5058", 0.45));
  for (const s of [-1, 1])
    strip(m, track, s < 0 ? -1.95 : 1.6, s < 0 ? -1.6 : 1.95, 0.295, granite);
  // Pale paving on the side of the sea, then sand down to the beach.
  strip(m, track, -6.6, -1.95, 0.245, paved("#85837f", 0.9, 0.45, 0.45));
  strip(m, track, -7.1, -6.6, 0.275, granite);
  const sand = new THREE.BufferGeometry();
  sand.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(SAND.spots, 3),
  );
  sand.setIndex(SAND.faces);
  sand.computeVertexNormals();
  m.add(sand, paint("#cdb88c", 0.12));
  // Slabs between the blocks of the mall; they cover the footways of the map.
  const plaza = new THREE.BufferGeometry();
  plaza.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      PLAZA.spots.flatMap((x, i) =>
        i % 2 ? [] : [x, 0.23, PLAZA.spots[i + 1]],
      ),
      3,
    ),
  );
  plaza.setIndex(PLAZA.faces);
  plaza.computeVertexNormals();
  m.add(
    plaza,
    planks("#807f80", "#616268", 1.2, 0.3, { turn: 0.72, glow: 0.5 }),
  );
  // Promenade of small grey cubes with waves of darker ones.
  strip(m, prom, -3, 3, 0.262, paved("#7b7c80", 0.1, 0.1, 0.5));
  m.fine = true;
  spots(prom, 9, 5).forEach(({ at: [x, z], dir }, i) => {
    const s = i % 2 ? 1 : -1;
    const wave = oval(3.4, 0.8, 14, Math.atan2(-dir[1], dir[0]) + 0.5 * s).map(
      ([u, v]): Point => [x + u - dir[1] * s, z + v + dir[0] * s],
    );
    m.plate(
      { y: 0.28, p: wave },
      paved(i % 3 ? "#6b6a68" : "#d2cfc6", 0.1, 0.1, 0.3),
    );
  });
  // Lamps: a slanted white disc on a brown post.
  for (const {
    at: [x, z],
    dir,
  } of spots(prom, 16, 8)) {
    const [u, v] = [x - dir[1] * 3.4, z + dir[0] * 3.4];
    m.bar(
      [
        [u, 0, v],
        [u, 4.1, v],
      ],
      0.07,
      paint("#5d4b40"),
      5,
    );
    m.plate(
      {
        y: 4.12,
        p: oval(0.55, 0.55, 12).map(([a, b]): Point => [a + u, b + v]),
      },
      paint("#f0efea", 0.8),
    );
    m.box([u, 3.98, v], [0.3, 0.06, 0.3], lamp("#fff1d2", 1));
  }
  // Bollard lights between the track and the sand.
  for (const {
    at: [x, z],
    dir,
  } of spots(track, 14, 6))
    m.box(
      [x + dir[1] * 2.6, 0, z - dir[0] * 2.6],
      [0.16, 0.95, 0.16],
      paint("#5a3f34"),
    );
  m.fine = false;
  const plan = (list: Point[]) => outward(list.map(at));
  // Cinema at the roundabout: golden metal over dark shops, screens outside.
  const cinema = plan([
    [-601.8, -62.7],
    [-641.9, -95.6],
    [-684.7, -47.7],
    [-666.1, -31.7],
    [-649.7, -18.5],
    [-597.8, -9.3],
    [-584, -23.4],
    [-613.1, -48.7],
  ]);
  m.solid(cinema, -0.5, 4.8, ribs("#b9b4a4", 0.5, "#6a675e"), paint("#4b4a47"));
  m.solid(
    cinema,
    4.8,
    15.4,
    diamonds("#b9a987", "#9c8b69", 0.9, 0.35),
    paint("#6f6a62"),
  );
  // Glass at the ground on the square, screens round both corners above.
  const lit = (a: Point, b: Point, hue: string, second: string, glass = true) =>
    along(m, at(a), at(b), (l) => {
      if (glass)
        m.sheet(
          1,
          1,
          (u, v): Vec => [0.5 + (l - 1) * u, 0.1 + 4.3 * v, 0.1],
          shop("#191a1c", "#d8f0c8", 2.4, 4.3, 7),
          [Math.round((l - 1) / 2.4) * 2.4, 4.3],
        );
      m.box([l / 2, 4.6, 0.25], [l + 0.4, 10.6, 0.6], black);
      m.box([l / 2, 5.6, 0.5], [l - 0.8, 8.8, 0.2], lamp(hue, 0.7));
      m.box([l * 0.36, 7, 0.56], [l * 0.42, 5, 0.12], lamp(second, 0.7));
      m.box([l * 0.8, 6.6, 0.56], [l * 0.18, 2, 0.12], lamp("#f4f1ea", 0.8));
    });
  lit([-649.7, -18.5], [-597.8, -9.3], "#1c1a3c", "#c23aa8");
  lit([-597.8, -9.3], [-584, -23.4], "#4a1530", "#ff9a4a");
  lit([-684.7, -47.7], [-666.1, -31.7], "#24386e", "#9fc4ff", false);
  cinema.forEach((a, i) => {
    along(m, a, cinema[(i + 1) % cinema.length], (l) => {
      m.box([l / 2, 15.3, 0], [l + 0.4, 0.5, 0.4], black);
    });
  });
  stalls(m, at);
  barrel(m, at([-894.6, 122.1]), at([-871, 113.1 - 17]), 11);
  barrel(m, at([-884.6, 129.3]), at([-861, 103]), 9);
  // The Flying Cup: a round cabin on a column over a terrace.
  const [cx, cz] = at([-749, -66]);
  m.solid(
    oval(11, 11, 20).map(([x, z]): Point => [x + cx, z + cz]),
    -0.3,
    0.5,
    paint("#8f7a62", 0.3),
    paved("#a08a70", 0.6, 0.15, 0.3),
  );
  m.bar(
    [
      [cx, 0, cz],
      [cx, 11, cz],
    ],
    0.9,
    paint("#d9d6cf", 0.4),
    12,
  );
  turned(
    m,
    [cx, 10.4, cz],
    [
      [1.2, 0],
      [4.4, 1.2],
      [5.6, 2.6],
      [5.8, 3],
    ],
    paint("#efece4", 0.6),
    24,
  );
  turned(
    m,
    [cx, 13.4, cz],
    [
      [5.7, 0],
      [5.7, 1.9],
    ],
    facade("#7a5a42", "#3a4a50", {
      pane: 1.5,
      storey: 1.9,
      band: 0.1,
      pier: 0.08,
      depth: 0.1,
    }),
    24,
  );
  turned(
    m,
    [cx, 15.3, cz],
    [
      [6, 0],
      [6, 0.35],
      [4.8, 1.7],
      [0.5, 2.4],
      [0, 2.4],
    ],
    paint("#efece4", 0.6),
    24,
  );
  // Water playground: a soft blue floor in its mapped outline with hoops,
  // poles and buckets. Its fittings are a guess.
  const pad = plan([
    [-695.3, -66.1],
    [-703.2, -67.6],
    [-700.3, -82.4],
    [-714.6, -85.1],
    [-714.2, -87.4],
    [-727.2, -89.9],
    [-732.4, -62.4],
    [-697.3, -55.9],
  ]);
  m.solid(pad, -0.3, 0.16, paint("#3d93b8", 0.4), paint("#58b3d1", 0.5));
  m.fine = true;
  ["#e8b13a", "#d9503f", "#4aa86a", "#f0efe9", "#e07fa8"].forEach((c, i) => {
    const [x, z] = at([-726 + i * 4.6, -72 - (i % 2) * 6]);
    m.plate(
      { y: 0.19, p: oval(2, 2, 16).map(([u, v]): Point => [u + x, v + z]) },
      paint(c, 0.4),
    );
    m.bar(
      Array.from({ length: 9 }, (_, k): Vec => {
        const a = (k / 8) * Math.PI;
        return [
          x + Math.cos(a) * 1.7,
          Math.sin(a) * 3.1,
          z + Math.sin(i) * 0.6,
        ];
      }),
      0.09,
      paint(c, 0.3),
      6,
    );
  });
  m.fine = false;
  // Watch posts and bathing huts on the sand.
  for (const [p, t] of [
    [[-960, 160], 0.75],
    [[-850, 12], 0.75],
    [[-752, -112], 0.75],
    [[-1075, 268], 0.75],
  ] as [Point, number][])
    lifeguard(m, at(p), t);
  const print = [paint("#5aa9d6", 0.3), paint("#e4ddc9", 0.3)];
  (
    [
      [-948, 237],
      [-962, 253],
      [-838, 116],
      [-824, 99],
      [-746, 0],
    ] as Point[]
  ).forEach((p, i) => {
    hut(m, at(p), print[i % 2]);
  });
  // Rows of sunbeds under round parasols, closest to the hotels.
  m.fine = true;
  const cream = fabric("#e9e4d6", 0.2);
  const teal = fabric("#2f8f9a", 0.2);
  for (const [x0, z0, rows, n, look] of [
    [-700, -150, 3, 9, cream],
    [-905, 70, 3, 8, teal],
    [-990, 190, 3, 8, cream],
  ] as [number, number, number, number, Finish][])
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < n; i++) {
        const [x, z] = at([x0 + i * 3.7 - r * 3.9, z0 - i * 4.1 - r * 3.4]);
        m.bar(
          [
            [x, 0, z],
            [x, 2.3, z],
          ],
          0.03,
          black,
          4,
        );
        turned(
          m,
          [x, 2.05, z],
          [
            [1.45, 0],
            [0, 0.5],
          ],
          look,
          8,
        );
        for (const s of [-0.8, 0.8])
          m.box(
            [x + s * 0.74, 0.25, z + s * 0.67],
            [0.62, 0.12, 1.9],
            paint("#dcd6c6"),
            0.75,
          );
      }
  m.fine = false;
  // Lawns and beds between the paths, with low walls of pale stone.
  for (const [x, z, a, b] of [
    [-905, 205, 9, 5],
    [-872, 172, 7, 4.5],
    [-735, 40, 8, 4],
    [-700, 0, 7, 4],
  ]) {
    const ring = oval(a, b, 20, 0.75, 2.6).map(
      ([u, v]): Point => [u + x - BEACH[0], v + z - BEACH[1]],
    );
    m.solid(ring, -0.2, 0.42, stone("#c9c3b6", 0.4), stone("#c9c3b6", 0.4));
    m.plate(
      {
        y: 0.45,
        p: ring.map(
          ([u, v]): Point => [
            u + (x - BEACH[0] - u) * 0.06,
            v + (z - BEACH[1] - v) * 0.06,
          ],
        ),
      },
      leaf("#5f7d3b"),
    );
  }
  const group = dress(m.build());
  return group;
}

export const JBR_WALK: { name: string; at: Point; build: () => THREE.Group }[] =
  [
    ...Object.keys(WALK).map((group) => {
      const all = WALK[group].flat();
      const middle: Point = [
        all.reduce((n, p) => n + p[0], 0) / all.length,
        all.reduce((n, p) => n + p[1], 0) / all.length,
      ];
      return {
        name: `The Walk at ${group}`,
        at: place(middle),
        build: () => street(group).group,
      };
    }),
    { name: "The Beach and its promenade", at: place(BEACH), build: beach },
  ];
