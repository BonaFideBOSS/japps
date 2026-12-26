// The side of KG Tower towards the lane below the flyover: polished black slabs
// with pale joints under the white ones, the door of the telephone room, lamps,
// the blade sign of the supermarket with its cameras, trolleys and bins. Same
// frame as the tower, see kg-kit.ts; after photographs from the street, December
// 2026.
import { louvres, metal, paint, rect, turned, type Vec } from "./coat";
import { at, count, polish, Skin, STEEL, WHITE } from "./kg-kit";
import { viva } from "./kg-shop";
import { FOOT } from "./kg-tower";
import { trolley } from "./kg-works";
import type { Point } from "./kit";
import { near, rod, type Street } from "./street-kit";
import { letters, shape } from "./street-signs";

const BLACK = paint("#151413", 0.03);
const LINE = paint("#575149", 0.03);
const DARK = paint("#17181a", 0.02);
/** One slab. */
const [LONG, HIGH] = [0.6, 0.3];
const LOW = -0.3;

/** Doors stand so far back in the wall. */
const DEEP = 0.14;
/** Middle of a door, its foot and size. */
const [SILL, WIDE, TALL] = [0.16, 0.89, 2.25];

/**
 * A wall of black slabs between two places of the plan, left to right as seen
 * from outside, with pale joints and a polish that mirrors the street; `doors`
 * are the middles of the openings, in metres from its left end.
 */
function slabs(m: Street, a: Point, b: Point, doors: number[] = []) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const p = (s: number, y: number, out = 0): Vec => [
    a[0] + ux * s - uz * out,
    y,
    a[1] + uz * s + ux * out,
  ];
  const on = [0, 0, 1, 0, 1, 1, 0, 1];
  const black = new Skin();
  const field = (s0: number, s1: number, y0: number, y1: number) => {
    const corners = (out: number) => [
      p(s0, y0, out),
      p(s1, y0, out),
      p(s1, y1, out),
      p(s0, y1, out),
    ];
    black.quad(corners(0), on);
    polish(m, corners(0.02));
  };
  let from = 0;
  for (const s of doors) {
    const [s0, s1] = [s - WIDE / 2, s + WIDE / 2];
    field(from, s0, LOW, FOOT);
    field(s0, s1, LOW, SILL);
    field(s0, s1, SILL + TALL, FOOT);
    // Sides, threshold and lintel of the opening.
    for (const [q, y0, r, y1] of [
      [s0, SILL, s0, SILL + TALL],
      [s1, SILL + TALL, s1, SILL],
      [s0, SILL + TALL, s1, SILL + TALL],
      [s1, SILL, s0, SILL],
    ])
      black.quad([p(q, y0), p(q, y0, -DEEP), p(r, y1, -DEEP), p(r, y1)], on);
    from = s1;
  }
  field(from, l, LOW, FOOT);
  black.into(m, BLACK);
  near(m, () => {
    const f = new Skin();
    const line = (s0: number, s1: number, v0: number, v1: number) =>
      f.quad(
        [
          p(s0, v0, 0.026),
          p(s1, v0, 0.026),
          p(s1, v1, 0.026),
          p(s0, v1, 0.026),
        ],
        on,
      );
    const open = (s: number) =>
      doors.some((d) => Math.abs(d - s) < WIDE / 2 - 0.01);
    for (let y = FOOT - HIGH; y > 0.05; y -= HIGH) {
      const over = y < SILL + TALL && y > SILL;
      let left = 0;
      for (const d of over ? doors : []) {
        line(left, d - WIDE / 2, y, y + 0.005);
        left = d + WIDE / 2;
      }
      line(left, l, y, y + 0.005);
    }
    for (let s = 0.35; s < l - 0.1; s += LONG)
      line(s, s + 0.004, open(s) ? SILL + TALL : LOW, FOOT);
    f.into(m, LINE);
  });
}

/** Foot of this side, from the corner behind the shop along the lane. */
const PATH: Point[] = [
  [4.5, -4.85],
  [18.65, -4.85],
  [18.65, -5.73],
  [28.2, -5.73],
  [28.2, -4.85],
  [35.5, -4.85],
  [35.5, -6.5],
  [55.9, -6.5],
];
const Z = 4.85;

