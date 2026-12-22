// Two well-known photo spots of Downtown, shaped by eye from street level.
import * as THREE from "three";
import { mergeGeometries, standard, surface } from "./kit";
import { type Finish, METAL, STONE } from "./skin";
import { rect, Solid } from "./solid";

const BRONZE: Finish = { kind: METAL, a: "#57493c" };
const DARK: Finish = { kind: METAL, a: "#33302d" };

/** Chrome heart about 5 m tall with a hollow, heart-shaped middle. */
export function loveHeart(skin: THREE.Material) {
  const solid = new Solid();
  const unit = 0.168;
  const middle = 3.6;
  const heart = (t: number, s: number) => {
    const a = t * Math.PI * 2;
    return [
      16 * Math.sin(a) ** 3 * unit * s,
      (13 * Math.cos(a) -
        5 * Math.cos(2 * a) -
        2 * Math.cos(3 * a) -
        Math.cos(4 * a)) *
        unit *
        s,
    ];
  };
  // A fat ring whose section follows the outline of the heart; its seam lies
  // on the inner edge.
  const ring = surface(96, 24, (u, v) => {
    const b = v * Math.PI * 2 + Math.PI;
    const [x, y] = heart(u, 0.72 + 0.28 * Math.cos(b));
    return new THREE.Vector3(x, middle + y, 0.95 * Math.sin(b));
  });
  // Dished mirror that closes the opening.
  const dish = surface(64, 6, (u, v) => {
    const [x, y] = heart(u, 0.5 * v + 0.001);
    return new THREE.Vector3(x, middle + y, -0.55 + 0.45 * v * v);
  });
  const chrome = new THREE.Mesh(
    mergeGeometries([ring, dish]),
    standard({
      color: "#abb1b6",
      metalness: 1,
      roughness: 0.07,
      side: THREE.DoubleSide,
    }),
  );
  solid.finish(DARK);
  solid.prism(rect(1.5, 1.1), -0.2, 0.75).prism(rect(2.2, 1.7), -0.2, 0.36);
  const group = new THREE.Group();
  group.add(chrome, solid.build(skin));
  // Turned to the promenade, its back to the Burj Khalifa.
  group.rotation.y = 1.09;
  return group;
}

/** "Wings of Mexico": bronze wings before a tall frame, steps between them. */
export function wingsOfMexico(skin: THREE.Material) {
  const solid = new Solid();
  solid.finish({ kind: STONE, a: "#a9acad", w: 1.1, h: 1.1 });
  solid.prism(rect(3.6, 3), -0.2, 0.22);
  const steps: Finish = { kind: STONE, a: "#dcdcd8" };
  for (const [k, h] of [0.36, 0.72, 1.08].entries()) {
    const z = 1.2 - k * 0.34;
    solid.finish(steps).box(1.3, h, 0.34, 0, 0.22, z);
    solid.finish(DARK).box(1.34, 0.05, 0.36, 0, 0.22 + h, z);
  }
  solid.finish(steps).box(1.3, 1.08, 0.6, 0, 0.22, 0.05);
  solid.finish(DARK).box(1.34, 0.05, 0.62, 0, 1.3, 0.05);
  // Frame of square tube.
  const [w, top] = [2.6, 5.3];
  for (const s of [-1, 1]) solid.box(0.16, top, 0.16, (s * w) / 2, 0.2, -0.5);
  solid.box(w + 0.16, 0.16, 0.16, 0, 0.2 + top - 0.16, -0.5);
  for (const s of [-1, 1]) {
    // Three rows of feathers fan out from the shoulder; tips turn upwards.
    for (const [row, [count, long, wide]] of [
      [13, 2.75, 0.34],
      [10, 1.75, 0.32],
      [8, 1, 0.3],
    ].entries())
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        // From the leading edge, high and long, down to the short lower ones.
        const a = 1.02 - t * 2.05;
        const l = long * (1 - 0.52 * t ** 1.3);
        const root = [0.3 + 0.62 * (1 - t), 2.35 + 0.7 * (1 - t)];
        const z = -0.3 + row * 0.06 + i * 0.006;
        const dir = [Math.cos(a), Math.sin(a)];
        const at = (along: number, side: number, lift = 0) =>
          new THREE.Vector3(
            s * (root[0] + dir[0] * along - dir[1] * side),
            root[1] + dir[1] * along + dir[0] * side + 0.1 * (along / l) ** 2,
            z + 0.28 * (along / long) ** 2 + lift,
          );
        const half = (wide * (1 - 0.35 * t)) / 2;
        const shape = [
          at(0, -half * 0.5),
          at(l * 0.55, -half),
          at(l * 0.92, -half * 0.7),
          at(l, 0),
          at(l * 0.93, half * 0.75),
          at(l * 0.55, half),
          at(0, half * 0.5),
        ];
        solid.finish(BRONZE).polygon(s > 0 ? shape : shape.reverse());
        solid.beam(at(0, 0, 0.012), at(l * 0.95, 0, 0.012), 0.016, 3);
      }
    // Leading edge and the bar that ties the wing to the frame.
    solid.tube(
      [
        [0.2, 2.05],
        [0.5, 2.6],
        [0.95, 3.2],
        [1.6, 4],
        [2.35, 5.15],
      ].map(([x, y]) => new THREE.Vector3(s * x, y, -0.2 + x * 0.08)),
      (t) => 0.1 - 0.07 * t,
      6,
    );
    solid.beam(
      new THREE.Vector3(s * 1.3, 2.9, -0.5),
      new THREE.Vector3(s * 0.7, 2.7, -0.24),
      0.05,
    );
  }
  const group = new THREE.Group();
  group.add(solid.build(skin));
  // Seen from the south with the tower behind.
  group.rotation.y = 0.17;
  return group;
}
