// The beds of one part of the place at the metro station DMCC: soil comes from its
// ground, this puts hedges, shrubs and grass on it. Pictures of leaves lie dark and
// uneven over a low core, so no plain surface shows; sprigs stand on them, and up
// close, stretch by stretch, twice as many.

import * as THREE from "three";
import { seeded } from "../leaf-atlas";
import { grow, leaf } from "./coat";
import { type BedLook, rimOf } from "./garden-hedges";
import {
  blend,
  clamp,
  drift,
  Sprays,
  shaded,
  type Tint,
} from "./garden-sprays";
import type { Spot } from "./jlt-plaza-plan";
import type { Street } from "./street-core";

/** Grass round the foot of a tree: two greens, height and how much of it. */
const TUFTS: Record<"fresh" | "dry", [Tint, Tint, number, number]> = {
  fresh: [[0.085, 0.15, 0.04], [0.23, 0.31, 0.08], 0.27, 30],
  dry: [[0.17, 0.15, 0.06], [0.34, 0.28, 0.12], 0.13, 44],
};

/** Length of a stretch with leaves of its own, and metres up to which they show. */
const STRETCH = 7;
const CLOSE = 13;

export class Planting {
  private leaves = new Sprays();
  private close = new Map<string, Sprays>();
  private seed = 31;
  private m: Street;
  private y: number;

  constructor(m: Street, y: number) {
    this.m = m;
    this.y = y;
  }

  /** The leaves of the stretch around a place that only show up close. */
  private near(x: number, z: number) {
    const key = `${Math.floor(x / STRETCH)} ${Math.floor(z / STRETCH)}`;
    const known = this.close.get(key) ?? new Sprays();
    this.close.set(key, known);
    return known;
  }

  /** A bed over an outline of the lattice. */
  cover(ring: Spot[], look: BedLook) {
    const { high, sprig, size, tints, dense = 20, ragged = 0.08 } = look;
    const { y: y0 } = this;
    const plan = ring.map(([b, a]): [number, number] => [b, -a]);
    const random = seeded(this.seed++ * 71 + 5);
    const dark = leaf(look.body ?? "#2c331c");
    this.m.tower(
      [
        { y: y0 - 0.12, p: grow(plan, -0.06) },
        { y: y0 + high * 0.4, p: grow(plan, -0.09) },
        { y: y0 + high * 0.58, p: grow(plan, -Math.min(high * 0.6, 0.3)) },
      ],
      dark,
      dark,
    );
    const green = (x: number, z: number, light: number) =>
      shaded(
        blend(
          tints[0],
          tints[1],
          clamp(0.5 + 0.4 * drift(x * 1.1, z * 1.3) + (random() - 0.5) * 0.8),
        ),
        light * (0.75 + 0.5 * random()),
      );
    /** One picture of leaves on the surface, `sunk` metres below it. */
    const lay = (
      to: Sprays,
      [x, z]: [number, number],
      long: number,
      kind: BedLook["sprig"],
      sunk: number,
      light: number,
    ) => {
      const { inside, near, away } = rimOf(plan, x, z);
      if (!inside) return;
      const slope = clamp(1 - near / (high * 0.75));
      const y =
        high * Math.sqrt(1 - slope * slope * 0.6) +
        ragged * drift(x * 3.1, z * 2.7) -
        sunk * (0.5 + random());
      const out = new THREE.Vector3(
        away[0] * slope * 1.4 + (random() - 0.5) * 0.5,
        1,
        away[1] * slope * 1.4 + (random() - 0.5) * 0.5,
      ).normalize();
      to.shingle(
        [x, y0 + y, z],
        out,
        long,
        kind,
        green(x, z, light),
        random,
        0.5,
      );
    };
    const [xs, zs] = [plan.map(([x]) => x), plan.map(([, z]) => z)];
    const [x0, z0] = [Math.min(...xs), Math.min(...zs)];
    const [w, d] = [Math.max(...xs) - x0, Math.max(...zs) - z0];
    const mat = Math.min(0.9, high * 1.5, w * 0.7, d * 0.7);
    const [across, down] = [w, d].map((l) => Math.ceil(l / (mat * 0.6)));
    for (let i = 0; i < across * down; i++)
      lay(
        this.leaves,
        [
          x0 + (((i % across) + 0.2 + 0.6 * random()) / across) * w,
          z0 + ((Math.floor(i / across) + 0.2 + 0.6 * random()) / down) * d,
        ],
        mat,
        "dense",
        high * 0.18,
        0.36,
      );
    const some = (count: number, put: (at: [number, number]) => void) => {
      for (let i = 0; i < count; i++)
        put([x0 + random() * w, z0 + random() * d]);
    };
    some(dense * 0.6 * w * d, (at) => lay(this.leaves, at, size, sprig, 0, 1));
    some(dense * 1.5 * w * d, (at) =>
      lay(this.near(...at), at, size * 0.68, sprig, 0, 1.08),
    );
    // Down the sides: dark leaves first, then sprigs that grow lighter upwards.
    for (let i = 0; i < plan.length; i++) {
      const [[ax, az], [bx, bz]] = [plan[i], plan[(i + 1) % plan.length]];
      const l = Math.hypot(bx - ax, bz - az);
      if (l < 0.05) continue;
      const [nx, nz] = [(bz - az) / l, -(bx - ax) / l];
      const probe = rimOf(
        plan,
        (ax + bx) / 2 + nx * 0.04,
        (az + bz) / 2 + nz * 0.04,
      );
      const s = probe.inside ? -1 : 1;
      const wall = (
        to: Sprays | null,
        many: number,
        long: number,
        kind: BedLook["sprig"],
        light: number,
        deep: number,
      ) => {
        for (let k = 0; k < many; k++) {
          const t = random();
          const [x, z] = [ax + (bx - ax) * t, az + (bz - az) * t];
          const y = (0.12 + 0.78 * random()) * high;
          const twigs = look.skirt && y < high * 0.35 && random() < 0.55;
          const out = new THREE.Vector3(nx * s, 0.3, nz * s).normalize();
          (to ?? this.near(x, z)).shingle(
            [x - nx * s * deep, y0 + y, z - nz * s * deep],
            out,
            long,
            twigs ? "twigs" : kind,
            twigs && look.skirt
              ? shaded(look.skirt, 0.5 + 0.5 * random())
              : green(x, z, light * (0.4 + (0.6 * y) / high)),
            random,
            0.4,
          );
        }
      };
      wall(this.leaves, (l / mat) * 2.4, mat, "dense", 0.4, 0.07);
      wall(this.leaves, l * high * dense * 0.7, size, sprig, 0.95, 0.02);
      wall(null, l * high * dense * 1.6, size * 0.68, sprig, 1, 0);
    }
    return this;
  }

