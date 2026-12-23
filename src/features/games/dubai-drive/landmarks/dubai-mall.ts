import * as THREE from "three";
import type { Point } from "./kit";
import { type Finish, GLASS, LAMP, METAL, SHOP, STONE } from "./skin";
import { circle, Solid } from "./solid";

// Lakeside walls of the mall from the Burj Khalifa to the Address, as mapped;
// metres from the origin. The lake lies on the right all the way.
/** Round west end with its decks. */
const DECKS: Point[] = [
  [98, 35],
  [103, 42],
  [109, 48],
  [117, 52],
  [126, 54],
  [138, 54],
  [146, 51],
  [154, 44],
  [160, 36],
  [165, 27],
];
/** White hollow front beside it. */
const HOLLOW: Point[] = [
  [165, 27],
  [170, 22],
  [176, 19.6],
  [182, 19],
  [190, 20.4],
  [197, 25.5],
  [205, 33],
  [213, 38],
  [224, 43],
  [236, 47],
];
/** The two sandstone fronts either side of the drum. */
const WEST: Point[] = [
  [239, 36],
  [252, 46],
  [264, 56],
  [275, 68],
  [285, 81],
  [294, 97],
  [301, 114],
];
const EAST: Point[] = [
  [369, 149],
  [387, 164.5],
  [407, 179],
  [428, 190],
  [450, 200],
];
const DRUM = { x: 338.5, z: 124, r: 40 };

const SAND: Finish = { kind: STONE, a: "#c3ae8c", w: 1.8, h: 0.9 };
const SMOOTH: Finish = { kind: STONE, a: "#c3ae8c" };
const PALE: Finish = { kind: STONE, a: "#cfc2a8", w: 2.4, h: 1 };
const WHITE: Finish = { kind: METAL, a: "#efeee9", w: 3, h: 9 };
const DARK: Finish = { kind: METAL, a: "#3b3a38" };
const PANEL: Finish = { kind: METAL, a: "#8f918f", w: 1.6, h: 3 };
const GLASSY: Finish = {
  kind: SHOP,
  a: "#46585c",
  b: "#3a3c3d",
  w: 1.7,
  h: 3.4,
  fw: 0.06,
  fh: 0.04,
};
/** Upper windows: rooms lit here and there, not all evening. */
const ROOMS: Finish = { ...GLASSY, kind: GLASS };
const RAIL: Finish = {
  ...GLASSY,
  kind: GLASS,
  a: "#a9c0c2",
  b: "#e8e8e4",
  w: 1.5,
  h: 9,
};
/** Yellow lines of light round every opening, and the stone they wash. */
const LINE: Finish = { kind: LAMP, a: "#e8d9a8", b: "#ffbe3c" };
const WASH: Finish = { kind: LAMP, a: "#a8977a", b: "#4a3009" };

