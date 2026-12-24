// What stands on the promenade besides its own furniture: terraces of the
// restaurants with their parasols, water-bus stations, black signposts, bicycle
// docks, planters and the lights in the palms.
import * as THREE from "three";
import { fading } from "../layers";
import {
  type Finish,
  fabric,
  lamp,
  Model,
  metal,
  oval,
  paint,
  type Vec,
} from "./coat";
import { adopt, type Point } from "./kit";
import { type Frame, LEVEL, type Quay, quads, round } from "./marina-walk-kit";
import { boards, clipped, ribs, steel, walkSkin } from "./marina-walk-skin";

type Bank = "west" | "east";
/** Terraces: metres along the bank, paving behind it, colour of the parasols. */
export const TERRACES: [Bank, number, number, number][] = [
  ["east", 619, 18.4, 0],
  ["east", 866, 25.2, 1],
  ["east", 950, 21.6, 0],
  ["east", 1064, 14.8, 2],
  ["east", 1426, 16.5, 0],
  ["east", 1475, 19.5, 1],
  ["east", 1516, 26, 3],
  ["east", 1613, 26, 0],
  ["east", 1938, 16.8, 2],
  ["east", 2043, 16.6, 0],
  ["east", 2064, 26, 2],
  ["east", 2393, 16.9, 0],
  ["east", 2425, 26, 3],
  ["east", 2681, 22.9, 1],
  ["east", 2757, 26, 0],
  ["east", 2836, 17.4, 0],
  ["east", 2860, 17.8, 1],
  ["east", 3204, 25.6, 0],
  ["east", 3299, 23.5, 1],
  ["east", 3591, 23.4, 2],
  ["east", 3682, 26, 1],
  ["east", 3702, 20.9, 0],
  ["east", 3990, 22.3, 0],
  ["east", 4049, 24.7, 2],
  ["east", 4178, 20, 0],
  ["west", 364, 26, 0],
  ["west", 1142, 22, 0],
  ["west", 2477, 18.4, 2],
  ["west", 2770, 26, 0],
  ["west", 3252, 26, 0],
  ["west", 3404, 15.8, 3],
  ["west", 3647, 21.5, 1],
];

const CLOTH = ["#d8c9a6", "#4a4d50", "#e8e4d8", "#df7a26"].map((h) =>
  fabric(h, 0.28),
);
const WICKER = ["#5a4636", "#c9b48a", "#ececea"].map((h) => paint(h, 0.28));
const WOOD = paint("#7a5a3c", 0.35);
const POLE = metal("#8d8f90");
const HEDGE = clipped("#5a7a2e", "#c23a34");

const shapes = new Map<string, THREE.BufferGeometry>();
/** A shape that is drawn in many places, made once. */
function shape(name: string, build: (m: Model) => void) {
  let g = shapes.get(name);
  if (!g) {
    const m = new Model();
    build(m);
    g = (m.build().children[0] as THREE.Mesh).geometry;
    shapes.set(name, g);
  }
  return g;
}
export function many(g: THREE.BufferGeometry, places: THREE.Matrix4[]) {
  const mesh = new THREE.InstancedMesh(g, walkSkin(), places.length);
  places.forEach((p, i) => {
    mesh.setMatrixAt(i, p);
  });
  return mesh;
}
const place = (x: number, y: number, z: number, turn: number) =>
  new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z);

/** A table with four chairs of woven cane. */
const setting = (kind: number) =>
  shape(`set${kind}`, (m) => {
    m.box([0, 0.7, 0], [0.8, 0.04, 0.8], WOOD);
    m.box([0, 0, 0], [0.09, 0.7, 0.09], POLE);
    m.box([0, 0.74, 0], [0.12, 0.14, 0.12], lamp("#ffd9a0", 0.8));
    for (let i = 0; i < 4; i++)
      m.at(0, 0, 0, (i * Math.PI) / 2, () => {
        m.box([0, 0.12, 0.72], [0.52, 0.32, 0.5], WICKER[kind]);
        m.box([0, 0.44, 0.95], [0.52, 0.42, 0.07], WICKER[kind]);
        for (const x of [-0.26, 0.26])
          m.box([x, 0.44, 0.74], [0.05, 0.2, 0.46], WICKER[kind]);
      });
  });

