import * as THREE from "three";
import { fading, stage } from "../layers";
import type { Point } from "./kit";
import { type Finish, GOLD, LAMP, METAL, STONE } from "./skin";
import { circle, rect, Solid } from "./solid";

// Pairs of points at the water and at the fronts behind; metres from the
// Burj Khalifa, taken from the mapped shore with its small steps smoothed out.
/** From the lawns below the Burj Khalifa to the decks of the mall. */
const BANK: [Point, Point][] = [
  [
    [-97, 169],
    [-90, 152],
  ],
  [
    [-57, 184.2],
    [-58, 169],
  ],
  [
    [-23, 187],
    [-27, 173],
  ],
  [
    [12.4, 180.8],
    [4, 171.5],
  ],
  [
    [44.2, 166.9],
    [34, 161],
  ],
  [
    [76.3, 143.7],
    [70, 135.5],
  ],
  [
    [92.5, 127.5],
    [91, 115],
  ],
  [
    [115.7, 113.8],
    [109, 93],
  ],
  [
    [128.2, 104.6],
    [118, 66],
  ],
  [
    [142, 93.5],
    [138, 55],
  ],
];
const MALL: [Point, Point][] = [
  [
    [142, 93.5],
    [138, 55],
  ],
  [
    [161, 76.5],
    [156, 43],
  ],
  [
    [180, 75],
    [168, 25],
  ],
  [
    [203, 84],
    [190, 21],
  ],
  [
    [222, 75.5],
    [212, 38],
  ],
  [
    [237, 73],
    [236, 46],
  ],
  [
    [255, 90.5],
    [258, 51],
  ],
  [
    [271, 111],
    [283, 79],
  ],
  [
    [282, 129],
    [299, 109],
  ],
  [
    [293.5, 141],
    [302, 130],
  ],
  [
    [299, 156],
    [307, 145],
  ],
  [
    [308, 167.5],
    [318, 156],
  ],
];
const PLAZA: [Point, Point][] = [
  [
    [329, 180.5],
    [345, 162.5],
  ],
  [
    [355, 181.5],
    [362, 156],
  ],
  [
    [367, 184.2],
    [374, 153],
  ],
  [
    [383, 190.7],
    [404, 177],
  ],
  [
    [394.5, 198.7],
    [440, 196],
  ],
  [
    [398.6, 210.5],
    [450, 214],
  ],
  [
    [394, 222.5],
    [431, 238],
  ],
  [
    [385, 227.3],
    [405, 254],
  ],
  [
    [364, 228.7],
    [379, 243],
  ],
  [
    [349, 235.8],
    [361, 254],
  ],
  [
    [338, 244.7],
    [352, 272],
  ],
  [
    [331.2, 256.8],
    [345, 285],
  ],
  [
    [323.4, 263.8],
    [327, 290],
  ],
  [
    [312.2, 263.6],
    [305, 286],
  ],
  [
    [304.4, 255.6],
    [289.5, 268],
  ],
  [
    [301.9, 244.7],
    [287, 254],
  ],
];
/** Quays of Souk Al Bahar: from, to, and the way inland. */
const SOUK: [Point, Point, Point][] = [
  [
    [151.4, 243.4],
    [229.4, 198.7],
    [0.5, 0.866],
  ],
  [
    [143.6, 249.4],
    [173.4, 316],
    [0.913, -0.408],
  ],
  [
    [231.4, 199.6],
    [264.8, 218.4],
    [-0.491, 0.871],
  ],
];
/** Height of that quay, see lake-souk.ts. */
const QUAY = 2.2;

/** Bricks from red to brown, between bands of pale green-grey stone. */
const PLANK: Finish = { kind: STONE, a: "#8a675f", w: 0.45, h: 0.15 };
const BAND: Finish = { kind: STONE, a: "#b4b2a6", w: 1.1, h: 0.6 };
/** Grey-brown slabs with darker bands below the Burj Khalifa. */
const SLAB: Finish = { kind: STONE, a: "#a99683", w: 1.2, h: 0.6 };
const DARK: Finish = { kind: STONE, a: "#6b6a6a", w: 1.2, h: 0.6 };
const COPING: Finish = { kind: STONE, a: "#a9a59d", w: 1.2, h: 3 };
const RAIL: Finish = { kind: METAL, a: "#8f9794" };
const IRON: Finish = { kind: METAL, a: "#17191a" };
const POST: Finish = { kind: METAL, a: "#7c7a74" };
/** Pierced plates that let the light out. */
const PIERCED: Finish = { kind: GOLD, a: "#8f8a72", w: 0.5, h: 9 };
const BULB: Finish = { kind: LAMP, a: "#f1e2bd", b: "#ffd488" };
const LANTERN: Finish = { kind: LAMP, a: "#e2d8bd", b: "#ffcf84" };

