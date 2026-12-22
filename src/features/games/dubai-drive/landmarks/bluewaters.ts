// The white lattice funnels over the promenade of Bluewaters Island.
import * as THREE from "three";
import { glowSkin, lit } from "./glow";
import type { Point } from "./kit";
import { type Finish, METAL } from "./skin";
import { circle, Solid } from "./solid";

/** Middle of each funnel in world metres, and its radius as mapped. */
const FUNNELS: [number, number, number][] = [
  [-15155.7, 13112.2, 14.1],
  [-15148.2, 13160.4, 14.1],
  [-15131.1, 13201.6, 14.1],
  [-15124.3, 13292.4, 14.1],
  [-15152.1, 13137.6, 12.2],
  [-15114.8, 13169.6, 12.2],
  [-15159.9, 13207.9, 12.2],
  [-15149.7, 13264.4, 12.2],
  [-15127.2, 13367.2, 12.2],
  [-15137.1, 13174.7, 8.8],
  [-15163.5, 13180.6, 8.8],
  [-15137, 13228.2, 8.8],
  [-15135, 13273.7, 8.8],
  [-15117.7, 13330.1, 8.8],
  [-15131.1, 13401.1, 8.8],
];

/**
 * One funnel around its own foot: round columns, a collar of hoops and a bowl
 * of two steel meshes. Heights and bar sizes are estimates.
 */
function funnel(R: number, H: number, spirals: number) {
  const s = new Solid();
  const foot = R * 0.19 + 0.5;
  const deep = R * 0.56;
  const neck = H - deep;
  type Spot = { p: THREE.Vector3; n: THREE.Vector3; side: THREE.Vector3 };
  // Points on a bowl of revolution; the slope grows towards the rim.
  const on = (a: number, t: number, low: number, power: number) => {
    const r = foot + (R - foot) * t;
    return new THREE.Vector3(
      Math.cos(a) * r,
      low + (H - low) * t ** power,
      Math.sin(a) * r,
    );
  };
  /** Flat bars that wind outwards both ways over a bowl. */
  const mesh = (
    count: number,
    steps: number,
    wide: number,
    twist: number,
    from: number,
    low: number,
    power: number,
    shade: (t: number) => Finish,
  ) => {
    const spot = (a0: number, sign: number, t: number): Spot => {
      const at = (k: number) => on(a0 + sign * twist * k, k, low, power);
      const p = at(t);
      const along = at(t + 0.01).sub(at(t - 0.01));
      const round = new THREE.Vector3(-p.z, 0, p.x);
      const n = along.clone().cross(round).normalize();
      if (n.y > 0) n.negate();
      const side = along
        .cross(n)
        .normalize()
        .multiplyScalar(wide / 2);
      return { p, n, side };
    };
    for (let j = 0; j < steps; j++) {
      const [t0, t1] = [j, j + 1].map(
        (k) => from + (1 - from) * (k / steps) ** 0.9,
      );
      s.finish(shade((t0 + t1) / 2));
      for (let i = 0; i < count; i++)
        for (const sign of [-1, 1]) {
          const a = (i / count) * Math.PI * 2;
          const [u, v] = [spot(a, sign, t0), spot(a, sign, t1)];
          s.polygon([
            u.p.clone().sub(u.side),
            u.p.clone().add(u.side),
            v.p.clone().add(v.side),
            v.p.clone().sub(v.side),
          ]);
        }
    }
  };
  const glow = (t: number) =>
    lit(t < 0.35 ? "#a448c0" : t < 0.7 ? "#7c43a8" : "#5f3d90");
  mesh(spirals, 7, 0.17, 1.15, 0.3, neck, 1.35, glow);
  // The finer mesh lies above it and dips to a bright mast.
  const inner = (t: number) =>
    lit(t < 0.4 ? "#a52fb0" : t < 0.7 ? "#64308c" : "#452a70", "#dddce2");
  mesh(spirals + 14, 5, 0.1, 0.5, 0.02, neck + deep * 0.2, 1.5, inner);
  for (const t of [0.2, 0.38, 0.55, 0.7, 0.85]) {
    s.finish(inner(t));
    const ring = Array.from({ length: 24 }, (_, i) =>
      on((i / 24) * Math.PI * 2, t, neck + deep * 0.2, 1.5),
    );
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % 24];
      const out = (v: THREE.Vector3) => v.clone().multiplyScalar(1 + 0.12 / R);
      const [a, b] = [out(p), out(q)];
      a.y = p.y;
      b.y = q.y;
      s.polygon([p, q, b, a]);
    });
  }
  const hoop = (r: number, y: number, h: number, sides: number) => {
    const ring = circle(r, sides);
    const back = circle(r - 0.22, sides);
    s.wall(ring, y, y + h, 0.5).cap(ring, y, true, [back]);
  };
  // Rim with a thin line of red lamps.
  s.finish(lit("#6d459c"));
  hoop(R + 0.12, H - 0.16, 0.32, 40);
  s.finish(lit("#ff2418", "#b9493f")).wall(
    circle(R, 40),
    H + 0.16,
    H + 0.27,
    0.5,
  );
  // Straight arms reach from the collar into the bowl.
  s.finish(lit("#9a48b8"));
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * Math.PI * 2;
    const to = on(a, 0.36, neck, 1.35);
    s.beam(
      new THREE.Vector3(Math.cos(a) * foot, neck - 0.2, Math.sin(a) * foot),
      to,
      0.13,
      4,
      0.09,
    );
  }
  // Collar of hoops round the heads of the columns.
  for (let i = 0; i < 6; i++) {
    s.finish(lit(i % 2 ? "#7d5a92" : "#a78cb8"));
    hoop(foot + 0.34 - (i % 2) * 0.1, neck - 0.35 - i * 0.62, 0.24, 20);
  }
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const ring = circle(0.36, 10, Math.cos(a) * foot, Math.sin(a) * foot);
    // The light of the bowl fades towards the ground.
    for (const [y0, y1, night] of [
      [-1.5, neck * 0.35, "#2c2634"],
      [neck * 0.35, neck * 0.7, "#43344f"],
      [neck * 0.7, neck, "#6b4d7c"],
    ] as const)
      s.finish(lit(night, "#e2e1df")).wall(ring, y0, y1, 0.5);
    s.finish(lit("#2c2634", "#d4d3d1")).wall(
      circle(0.5, 10, Math.cos(a) * foot, Math.sin(a) * foot),
      -1.5,
      0.35,
      0.5,
    );
  }
  // Mast with the magenta lamps in the middle of the bowl.
  s.finish({ kind: METAL, a: "#e7e6e9" });
  s.wall(circle(0.2, 6), neck - 3.4, neck + deep * 0.75, 0.4);
  s.finish(lit("#ff4be6", "#cbb9cd"));
  for (const k of [0.05, 0.25, 0.45, 0.65])
    s.wall(circle(0.42, 6), neck + deep * k, neck + deep * k + 0.5, 0.4);
  return s.build(new THREE.MeshBasicMaterial()).geometry;
}