/** Steel door set back between the slabs; the first one has a plate over it. */
function door(m: Street, u: number, telephone: boolean) {
  const [w, h] = [0.83, 2.17];
  m.at(u, SILL + 0.02, Z - DEEP, 0, () => {
    m.box([0, 0, 0.005], [w, h, 0.03], DARK);
    m.box([0.07, 0, 0.025], [w - 0.16, h - 0.05, 0.02], paint("#cfcabb", 0.1));
    m.box([0.1, 0, 0.04], [w - 0.24, h - 0.1, 0.02], paint("#e9e4d4", 0.14));
    m.box([0, h, 0.02], [w + 0.05, 0.03, 0.05], paint("#a8a294", 0.08));
    for (const s of [-1, 1])
      m.box(
        [(s * (w + 0.02)) / 2, 0, 0.02],
        [0.03, h, 0.05],
        paint("#a8a294", 0.08),
      );
    near(m, () => {
      m.box([-0.17, 0.92, 0.06], [0.04, 0.1, 0.03], STEEL);
      m.box([-0.1, 0.96, 0.09], [0.15, 0.022, 0.022], STEEL);
      if (!telephone) {
        // A narrow pane at the height of the eyes.
        m.box([0.18, 1.3, 0.056], [0.13, 0.55, 0.01], paint("#4c5357", 0.1));
        return;
      }
      const plates = ["#b8242c", "#ecd02f", "#3aa7d6", "#b8242c", "#b8242c"];
      for (const [i, hex] of plates.entries()) {
        m.box(
          [0.2, 1.75 - i * 0.05, 0.062],
          [0.15, 0.043, 0.006],
          paint(hex, 0.12),
        );
        shape(m, "ring", [0.09, 1.772 - i * 0.05, 0.063], 0, {
          size: 0.04,
          color: "#b8242c",
        });
      }
      // The plate hangs on the wall above the door.
      const out = DEEP + 0.034;
      m.box([0, h + 0.18, out], [0.27, 0.1, 0.012], paint("#a89f8e", 0.08));
      const look = { color: "#3b3833" };
      letters(m, "غرفة الهاتف", [0, h + 0.25, out + 0.012], 0, {
        ...look,
        high: 0.025,
      });
      letters(m, "TELEPHONE ROOM", [0, h + 0.208, out + 0.012], 0, {
        ...look,
        high: 0.022,
      });
    });
  });
}

/** Lamp in a black housing on the wall, its glass to the lane. */
function lampBox(m: Street, u: number, y: number, z: number) {
  m.at(u, y, z, 0, () => {
    m.box([0, 0, 0.12], [0.44, 0.26, 0.2], DARK);
    m.box([0.02, 0.03, 0.225], [0.36, 0.2, 0.03], paint("#d8c79a", 0.6));
  });
}

/** Red box of the shop on two arms; the pipe below it carries a camera. */
function sign(m: Street) {
  const u = 4.62;
  m.at(u, 0, Z, -Math.PI / 2, () => {
    // Local x runs out over the lane's walk, z back towards the plaza.
    const [x0, w, y, h] = [0.25, 1.6, 3.55, 1.5];
    m.box([x0 + w / 2, y, 0], [w, h, 0.24], paint("#8c1a20", 0.15));
    const rim = metal("#a9a49a", 0.1);
    for (const s of [1, -1]) {
      const z = 0.125 * s;
      m.box([x0 + w / 2, y, z], [w, 0.05, 0.02], rim);
      m.box([x0 + w / 2, y + h - 0.05, z], [w, 0.05, 0.02], rim);
      for (const e of [0.025, w - 0.025])
        m.box([x0 + e, y, z], [0.05, h, 0.02], rim);
      m.box(
        [x0 + w / 2, y + 0.05, z],
        [w - 0.1, h - 0.1, 0.012],
        paint("#c01d28", 0.5),
      );
      m.at(x0 + w / 2, y + h * 0.53, z, s > 0 ? 0 : Math.PI, () =>
        viva(m, [0, 0, 0], 0, 1.18, 0.012),
      );
    }
    const iron = paint("#3a2c26", 0.02);
    for (const up of [y + 0.25, y + h - 0.12])
      rod(m, [-0.1, up, 0, x0 + 0.02, up, 0], 0.025, iron, 5);
    rod(m, [0, y + 0.1, 0, 0, y + h - 0.05, 0], 0.03, iron, 5);
    rod(m, [0, 3.38, 0.05, 1.85, 3.38, 0.05], 0.03, paint("#cfcac0", 0.08), 6);
    m.box([1.85, 3.3, 0.05], [0.12, 0.1, 0.2], paint("#ddd8cc", 0.08));
  });
}

