// Building blocks for hand-made models.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { loft, type Ring } from "../geometry";
import { patch } from "../shaders";

export { mergeGeometries };

/** A shape, its colour, and how it moves: 0 to 1 for cloth, 2 for water. */
export type Part = [THREE.BufferGeometry, string, number?];

export function merge(parts: Part[]) {
  const lively = parts.some(([, , live]) => live);
  const list = parts.map(([geometry, hex, live = 0]) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    for (const name of Object.keys(g.attributes))
      if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    const color = new THREE.Color(hex);
    const count = g.getAttribute("position").count;
    const data = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) color.toArray(data, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(data, 3));
    if (lively)
      g.setAttribute(
        "aLive",
        new THREE.BufferAttribute(new Float32Array(count).fill(live), 1),
      );
    return g;
  });
  const merged = mergeGeometries(list);
  for (const g of list) g.dispose();
  return merged;
}

export const cylinder = (
  r0: number,
  r1: number,
  h: number,
  x = 0,
  y = 0,
  z = 0,
  sides = 6,
) => new THREE.CylinderGeometry(r1, r0, h, sides).translate(x, y + h / 2, z);
export const block = (w: number, h: number, d: number, x = 0, y = 0, z = 0) =>
  new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);

export const standard = (options: THREE.MeshStandardMaterialParameters) =>
  patch(new THREE.MeshStandardMaterial(options), "dubai-landmark");
export const white = () => standard({ color: "#f1f0ea", roughness: 0.5 });
export const steel = () =>
  standard({
    color: "#d5d8d8",
    roughness: 0.35,
    metalness: 0.5,
  });
/** Self-lit glass: glows once `setLandmarkNight` raises the intensity. */
export const glass = (color = "#3f6577", glow = "#ffca7a") =>
  standard({
    color,
    roughness: 0.12,
    metalness: 0.35,
    emissive: glow,
    emissiveIntensity: 0,
    side: THREE.DoubleSide,
  });

export function surface(
  cols: number,
  rows: number,
  at: (u: number, v: number) => THREE.Vector3,
) {
  const g = new THREE.PlaneGeometry(1, 1, cols, rows);
  const p = g.getAttribute("position");
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const v = at(i / cols, j / rows);
      p.setXYZ(j * (cols + 1) + i, v.x, v.y, v.z);
    }
  g.computeVertexNormals();
  return g;
}

export function beam(a: THREE.Vector3, b: THREE.Vector3, r: number, sides = 6) {
  const d = b.clone().sub(a);
  const g = new THREE.CylinderGeometry(r, r, d.length(), sides);
  g.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      d.clone().normalize(),
    ),
  );
  const m = a.clone().add(b).multiplyScalar(0.5);
  return g.translate(m.x, m.y, m.z);
}

export const centre = (ring: [number, number][]): [number, number] => {
  const n = ring.length - 1;
  let x = 0;
  let z = 0;
  for (let i = 0; i < n; i++) {
    x += ring[i][0] / n;
    z += ring[i][1] / n;
  }
  return [x, z];
};

export type Point = [number, number];

/** Footprint around its own centre, wound the way walls expect. */
export function outline(footprint: Point[], cx: number, cz: number): Point[] {
  const ring = footprint.slice(0, -1).map(([x, z]): Point => [x - cx, z - cz]);
  let area = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    area += x * v - u * z;
  });
  return area < 0 ? ring : ring.reverse();
}

export function skinned(
  rings: Ring[],
  color: number[],
  roof: number[],
  seed: number,
  skin: THREE.Material,
) {
  const data = loft(rings, color, roof, seed);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(data.position, 3));
  for (const [name, [array, size]] of Object.entries(data.extra))
    g.setAttribute(
      name,
      new THREE.BufferAttribute(array, size, !(array instanceof Float32Array)),
    );
  g.setIndex(new THREE.BufferAttribute(data.index, 1));
  return new THREE.Mesh(g, skin);
}

export const scaled = (ring: Point[], s: number, dx = 0, dz = 0) =>
  ring.map(([x, z]): Point => [x * s + dx, z * s + dz]);

/** Unit vector along the longest diagonal of a ring. */
export function longAxis(ring: Point[]): Point {
  let best = [1, 0, 0];
  for (const a of ring)
    for (const b of ring) {
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d > best[2]) best = [(a[0] - b[0]) / d, (a[1] - b[1]) / d, d];
    }
  return [best[0], best[1]];
}

/** Hands over all children, of which there may be none, see `stage`. */
export function adopt(group: THREE.Group, model: THREE.Object3D) {
  for (const child of [...model.children]) group.add(child);
}

/** An empty group that builds its model whenever the yard asks for it. */
export function later(build: () => THREE.Group) {
  const group = new THREE.Group();
  group.userData.raise = () => {
    const model = build();
    group.rotation.copy(model.rotation);
    adopt(group, model);
  };
  return group;
}