/** Flat upright part of a front: u along the wall, d out from it. */
class Bay {
  readonly l: number;
  readonly solid: Solid;
  private a: Point;
  private t: Point;
  constructor(solid: Solid, a: Point, b: Point) {
    this.solid = solid;
    this.a = a;
    this.l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    this.t = [(b[0] - a[0]) / this.l, (b[1] - a[1]) / this.l];
  }
  at(u: number, d: number): Point {
    const { a, t } = this;
    return [a[0] + t[0] * u - t[1] * d, a[1] + t[1] * u + t[0] * d];
  }
  corners(u0: number, u1: number, y0: number, y1: number, d: number) {
    const [p, q] = [this.at(u0, d), this.at(u1, d)];
    return [
      new THREE.Vector3(p[0], y0, p[1]),
      new THREE.Vector3(q[0], y0, q[1]),
      new THREE.Vector3(q[0], y1, q[1]),
      new THREE.Vector3(p[0], y1, p[1]),
    ];
  }
  pane(u0: number, u1: number, y0: number, y1: number, d: number) {
    this.solid.polygon(this.corners(u0, u1, y0, y1, d), [
      [u0, y0],
      [u1, y0],
      [u1, y1],
      [u0, y1],
    ]);
  }
  /** Block from depth d0 to d1. */
  slab(
    u0: number,
    u1: number,
    y0: number,
    y1: number,
    d0: number,
    d1: number,
    ends = true,
  ) {
    const [a, b, c, e] = [
      this.at(u0, d0),
      this.at(u0, d1),
      this.at(u1, d1),
      this.at(u1, d0),
    ];
    this.solid
      .strip(ends ? [a, b, c, e] : [b, c], y0, y1, 2)
      .cap([a, b, c, e], y1)
      .cap([a, b, c, e], y0, true);
  }
  /** Wall at depth d with one square opening cut `deep` metres into it. */
  opening(
    [u0, u1, y0, y1]: number[],
    [bottom, top]: number[],
    d: number,
    deep: number,
    stone: Finish,
  ) {
    const { l, solid } = this;
    solid.finish(stone);
    this.pane(0, u0, bottom, top, d);
    this.pane(u1, l, bottom, top, d);
    this.pane(u0, u1, y1, top, d);
    if (y0 > bottom) this.pane(u0, u1, bottom, y0, d);
    // Stepped frame in the reveal, washed by the line of light on its edge.
    const m = 0.42;
    const open = y0 <= bottom;
    const ring = (f: Finish, i: number, w: number, z: number) => {
      solid.finish(f);
      const low = open ? y0 : y0 + i;
      this.pane(u0 + i, u0 + i + w, low, y1 - i, z);
      this.pane(u1 - i - w, u1 - i, low, y1 - i, z);
      this.pane(u0 + i + w, u1 - i - w, y1 - i - w, y1 - i, z);
      if (!open) this.pane(u0 + i + w, u1 - i - w, low, low + w, z);
    };
    ring(LINE, -0.09, 0.18, d + 0.05);
    ring(WASH, 0.05, m, d - 0.12);
    const [i0, i1, j0, j1] = [u0 + m, u1 - m, open ? y0 : y0 + m, y1 - m];
    solid.finish(PANEL);
    const edge = (p: Point, q: Point) => {
      const [a, b] = [this.at(p[0], d - 0.12), this.at(p[0], d - deep)];
      const [c, e] = [this.at(q[0], d - deep), this.at(q[0], d - 0.12)];
      solid.polygon([
        new THREE.Vector3(a[0], p[1], a[1]),
        new THREE.Vector3(b[0], p[1], b[1]),
        new THREE.Vector3(c[0], q[1], c[1]),
        new THREE.Vector3(e[0], q[1], e[1]),
      ]);
    };
    edge([i0, j0], [i0, j1]);
    edge([i0, j1], [i1, j1]);
    edge([i1, j1], [i1, j0]);
    if (!open) edge([i1, j0], [i0, j0]);
    return [i0, i1, j0, j1];
  }
}

/** Smooth line through the given points, and lines beside it. */
function curve(points: Point[], count: number) {
  const line = new THREE.CatmullRomCurve3(
    points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    "centripetal",
  );
  const all = line.getSpacedPoints(count);
  return (d: number | ((s: number) => number), from = 0, to = 1): Point[] => {
    const list: Point[] = [];
    for (let i = Math.round(from * count); i <= Math.round(to * count); i++) {
      const [p, q] = [all[Math.max(i - 1, 0)], all[Math.min(i + 1, count)]];
      const l = Math.hypot(q.x - p.x, q.z - p.z);
      const out = typeof d === "number" ? d : d(i / count);
      list.push([
        all[i].x - ((q.z - p.z) / l) * out,
        all[i].z + ((q.x - p.x) / l) * out,
      ]);
    }
    return list;
  };
}

