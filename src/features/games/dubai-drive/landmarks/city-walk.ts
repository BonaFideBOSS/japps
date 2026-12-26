import * as THREE from "three";
import { patch } from "../shaders";
import { sprayShader } from "../spray";
import type { Point } from "./kit";
import { type Finish, LAMP, METAL, STONE } from "./skin";
import { circle, Solid } from "./solid";

const STEEL: Finish = { kind: METAL, a: "#2c3335" };
const THIN: Finish = { kind: METAL, a: "#8d9496" };
const WHITE: Finish = { kind: METAL, a: "#eeeeea" };
const PINK: Finish = { kind: LAMP, a: "#c81f62", b: "#f5305c" };
const GREY: Finish = { kind: LAMP, a: "#6d7476", b: "#2a1218" };

/** Side of one hexagon of the net, metres. */
const SIDE = 1.75;
/** The net is a ring round the plaza, open to the sky in the middle. */
const [INNER, OUTER] = [23, 43];
/** Arm of the net towards Al Safa Street, metres from the pool. */
const ARM: [Point, Point] = [
  [-14, 28],
  [-32, 63],
];

function reach(x: number, z: number) {
  const r = Math.hypot(x, z);
  const [[ax, az], [bx, bz]] = ARM;
  const [dx, dz] = [bx - ax, bz - az];
  const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz);
  const s = Math.min(Math.max(t, 0), 1);
  const off = Math.hypot(x - ax - dx * s, z - az - dz * s);
  return Math.max(Math.min(r - INNER, OUTER - r), 7.5 - off);
}

/** The net sags between its masts and lifts at the inner edge. */
function height(x: number, z: number) {
  const r = Math.hypot(x, z);
  const a = Math.atan2(z, x);
  // The arm climbs over the taller university front.
  const climb = Math.min(Math.max((z - 32) / 14, 0), 1);
  return (
    16.4 +
    3 * climb * climb * (3 - 2 * climb) +
    0.8 * Math.sin(a * 3 + 0.6) +
    0.5 * Math.cos(a * 5) +
    1.6 * Math.max(1 - Math.abs(r - INNER) / 9, 0) ** 2
  );
}

/**
 * Plaza canopy of City Walk: a net of steel hexagons with a lamp disc in every
 * cell, on white forked legs and cable masts, round a shallow black pool.
 * Built by eye from street level; its exact edge is an estimate.
 */
