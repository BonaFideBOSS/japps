import * as THREE from "three";
import { longAxis, type Point } from "./kit";
import { BALCONY, type Finish, GLASS, METAL, STONE, WINDOWS } from "./skin";
import { Solid } from "./solid";

const CREAM: Finish = {
  kind: WINDOWS,
  a: "#3d5a68",
  b: "#d3c9b7",
  w: 3.9,
  h: 3.5,
  fw: 0.2,
  fh: 0.34,
};
const SPINE: Finish = {
  kind: BALCONY,
  a: "#41626f",
  b: "#e4dfd4",
  w: 4.4,
  h: 3.5,
  fw: 0.06,
  fh: 0.2,
};
const SHELL: Finish = { kind: METAL, a: "#eceae4", w: 3, h: 3.5 };
const ROOF: Finish = { kind: STONE, a: "#cfc8ba", w: 1.2, h: 1.2 };

/**
 * Address Downtown, 302 m: a curved slab that steps in from both ends and
 * closes in a pointed crown between two sweeping blades.
 */
export function addressDowntown(ring: Point[], skin: THREE.Material) {
  const solid = new Solid();
  const [ax, az] = longAxis(ring);
  const local = ring.map(([x, z]): Point => [x * ax + z * az, z * ax - x * az]);
  const mid =
    (Math.max(...local.map((p) => p[0])) +
      Math.min(...local.map((p) => p[0]))) /
    2;
  const across =
    (Math.max(...local.map((p) => p[1])) +
      Math.min(...local.map((p) => p[1]))) /
    2;
  const long = Math.max(...local.map((p) => p[0])) - mid;
  const wide = Math.max(...local.map((p) => p[1])) - across;
  const world = (t: number, s: number): Point => [
    (t + mid) * ax - (s + across) * az,
    (t + mid) * az + (s + across) * ax,
  ];
  /** Lens-shaped plan, cut square at +-end. */
  const depth = (t: number, k: number) =>
    wide * k * (1 - Math.abs(t / (long * 1.08)) ** 2.2) ** 0.62;
  const lens = (end: number, k: number) => {
    const list: Point[] = [];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const t = -end + (2 * end * i) / n;
      list.push(world(t, depth(t, k)));
    }
    for (let i = n; i >= 0; i--) {
      const t = -end + (2 * end * i) / n;
      list.push(world(t, -depth(t, k)));
    }
    return list;
  };
  // Width and top of every tier, from the podium to the crown.
  const tiers = [
    [0.98, 1, 34],
    [0.9, 0.86, 128],
    [0.8, 0.84, 166],
    [0.68, 0.8, 198],
    [0.55, 0.74, 224],
    [0.41, 0.66, 245],
    [0.27, 0.56, 262],
  ];
  let from = 0;
  tiers.forEach(([end, k, top], i) => {
    const plan = lens(long * end, k);
    solid.finish({ ...CREAM, h: 3.5 }).wall(plan, from, top);
    solid.finish(ROOF).cap(plan, top - 0.9);
    // Pale bands mark the edge of each terrace.
    const lip = lens(long * end + 0.35, k * 1.02);
    solid
      .finish(SHELL)
      .wall(lip, top - 1.6, top + 0.3)
      .cap(lip, top - 1.6, true);
    solid.wall(
      [...lens(long * end - 0.2, k * 0.985)].reverse(),
      top - 0.9,
      top + 0.3,
    );
    if (i) from = top - 0.9;
    else from = 0;
  });
  // A bowed bay of balconies climbs the middle of both long faces.
  for (const s of [-1, 1]) {
    for (const [half, out, y0, y1] of [
      [11.5, 2.4, 0, 198],
      [9, 1.6, 198, 224],
      [7, 0.6, 224, 250],
    ]) {
      const bow: Point[] = [];
      for (let i = 0; i <= 12; i++) {
        const u = (i / 12) * 2 - 1;
        const k = y0 < 198 ? 0.86 : 0.8;
        bow.push(
          world(
            u * half * s,
            s * (depth(u * half, k) + out * (1 - u * u * 0.55)),
          ),
        );
      }
      solid.finish(SPINE).strip(bow, y0, y1);
      solid.finish(SHELL).strip(bow, y1, y1 + 1.2);
      const lid = [...bow, world(half * s * -1 * -1, 0), world(-half * s, 0)];
      solid.finish(ROOF).cap(lid, y1);
      for (const e of [0, 12]) {
        const p = bow[e];
        const q = world((e ? 1 : -1) * half * s, 0);
        solid.finish(SHELL).strip(e ? [p, q] : [q, p], y0, y1 + 1.2);
      }
    }
  }
  // Two blades on each face sweep up the shoulders and meet over the crown.
  const blade = (side: number, face: number) => {
    const list: THREE.Vector3[] = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const y = 120 + u * 166;
      const t = side * long * 0.93 * Math.max(1 - u ** 1.9, 0) + side * 0.7;
      const s =
        face *
        (depth(Math.min(Math.abs(t), long), 0.86) * (1 - u * 0.62) + 1.6);
      const [x, z] = world(t, s);
      list.push(new THREE.Vector3(x, y, z));
    }
    return list;
  };
  solid.finish({ kind: METAL, a: "#f3f2ee" });
  for (const side of [-1, 1])
    for (const face of [-1, 1])
      solid.tube(blade(side, face), (u) => 1.25 - u * 0.65, 8);
  // Glass sail inside the crown, then the twin masts.
  for (const face of [-1, 1]) {
    const [a, b] = [blade(-1, face), blade(1, face)];
    solid.finish({
      kind: GLASS,
      a: "#5b7f90",
      b: "#eceae4",
      w: 0.22,
      h: 0.14,
      fw: 0.1,
      fh: 0.1,
    });
    // Blade points 26 to 30 lie above the last floor.
    const at = (list: THREE.Vector3[], v: number) => {
      const k = Math.min(26 + v * 4, 29.999);
      return list[Math.floor(k)].clone().lerp(list[Math.floor(k) + 1], k % 1);
    };
    solid.sheet(
      1,
      8,
      (u, v) => at(a, v).lerp(at(b, v), u),
      (u, v) => [u, v],
      face < 0,
    );
  }
  solid.finish({ kind: METAL, a: "#f3f2ee" });
  for (const side of [-1, 1]) {
    const [x, z] = world(side * 1.1, 0);
    solid.beam(
      new THREE.Vector3(x, 262, z),
      new THREE.Vector3(x, 286, z),
      0.9,
      10,
      0.7,
    );
    solid.beam(
      new THREE.Vector3(x, 286, z),
      new THREE.Vector3(x, side > 0 ? 302 : 297, z),
      0.42,
      8,
      0.12,
    );
  }
  const group = new THREE.Group();
  group.add(solid.build(skin));
  return group;
}
