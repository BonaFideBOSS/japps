// Bougainvillea of the court in Dubai International Academic City: towers of
// steel ribs, stone boxes and beds, grown over with the leaves of the plants.
// After photographs of its landscape architect (ACADEMIC-001, -002, -006).
import * as THREE from "three";
import {
  foliageFor,
  type Greenery,
  PLANTS,
  type Plant,
  whenGrown,
} from "../foliage";
import { casts, fading } from "../layers";
import { ART } from "../leaf-atlas";
import { dice, ground, inside, place, stand } from "./academic-core-kit";
import { leaf, type Model, paint, turned, type Vec } from "./coat";
import type { Point } from "./kit";

const HEART = leaf("#2b3519");
const RIB = paint("#e9e6da", 0.12);
const UP = new THREE.Vector3(0, 1, 0);

/** Boughs of one sort, half a metre round, that grow along +y. */
const SORTS = {
  rose: { art: [ART.bougainvillea], tint: [1.95, 1.8, 1.75], each: 13 },
  coral: { art: [ART.bougainvillea], tint: [2.15, 1.9, 1.4], each: 13 },
  ivy: { art: [ART.broad, ART.broad2], tint: [0.26, 0.37, 0.13], each: 13 },
} as const;
type Sort = keyof typeof SORTS;

/** A bough: where it sits, where it grows to, and how large it is. */
interface Bough {
  sort: Sort;
  at: Vec;
  out: Vec;
  size: number;
}
/** A whole plant whose photograph stands in for the boughs from afar. */
interface Stand {
  plant: Plant;
  at: Vec;
  size: number;
}

/** One bough of each sort for every world, shared by all that grows in it. */
const bushes = new WeakMap<Greenery, Map<Sort, THREE.BufferGeometry>>();
function bushFor(greenery: Greenery, sort: Sort) {
  const known = bushes.get(greenery) ?? new Map<Sort, THREE.BufferGeometry>();
  bushes.set(greenery, known);
  const { art, tint, each } = SORTS[sort];
  const bush =
    known.get(sort) ??
    foliageFor(
      [
        {
          boughs: [[0, 0.1, 0, 0.55]],
          each,
          size: sort === "ivy" ? [0.34, 0.66] : [0.38, 0.8],
          arts: [...art],
          tint: [...tint],
          lift: sort === "ivy" ? -0.1 : 0.45,
        },
      ],
      sort.length * 7 + 3,
    );
  known.set(sort, bush);
  return bush;
}

/** Everything that grows on one group of models. */
export class Growth {
  boughs: Bough[] = [];
  stands: Stand[] = [];
  /** Two metres of low flowers each: place and turn. */
  rows: [Vec, number][] = [];

  /** Puts the leaves on, as seen from `middle`, once the plants have grown. */
  on(group: THREE.Group, [mx, mz]: Point) {
    whenGrown((greenery) => {
      const near = new THREE.Group();
      for (const sort of Object.keys(SORTS) as Sort[]) {
        const some = this.boughs.filter((b) => b.sort === sort);
        if (some.length) near.add(this.leaves(sort, some, greenery, mx, mz));
      }
      if (this.rows.length) near.add(this.beds(greenery, mx, mz));
      // The shader has faded every leaf out before this drops them.
      group.add(fading(near, 150));
      if (this.stands.length) group.add(this.pictures(greenery, mx, mz));
      // The world moves nothing by itself; this matters for late leaves.
      group.updateMatrixWorld(true);
    });
  }

  private leaves(
    sort: Sort,
    list: Bough[],
    greenery: Greenery,
    mx: number,
    mz: number,
  ) {
    const bush = bushFor(greenery, sort);
    const mesh = new THREE.InstancedMesh(bush, greenery.near, list.length);
    const matrix = new THREE.Matrix4();
    const turn = new THREE.Quaternion();
    const spin = new THREE.Quaternion();
    list.forEach(({ at: [x, y, z], out, size }, k) => {
      turn.setFromUnitVectors(UP, new THREE.Vector3(...out).normalize());
      turn.multiply(spin.setFromAxisAngle(UP, k * 2.4));
      mesh.setMatrixAt(
        k,
        matrix.compose(
          new THREE.Vector3(x - mx, y, z - mz),
          turn,
          new THREE.Vector3().setScalar(size),
        ),
      );
    });
    mesh.receiveShadow = true;
    mesh.userData.ghost = true;
    casts(mesh, "leaves");
    return mesh;
  }