/** Square parasol of four panels on one mast, three metres wide. */
const parasol = (kind: number) =>
  shape(`parasol${kind}`, (m) => {
    const c: Vec[] = [];
    const r = 1.6;
    const corner = (i: number): Vec => {
      const a = ((i + 0.5) / 4) * Math.PI * 2;
      return [Math.cos(a) * r * 1.35, 2.35, Math.sin(a) * r * 1.35];
    };
    const inner = (i: number): Vec => {
      const a = ((i + 0.5) / 4) * Math.PI * 2;
      return [Math.cos(a) * 0.14, 3.02, Math.sin(a) * 0.14];
    };
    for (let i = 0; i < 4; i++) {
      const [a, b] = [corner(i), corner(i + 1)];
      c.push(b, a, inner(i), inner(i + 1));
      c.push(a, b, [b[0], 2.17, b[2]], [a[0], 2.17, a[2]]);
    }
    quads(m, c, CLOTH[kind]);
    m.bar(
      [
        [0, 0, 0],
        [0, 3.1, 0],
      ],
      0.035,
      POLE,
      6,
    );
    m.box([0, 0, 0], [0.7, 0.09, 0.7], POLE);
  });

const lies = (f: Frame, d: number, o: Point): Vec => {
  const l = Math.hypot(...f.left) || 1;
  return [
    f.x + (f.left[0] / l) * d - o[0],
    LEVEL + f.rise[d > 10 ? 2 : 1],
    f.z + (f.left[1] / l) * d - o[1],
  ];
};
const facing = (f: Frame) => Math.atan2(-f.left[0], -f.left[1]);

/** Tables below parasols behind a low wall with a hedge; `o` is the middle. */
export function terrace(
  quay: Quay,
  [, s, room, colour]: (typeof TERRACES)[number],
  o: Point,
) {
  const group = new THREE.Group();
  const from = 12.6;
  const rows = room - from > 7.5 ? 3 : room - from > 4.4 ? 2 : 1;
  const tables: THREE.Matrix4[] = [];
  const shades: THREE.Matrix4[] = [];
  for (let i = 0; i < 6; i++)
    for (let k = 0; k < rows; k++) {
      const f = quay.at(s - 8.5 + i * 3.4);
      const d = from + 1.7 + k * 3.1;
      if (d > f.room - 1.2) continue;
      const [x, y, z] = lies(f, d, o);
      const wild = ((i * 7 + k * 5 + s) % 10) / 10 - 0.5;
      tables.push(place(x, y, z, facing(f) + wild * 0.3 + (k % 2 ? 0.78 : 0)));
      if ((i + k) % 2 === 0) shades.push(place(x + 0.5, y, z, facing(f)));
    }
  if (!tables.length) return group;
  const far = fading(many(parasol(colour), shades), 420);
  const near = fading(many(setting([1, 0, 2, 0][colour]), tables), 110);
  group.add(far, near);
  const m = new Model(260);
  m.fine = true;
  // Pots with shrubs at the corners, menus on a stand.
  for (const e of [-10.6, 10.6]) {
    const f = quay.at(s + e);
    const [x, y, z] = lies(f, from + 0.4, o);
    round(
      m,
      [x, y, z],
      [
        [0.22, 0],
        [0.34, 0.6],
        [0.3, 0.6],
      ],
      paint("#4a4a4c"),
      10,
    );
    round(
      m,
      [x, y + 0.55, z],
      [
        [0.2, 0],
        [0.42, 0.35],
        [0.36, 0.75],
        [0.001, 1],
      ],
      clipped("#5f7f34"),
      8,
    );
  }
  const f = quay.at(s - 11.6);
  const [x, y, z] = lies(f, from + 0.2, o);
  m.box([x, y, z], [0.06, 1.15, 0.06], POLE);
  m.box([x, y + 1.1, z], [0.42, 0.55, 0.05], paint("#1f2022"), facing(f));
  m.box([x, y + 1.14, z], [0.36, 0.47, 0.07], lamp("#fff1d6", 0.6), facing(f));
  adopt(group, m.build());
  return group;
}

