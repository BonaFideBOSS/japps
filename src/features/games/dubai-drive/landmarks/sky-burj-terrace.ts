// The Terrace of Burj Al Arab (2016): a fan of dark timber on the sea with two
// pools, white cabanas along both edges, tents by the neck and a garden round the
// hotel behind a sloping sea wall. Deck and pools are mapped; cabanas, tents and
// sunbeds after videos S02_00-02-45 and S06_00-01-15.
import {
  facade,
  grow,
  Model,
  oval,
  paint,
  paved,
  tile,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

const ring = (flat: number[]) =>
  Array.from(
    { length: flat.length / 2 },
    (_, i): Point => [flat[i * 2], flat[i * 2 + 1]],
  );
// biome-ignore format: a table of coordinates
const DECK = ring([-80, -20, -77, -28, -56, -56, -45, -62, -53, -73, -98, -145, -111, -140, -125, -131, -138, -120, -149, -107, -159, -91, -165, -77, -170, -61, -172, -47, -121, -33]);
// biome-ignore format: a table of coordinates
const INNER = ring([-120, -73, -127, -58, -117, -54, -104, -76, -88, -92, -94, -101, -107, -89]);
// biome-ignore format: a table of coordinates
const OUTER = ring([-152, -100, -134, -120, -117, -134, -112, -126, -124, -118, -139, -103, -145, -94, -156, -68, -166, -72, -159, -89]);
// biome-ignore format: a table of coordinates
const SHORE = ring([-45, -62, -40, -61, -20, -61, 73, -51, 85, -45, 99, -32, 105, -20, 108, -6, 104, 19, 92, 48, 74, 72, 57, 88, 46, 96, 29, 106, 17, 110, 7, 111, -5, 109, -19, 103, -31, 92, -41, 77, -74, -9, -80, -20]);

/** Height of the deck over the ground at the hotel. */
const TOP = 1;

export function burjTerrace() {
  const m = new Model(700);
  const stone = paved("#cbbfa9", 1.6, 1.6, 0.05);
  const white = paint("#f4f3ee", 0.25);
  const timber = paved("#8a5d45", 2.4, 0.2, 0.05);
  const water = tile("#2fb4bd", 0.45);
  const rim = paint("#e6dfd2", 0.1);
  m.solid(DECK, -3.4, TOP, stone, timber);
  // Pale ground for the sunbeds between the two pools.
  m.plate(
    {
      y: TOP + 0.15,
      p: ring([
        -109, -124, -98, -107, -122, -84, -132, -60, -153, -66, -143, -92, -122,
        -115,
      ]),
    },
    paved("#c9beb0", 0.9, 0.9),
  );
  for (const p of [INNER, OUTER]) {
    m.solid(grow(p, 0.7), TOP, TOP + 0.3, rim, rim);
    m.plate({ y: TOP + 0.45, p }, water);
  }
  // The bridge over the inner pool and the walk down the middle.
  m.sheet(
    1,
    1,
    (u, v): Vec => [
      -66 - 82 * v + (u - 0.5) * 3 * 0.6,
      TOP + 0.62,
      -50 - 60 * v - (u - 0.5) * 3 * 0.8,
    ],
    paint("#d9cdb8", 0.1),
  );
  // Cabanas open towards the pools, walls between them, one long flat roof.
  const row = (a: Point, b: Point, n: number) => {
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const long = Math.hypot(dx, dz);
    m.at(a[0], TOP, a[1], Math.atan2(-dz, dx), () => {
      const w = long / n;
      m.box([long / 2, 3, 0], [long + 0.6, 0.35, 4.6], white);
      m.box([long / 2, 0, -2.2], [long, 3, 0.2], white);
      for (let i = 0; i <= n; i++) m.box([i * w, 0, 0], [0.3, 3, 4.4], white);
      m.fine = true;
      for (let i = 0; i < n; i++)
        m.box([(i + 0.5) * w, 0, -0.6], [w * 0.6, 0.5, 2], paint("#d8cbb6"));
      m.fine = false;
    });
  };
  row([-170, -50], [-124, -37.4], 11);
  row([-62, -83], [-98.5, -141.5], 14);
  // Tents by the neck of the fan.
  const tent = (p: Point[], x: number, z: number) => {
    m.tower(
      [
        { y: TOP + 3, p },
        { y: TOP + 3.4, p: grow(p, 0.5) },
        {
          y: TOP + 4.6,
          p: p.map(([u, v]): Point => [x + (u - x) * 0.7, z + (v - z) * 0.7]),
        },
        {
          y: TOP + 5.4,
          p: p.map(([u, v]): Point => [x + (u - x) * 0.2, z + (v - z) * 0.2]),
        },
      ],
      white,
      white,
    );
    m.solid(
      grow(p, -0.8),
      TOP,
      TOP + 3.2,
      facade("#f0ece2", "#41545a", {
        pane: 2.6,
        storey: 3.2,
        band: 0.1,
        pier: 0.12,
        depth: 0.3,
      }),
      white,
    );
  };
  tent(
    ring([-111, -44, -117, -36, -102, -31.5, -82, -24, -80, -31, -101, -43]),
    -97,
    -36,
  );
  tent(ring([-82, -87, -63, -53, -52, -60, -71, -94]), -67, -73);
  // White umbrellas and sunbeds in curved rows.
  m.fine = true;
  const cloth = paint("#f6f4ee", 0.15);
  const bed = paint("#efeae0", 0.05);
  const [cx, cz] = [-60, -48];
  for (const r of [66, 72.5, 79, 85.5, 92])
    for (let a = 0.21; a < 1.05; a += 5.2 / r) {
      if (Math.abs(a - 0.63) < 0.05) continue;
      const [x, z] = [cx - Math.cos(a) * r, cz - Math.sin(a) * r];
      turned(
        m,
        [x, TOP, z],
        [
          [0.05, 0],
          [0.05, 2.3],
          [1.5, 2.2],
          [0.05, 2.9],
        ],
        cloth,
        6,
      );
      for (const s of [-1, 1]) {
        const t = a + (s * 1.3) / r;
        const [u, v] = [cx - Math.cos(t) * r, cz - Math.sin(t) * r];
        m.sheet(
          1,
          2,
          (p, q): Vec => {
            const along = (q - 0.5) * 2;
            const over = (p - 0.5) * 0.75;
            return [
              u - Math.cos(t) * along + Math.sin(t) * over,
              TOP + 0.4 + Math.max(0.35 - q, 0) * 1.5,
              v - Math.sin(t) * along - Math.cos(t) * over,
            ];
          },
          bed,
        );
      }
    }
  m.fine = false;
  // Sea wall of the island: a slope of square blocks under a pale kerb.
  // It stops on both sides of the causeway.
  const gate = SHORE.findIndex(([x, z]) => x === 74 && z === 72) + 1;
  for (const part of [SHORE.slice(0, gate), SHORE.slice(gate)]) {
    const path = part.map(([x, z]): Vec => [x, 0, z]);
    m.run(
      path,
      [
        [7.4, 0.7],
        [0, -1.8],
        [-2.4, -3.8],
      ],
      paved("#b7aa95", 1.5, 1.5, 0.1),
    );
    m.run(
      path,
      [
        [8, 0],
        [8, 0.9],
        [7.3, 0.9],
        [7.3, 0],
      ],
      paint("#e4dccb", 0.25),
    );
  }
  // Round water basin below the mast.
  m.solid(
    oval(7.5, 5.5, 20).map(([x, z]): Point => [x - 53, z - 24]),
    0,
    0.5,
    rim,
    water,
  );
  return m.build();
}