/** Five white terrace decks round a dark glass bow. */
function terraces(solid: Solid) {
  const beside = curve(DECKS, 40);
  const back = beside(-1).reverse();
  const swell = (s: number) => Math.max(Math.sin(Math.PI * s), 0) ** 0.4;
  const reach = [5.2, 6.6, 7, 6.4, 5.2, 3.6];
  reach.forEach((r, k) => {
    const y = 4.7 + k * 4.6;
    const edge = (d: number) => beside((s) => 0.5 + (r - 0.5 + d) * swell(s));
    const plate = [...edge(0), ...back];
    solid.finish(k % 2 ? ROOMS : GLASSY);
    solid.strip(beside(0.4), k ? y - 4 : -1, y);
    solid
      .finish(WHITE)
      .strip(edge(0), y, y + 0.55)
      .cap(plate, y + 0.55);
    // Warm light under every deck.
    solid
      .finish({ kind: LAMP, a: "#8b867c", b: "#3b2a12" })
      .cap(plate, y, true);
    if (k > 4) return;
    solid.finish(RAIL).strip(edge(-0.25), y + 0.55, y + 1.6);
    solid.finish(LINE).strip(edge(0.03), y + 0.12, y + 0.24);
  });
  // The two upper floors stand clear of the mapped roof.
  const crown = beside(0.4);
  solid.finish(GLASSY).strip([crown[crown.length - 1], crown[0]], 19, 27.7);
  solid.finish(WHITE);
  beside(4.2, 0.12, 0.88).forEach((p, i) => {
    if (i % 5 === 0) solid.wall(circle(0.22, 8, ...p), -1, 4.7);
  });
}

/** White hollow front: a glazed band under a thin roof, a lit canopy below. */
function hollow(solid: Solid) {
  const beside = curve(HOLLOW, 36);
  const [a, b] = [5 / 36, 30 / 36];
  solid.finish(GLASSY).strip(beside(0.4), -1, 5.4);
  solid.finish(GLASSY).strip(beside(0.5, a, b), 7.4, 15);
  solid.finish(WHITE);
  solid.strip(beside(1.1), 5.4, 7.4).strip(beside(1.1), 15, 20.6);
  solid.strip(beside(1.1, 0, a), 7.4, 15).strip(beside(1.1, b, 1), 7.4, 15);
  const sill = [...beside(1.1, a, b), ...beside(0.4, a, b).reverse()];
  solid.cap(sill, 7.4).cap(sill, 15, true);
  const slab = (
    out: (s: number) => number,
    y: number,
    h: number,
    under: Finish,
  ) => {
    const ring = [...beside(out), ...beside(-0.6).reverse()];
    solid
      .finish(WHITE)
      .wall(ring, y, y + h)
      .cap(ring, y + h);
    solid.finish(under).cap(ring, y, true);
  };
  slab(() => 2.4, 20.6, 0.4, WHITE);
  slab((s) => 1.1 + 5 * Math.max(Math.sin(Math.PI * s), 0) ** 0.5, 5.4, 0.6, {
    kind: LAMP,
    a: "#d9c9a0",
    b: "#a86d1e",
  });
}