const BLACK = paint("#1c1d20");
const INK = paint("#f1f1ee", 0.7);
/** Black post of three metres with boards, white lines for the names. */
export function signpost(m: Model, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.09, 3.1, 0.09], BLACK);
    m.box([0.36, 2.15, 0], [0.82, 0.8, 0.07], BLACK);
    m.box([-0.02, 2.98, 0], [0.13, 0.13, 0.11], paint("#c42f2c", 0.5));
    for (let i = 0; i < 4; i++)
      for (const e of [-1, 1]) {
        m.box(
          [0.32 - 0.05 * (i % 2), 2.8 - i * 0.18, 0.038 * e],
          [0.56 - 0.1 * (i % 2), 0.05, 0.006],
          INK,
        );
        m.box([0.68, 2.79 - i * 0.18, 0.038 * e], [0.07, 0.07, 0.006], INK);
      }
  });
}

/** Rack for hired bicycles below a mast with a solar panel. */
export function bikeDock(m: Model, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [5.6, 0.03, 0.55], metal("#b9bcbd"));
    for (let i = 0; i < 9; i++) {
      const u = -2.4 + i * 0.6;
      m.bar(
        [
          [u, 0, -0.2],
          [u, 0.45, -0.2],
          [u, 0.62, 0],
          [u, 0.45, 0.2],
          [u, 0, 0.2],
        ],
        0.017,
        metal("#a5a8a9"),
        5,
      );
    }
    m.box([3.3, 0, 0], [0.9, 0.04, 0.9], metal("#b9bcbd"));
    m.bar(
      [
        [3.3, 0, 0],
        [3.3, 3.7, 0],
      ],
      0.045,
      POLE,
      7,
    );
    m.box([3.3, 3.7, 0], [0.85, 0.04, 0.55], paint("#1d3157"), 0, 0.45);
    m.box([3.3, 3.2, 0.05], [0.26, 0.4, 0.16], POLE);
    m.plate({ y: 0.02, p: oval(0.01, 0.01, 6) }, POLE);
    m.at(3.3, 2.62, 0.07, 0, () => {
      const disc = oval(0.42, 0.42, 24);
      quads(
        m,
        disc.flatMap(([a, b], i): Vec[] => {
          const [c, d] = disc[(i + 1) % 24];
          return [
            [0, 0, 0],
            [a, b, 0],
            [c, d, 0],
            [c, d, 0],
          ];
        }),
        INK,
      );
      m.box([0, -0.18, 0.005], [0.4, 0.06, 0.01], BLACK);
      for (let i = 0; i < 7; i++) {
        const a = 0.35 + (i / 6) * 2.45;
        m.bar(
          [
            [0, -0.04, 0.01],
            [Math.cos(a) * 0.27, Math.sin(a) * 0.27 - 0.04, 0.01],
          ],
          0.012,
          BLACK,
          3,
        );
      }
    });
  });
}

/** Dark round pots as high as a table with clipped shrubs, in a row. */
export function pots(
  m: Model,
  quay: Quay,
  from: number,
  to: number,
  d: number,
  o: Point,
) {
  for (let s = from; s <= to; s += 3.2) {
    const [x, y, z] = lies(quay.at(s), d, o);
    round(
      m,
      [x, y, z],
      [
        [0.3, 0],
        [0.52, 0.25],
        [0.6, 0.62],
        [0.52, 0.86],
        [0.46, 0.8],
      ],
      paint("#55565a", 0.12),
      14,
    );
    round(
      m,
      [x, y + 0.8, z],
      [
        [0.3, 0],
        [0.62, 0.35],
        [0.66, 0.75],
        [0.4, 1.12],
        [0.001, 1.2],
      ],
      HEDGE,
      10,
    );
  }
}