/** Above the ground: hides the mapped footpaths, which run underneath. */
const TOP = 0.16;
const HEAD = 7.5;

/** Map heights every 50 m from (-100, 0), so the paving hugs the slopes. */
const HEIGHTS = [
  [2.2, 2.3, 2.3, 2.3, 2.2, 2.2, 2.2, 2.2, 2.2, 2.2, 2.3, 2.4, 2.5],
  [1.8, 1.8, 1.8, 1.9, 1.9, 1.9, 1.9, 2, 2, 2.1, 2.2, 2.3, 2.4],
  [1.6, 1.6, 1.6, 1.6, 1.6, 0.4, 0, 0.5, 1.9, 2, 2.2, 2.3, 2.4],
  [1.2, 1.6, 1.6, 1.2, 0, 0, 0, 0, 1, 2, 2.2, 2.3, 2.4],
  [1.2, 0.8, 0, 0, 0, 0, 0.4, 0.5, 0, 0, 1.7, 2.4, 2.5],
  [1.6, 0.8, 0, 0, 0, 0.8, 1.8, 2, 1.1, 1.7, 2.4, 2.5, 2.6],
  [1.6, 1.6, 0.4, 0.4, 0.8, 1.3, 2, 1.7, 2.4, 2.5, 2.6, 2.7, 2.7],
];
function ground(x: number, z: number) {
  const [u, v] = [(x + 100) / 50, z / 50];
  const [i, j] = [
    Math.min(Math.max(Math.floor(u), 0), 11),
    Math.min(Math.max(Math.floor(v), 0), 5),
  ];
  const [s, t] = [u - i, v - j];
  const [[a, b], [c, d]] = [j, j + 1].map((k) => HEIGHTS[k].slice(i, i + 2));
  // The same two triangles per square as the ground itself.
  return s > t ? a + s * (b - a) + t * (d - b) : a + t * (c - a) + s * (d - c);
}

/** Bulbs on a slack wire between two points. */
function string(solid: Solid, a: THREE.Vector3, b: THREE.Vector3, gap: number) {
  const n = Math.max(Math.round(a.distanceTo(b) / gap), 2);
  const at = (t: number) => {
    const p = a.clone().lerp(b, t);
    p.y -= 4 * t * (1 - t) * a.distanceTo(b) * 0.06;
    return p;
  };
  solid.finish(IRON);
  solid.tube(
    Array.from({ length: 6 }, (_, i) => at(i / 5)),
    0.012,
    3,
  );
  solid.finish(BULB);
  for (let i = 1; i < n; i++) {
    const p = at(i / n);
    const y = p.y - 0.2;
    solid.wall(
      circle(0.06, 3, p.x, p.z),
      y + 0.03,
      y + 0.17,
      0,
      circle(0.03, 3, p.x, p.z),
    );
  }
}