/** Many copies of a few shapes in one mesh. */
function scatter(
  list: [THREE.BufferGeometry, number, number, number][],
  skin: THREE.Material,
) {
  const g = new THREE.BufferGeometry();
  const total = list.reduce(
    (n, [q]) => n + q.getAttribute("position").count,
    0,
  );
  for (const name of Object.keys(list[0][0].attributes)) {
    const first = list[0][0].getAttribute(name) as THREE.BufferAttribute;
    const size = first.itemSize;
    const Kind = first.array.constructor as new (
      n: number,
    ) => Float32Array | Uint8Array;
    const out = new Kind(total * size);
    let at = 0;
    for (const [q, x, z, turn] of list) {
      const from = q.getAttribute(name).array;
      out.set(from as ArrayLike<number>, at);
      if (name === "position" || name === "normal") {
        const [c, d] = [Math.cos(turn), Math.sin(turn)];
        const [mx, mz] = name === "position" ? [x, z] : [0, 0];
        for (let i = 0; i < from.length; i += 3) {
          out[at + i] = from[i] * c + from[i + 2] * d + mx;
          out[at + i + 2] = from[i + 2] * c - from[i] * d + mz;
        }
      }
      at += from.length;
    }
    g.setAttribute(
      name,
      new THREE.BufferAttribute(out, size, first.normalized),
    );
  }
  const index: number[] = [];
  let base = 0;
  for (const [q] of list) {
    const from = (q.index as THREE.BufferAttribute).array;
    for (let i = 0; i < from.length; i++) index.push(from[i] + base);
    base += q.getAttribute("position").count;
  }
  g.setIndex(index);
  return new THREE.Mesh(g, skin);
}

export const BLUEWATERS: Point = [-15140, 13240];

/** All fifteen funnels as one mesh around BLUEWATERS. */
export function bluewatersFunnels() {
  const kinds = new Map(
    (
      [
        [14.1, 20.5, 28],
        [12.2, 18.6, 24],
        [8.8, 16.6, 18],
      ] as const
    ).map(([r, h, n]) => [r as number, funnel(r, h, n)]),
  );
  const mesh = scatter(
    FUNNELS.map(([x, z, r], i) => [
      kinds.get(r) as THREE.BufferGeometry,
      x - BLUEWATERS[0],
      z - BLUEWATERS[1],
      i * 0.37,
    ]),
    glowSkin(),
  );
  for (const g of kinds.values()) g.dispose();
  return new THREE.Group().add(mesh);
}
