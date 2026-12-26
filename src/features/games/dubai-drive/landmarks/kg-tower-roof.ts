// The roof edges of KG Tower: wide eaves of cream panels that slant outwards
// and up like the brim of a hat, one round the roof and a lower one over the
// far half of the side to the hotel.
import { type Finish, paint } from "./coat";
import { at, Skin, slabs } from "./kg-kit";
import type { Point } from "./kit";
import type { Street } from "./street-kit";

const BRIM = slabs("#aaa197", 0, 0.12);
const EDGE = paint("#ded8cc", 0.05);
const ROOF = paint("#b7b1a4");

/** Pairs of places: where the brim leaves the wall, and its outer edge. */
type Rib = [inner: Point, outer: Point];

function brim(m: Street, ribs: Rib[], low: number, high: number, back = 2.6) {
  const [soffit, edge] = [new Skin(), new Skin()];
  let along = 0;
  for (let i = 1; i < ribs.length; i++) {
    const [[a, b], [c, d]] = [ribs[i - 1], ribs[i]];
    const [p, q] = [at(...a), at(...c)];
    const [r, s] = [at(...b), at(...d)];
    const l = Math.hypot(r[0] - s[0], r[1] - s[1]);
    const next = along + Math.max(Math.round(l / 1.25), 1);
    // The joints run from the wall to the edge; none lies along the brim.
    soffit.quad(
      [
        [p[0], low, p[1]],
        [q[0], low, q[1]],
        [s[0], high, s[1]],
        [r[0], high, r[1]],
      ],
      [along, 0.4, next, 0.4, next, 2.6, along, 2.6],
    );
    const top = high + 0.16;
    edge.quad(
      [
        [r[0], high, r[1]],
        [s[0], high, s[1]],
        [s[0], top, s[1]],
        [r[0], top, r[1]],
      ],
      [along, 0.4, next, 0.4, next, 0.6, along, 0.6],
    );
    const far = ([x, z]: Point, [u, w]: Point): Point => {
      const n = Math.hypot(u - x, w - z) || 1;
      return [u + ((u - x) / n) * back, w + ((w - z) / n) * back];
    };
    const [f, g] = [far(r, p), far(s, q)];
    edge.quad(
      [
        [r[0], top, r[1]],
        [s[0], top, s[1]],
        [g[0], top, g[1]],
        [f[0], top, f[1]],
      ],
      [0, 0, 0, 0, 0, 0, 0, 0],
    );
    along = next;
  }
  soffit.into(m, BRIM);
  edge.into(m, EDGE);
}

const plate = (m: Street, y: number, ring: Point[], finish: Finish = ROOF) =>
  m.plate({ y, p: ring.map(([u, v]) => at(u, v)) }, finish);

export function brims(m: Street) {
  brim(
    m,
    [
      [
        [33.2, 9],
        [34.8, 9],
      ],
      [
        [33.2, 13.8],
        [34.8, 14.95],
      ],
      [
        [22.9, 13.95],
        [22.6, 16.05],
      ],
      [
        [17, 14.5],
        [17, 16.5],
      ],
      [
        [5.3, 15],
        [5, 16.6],
      ],
      [
        [0, 15],
        [-1.85, 16.35],
      ],
      [
        [0, 8],
        [-2.1, 8],
      ],
      [
        [0, -1],
        [-2.45, -1],
      ],
      [
        [1.2, -4],
        [-2.75, -4.75],
      ],
      [
        [2.4, -4.8],
        [2.5, -5.1],
      ],
    ],
    77.3,
    78.3,
  );
  // Over the arc towards Sheikh Zayed Road.
  brim(
    m,
    [
      [
        [33.3, 9.2],
        [33.4, 11],
      ],
      [
        [39, 9.4],
        [39.9, 11.2],
      ],
      [
        [44.5, 8.9],
        [45.3, 10.5],
      ],
      [
        [48.6, 7.3],
        [49.5, 8.7],
      ],
      [
        [52.6, 4.6],
        [53.8, 5.5],
      ],
      [
        [55.9, 2.6],
        [57.6, 3],
      ],
      [
        [55.9, -6.5],
        [57.8, -8],
      ],
    ],
    77.3,
    78.3,
  );
  brim(
    m,
    [
      [
        [18.6, 10.9],
        [17.2, 10.9],
      ],
      [
        [18.6, 14.4],
        [17.6, 16.1],
      ],
      [
        [22.8, 14.4],
        [23, 16.6],
      ],
      [
        [31.5, 13.95],
        [31.6, 16.1],
      ],
      [
        [38.3, 13.9],
        [38.4, 15.7],
      ],
      [
        [43.2, 13.2],
        [43.6, 15],
      ],
      [
        [47.4, 11.7],
        [48.2, 13.5],
      ],
      [
        [50.9, 9.1],
        [51.9, 10.7],
      ],
      [
        [53.4, 5.9],
        [54.8, 7],
      ],
      [
        [54.9, 4],
        [56.3, 4.4],
      ],
    ],
    61.2,
    62.5,
    3,
  );
  plate(m, 76.4, [
    [0, 15],
    [0, -1],
    [2.35, -4.8],
    [18.65, -4.8],
    [28.2, -4.8],
    [55.9, -6.5],
    [55.9, 2.6],
    [47, 8],
    [33.2, 9],
    [33.2, 13.8],
    [22.9, 13.9],
    [5.3, 15],
  ]);
  // Terrace over the lower part, behind its brim.
  plate(m, 61.4, [
    [18.6, 14.4],
    [18.6, 8],
    [54, 1],
    [54.9, 4],
    [52.6, 7.2],
    [47.4, 11.7],
    [38.3, 13.9],
  ]);
}