/** Paved promenade, its railing and pattern-cut lamp columns. */
function promenade(
  solid: Solid,
  tall: Solid,
  small: Solid,
  pairs: [Point, Point][],
  lamps: [number, number],
  [field, band]: [Finish, Finish] = [PLANK, BAND],
) {
  const line = (side: 0 | 1) =>
    new THREE.CatmullRomCurve3(
      pairs.map((p) => new THREE.Vector3(p[side][0], 0, p[side][1])),
      false,
      "centripetal",
    );
  const [shore, front] = [line(0), line(1)];
  const long = shore.getLength();
  // The same share of both lines, so the bands fan out in the bends.
  const at = (s: number, t: number) => {
    const u = Math.min(Math.max(s, 0), 1);
    const p = shore.getPoint(u).lerp(front.getPoint(u), t);
    return p.setY(ground(p.x, p.z) + TOP);
  };
  const count = Math.round(long / 5.4);
  const half = 0.55 / long;
  const strip = (s0: number, s1: number, finish: Finish) => {
    // Bands bow a little on their way from the fronts to the water.
    const bow = (t: number) => (Math.sin(Math.PI * t) * 1.8) / long;
    const p = (u: number, t: number) => at(s0 + (s1 - s0) * u + bow(t), t);
    solid.finish(finish).sheet(finish === band ? 1 : 3, 5, p, (u, t) => {
      const q = p(u, t);
      return finish === band
        ? [q.x, q.z]
        : [(s0 + (s1 - s0) * u) * long, t * p(u, 0).distanceTo(p(u, 1))];
    });
  };
  for (let k = 0; k < count; k++) {
    strip(k / count + half, (k + 1) / count - half, field);
    if (k) strip(k / count - half, k / count + half, band);
  }
  // Stone edge down into the lake, railing 0.35 m behind it.
  const points = shore.getSpacedPoints(Math.round(long / 2.5));
  const edge = points.map((p): Point => [p.x, p.z]);
  const paved = (x: number, z: number) => ground(x, z) + TOP;
  solid.finish(COPING).strip(edge, -1.5, paved);
  const flow = (i: number) =>
    points[Math.min(i + 1, points.length - 1)]
      .clone()
      .sub(points[Math.max(i - 1, 0)])
      .normalize();
  const inland = (i: number, d: number) => {
    const t = flow(i);
    const p = points[i]
      .clone()
      .add(new THREE.Vector3(t.z, 0, -t.x).multiplyScalar(d));
    p.y = paved(p.x, p.z);
    return p;
  };
  points.forEach((_, i) => {
    const p = inland(i, 0.35);
    solid.finish(RAIL);
    solid.wall(circle(0.05, 4, p.x, p.z), p.y, p.y + 1.16, 0);
    small.finish(RAIL);
    if (i + 1 === points.length) return;
    const q = inland(i + 1, 0.35);
    const up = (v: THREE.Vector3, y: number) => v.clone().setY(v.y + y);
    solid.beam(up(p, 1.08), up(q, 1.08), 0.03, 4);
    small.beam(up(p, 0.14), up(q, 0.14), 0.02, 4);
    const n = 14;
    for (let k = 1; k < n; k++) {
      const [a, b] = [(k - 0.08) / n, (k + 0.08) / n].map((t) =>
        p.clone().lerp(q, t),
      );
      small.polygon([up(a, 0.14), up(b, 0.14), up(b, 1.08), up(a, 1.08)]);
    }
  });
  // Lamp columns: two slim posts, a pierced box between them, a lit head.
  const [from, to] = lamps.map((s) => s * long);
  const n = Math.round((to - from) / 17);
  let last: THREE.Vector3 | null = null;
  for (let k = 0; k <= n; k++) {
    const i = Math.round(
      ((from + ((to - from) * k) / n) / long) * (points.length - 1),
    );
    const p = inland(i, 3.4);
    const t = flow(i);
    const turn = Math.atan2(t.z, t.x);
    tall.finish(COPING).box(1.1, 0.12, 0.7, p.x, p.y, p.z, turn);
    tall.finish(POST);
    for (const s of [-0.36, 0.36])
      tall.box(0.13, HEAD, 0.13, p.x + t.x * s, p.y, p.z + t.z * s, turn);
    tall
      .box(1, 0.1, 1, p.x, p.y + 3.5, p.z, turn)
      .box(1, 0.1, 1, p.x, p.y + 7, p.z, turn);
    tall.finish(PIERCED).box(0.92, 3.4, 0.92, p.x, p.y + 3.6, p.z, turn);
    tall.finish(BULB).box(0.8, 0.62, 0.8, p.x, p.y + HEAD - 0.1, p.z, turn);
    tall.finish(POST).box(1, 0.08, 1, p.x, p.y + HEAD + 0.52, p.z, turn);
    const tip = new THREE.Vector3(p.x, p.y + HEAD + 0.3, p.z);
    if (last) string(solid, last, tip, 1.1);
    last = tip;
  }
}

/** Black iron railing of the Souk quay, its bars joined in pointed arches. */
function iron(solid: Solid, small: Solid, a: Point, b: Point, inland: Point) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (s: number, y: number) => {
    const x = a[0] + ((b[0] - a[0]) * s) / l + inland[0] * 0.3;
    const z = a[1] + ((b[1] - a[1]) * s) / l + inland[1] * 0.3;
    return new THREE.Vector3(x, QUAY + y, z);
  };
  const bar = (s0: number, y0: number, s1: number, y1: number) =>
    small.polygon([
      at(s0 - 0.011, y0),
      at(s0 + 0.011, y0),
      at(s1 + 0.011, y1),
      at(s1 - 0.011, y1),
    ]);
  solid.finish(IRON);
  small.finish(IRON);
  const count = Math.round(l / 2.5);
  const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i <= count; i++) {
    const s = (l * i) / count;
    const p = at(s, 0);
    solid.box(0.14, 1.35, 0.14, p.x, p.y - 0.1, p.z, turn);
    if (i === count) break;
    const e = s + l / count;
    solid.beam(at(s, 1.14), at(e, 1.14), 0.035, 4);
    small.beam(at(s, 0.16), at(e, 0.16), 0.022, 4);
    const n = 9;
    const step = (e - s) / n;
    for (let k = 0; k < n; k++) {
      const u = s + step * (k + 0.5);
      bar(u, 0.16, u, 0.92);
      bar(u, 0.92, u + step / 2, 1.12);
      bar(u, 0.92, u - step / 2, 1.12);
    }
  }
}