/** Sandstone front of square bays: shops, posters and a terrace on top. */
function front(solid: Solid, posters: Posters, path: Point[], first: number) {
  const beside = curve(path, 200)(0);
  const count = Math.round(
    path.reduce(
      (s, p, i) =>
        i ? s + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0,
      0,
    ) / 8.6,
  );
  const joint = (k: number) => beside[Math.round((k / count) * 200)];
  const deck = 13.3;
  for (let i = 0; i < count; i++) {
    const bay = new Bay(solid, joint(i), joint(i + 1));
    const { l } = bay;
    // Bays counted from the drum, where the upper wall is fluted.
    const k = first ? i : count - 1 - i;
    const tall = k % 4 === 1;
    const [u0, u1] = [0.95, l - 0.95];
    const shop = bay.opening(
      [u0, u1, -1, tall ? 3.9 : 9.3],
      [-1, tall ? 4.5 : 9.9],
      4,
      1.1,
      SAND,
    );
    solid.finish(GLASSY);
    bay.pane(shop[0], shop[1], -1, tall ? shop[3] : 4.2, 2.9);
    if (tall) {
      const [a, b, c, d] = bay.opening(
        [u0, u1, 5, 12.7],
        [4.5, deck],
        4,
        0.35,
        SAND,
      );
      posters.add(bay.corners(a, b, c, d, 3.7), 2 + ((k >> 2) % 3));
    } else {
      solid.finish(ROOMS);
      bay.pane(shop[0], shop[1], 5.4, shop[3], 2.9);
      solid.finish(PANEL);
      bay.pane(shop[0], shop[1], 4.2, 5.4, 2.95);
      const [a, b, c, d] = bay.opening(
        [u0 + 0.5, u1 - 0.5, 10.3, 12.9],
        [9.9, deck],
        4,
        0.35,
        SAND,
      );
      posters.add(bay.corners(a, b, c, d, 3.7), k % 2);
    }
    solid.finish(DARK);
    bay.slab(shop[0], shop[1], 4.15, 4.35, 2.9, 5.6);
    // Narrow piers hide the joints of the bent wall.
    solid.finish(SMOOTH);
    bay.slab(-0.45, 0.45, -1, deck + 0.7, 3.4, 4.14);
    solid.finish(LINE);
    bay.slab(-0.12, 0.12, 0.1, 0.22, 4.14, 4.4);
    // Terrace: stone upstand, glass rail, now and then a thin canopy.
    solid.finish(PALE);
    bay.slab(-0.1, l + 0.1, deck, deck + 0.7, 3.6, 4.02, false);
    solid.cap(
      [bay.at(0, 0), bay.at(0, 3.6), bay.at(l, 3.6), bay.at(l, 0)],
      deck,
    );
    solid.finish(RAIL);
    bay.pane(0, l, deck + 0.7, deck + 1.3, 3.8);
    if (k > 1) {
      const c = l / 2;
      const [a, b, y0, y1] = bay.opening(
        [c - 2.7, c + 2.7, 14.6, 20],
        [deck, 21.6],
        0.6,
        0.4,
        SAND,
      );
      posters.add(bay.corners(a, b, y0 + 2.4, y1, 0.3), k % 2);
      solid.finish(ROOMS);
      bay.pane(a, b, y0, y0 + 2.4, 0.3);
      solid.finish(DARK);
      bay.slab(a, b, y0 + 2.3, y0 + 2.42, 0.3, 1.7);
      solid.finish(PALE);
      bay.slab(-0.05, l + 0.05, 21.6, 22, -0.8, 0.85);
      if (k % 5 === 2 || k % 5 === 3) {
        solid.finish(WHITE);
        bay.slab(0.2, l - 0.2, 16.5, 16.62, 1.9, 4.6);
        for (const u of [0.6, l - 0.6])
          bay.slab(u - 0.05, u + 0.05, deck, 16.5, 3.4, 3.5);
      }
    } else {
      solid.finish(SMOOTH);
      bay.pane(0, l, deck, 23.6, 0.6);
      bay.slab(-0.05, l + 0.05, 23.6, 24, -0.8, 1.05);
      for (let u = 0.3; u < l; u += 0.86)
        bay.slab(u - 0.16, u + 0.16, deck, 23.6, 0.6, 0.95);
    }
  }
}

