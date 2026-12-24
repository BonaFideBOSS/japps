import * as THREE from "three";
import { Model, metal, type Vec } from "./coat";
import { standard } from "./kit";

/** Circles round the dome in every row, and the rows from the ground to the eye. */
const [AROUND, ROWS] = [20, 8];
const [RADIUS, HIGH, EYE] = [65, 67.5, 18];

/**
 * Al Wasl Plaza at Expo City: a dome of steel rings, 130 m wide and 67.5 m high,
 * after the ring found at Saruq Al Hadid. Twenty circles stand in every row, each
 * row shifted by half a circle; they shrink towards the round opening on top.
 * Translucent screens inside glow in magenta at night (videos S02_00-04-30 to
 * 00-04-53 and S06_00-04-17).
 */
export function alWaslDome() {
  const m = new Model(1200);
  const steel = metal("#e6d8ba", 0.5);
  const step = (Math.PI * 2) / AROUND;
  // Packed circles stay circles on a sphere when they are laid out on Mercator's
  // map of it: the row above is closer by the half root of three.
  const last = Math.log(Math.tan(Math.PI / 4 + Math.acos(EYE / RADIUS) / 2));
  const first = last - ROWS * step * 0.866;
  const spot = (a: number, q: number, out = 0): Vec => {
    const phi = 2 * Math.atan(Math.exp(q)) - Math.PI / 2;
    const r = RADIUS + out;
    const rise = (HIGH + 2) / Math.sin(Math.acos(EYE / RADIUS)) / RADIUS;
    return [
      Math.cos(a) * Math.cos(phi) * r,
      Math.sin(phi) * r * rise,
      Math.sin(a) * Math.cos(phi) * r,
    ];
  };
  const ring = (a0: number, q0: number, r: number, n: number, wide: number) => {
    const at = (u: number, k: number, out: number): Vec => {
      const t = -u * Math.PI * 2;
      return spot(a0 + Math.cos(t) * (r - k), q0 + Math.sin(t) * (r - k), out);
    };
    // The face of the ring and its inner edge.
    m.sheet(
      n,
      2,
      (u, v) =>
        v < 0.4
          ? at(u, 0, 0.5)
          : v < 0.8
            ? at(u, wide, 0.5)
            : at(u, wide, -0.7),
      steel,
    );
  };
  for (let row = 0; row < ROWS; row++)
    for (let i = 0; i < AROUND; i++) {
      const a = (i + (row % 2) / 2) * step;
      const q = first + (row + 0.5) * step * 0.866;
      ring(a, q, step * 0.505, 13, step * 0.044);
      // Small rings fill the gaps between three large ones.
      if (row < ROWS - 1)
        for (const s of [-1, 1])
          ring(
            a + (s * step) / 2,
            q + step * 0.2885,
            step * 0.082,
            5,
            step * 0.03,
          );
    }
  // Rim of the eye and the foot of the trellis.
  for (const [q, w] of [
    [last, 1.3],
    [first, 0.8],
  ])
    m.bar(
      Array.from(
        { length: 41 },
        (_, i): Vec => spot((i / 40) * Math.PI * 2, q),
      ),
      w,
      steel,
      5,
    );
  const group = m.build();
  const screen = standard({
    color: "#f1e7d2",
    emissive: "#d021a8",
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0.34,
    roughness: 0.8,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const profile = Array.from({ length: 15 }, (_, i) => {
    const [x, y] = spot(0, first + ((last - first) * i) / 14, -0.9);
    return new THREE.Vector2(x, y);
  });
  group.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 40), screen));
  return group;
}
