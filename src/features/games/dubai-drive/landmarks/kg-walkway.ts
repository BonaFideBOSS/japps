// Loose things on the pavement between Marina First and Panoramic: a litter bin
// of steel bars, a warning board of plywood on a post with a sandbag, a post for
// the bays, cones. After photographs from the street, December 2026.
import { paint, turned, type Vec } from "./coat";
import { KERB, plan, rise } from "./kg-ground";
import { count } from "./kg-kit";
import { cone } from "./street-fences";
import { rod, type Street } from "./street-kit";
import { letters } from "./street-signs";

const spot = (x: number, z: number): Vec => {
  const [[a, b]] = plan([[x, z]]);
  return [a, rise(a, b) + KERB, b];
};

function barBin(m: Street, [x, y, z]: Vec) {
  const steel = paint("#a4a8a6", 0.08);
  const ring = (from: number, to: number, r: number) =>
    turned(
      m,
      [x, y, z],
      [
        [r - 0.03, from],
        [r, from],
        [r, to],
        [r - 0.03, to],
        [r - 0.03, to - 0.08],
      ],
      steel,
      22,
    );
  turned(
    m,
    [x, y, z],
    [
      [0.25, 0.08],
      [0.25, 0.9],
      [0.2, 0.86],
      [0, 0.8],
    ],
    paint("#131415", 0.03),
    18,
  );
  ring(0.05, 0.2, 0.295);
  ring(0.94, 1.02, 0.31);
  m.fine = true;
  for (const k of count(0, 23)) {
    const a = (k / 24) * Math.PI * 2;
    m.box(
      [x + Math.sin(a) * 0.285, y + 0.18, z + Math.cos(a) * 0.285],
      [0.036, 0.78, 0.01],
      steel,
      a,
    );
  }
  for (const k of count(0, 2)) {
    const a = k * 2.09 + 0.4;
    m.box(
      [x + Math.sin(a) * 0.24, y, z + Math.cos(a) * 0.24],
      [0.05, 0.06, 0.05],
      steel,
      a,
    );
  }
  m.fine = false;
}

/** The back of a triangle of plywood, towards those who walk to the east. */
function warning(m: Street, at: Vec, turn: number) {
  const timber = paint("#a48c6c", 0.06);
  m.at(...at, turn, () => {
    m.box([0, 0, 0], [0.09, 1.72, 0.07], timber);
    const [w, low, high] = [0.43, 1.14, 1.88];
    for (const e of [1, -1])
      m.sheet(
        1,
        1,
        (u, v) => [
          (u - 0.5) * 2 * w * (1 - v) * e,
          low + (high - low) * v,
          -0.045 + e * 0.008,
        ],
        paint("#5c3b28", 0.05),
      );
    m.box([0, 0, 0], [0.7, 0.07, 0.09], timber, 0.7);
    m.box([0, 0, 0], [0.7, 0.065, 0.09], timber, -0.7);
    rod(m, [0.02, 0.62, 0.02, -0.26, 0.05, 0.12], 0.028, timber, 4);
    // The sack of sand that holds it.
    m.at(0.04, 0, 0.2, 0.3, () =>
      m.sheet(
        12,
        5,
        (u, v): Vec => {
          const a = u * Math.PI * 2;
          const b = v * Math.PI * 0.5;
          const r = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7);
          return [
            Math.cos(a) * Math.cos(b) * 0.3 * r,
            Math.sin(b) ** 0.8 * 0.26 * (1 + 0.12 * Math.cos(a + 0.6)),
            -Math.sin(a) * Math.cos(b) * 0.2 * r,
          ];
        },
        paint("#d5d3cc", 0.1),
      ),
    );
  });
}

/** A black post with a plate for the parking bays; it faces the street. */
function parkingPost(m: Street, at: Vec) {
  const black = paint("#17181a", 0.05);
  m.at(...at, -0.331, () => {
    turned(
      m,
      [0, 0, 0],
      [
        [0.044, 0],
        [0.04, 3.28],
        [0, 3.3],
      ],
      black,
      10,
    );
    m.box([0, 2.42, 0.055], [0.6, 0.9, 0.02], black);
    m.box([0, 2.13, 0.055], [0.6, 0.26, 0.02], black);
    m.box([0, 2.435, 0.067], [0.57, 0.87, 0.004], paint("#23539b", 0.12));
    letters(m, "P", [0, 2.9, 0.072], 0, { high: 0.42, color: "#f3f4f2" });
    m.box([0, 2.145, 0.067], [0.57, 0.23, 0.004], paint("#eceeea", 0.12));
    m.fine = true;
    for (const y of [1.25, 1.95, 2.24, 2.58, 3.05])
      m.box([0, y, 0], [0.1, 0.03, 0.1], paint("#b4b8b8", 0.08));
    m.fine = false;
  });
}

/** Three cones with a chain between them that close the yard next door. */
function closed(m: Street) {
  const feet = [
    spot(-1211.15, 888.82),
    spot(-1203.99, 891.62),
    spot(-1203.92, 889.06),
  ];
  for (const at of feet) cone(m, at, { high: 0.92, color: "#b8322a" });
  const [a, b, c] = feet;
  for (const [p, q] of [
    [a, b],
    [b, c],
  ])
    rod(
      m,
      count(0, 8).map((k): Vec => {
        const t = k / 8;
        return [
          p[0] + (q[0] - p[0]) * t,
          p[1] + 0.86 - 0.3 * Math.sin(t * Math.PI),
          p[2] + (q[2] - p[2]) * t,
        ];
      }),
      0.012,
      paint("#c8625a", 0.1),
      4,
    );
}

export function kgWalkway(m: Street) {
  parkingPost(m, spot(-1193.62, 897.44));
  closed(m);
  barBin(m, spot(-1237.95, 883.2));
  warning(m, spot(-1241.9, 882.98), -2.05);
}