/** Round hall by the footbridge: pointed slits, louvres and a glass box. */
function drum(solid: Solid) {
  const { x, z, r } = DRUM;
  const p = (deg: number, d = 0): Point => {
    const a = (deg * Math.PI) / 180;
    return [x + Math.cos(a) * (r + d), z + Math.sin(a) * (r + d)];
  };
  // Angles run down from the west front to the east front, lake on the right.
  const arc = (from: number, to: number, d = 0) => {
    const n = Math.max(Math.ceil(Math.abs(to - from) / 4), 1);
    return Array.from({ length: n + 1 }, (_, i) =>
      p(from + ((to - from) * i) / n, d),
    );
  };
  const [top, groove] = [27.5, 18.5];
  const [low, high] = [17, 21.6];
  const slits = [
    ...[188, 180.5, 173, 165.5, 158, 150.5],
    ...[79, 71.5, 64, 56.5, 49, 41.5],
  ];
  let from = 200;
  const wall = (a: number, b: number) => {
    solid.finish(SAND);
    if (a > 145 || b < 84) solid.strip(arc(a, b), -1, groove);
  };
  for (const c of slits) {
    const [a, b] = [c + 1.5, c - 1.5];
    if (c === 79) {
      wall(from, 143);
      from = 84;
    }
    wall(from, a);
    solid.finish(SMOOTH);
    solid.strip([p(a), p(a, -0.8), p(b, -0.8), p(b)], -1, groove, 2);
    solid.cap([p(a), p(a, -0.8), p(b, -0.8), p(b)], groove, true);
    // Tall window below, a dark point above it.
    const at = (u: number, y: number) => {
      const q = p(c - u * 1.5, -0.72);
      return new THREE.Vector3(q[0], y, q[1]);
    };
    const shape = (list: Point[]) =>
      solid.polygon(
        list.map(([u, y]) => at(u, y)),
        list,
      );
    solid.finish(ROOMS);
    shape([
      [-0.62, -1],
      [0.62, -1],
      [0.62, 7.6],
      [-0.62, 7.6],
    ]);
    solid.finish({ ...GLASSY, w: 0, h: 0, fw: 0, fh: 0, a: "#2f3536" });
    shape([
      [-0.5, 9.6],
      [0.5, 9.6],
      [0, 16.8],
    ]);
    from = b;
  }
  wall(from, 34);
  solid.finish(SAND);
  solid.strip(arc(200, 143), groove, top).strip(arc(84, 34), groove, top);
  solid.strip(arc(143, 84), high, top);
  solid.strip([...arc(34, -160)], 19, top);
  // Louvres over the bridge: dark slots between pale bars.
  solid.strip(arc(143, 84), 9.4, low);
  solid.strip([p(143), p(143, -1.3)], low, high);
  solid.strip([p(84, -1.3), p(84)], low, high);
  solid.finish({ kind: METAL, a: "#4c3b30", w: 4, h: 1 });
  solid.strip(arc(143, 84, -1.2), low, high);
  solid.finish(PALE);
  for (let y = low + 0.3; y < high - 0.3; y += 0.86) {
    const bar = [...arc(143, 84, 0.12), ...arc(84, 143, -0.9)];
    solid
      .strip(arc(143, 84, 0.12), y, y + 0.42)
      .cap(bar, y + 0.42)
      .cap(bar, y, true);
  }
  solid.finish(GLASSY).strip(arc(143, 84), -1, 9.4);
  // Set-back metal roof, gently domed.
  const rim = [...arc(200, -160)].slice(0, -1);
  const ring = (d: number) => arc(200, -160, d).slice(0, -1);
  solid.finish(PALE).cap(rim, top, false, [ring(-3)]);
  const lid: Finish = { kind: METAL, a: "#9aa0a2", w: 3, h: 1.5 };
  solid.finish(lid).wall(ring(-3), top, top + 1.5);
  solid.wall(
    ring(-3),
    top + 1.5,
    top + 3.2,
    0.9,
    circleLike(ring(-3), x, z, 0.55),
  );
  solid.cap(circleLike(ring(-3), x, z, 0.55), top + 3.2);
  // Glass box hung over the landing of the footbridge.
  const [a, b, out] = [139, 88, 6];
  const box = [...arc(a, b, out), ...arc(b, a, 0.1)];
  const face = [p(a, 0.1), ...arc(a, b, out), p(b, 0.1)];
  solid.finish({ ...GLASSY, a: "#8a7a4e", b: "#b7a06a", w: 2.6, h: 5.2 });
  solid.strip(face, 10.4, 15.6);
  const lip = [
    p(a + 0.4, 0.1),
    ...arc(a + 0.4, b - 0.4, out + 0.3),
    p(b - 0.4, 0.1),
  ];
  const lips = [...arc(a + 0.4, b - 0.4, out + 0.3), ...arc(b, a, 0.1)];
  solid
    .finish(SMOOTH)
    .strip(lip, 15.6, 16.4)
    .cap(lips, 16.4)
    .cap(lips, 15.6, true);
  solid.finish(WHITE).strip(lip, 9.9, 10.4).cap(box, 10.4);
  solid.finish({ kind: LAMP, a: "#d9d2c2", b: "#8a6428" }).cap(lips, 9.9, true);
}

const circleLike = (ring: Point[], x: number, z: number, s: number) =>
  ring.map(([u, v]): Point => [x + (u - x) * s, z + (v - z) * s]);

