import * as THREE from "three";
import type { Point } from "./kit";
import { type Finish, LAMP, METAL, SHOP, STONE } from "./skin";
import { Solid } from "./solid";

// Lakeside walls of the mall, from the Burj Khalifa round to the footbridge.
const SHORE: Point[] = [
  [181, 19],
  [193, 22],
  [213, 38],
  [228, 45],
  [236, 47],
  [239, 36],
  [264, 56],
  [285, 81],
  [301, 114],
  [301, 127],
  [304, 139],
  [316, 154],
  [326, 160],
  [344, 162],
  [355, 159],
  [369, 149],
  [407, 179],
  [450, 200],
];
const SAND: Finish = { kind: STONE, a: "#cfb88e", w: 1.6, h: 0.8 };
const PALE: Finish = { kind: STONE, a: "#ddd0b4", w: 2.4, h: 1 };
const DARK: Finish = {
  kind: SHOP,
  a: "#4d5f63",
  b: "#5d4d3b",
  w: 1.4,
  h: 2.2,
  fw: 0.07,
  fh: 0.05,
};

/**
 * Dubai Mall waterfront: three storeys of sandstone arches with terraces in
 * front, hung on the mapped walls. Coordinates are metres from the origin.
 */
export function dubaiMallFront(skin: THREE.Material) {
  const solid = new Solid();
  const top = 22.5;
  const bay = 9;
  const path: Point[] = [];
  // Even bays along the shore, corners kept.
  SHORE.forEach((a, i) => {
    const b = SHORE[i + 1];
    if (!b) {
      path.push(a);
      return;
    }
    const n = Math.max(
      1,
      Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / bay),
    );
    for (let k = 0; k < n; k++)
      path.push([
        a[0] + ((b[0] - a[0]) * k) / n,
        a[1] + ((b[1] - a[1]) * k) / n,
      ]);
  });
  const arc = 10;
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const t: Point = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    // The lake lies on the right when walking away from the tower.
    const n: Point = [-t[1], t[0]];
    const at = (u: number, d: number): Point => [
      a[0] + t[0] * u + n[0] * d,
      a[1] + t[1] * u + n[1] * d,
    ];
    const p3 = (u: number, y: number, d: number) => {
      const [x, z] = at(u, d);
      return new THREE.Vector3(x, y, z);
    };
    const flat = (points: [number, number][], d: number) =>
      solid.polygon(
        points.map(([u, y]) => p3(u, y, d)),
        points,
      );
    /** Wall pierced by one arch, with its reveal and glazing. */
    const arch = (
      y0: number,
      y1: number,
      half: number,
      spring: number,
      d: number,
      back: number,
      stone: Finish,
    ) => {
      const c = l / 2;
      const w = Math.min(half, l / 2 - 0.7);
      const curve: [number, number][] = [];
      for (let k = 0; k <= arc; k++) {
        const g = Math.PI - (k / arc) * Math.PI;
        curve.push([c + Math.cos(g) * w, spring + Math.sin(g) * w]);
      }
      solid.finish(stone);
      flat(
        [
          [0, y0],
          [c - w, y0],
          [c - w, y1],
          [0, y1],
        ],
        d,
      );
      flat(
        [
          [c + w, y0],
          [l, y0],
          [l, y1],
          [c + w, y1],
        ],
        d,
      );
      for (let k = 0; k < arc; k++) {
        const [p, q] = [curve[k], curve[k + 1]];
        flat([p, q, [q[0], y1], [p[0], y1]], d);
      }
      const edge: [number, number][] = [[c - w, y0], ...curve, [c + w, y0]];
      for (let k = 0; k + 1 < edge.length; k++) {
        const [p, q] = [edge[k], edge[k + 1]];
        solid.polygon(
          [
            p3(p[0], p[1], d),
            p3(p[0], p[1], back),
            p3(q[0], q[1], back),
            p3(q[0], q[1], d),
          ],
          [
            [0, p[1]],
            [d - back, p[1]],
            [d - back, q[1]],
            [0, q[1]],
          ],
        );
      }
      solid.finish(DARK);
      flat(
        [
          [c - w, y0],
          [c + w, y0],
          [c + w, spring],
          ...curve.slice(1, -1).reverse(),
          [c - w, spring],
        ],
        back,
      );
    };
    // Tall arches over two floors, a row of small ones above, then a cornice.
    arch(-1, 14.2, 3.3, 9.6, 2.9, 1.2, SAND);
    solid.finish(PALE);
    const band = (y: number, h: number, out: number, from = 0) => {
      const s: Point[] = [
        at(-0.02, from),
        at(-0.02, out),
        at(l + 0.02, out),
        at(l + 0.02, from),
      ];
      solid
        .strip([s[1], s[2]], y, y + h)
        .cap(s, y + h)
        .cap(s, y, true);
    };
    band(14.2, 0.7, 3.6);
    solid.finish(DARK).strip([at(0, 1.4), at(l, 1.4)], 14.9, 20.2);
    solid.finish(SAND);
    for (let k = 0; k <= 3; k++) {
      const u = (l * k) / 3;
      const s: Point[] = [
        at(u - 0.45, 1),
        at(u - 0.45, 2.4),
        at(u + 0.45, 2.4),
        at(u + 0.45, 1),
      ];
      solid.strip(s, 14.9, 20.2, 2);
    }
    solid.finish(PALE);
    band(20.2, 1.1, 2.8);
    band(21.3, top - 21.3, 3.3);
    // Pilaster and lantern between the arches.
    const s: Point[] = [
      at(-0.7, 2.9),
      at(-0.7, 3.4),
      at(0.7, 3.4),
      at(0.7, 2.9),
    ];
    solid.strip(s, -1, 14.2, 2);
    solid.finish({ kind: LAMP, a: "#e8dcc4", b: "#ffcf8a" });
    const g: Point[] = [
      at(-0.16, 3.4),
      at(-0.16, 3.7),
      at(0.16, 3.7),
      at(0.16, 3.4),
    ];
    solid.strip(g, 5, 6.1, 2).cap(g, 6.1).cap(g, 5, true);
    if (i % 3 === 1) {
      // Restaurant terrace: awning, screens and parasols' edge.
      solid.finish({ kind: METAL, a: i % 2 ? "#8c3b2c" : "#cfc6b4" });
      const lid: Point[] = [
        at(0.6, 2.4),
        at(0.6, 6.6),
        at(l - 0.6, 6.6),
        at(l - 0.6, 2.4),
      ];
      solid.strip(lid, 3.6, 3.95, 2).cap(lid, 3.95).cap(lid, 3.6, true);
      solid.finish({ kind: METAL, a: "#4a4038" });
      for (const u of [0.8, l - 0.8]) {
        const q = [
          at(u - 0.08, 6.3),
          at(u - 0.08, 6.46),
          at(u + 0.08, 6.46),
          at(u + 0.08, 6.3),
        ];
        solid.strip(q, -1, 3.6, 2);
      }
    }
  }
  const group = new THREE.Group();
  group.add(solid.build(skin));
  // The name in bronze letters on the wall of the widest lakeside stretch.
  const [a, b] = [new THREE.Vector2(285, 81), new THREE.Vector2(301, 114)];
  const t = b.clone().sub(a).normalize();
  const sign = lettering("THE DUBAI MALL", 22, "#5a432c");
  const m = a.clone().add(b).multiplyScalar(0.5);
  sign.position.set(m.x - t.y * 3.85, top - 1.8, m.y + t.x * 3.85);
  sign.rotation.y = Math.atan2(-t.y, t.x);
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
