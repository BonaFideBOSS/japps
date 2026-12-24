// Furniture of beaches, parks, pitches and car parks, one geometry per kind.
import * as THREE from "three";
import { beam, block, cylinder, merge, type Part } from "./landmarks/kit";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** A cone or sail from rings of points, both sides visible. */
function sail(points: THREE.Vector3[][]) {
  const position: number[] = [];
  for (let j = 1; j < points.length; j++)
    for (let i = 1; i < points[j].length; i++) {
      const [a, b] = [points[j - 1][i - 1], points[j - 1][i]];
      const [c, d] = [points[j][i], points[j][i - 1]];
      for (const p of [a, b, c, a, c, d]) position.push(p.x, p.y, p.z);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.computeVertexNormals();
  return g;
}

function parasol() {
  const parts: Part[] = [];
  const ring = (r: number, y: number, sides = 8) =>
    Array.from({ length: sides + 1 }, (_, i) => {
      const a = (i / sides) * Math.PI * 2;
      return v(Math.cos(a) * r, y, Math.sin(a) * r);
    });
  parts.push([sail([ring(0.02, 2.62), ring(1.55, 2.15)]), "#efe8d8", 0.2]);
  parts.push([sail([ring(1.55, 2.15), ring(1.56, 2)]), "#e2d8c2", 0.7]);
  parts.push([cylinder(0.03, 0.03, 2.6), "#7a5a3a"]);
  for (const x of [-1.05, 1.05]) {
    parts.push([block(0.66, 0.05, 1.95, x, 0.28, 0.1), "#8a6a48"]);
    parts.push([block(0.6, 0.09, 1.3, x, 0.33, 0.4), "#f4efe4"]);
    const back = new THREE.BoxGeometry(0.6, 0.09, 0.75);
    back.rotateX(0.62).translate(x, 0.57, -0.52);
    parts.push([back, "#f4efe4"]);
    parts.push([block(0.58, 0.28, 0.06, x, 0, 0.95), "#8a6a48"]);
    parts.push([block(0.58, 0.28, 0.06, x, 0, -0.6), "#8a6a48"]);
  }
  parts.push([block(0.4, 0.4, 0.4, 0, 0, -0.45), "#8a6a48"]);
  return merge(parts);
}

function goal() {
  const parts: Part[] = [];
  const white = "#eeeeea";
  const [w, h, d] = [3.66, 2.44, 1.6];
  for (const s of [-1, 1]) {
    parts.push([beam(v(w * s, 0, 0), v(w * s, h, 0), 0.06), white]);
    parts.push([beam(v(w * s, h, 0), v(w * s, h, -0.6), 0.03, 4), white]);
    parts.push([beam(v(w * s, h, -0.6), v(w * s, 0, -d), 0.03, 4), white]);
  }
  parts.push([beam(v(-w, h, 0), v(w, h, 0), 0.06), white]);
  parts.push([beam(v(-w, 0.03, -d), v(w, 0.03, -d), 0.03, 4), white]);
  // A few cords read as netting from any distance.
  for (let i = 1; i < 15; i++) {
    const x = -w + (i / 15) * w * 2;
    parts.push([beam(v(x, h, -0.6), v(x, 0, -d), 0.008, 3), "#cfd3d2"]);
  }
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    const [y, z] = [h * (1 - t), -0.6 - (d - 0.6) * t];
    parts.push([beam(v(-w, y, z), v(w, y, z), 0.008, 3), "#cfd3d2"]);
  }
  return merge(parts);
}

function hoop() {
  const ring = new THREE.TorusGeometry(0.23, 0.02, 4, 10);
  ring.rotateX(Math.PI / 2).translate(0, 3.05, 0.95);
  return merge([
    [cylinder(0.09, 0.08, 3.1, 0, 0, -0.5), "#3d4a56"],
    [block(0.1, 0.1, 1.1, 0, 3.05, 0.02), "#3d4a56"],
    [block(1.8, 1.05, 0.05, 0, 2.9, 0.6), "#f0f0ec"],
    [block(0.6, 0.45, 0.02, 0, 3.1, 0.64), "#c8402f"],
    [ring, "#d9552b"],
  ]);
}