  /** Flowers of the kind that also edges the streets. */
  private beds({ edging, flowers }: Greenery, mx: number, mz: number) {
    const mesh = new THREE.InstancedMesh(flowers, edging, this.rows.length);
    const matrix = new THREE.Matrix4();
    this.rows.forEach(([[x, y, z], turn], k) => {
      matrix.makeRotationY(turn).setPosition(x - mx, y, z - mz);
      mesh.setMatrixAt(k, matrix);
    });
    mesh.receiveShadow = true;
    mesh.userData.ghost = true;
    return mesh;
  }

  private pictures({ far, shadow, quad }: Greenery, mx: number, mz: number) {
    const mesh = new THREE.InstancedMesh(quad, far, this.stands.length);
    const matrix = new THREE.Matrix4();
    const slot = new THREE.Color();
    this.stands.forEach(({ plant, at: [x, y, z], size }, k) => {
      matrix
        .makeRotationY(k * 2.4)
        .scale(new THREE.Vector3().setScalar(size))
        .setPosition(x - mx, y, z - mz);
      mesh.setMatrixAt(k, matrix);
      // The shader reads the number of the photograph from the colour.
      mesh.setColorAt(
        k,
        slot.setRGB(
          PLANTS.findIndex(([, name]) => name === plant),
          0,
          0,
        ),
      );
    });
    mesh.computeBoundingSphere();
    // The quads grow to the size of each plant in the shader.
    if (mesh.boundingSphere) mesh.boundingSphere.radius += 3;
    mesh.receiveShadow = true;
    mesh.userData.ghost = true;
    mesh.customDepthMaterial = shadow;
    casts(mesh, "standIn");
    return mesh;
  }
}

const round = (a: number, r: number, y: number): Vec => [
  Math.cos(a) * r,
  y,
  Math.sin(a) * r,
];

/** White ribs that open like a cup, close to 6 m high, with rings on them. */
function frame(m: Model) {
  const ribs = 14;
  const rib = (i: number, r: number, y: number) =>
    round(((i + 0.5) / ribs) * Math.PI * 2, r, y);
  for (let i = 0; i < ribs; i++)
    m.bar([rib(i, 1.1, 3.5), rib(i, 1.8, 4.35), rib(i, 5, 6.4)], 0.04, RIB, 3);
  for (const [r, y] of [
    [1.8, 4.35],
    [2.4, 4.7],
    [4.3, 5.95],
  ])
    m.sheet(20, 1, (u, v) => round(-u * Math.PI * 2, r, y + v * 0.08), RIB);
}

/** One tower: ivy round the foot, flowers over and under the rim. */
function tower(m: Model, growth: Growth, at: Point, seed: number) {
  const next = dice(seed);
  const y0 = ground(...at);
  stand(m, at, seed, () => {
    // Shade between the leaves, well inside of them.
    turned(
      m,
      [0, 0, 0],
      [
        [1.3, 0],
        [1.1, 2],
        [0.95, 3.4],
        [1.35, 4.1],
        [0, 4],
      ],
      HEART,
      9,
    );
    m.fine = true;
    frame(m);
    m.fine = false;
  });
  const put = (
    sort: Sort,
    a: number,
    r: number,
    y: number,
    up: number,
    size: number,
  ) => {
    const [x, , z] = round(a, r, 0);
    growth.boughs.push({
      sort,
      at: [at[0] + x, y0 + y, at[1] + z],
      out: [Math.cos(a), up, Math.sin(a)],
      size,
    });
  };
  const wobble = (by: number) => (next() - 0.5) * 2 * by;
  // Every tower has a leading colour with a little of the other in it.
  const main: Sort = next() < 0.5 ? "rose" : "coral";
  const petals = (): Sort =>
    next() < 0.72 ? main : main === "rose" ? "coral" : "rose";
  const ring = (
    n: number,
    r: number,
    y: number,
    up: number,
    size: number,
    sort: () => Sort,
    loose = 0.2,
  ) => {
    const start = next() * 6.283;
    for (let i = 0; i < n; i++)
      put(
        sort(),
        start + ((i + wobble(0.25)) / n) * 6.283,
        r + wobble(loose),
        y + wobble(loose),
        up,
        size * (0.85 + next() * 0.35),
      );
  };
  const ivy = (): Sort => "ivy";
  ring(9, 1.55, 0.35, 0.5, 1.15, ivy);
  ring(8, 1.4, 1.35, 0.5, 1.15, ivy);
  ring(7, 1.25, 2.35, 0.5, 1.1, ivy);
  ring(7, 1.3, 3.35, 0.4, 1.1, ivy);
  ring(5, 1.75, 1.6, 0.6, 0.6, petals, 0.9);
  // The rim hangs over; a few long shoots stand up out of it.
  ring(17, 3.95, 5.3, 0.35, 1.4, petals, 0.3);
  ring(12, 3, 4.85, -0.2, 1.2, petals, 0.25);
  ring(11, 2.9, 5.75, 1.6, 1.3, petals, 0.3);
  ring(6, 1.9, 4.75, 0.6, 1.1, () => (next() < 0.6 ? "ivy" : main), 0.2);
  ring(5, 1.5, 5.3, 3, 1.05, () => (next() < 0.5 ? "ivy" : main), 0.3);
  ring(5, 3.4, 6.35, 4, 0.75, petals, 0.6);
  for (const [n, r, y, size, plant] of [
    [4, 0.95, -0.15, 1.3, "shrub"],
    [4, 0.85, 1.1, 1.3, "shrub"],
    [4, 0.85, 2.4, 1.25, "shrub"],
    [9, 3.3, 4.35, 1, "bougainvillea"],
    [4, 1.6, 4.7, 1, "bougainvillea"],
  ] as [number, number, number, number, Plant][])
    for (let i = 0; i < n; i++) {
      const [x, , z] = round(((i + y) / n) * 6.283, r, 0);
      growth.stands.push({
        plant,
        at: [at[0] + x, y0 + y, at[1] + z],
        size: size * (0.92 + next() * 0.16),
      });
    }
}