const GLASS = metal("#40555d", 0.35);
const FRAME = metal("#dfe3e4", 0.2);
/**
 * Floating station of the water buses: a waiting room of tinted glass below a
 * light roof, a blue band with the name, bollards and fenders at the edge.
 */
export function waterStation(m: Model, wide: number, long: number) {
  const top = 0.7;
  m.box([0, -0.3, 0], [wide, top + 0.3, long], paint("#8c9092"));
  m.box([0, top, 0], [wide - 0.1, 0.03, long - 0.1], boards("#9aa0a2", 0.2));
  const [w, l] = [Math.min(wide * 0.62, 3.6), Math.min(long * 0.55, 8.5)];
  m.box([-wide * 0.08, top, 0], [w, 2.5, l], GLASS);
  for (let i = 0; i <= 5; i++)
    for (const e of [-1, 1])
      m.box(
        [-wide * 0.08 + (e * w) / 2, top, -l / 2 + (i * l) / 5],
        [0.1, 2.55, 0.1],
        FRAME,
      );
  m.box([-wide * 0.08, top + 2.5, 0], [w + 1.3, 0.2, l + 1.6], FRAME);
  m.box(
    [-wide * 0.08, top + 2.7, 0],
    [w + 0.7, 0.12, l + 1],
    paint("#eceeee", 0.2),
  );
  for (const e of [-1, 1]) {
    m.box(
      [-wide * 0.08 + e * (w / 2 + 0.6), top + 2.42, 0],
      [0.06, 0.34, l + 1.5],
      paint("#1f5fa8", 0.7),
    );
    m.box(
      [-wide * 0.08 + e * (w / 2 + 0.64), top + 2.52, 0],
      [0.03, 0.13, l * 0.42],
      lamp("#ffffff", 0.8),
    );
  }
  m.fine = true;
  m.box(
    [-wide * 0.08, top + 2.36, 0],
    [w * 0.7, 0.05, l * 0.8],
    lamp("#fff3dc", 1),
  );
  for (const e of [-0.32, 0, 0.32])
    m.box(
      [-wide * 0.08, top + 0.42, e * l],
      [w * 0.6, 0.06, 0.45],
      ribs("#8e9496", 0.06),
    );
  const rail = steel("#c3c7c9", 0.2);
  for (const h of [0.5, 1.05])
    m.bar(
      [
        [-wide / 2 + 0.12, top + h, -long / 2 + 0.12],
        [wide / 2 - 0.9, top + h, -long / 2 + 0.12],
      ],
      0.025,
      rail,
      5,
    );
  for (const e of [-1, 1])
    for (const h of [0.5, 1.05])
      m.bar(
        [
          [-wide / 2 + 0.12, top + h, e * (long / 2 - 0.12)],
          [-wide / 2 + 0.12, top + h, e * (l / 2 + 0.7)],
        ],
        0.025,
        rail,
        5,
      );
  for (let i = 0; i < 4; i++) {
    const z = -long * 0.36 + i * long * 0.24;
    round(
      m,
      [wide / 2 - 0.25, top, z],
      [
        [0.1, 0],
        [0.08, 0.3],
        [0.14, 0.34],
        [0.001, 0.4],
      ],
      paint("#d9b32c"),
      9,
    );
    round(
      m,
      [wide / 2 + 0.12, 0.05, z],
      [
        [0.1, 0],
        [0.14, 0.12],
        [0.14, 0.5],
        [0.08, 0.62],
      ],
      paint("#232527"),
      8,
    );
  }
  m.fine = false;
  for (const e of [-1, 1])
    round(
      m,
      [-wide / 2 - 0.35, 0, e * long * 0.36],
      [
        [0.22, -0.4],
        [0.22, 2.6],
        [0.24, 2.62],
        [0.001, 3],
      ],
      paint("#4c4d4e"),
      9,
    );
}