/** Dark boards with the name of the mall and tall pictures, one texture. */
class Posters {
  private position: number[] = [];
  private uv: number[] = [];
  /** Tiles 0 and 1 are the name boards, 2 to 4 the pictures. */
  add(q: THREE.Vector3[], tile: number) {
    const [u0, u1, v0, v1] =
      tile < 2
        ? [tile / 2, (tile + 1) / 2, 0.75, 1]
        : [(tile - 2) / 3, (tile - 1) / 3, 0, 0.75];
    const uv = [u0, v0, u1, v0, u1, v1, u0, v1];
    for (const k of [0, 1, 2, 0, 2, 3]) {
      this.position.push(...q[k].toArray());
      this.uv.push(uv[k * 2], uv[k * 2 + 1]);
    }
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.position, 3),
    );
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    g.computeVertexNormals();
    const map = new THREE.CanvasTexture(boards());
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({
        map,
        emissiveMap: map,
        emissive: "#ffffff",
        emissiveIntensity: 0,
        roughness: 0.4,
      }),
    );
  }
}

function boards() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const c = canvas.getContext("2d");
  if (!c) return canvas;
  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  c.textAlign = "center";
  ["THE\nDUBAI MALL", "دبي مول"].forEach((text, i) => {
    fill("#1e1f22", i * 512, 0, 512, 256);
    c.fillStyle = "#e9e4d8";
    const lines = text.split("\n");
    lines.forEach((line, k) => {
      c.font = `500 ${lines.length > 1 && !k ? 26 : 50}px 'Helvetica Neue', Arial, sans-serif`;
      c.fillText(line, i * 512 + 256, lines.length > 1 ? 104 + k * 56 : 146);
    });
  });
  // Made-up pictures: a pale card, a night blue one and a warm one.
  const [w, top, h] = [1024 / 3, 256, 768];
  const looks = [
    ["#efe6cf", "#c9b68a", "#6b5d47"],
    ["#182338", "#2f7ea6", "#cfe4ea"],
    ["#d98f93", "#f3d9cf", "#7c2f3c"],
  ];
  looks.forEach(([ground, shape, ink], i) => {
    const x = i * w;
    fill(ground, x, top, w, h);
    c.save();
    c.beginPath();
    c.rect(x, top, w, h);
    c.clip();
    c.fillStyle = shape;
    for (let k = 0; k < 3; k++) {
      c.globalAlpha = 0.9 - k * 0.25;
      c.beginPath();
      c.ellipse(
        x + w * (0.5 + (k - 1) * 0.16),
        top + h * (0.4 + k * 0.1),
        w * (0.3 - k * 0.05),
        h * (0.24 - k * 0.03),
        0.5 * (i - 1) + k * 0.4,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    c.restore();
    fill(ink, x + w * 0.2, top + h * 0.82, w * 0.6, 8);
    fill(ink, x + w * 0.32, top + h * 0.86, w * 0.36, 5);
  });
  return canvas;
}

/**
 * Dubai Mall towards the fountain lake: round decks at the west end, a white
 * hollow front, flat sandstone with square lit bays, and the round hall by the
 * footbridge. Plan as mapped; heights and bay sizes estimated by eye.
 */
export function dubaiMallFront(skin: THREE.Material) {
  const solid = new Solid();
  const posters = new Posters();
  terraces(solid);
  hollow(solid);
  front(solid, posters, WEST, 0);
  front(solid, posters, EAST, 1);
  drum(solid);
  const group = new THREE.Group();
  group.add(solid.build(skin), posters.build());
  // The name in bronze letters over the terrace of the west front.
  const bay = new Bay(solid, [264, 56], [285, 81]);
  const sign = lettering("THE DUBAI MALL", 14, "#5a432c");
  const [x, z] = bay.at(bay.l / 2, 1.6);
  const [u, v] = bay.at(bay.l / 2, 2.6);
  sign.position.set(x, 22.9, z);
  sign.rotation.y = Math.atan2(u - x, v - z);
  group.add(sign);
  return group;
}

/** Flat words `width` metres long, lit after dark; faces +z. */
export function lettering(text: string, width: number, color: string) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const font = "600 96px 'Helvetica Neue', Arial, sans-serif";
  if (ctx) {
    ctx.font = font;
    canvas.width = Math.ceil(ctx.measureText(text).width) + 16;
    canvas.height = 112;
    ctx.font = font;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.fillText(text, 8, 58);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 4;
  const height = (width * canvas.height) / canvas.width;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({
      color,
      alphaMap: map,
      alphaTest: 0.4,
      emissive: "#ffe6b8",
      emissiveIntensity: 0,
      roughness: 0.5,
      side: THREE.DoubleSide,
    }),
  );
  return mesh;
}