function playground() {
  const parts: Part[] = [];
  const blue = "#2f7fae";
  const red = "#d2473a";
  const yellow = "#e6b23a";
  // A tower with a roof, a slide and a climbing net.
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    parts.push([cylinder(0.06, 0.06, 3.2, x, 0, z), blue]);
  parts.push([block(2.1, 0.1, 2.1, 0, 1.4), yellow]);
  const roof = new THREE.ConeGeometry(1.75, 0.9, 4).rotateY(Math.PI / 4);
  parts.push([roof.translate(0, 3.65, 0), red]);
  for (const z of [-1, 1])
    parts.push([block(2, 0.5, 0.05, 0, 1.75, z), z < 0 ? red : blue]);
  const slide = new THREE.BoxGeometry(0.62, 0.05, 3);
  slide.rotateX(0.5).translate(0, 0.75, 0);
  parts.push([
    slide
      .clone()
      .rotateY(Math.PI / 2)
      .translate(2.3, 0, 0),
    yellow,
  ]);
  for (const s of [-0.33, 0.33]) {
    const side = new THREE.BoxGeometry(0.04, 0.22, 3).rotateX(0.5);
    side
      .translate(s, 0.85, 0)
      .rotateY(Math.PI / 2)
      .translate(2.3, 0, 0);
    parts.push([side, yellow]);
  }
  for (let i = 0; i < 6; i++)
    parts.push([
      beam(v(-1, 1.4 - i * 0.24, -1), v(-1, 1.4 - i * 0.24, 1), 0.03, 4),
      red,
    ]);
  // Swings.
  for (const x of [-6.4, -3.4])
    for (const z of [-0.8, 0.8])
      parts.push([beam(v(x, 0, z), v(x, 2.4, 0), 0.05), blue]);
  parts.push([beam(v(-6.4, 2.4, 0), v(-3.4, 2.4, 0), 0.05), blue]);
  for (const x of [-5.6, -4.2]) {
    for (const s of [-0.22, 0.22])
      parts.push([beam(v(x + s, 0.5, 0), v(x + s, 2.4, 0), 0.012, 3), "#777"]);
    parts.push([block(0.5, 0.05, 0.22, x, 0.47), "#333"]);
  }
  // Shade sails over the lot, as everywhere in Dubai.
  const cloth = (x: number, z: number, y: number) => v(x, y, z);
  parts.push([
    sail([
      [cloth(-7.4, -4, 4.7), cloth(-1.8, -3.4, 3.9), cloth(3.6, -4, 5.2)],
      [cloth(-6.8, 0, 4.1), cloth(-1.8, 0, 4.5), cloth(3, 0, 4.5)],
      [cloth(-7.4, 4, 5.2), cloth(-1.8, 3.4, 4.2), cloth(3.6, 4, 4.7)],
    ]),
    "#d8c39a",
    1,
  ]);
  for (const [x, z, y] of [
    [-7.5, -4.1, 4.8],
    [3.7, -4.1, 5.3],
    [-7.5, 4.1, 5.3],
    [3.7, 4.1, 4.8],
  ])
    parts.push([cylinder(0.09, 0.07, y, x, 0, z), "#e4e4e0"]);
  return merge(parts);
}

/** Five metres of car-park shade: one post, two arms and curved fabric. */
function shade() {
  const parts: Part[] = [];
  const steel = "#d9dad8";
  parts.push([cylinder(0.11, 0.09, 2.5, 0, 0, -2.4), steel]);
  parts.push([beam(v(0, 2.4, -2.4), v(0, 3.05, 0), 0.07), steel]);
  parts.push([beam(v(0, 3.05, 0), v(0, 2.7, 2.6), 0.05), steel]);
  const rows: THREE.Vector3[][] = [];
  for (let j = 0; j <= 4; j++) {
    const t = j / 4;
    const y = 2.5 + Math.sin(t * Math.PI * 0.85) * 0.75;
    rows.push(
      Array.from({ length: 5 }, (_, i) => {
        const s = i / 4 - 0.5;
        // The cloth sags between one frame and the next.
        return v(
          s * 5,
          y - 0.28 * (1 - Math.cos(s * Math.PI * 2)) * 0.5,
          -2.7 + t * 5.3,
        );
      }),
    );
  }
  parts.push([sail(rows), "#e9e2d0", 0.6]);
  return merge(parts);
}

export function outdoorGeometries(): Record<number, THREE.BufferGeometry> {
  return {
    50: parasol(),
    51: goal(),
    52: hoop(),
    53: playground(),
    54: merge([
      [block(0.5, 0.42, 0.1, -0.8), "#c9c0ae"],
      [block(1.7, 0.12, 0.7), "#cdb892"],
    ]),
    55: shade(),
    56: merge([
      [cylinder(0.012, 0.012, 2.2), "#e8e8e0"],
      [block(0.5, 0.34, 0.01, 0.25, 1.85), "#d23b2f", 1],
    ]),
  };
}