/** Small shop of white panels below a striped awning, its shutters open. */
export function kiosk(m: Model) {
  m.box([0, 0, 0], [2.6, 0.95, 1.8], paint("#e9e7e1", 0.2));
  m.box([0, 0.95, -0.8], [2.6, 1.45, 0.12], paint("#e9e7e1", 0.3));
  m.box([0, 0.97, 0], [2.7, 0.06, 1.95], paint("#a98c62", 0.3));
  for (const x of [-1.27, 1.27])
    for (const z of [-0.86, 0.86]) m.box([x, 0.95, z], [0.07, 1.5, 0.07], POLE);
  for (let i = 0; i < 9; i++)
    m.sheet(
      1,
      3,
      (u, v) => [
        -1.6 + (i + u) * (3.2 / 9),
        2.75 - 0.42 * Math.abs(v - 0.5) * 2,
        (v - 0.5) * 2.5,
      ],
      i % 2 ? paint("#f1efe8", 0.4) : paint("#37588a", 0.4),
    );
  m.box([0, 2.32, -0.2], [2.2, 0.06, 0.9], lamp("#fff0cf", 0.9));
}

/** Long cabin of dark timber with upright lines of light. */
export function cabin(m: Model, long: number) {
  m.box([0, 0, 0], [long, 2.9, 2.6], ribs("#7a4a2a", 0.16, "#3a2417"));
  m.box([0, 2.9, 0], [long + 0.3, 0.16, 2.9], paint("#4b3524", 0.1));
  for (let x = -long / 2 + 0.6; x < long / 2; x += 1.5)
    for (const e of [-1, 1])
      m.box([x, 0.1, e * 1.32], [0.05, 2.7, 0.03], lamp("#ffe2a8", 1));
  m.box([long * 0.2, 0, 1.33], [1.1, 2.15, 0.05], GLASS);
}

/** Red ring on a blue board that hangs on the railing. */
export function lifeRing(m: Model, f: Frame, o: Point) {
  const [x, y, z] = lies(f, 0.56, o);
  m.at(x, y, z, facing(f) + Math.PI, () => {
    m.box([0, 0.32, 0], [0.72, 0.78, 0.03], paint("#1d3a78", 0.1));
    const n = 16;
    m.sheet(
      n,
      6,
      (u, v) => {
        const [a, b] = [u * Math.PI * 2, v * Math.PI * 2];
        const r = 0.27 + Math.cos(b) * 0.055;
        return [
          Math.cos(a) * r,
          0.72 + Math.sin(a) * r,
          0.07 + Math.sin(b) * 0.055,
        ];
      },
      paint("#d8452a", 0.15),
      [1, 1],
    );
    for (let i = 0; i < 4; i++) {
      const a = (i / 4 + 0.125) * Math.PI * 2;
      m.box(
        [Math.cos(a) * 0.27, 0.66 + Math.sin(a) * 0.27, 0.07],
        [0.12, 0.12, 0.125],
        INK,
      );
    }
  });
}

/** Lawn between the walk and the houses, in a frame of low hedges. */
export function lawn(
  m: Model,
  quay: Quay,
  from: number,
  to: number,
  o: Point,
  grass: Finish,
) {
  const frames = quay.span(from, to);
  const c: Vec[] = [];
  frames.forEach((f, i) => {
    if (!i) return;
    const g = frames[i - 1];
    const y = 0.03;
    const at = (h: Frame, d: number): Vec => {
      const [x, h0, z] = lies(h, d, o);
      return [x, h0 + y, z];
    };
    c.push(
      at(f, 13.2),
      at(g, 13.2),
      at(g, Math.max(g.room - 1, 13.4)),
      at(f, Math.max(f.room - 1, 13.4)),
    );
  });
  quads(m, c, grass);
}