export function cityWalkCanopy(skin: THREE.Material) {
  const solid = new Solid();
  const p3 = (x: number, z: number, d = 0) =>
    new THREE.Vector3(x, height(x, z) + d, z);
  // Hexagons whose middle lies under the ring; shared bars are drawn once.
  const bars = new Map<string, [Point, Point, number]>();
  const cells: Point[] = [];
  const [w, h] = [Math.sqrt(3) * SIDE, 1.5 * SIDE];
  const n = Math.ceil(76 / h);
  for (let j = -n; j <= n; j++)
    for (let i = -n; i <= n; i++) {
      const [x, z] = [(i + (j & 1) / 2) * w, j * h];
      if (reach(x, z) < 0.4) continue;
      cells.push([x, z]);
      for (let k = 0; k < 6; k++) {
        const at = (m: number): Point => {
          const a = ((m + 0.5) * Math.PI) / 3;
          return [x + Math.cos(a) * SIDE, z + Math.sin(a) * SIDE];
        };
        const [a, b] = [at(k), at(k + 1)];
        const key = `${Math.round((a[0] + b[0]) * 9)},${Math.round((a[1] + b[1]) * 9)}`;
        const known = bars.get(key);
        if (known) known[2]++;
        else bars.set(key, [a, b, 1]);
      }
    }
  // The rim is a thick tube that follows the two circles, not the hexagons.
  const name = ([x, z]: Point) => `${Math.round(x * 9)},${Math.round(z * 9)}`;
  const rim = new Set<string>();
  for (const [a, b, shared] of bars.values())
    if (shared < 2) rim.add(name(a)).add(name(b));
  const snap = (p: Point): Point => {
    if (!rim.has(name(p))) return p;
    const r = Math.hypot(...p);
    const goal = [INNER, OUTER].find((g) => Math.abs(g - r) < 2.6);
    // The arm keeps its own outline.
    if (!goal || (goal === OUTER && Math.abs(p[0] + 21) < 10 && p[1] > 0))
      return p;
    return [(p[0] * goal) / r, (p[1] * goal) / r];
  };
  solid.finish(STEEL);
  for (const [a, b, shared] of bars.values())
    solid.beam(
      p3(...snap(a)),
      p3(...snap(b)),
      shared > 1 ? 0.075 : 0.16,
      shared > 1 ? 3 : 5,
    );
  cells.forEach(([x, z], i) => {
    const c = p3(x, z, -0.12);
    solid.finish(THIN);
    // Flat bars are enough for the thin spokes that carry the lamp.
    for (const k of [0, 1, 2]) {
      const a = ((k + 0.5) * Math.PI) / 3;
      const [u, v] = [Math.cos(a), Math.sin(a)];
      const end = (s: number, d: number) =>
        p3(x + u * SIDE * s - v * d, z + v * SIDE * s + u * d);
      solid.polygon([
        end(-1, 0.03),
        end(1, 0.03),
        end(1, -0.03),
        end(-1, -0.03),
      ]);
    }
    // Pink lamps gather in clouds, grey ones lie between.
    const cloud = Math.sin(x * 0.11 + 1) + Math.cos(z * 0.13 - x * 0.05);
    const pink = cloud + ((i * 7919) % 13) / 13 > 0.55;
    const disc = circle(0.55, 6, c.x, c.z);
    solid
      .finish(pink ? PINK : GREY)
      .wall(disc, c.y - 0.12, c.y, 0.2)
      .cap(disc, c.y - 0.12, true);
  });

  /** Two slanting legs from one foot, each forking into five branches. */
  const legs = (x: number, z: number, turn: number, spread = 7) => {
    solid.finish({ kind: STONE, a: "#a9a8a3" });
    solid.prism(circle(0.7, 8, x, z), -0.5, 0.35);
    solid.finish(WHITE);
    for (const s of [-1, 1]) {
      const [dx, dz] = [Math.cos(turn) * s, Math.sin(turn) * s];
      const foot = new THREE.Vector3(x + dx * 0.3, 0.2, z + dz * 0.3);
      const fork = new THREE.Vector3(x + dx * spread * 0.6, 10.2, z + dz * 3);
      solid.beam(foot, fork, 0.26, 8, 0.2);
      for (let k = 0; k < 5; k++) {
        const a = turn + (s < 0 ? Math.PI : 0) + (k - 2) * 1.1;
        const [u, v] = [fork.x + Math.cos(a) * 3.6, fork.z + Math.sin(a) * 3.6];
        if (reach(u, v) > -1) solid.beam(fork, p3(u, v), 0.13, 6, 0.08);
      }
    }
  };
  /** Upright mast through the net, its cables tied to the bars. */
  const mast = (x: number, z: number, foot: number) => {
    const top = new THREE.Vector3(x, height(x, z) + 7.5, z);
    solid.finish(WHITE);
    solid.beam(new THREE.Vector3(x, foot, z), top, 0.34, 10, 0.2);
    solid.beam(top, top.clone().setY(top.y + 0.5), 0.3, 8, 0.05);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.2;
      const [u, v] = [x + Math.cos(a) * 9, z + Math.sin(a) * 9];
      if (reach(u, v) > -0.5) solid.beam(top, p3(u, v), 0.045, 4);
    }
  };
  // Legs stand on open paving, clear of the paths that lead off the plaza.
  legs(23, 32, 2.4);
  legs(-26.5, 15, 1.2, 6);
  legs(-25, -13, 1.9, 6);
  legs(4, 33, 0.1);
  legs(-9, 39, 0.3, 6);
  legs(14, -29.5, 0.5, 6);
  legs(-23, 48, 1.1, 5);
  // Masts on the roofs of the shop boxes and one on the ground.
  mast(-37, 24, 11);
  mast(-39, -17, 11);
  mast(33, 12, 11);
  mast(9, -40.5, 11);
  mast(-12, 29, 0);

  // Black pool, brim-full, with a lit kerb.
  const pool = circle(17.2, 48);
  solid.finish({ kind: STONE, a: "#2a2b2d", w: 1.2, h: 0.6 });
  solid.wall(pool, -0.4, 0.34).cap(pool, 0.34, false, [circle(16.6, 48)]);
  solid.wall(circle(16.6, 48), 0.24, 0.34);
  solid.finish({ kind: LAMP, a: "#5b574c", b: "#ffb45a" });
  solid.wall(circle(17.24, 48), 0.02, 0.07);

  const group = new THREE.Group();
  group.add(solid.build(skin), water(), jets());
  return group;
}

/** Still black water that mirrors the sky. */
function water() {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(16.65, 48).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: "#07090b",
      roughness: 0.3,
    }),
  );
  mesh.position.y = 0.27;
  return mesh;
}

/** Rings of small upright jets, lit violet after dark. */
function jets() {
  const parts: Point[] = [];
  for (const [r, count] of [
    [4, 8],
    [8, 16],
    [12, 22],
  ])
    parts.push(...circle(r, count));
  const mesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.03, 0.13, 1, 5, 1, true).translate(0, 0.5, 0),
    patch(
      new THREE.MeshStandardMaterial({
        color: "#eef4f8",
        transparent: true,
        opacity: 0.6,
        roughness: 0.4,
        emissive: "#8a7bff",
        emissiveIntensity: 0,
        depthWrite: false,
      }),
      "dubai-jets",
      {
        vertexHead: "varying vec3 vJet;",
        vertexMain:
          "vJet = vec3(position.xz, position.y * length(instanceMatrix[1].xyz));",
        fragmentHead: `varying vec3 vJet;\n${sprayShader}`,
        color:
          "diffuseColor.a *= .15 + 1.4 * spray(vec2(atan(vJet.y, vJet.x), vJet.z), 1.5 - vJet.z);",
      },
    ),
    parts.length,
  );
  const m = new THREE.Matrix4();
  parts.forEach(([x, z], i) => {
    const h = 0.9 + 0.5 * Math.abs(Math.sin(i * 2.4));
    mesh.setMatrixAt(i, m.makeScale(1, h, 1).setPosition(x, 0.27, z));
  });
  mesh.userData.ghost = true;
  return mesh;
}