/** White steel stairs and the black recess behind the pier. */
function recess(m: Street) {
  // A dish of 2.6 m on a frame of steel, on a foot of concrete.
  const [x, z] = [34.3, 6.75];
  const steel = metal("#c9c4b8", 0.05);
  m.at(x, 0, z, 0.35, () => {
    m.box([0, -0.1, 0], [2.2, 0.42, 1.7], paint("#b9ae9a", 0.04));
    for (const s of [-0.75, 0.75]) {
      rod(m, [s, 0.3, 0.45, s, 2.1, 0.45], 0.05, steel, 5);
      rod(m, [s, 0.3, -0.45, s, 2.1, -0.45], 0.05, steel, 5);
      rod(m, [s, 1.15, 0.45, s, 2.1, -0.45], 0.035, steel, 4);
    }
    for (const y of [1.15, 2.1])
      for (const w of [-0.45, 0.45])
        rod(m, [-0.75, y, w, 0.75, y, w], 0.04, steel, 4);
    turned(
      m,
      [0, 0.3, 0],
      [
        [0.32, 0],
        [0.2, 1.7],
      ],
      paint("#d9d2c3", 0.06),
      10,
    );
    // A bowl looking up to the south-west.
    const [r, deep, tilt] = [1.25, 0.46, 0.75];
    const put = (a: number, k: number, back = 0): Vec => {
      const [p, q, d] = [
        Math.cos(a) * r * k,
        Math.sin(a) * r * k,
        deep * k * k - back,
      ];
      return [
        p,
        2.4 + q * Math.cos(tilt) + d * Math.sin(tilt),
        0.1 - q * Math.sin(tilt) + d * Math.cos(tilt),
      ];
    };
    for (const back of [0, 0.03])
      m.sheet(
        20,
        3,
        (s, k) => put((back ? -1 : 1) * s * Math.PI * 2, k, back),
        paint("#ddd3bd", 0.08),
      );
    m.fine = true;
    for (const a of [0.5, 2.6, 4.7])
      rod(m, [put(a, 1), [0, 3.4, 1.5]], 0.018, steel, 4);
    m.fine = false;
  });
  // Steps down to the walk along the pier, their railing of white steel.
  const white = paint("#e3ded0", 0.1);
  for (const k of count(0, 5))
    m.box(
      [28.65 + k * 0.3, -0.1, 5.3],
      [0.3, 1.1 - k * 0.17, 0.9],
      paint("#bdb5a4", 0.05),
    );
  rod(m, [28.5, 2, 5.78, 30.4, 1.05, 5.78], 0.035, white, 5);
  near(m, () => {
    for (const k of count(0, 9))
      m.blade([28.55 + k * 0.2, 1 - k * 0.1, 5.78], 0.03, 0.98, 0, white);
  });
}

export function kgBack(m: Street) {
  for (const i of count(1, PATH.length - 1))
    slabs(
      m,
      at(...PATH[i - 1]),
      at(...PATH[i]),
      i > 1 ? [] : [8.72 - PATH[0][0], 15.62 - PATH[0][0]],
    );
  door(m, 8.72, true);
  door(m, 15.62, false);
  // White louvre over a lamp, both to the left of the second door.
  m.box([13.98, 3.72, Z + 0.02], [0.84, 0.38, 0.04], WHITE);
  m.sheet(
    1,
    1,
    (u, v) => [13.61 + u * 0.74, 3.77 + v * 0.28, Z + 0.052],
    louvres("#e8e6df", 2, 0.05),
  );
  lampBox(m, 13.7, 2.55, Z);
  lampBox(m, 19.9, 2.5, 5.73);
  // A pipe between two rows of slabs, slabs gone above it.
  rod(
    m,
    [4.7, 3.67, Z + 0.05, 11.6, 3.67, Z + 0.05],
    0.02,
    paint("#b08a62", 0.05),
    5,
  );
  // Bare render with steel anchors, a broken slab leaning in it, a dark field with
  // brackets beside it, cables that hang out.
  m.box([6.05, 3.7, Z + 0.03], [1.12, 0.88, 0.014], paint("#a4937a", 0.05));
  m.box([5.75, 3.69, Z + 0.05], [0.56, 0.27, 0.03], BLACK, 0, 0.12);
  m.box([5.2, 3.7, Z + 0.03], [0.56, 0.88, 0.014], paint("#3a352e", 0.02));
  near(m, () => {
    for (const [u, y] of [
      [5.12, 4.32],
      [5.32, 4.05],
      [5.6, 4.35],
      [6, 4.4],
      [6.4, 4.32],
      [5.75, 4.08],
      [6.25, 3.98],
    ])
      m.box([u, y, Z + 0.045], [0.05, 0.07, 0.05], STEEL);
    for (const [u, drop] of [
      [5.05, 0.7],
      [5.22, 0.45],
      [5.36, 0.85],
    ])
      rod(
        m,
        [
          u,
          3.8,
          Z + 0.06,
          u + 0.05,
          3.7 - drop * 0.5,
          Z + 0.12,
          u,
          3.7 - drop,
          Z + 0.07,
        ],
        0.012,
        DARK,
        4,
      );
  });
  sign(m);
  recess(m);
  // A wide red container on wheels and wire cages of the shop beside the corner.
  m.at(-1.95, 0.14, 2.45, 0.75, () => {
    const red = paint("#b3201f", 0.1);
    m.tower(
      [
        { y: 0.16, p: rect(1.16, 0.84) },
        { y: 1.14, p: rect(1.36, 1.04) },
      ],
      red,
      red,
    );
    m.box([0, 1.14, 0], [1.4, 0.07, 1.08], paint("#4a1a18", 0.04));
    m.box([0, 1.2, 0], [1.3, 0.06, 0.94], paint("#3a1615", 0.04));
    for (const x of [-0.46, 0.46])
      for (const z of [-0.3, 0.3])
        m.box([x, 0, z], [0.06, 0.17, 0.16], paint("#1c1d1e", 0.02));
    for (const x of [-0.7, 0.7])
      m.box([x, 0.98, 0], [0.05, 0.05, 0.7], paint("#8f1a19", 0.05));
  });
  trolley(m, [1.35, 0.14, 3.82], 0.45, "#cf4f2a");
  trolley(m, [-0.5, 0.14, 3.1], 0.6);
  trolley(m, [-3.4, 0.14, 1.45], 0.8);
}