/** Black iron lamp posts with two scrolled arms and yellow lanterns. */
function lanterns(solid: Solid, a: Point, b: Point, inland: Point) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.round(l / 9);
  // One post serves both quays where they meet.
  const first = inland[0] < 0 ? 1 : 0;
  const [tx, tz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  let last: THREE.Vector3 | null = null;
  for (let i = first; i <= n; i++) {
    const x = a[0] + (tx * l * i) / n + inland[0] * 1.5;
    const z = a[1] + (tz * l * i) / n + inland[1] * 1.5;
    const y0 = QUAY;
    solid.place.makeTranslation(0, y0, 0);
    solid.finish(IRON);
    solid.prism(rect(0.56, 0.56, x, z), -0.2, 0.95);
    solid.prism(rect(0.66, 0.66, x, z), 0.95, 1.05);
    solid.beam(
      new THREE.Vector3(x, 1, z),
      new THREE.Vector3(x, 5.3, z),
      0.09,
      8,
      0.055,
    );
    for (const y of [1.25, 2.5, 4.3])
      solid.prism(circle(0.13, 8, x, z), y, y + 0.09);
    solid.beam(
      new THREE.Vector3(x, 5.3, z),
      new THREE.Vector3(x, 5.75, z),
      0.09,
      6,
      0.01,
    );
    for (const s of [-1, 1]) {
      const p = (d: number, y: number) =>
        new THREE.Vector3(x + inland[0] * d * s, y, z + inland[1] * d * s);
      // The arm rises from the post, curls over and ends in a hook.
      solid.tube(
        [
          [0.05, 4.35],
          [0.24, 4.42],
          [0.4, 4.7],
          [0.46, 5.02],
          [0.6, 5.22],
          [0.78, 5.14],
          [0.84, 4.94],
          [0.76, 4.82],
        ].map(([d, y]) => p(d, y)),
        0.028,
        5,
      );
      const c = p(0.76, 0);
      const [w, m] = [circle(0.2, 6, c.x, c.z), circle(0.13, 6, c.x, c.z)];
      solid.wall(w, 4.6, 4.8, 0, circle(0.03, 6, c.x, c.z));
      solid.wall(circle(0.03, 6, c.x, c.z), 3.92, 4.02, 0, m);
      solid.finish(LANTERN).wall(m, 4.02, 4.6, 0, circle(0.18, 6, c.x, c.z));
      solid.finish(IRON);
    }
    solid.place.identity();
    const tip = new THREE.Vector3(x, y0 + 5.6, z);
    if (last) string(solid, last, tip, 0.9);
    last = tip;
  }
}

/**
 * Promenade round the fountain lake: plank paving with pale bands, railing and
 * lamps. Spacing and sizes by eye; the plan follows the mapped shore.
 */
export function fountainWalk(skin: THREE.Material) {
  const [solid, tall, small] = [new Solid(), new Solid(), new Solid()];
  promenade(solid, tall, small, MALL, [0.03, 0.76]);
  promenade(solid, tall, small, PLAZA, [0.17, 0.9]);
  for (const [a, b, inland] of SOUK) {
    lanterns(tall, a, b, inland);
    iron(solid, small, a, b, inland);
  }
  return stand(solid, tall, small, skin, WALK);
}

/** The same promenade further west, below the Burj Khalifa. */
export function fountainBank(skin: THREE.Material) {
  const [solid, tall, small] = [new Solid(), new Solid(), new Solid()];
  promenade(solid, tall, small, BANK, [0.04, 0.96], [SLAB, DARK]);
  return stand(solid, tall, small, skin, BANKS);
}

/**
 * Points above are counted from the tower; the model stands by the lake. Paving
 * and railings take shadows but cast none, which keeps the shadow map cheap.
 * Bars and knobs are only made for the view from the promenade itself.
 */
function stand(
  solid: Solid,
  tall: Solid,
  small: Solid,
  skin: THREE.Material,
  [x, z]: Point,
) {
  const group = new THREE.Group();
  const put = (part: Solid, ghost: boolean) => {
    const mesh = part.build(skin);
    mesh.geometry.translate(-x, -ground(x, z), -z);
    if (ghost) {
      mesh.userData.ghost = true;
      mesh.receiveShadow = true;
    }
    return mesh;
  };
  group.add(put(solid, true), put(tall, false));
  if (!stage.early) group.add(fading(put(small, true), 260));
  return group;
}

/** Where the two models are placed. */
export const WALK: Point = [250, 70];
export const BANKS: Point = [30, 172];