/** Towers that stand close together, as one place of their own. */
export function flowerTowers(groups: Point[][]) {
  return groups.map((spots, g) => {
    const middle: Point = [
      spots.reduce((sum, [x]) => sum + x, 0) / spots.length,
      spots.reduce((sum, [, z]) => sum + z, 0) / spots.length,
    ];
    const growth = new Growth();
    const group = place(middle, 200, (m) => {
      spots.forEach((at, k) => {
        tower(m, growth, at, 71 + g * 31 + k * 13);
      });
    });
    growth.on(group, middle);
    return group;
  });
}

/** Bushes in a stone box of 4 by 2 metres, their feet `y` metres up. */
export function fillBox(
  growth: Growth,
  at: Point,
  turn: number,
  y: number,
  seed: number,
) {
  const next = dice(seed);
  const y0 = ground(...at) + y;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const spot = (u: number, v: number, h: number): Vec => [
    at[0] + u * c + v * s,
    y0 + h,
    at[1] - u * s + v * c,
  ];
  for (let i = 0; i < 8; i++) {
    const [u, v] = [((i % 4) - 1.5) * 0.98, i < 4 ? -0.42 : 0.42];
    growth.boughs.push({
      sort: i % 5 === 2 ? "ivy" : next() < 0.6 ? "coral" : "rose",
      at: spot(u + (next() - 0.5) * 0.4, v, 0.18 + next() * 0.16),
      out: [(next() - 0.5) * 0.8, 1, (next() - 0.5) * 0.8],
      size: 0.72 + next() * 0.3,
    });
  }
  for (const u of [-1.1, 1.1])
    growth.stands.push({
      plant: "bougainvillea",
      at: spot(u, 0, -0.3),
      size: 0.72,
    });
}

/** Low flowers over a bed, in rows along `turn`. */
export function sow(growth: Growth, ring: Point[], turn: number) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const own = ring.map(([x, z]): Point => [x * c - z * s, x * s + z * c]);
  const us = own.map(([u]) => u);
  const vs = own.map(([, v]) => v);
  const [u0, u1] = [Math.min(...us), Math.max(...us)];
  const [v0, v1] = [Math.min(...vs), Math.max(...vs)];
  const across = Math.max(Math.round((v1 - v0) / 1.05), 1);
  const along = Math.max(Math.round((u1 - u0) / 2), 1);
  for (let j = 0; j < across; j++)
    for (let i = 0; i < along; i++) {
      const u = u0 + ((i + 0.5) / along) * (u1 - u0);
      const v = v0 + ((j + 0.5) / across) * (v1 - v0);
      const p: Point = [u * c + v * s, v * c - u * s];
      if (inside(p, ring))
        growth.rows.push([[p[0], ground(...p) + 0.1, p[1]], turn]);
    }
}