  /** Loose tufts of grass between four corners; soil shows between them. */
  tufts(ring: Spot[], kind: keyof typeof TUFTS) {
    const random = seeded(this.seed++ * 53 + 7);
    const [dark, light, high, many] = TUFTS[kind];
    const [bs, as] = [ring.map(([b]) => b), ring.map(([, a]) => a)];
    const [b0, a0] = [Math.min(...bs), Math.min(...as)];
    const [w, d] = [Math.max(...bs) - b0, Math.max(...as) - a0];
    for (let i = 0; i < many; i++) {
      // Thicker towards the trunk.
      const pull = random() < 0.5 ? 0.62 : 1;
      const [u, v] = [(random() - 0.5) * pull, (random() - 0.5) * pull];
      const turn = random() * Math.PI;
      const tall = high * (0.7 + 0.6 * random());
      this.leaves.card(
        new THREE.Vector3(
          b0 + (u + 0.5) * w,
          this.y + 0.015,
          -(a0 + (v + 0.5) * d),
        ),
        new THREE.Vector3(
          (random() - 0.5) * 0.7,
          1,
          (random() - 0.5) * 0.7,
        ).normalize(),
        new THREE.Vector3(Math.cos(turn), 0, Math.sin(turn)),
        high * (0.75 + 0.5 * random()),
        tall,
        "blades",
        shaded(blend(dark, light, random()), 0.85 + 0.3 * random()),
        new THREE.Vector3(0, 1, 0),
        0.6,
        0.5,
      );
    }
    return this;
  }

  /** Single shoots that stand out of a bed `high` metres above its soil. */
  shoots([b0, a0]: Spot, [b1, a1]: Spot, high: number, many: number) {
    const random = seeded(this.seed++ * 37 + 3);
    for (let i = 0; i < many; i++) {
      const turn = random() * Math.PI;
      const long = 0.24 + 0.2 * random();
      this.leaves.card(
        new THREE.Vector3(
          b0 + (b1 - b0) * random(),
          this.y + high,
          -(a0 + (a1 - a0) * random()),
        ),
        new THREE.Vector3(random() - 0.5, 1.4, random() - 0.5).normalize(),
        new THREE.Vector3(Math.cos(turn), 0, Math.sin(turn)),
        long * 0.42,
        long,
        "paired",
        shaded([0.3, 0.3, 0.115], 0.7 + 0.6 * random()),
        new THREE.Vector3(0, 1, 0),
        0.8,
        0.7,
      );
    }
    return this;
  }

  /** The leaves, shown up to `reach` metres from the middle of all the beds. */
  build(reach: number): THREE.Object3D[] {
    return [
      this.leaves.build(reach),
      ...[...this.close.values()].map((some) => some.build(CLOSE)),
    ];
  }
}
