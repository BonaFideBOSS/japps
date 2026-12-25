// What stands on the plaza at the metro station DMCC: white bowls with shrubs and a
// frangipani, benches of black blocks, slim light posts, bollards cut at a slant,
// docks of rental bicycles and a pillar for charging phones under a leafy roof.
import * as THREE from "three";
import { lamp, type Model, metal, oval, paint, type Vec } from "./coat";
import type { Street } from "./street-core";
import { letters } from "./street-signs";

const SHELL = paint("#ece8dd", 0.14);
const EARTH = paint("#4a3a29");
const COAL = paint("#1d1f22", 0.05);
const SLATE = metal("#33373c", 0.08);
const STEEL = metal("#b3b1ab");
const GREEN = paint("#43a92c", 0.16);

/** Share of its length and height at which the side of a bowl turns. */
const SIDE: [number, number][] = [
  [0.52, 0],
  [0.62, 0.03],
  [0.82, 0.29],
  [0.96, 0.64],
  [1, 0.85],
  [0.97, 0.98],
  [0.88, 0.99],
  [0.8, 0.9],
];

/**
 * A bowl like a pebble cut flat, `long` metres, one end higher than the other.
 * Returns the height of its soil; what grows in it is instanced for all bowls.
 */
export function bowl(m: Model, at: Vec, turn: number, long: number) {
  const high = 0.27 * long;
  const [a, b] = [long / 2, long * 0.33];
  m.at(...at, turn, () => {
    m.sheet(
      20,
      SIDE.length - 1,
      (u, v) => {
        const t = -u * Math.PI * 2;
        const [k, h] = SIDE[Math.round(v * (SIDE.length - 1))];
        const [x, z] = [Math.cos(t), Math.sin(t)];
        // The lip runs up towards one end, the foot stays under the middle.
        const lift = 1 + 0.1 * x + 0.05 * Math.cos(2 * t);
        return [x * a * k + 0.05 * h * a, h * high * lift - 0.02, z * b * k];
      },
      SHELL,
      [long * 2.6, high * 1.6],
    );
    m.plate(
      {
        y: high * 0.9,
        p: oval(a * 0.82, b * 0.82, 14).map(([x, z]) => [x + 0.04 * a, z]),
      },
      EARTH,
    );
  });
  return at[1] + high * 0.9;
}

/** Two black blocks, one of them with a back. */
export function bench(m: Model, at: Vec, turn: number, long = 2.4) {
  m.at(...at, turn, () => {
    m.box([0, 0.06, 0], [long, 0.42, 0.62], COAL);
    m.box([0, 0, 0], [long - 0.16, 0.07, 0.5], paint("#0d0e0f"));
    m.box([-long * 0.22, 0.48, -0.24], [long * 0.55, 0.4, 0.13], COAL);
  });
}

/** Black post as high as a hip with a slot of light on two sides. */
export function lightPost(m: Model, at: Vec, turn = 0) {
  m.at(...at, turn, () => {
    m.box([0, 0, 0], [0.16, 1.06, 0.13], COAL);
    for (const s of [-1, 1])
      m.box([0.03, 0.5, s * 0.063], [0.03, 0.5, 0.012], lamp("#fff0cf", 1));
  });
}

/** Steel post cut at a slant. */
export function cutPost(m: Model, [x, y, z]: Vec, turn = 0) {
  const n = 12;
  m.sheet(
    n,
    1,
    (u, v) => {
      const t = -u * Math.PI * 2;
      const [p, q] = [Math.cos(t) * 0.115, Math.sin(t) * 0.115];
      const cut = 0.72 + (p * Math.cos(turn) + q * Math.sin(turn)) * 0.75;
      return [x + p, y + v * cut, z + q];
    },
    STEEL,
    [0.72, 0.7],
  );
  m.add(
    new THREE.CylinderGeometry(0.115, 0.115, 0.01, n)
      .translate(0, 0, 0)
      .rotateZ(Math.cos(turn) * 0.64)
      .rotateX(-Math.sin(turn) * 0.64)
      .translate(x, y + 0.71, z),
    STEEL,
  );
}

/** Row of docks along +x, and the green column with its name at the end. */
export function docks(m: Street, at: Vec, turn: number, count: number) {
  const step = 0.68;
  m.at(...at, turn, () => {
    m.box(
      [((count - 1) * step) / 2, 0, 0],
      [count * step, 0.05, 0.4],
      paint("#8f8e8a"),
    );
    for (let i = 0; i < count; i++) {
      m.box([i * step, 0.05, 0.05], [0.25, 0.8, 0.27], GREEN, 0, 0.06);
      m.box([i * step, 0.82, 0.07], [0.2, 0.07, 0.24], GREEN, 0, 0.3);
      m.box([i * step, 0.4, 0.2], [0.11, 0.3, 0.02], paint("#15300f"));
    }
    m.at(-1.6, 0, 0, 0, () => {
      m.box([0, 0, 0], [0.95, 2.6, 0.36], GREEN);
      m.box([0, 2.6, 0], [0.97, 0.05, 0.38], paint("#2b6f1c"));
      for (const s of [0, Math.PI])
        letters(m, "BIKE", [0, 1.62, s ? -0.182 : 0.182], s, {
          high: 0.42,
          font: "heavy",
          color: "#f2f6ee",
          up: 1,
          align: "left",
          off: 0,
        } as Parameters<typeof letters>[4]);
    });
  });
}

/** One leaf of the roof, seen from above: rounded at its tip. */
const leafOf = (long: number, wide: number) => {
  const s = new THREE.Shape();
  s.moveTo(0, -wide * 0.32);
  s.bezierCurveTo(long * 0.4, -wide * 0.62, long, -wide * 0.58, long, 0);
  s.bezierCurveTo(long, wide * 0.58, long * 0.4, wide * 0.62, 0, wide * 0.32);
  s.closePath();
  return s;
};

/** Pillar with screens and a roof of three flat leaves, six metres across. */
export function smartPalm(m: Model, at: Vec, turn = 0) {
  m.at(...at, turn, () => {
    m.box([0, 0, 0], [1.5, 0.14, 1.5], paint("#8d8c88"));
    m.box([0, 0.14, 0], [1.02, 2.35, 0.92], SLATE);
    m.box([0, 2.45, 0], [0.86, 0.35, 0.78], SLATE);
    m.box([0, 2.75, 0], [0.62, 3.3, 0.56], SLATE);
    for (const s of [-1, 1]) {
      m.box([0, 0.75, s * 0.462], [0.6, 1.15, 0.03], lamp("#28406e", 0.7));
      m.box([0, 2.02, s * 0.462], [0.5, 0.12, 0.03], lamp("#9fc3ee", 0.6));
      m.box([s * 0.316, 3.2, 0], [0.012, 2.3, 0.1], lamp("#6aa7ff", 0.8));
    }
    for (let k = 0; k < 3; k++) {
      const roof = new THREE.ExtrudeGeometry(leafOf(3.15, 2.9), {
        depth: 0.1,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.05,
        bevelSegments: 1,
        curveSegments: 5,
      });
      const a = (k * 2 * Math.PI) / 3 + 0.4;
      m.add(
        roof
          .rotateX(-Math.PI / 2)
          .rotateZ(0.045)
          .rotateY(a)
          .translate(0, 6.02 + k * 0.035, 0),
        SLATE,
      );
    }
    m.box([0, 5.85, 0], [1.2, 0.16, 1.1], SLATE);
  });
}
