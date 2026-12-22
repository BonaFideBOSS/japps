import { lamp, Model, metal, paint, type Vec } from "./coat";

/**
 * Ski Dubai: the silver tube of the indoor slope climbs from the hotel end of
 * the Mall of the Emirates, turns a corner and ends 85 m up in the air.
 */
export function skiDubai() {
  const m = new Model(1500);
  const skin = metal("#cbcac4", 0.1);
  const rib = metal("#b4b3ad", 0.1);
  // Centre line, roof height and floor height, from the foot to the summit.
  const line: [number, number, number, number][] = [
    [-140, -112, 31, 8],
    [-108, -72, 39, 8],
    [-80, -18, 48, 9],
    [-55, 24, 54, 13],
    [-22, 43, 60, 21],
    [20, 49, 68, 31],
    [62, 50, 77, 42],
    [106, 49, 86, 53],
  ];
  const at = (t: number) => {
    const k = Math.min(t, 0.9999) * (line.length - 1);
    const i = Math.floor(k);
    const f = k - i;
    const s = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
    return line[i].map((v, c) => v + (line[i + 1][c] - v) * s);
  };
  const half = 37;
  // Flat roof with rounded shoulders over straight sides.
  const shape: [number, number][] = [
    [-1, 0],
    [-1, 0.72],
    [-0.98, 0.84],
    [-0.93, 0.93],
    [-0.84, 0.98],
    [0, 1],
    [0.84, 0.98],
    [0.93, 0.93],
    [0.98, 0.84],
    [1, 0.72],
    [1, 0],
  ];
  const point = (t: number, [a, b]: [number, number], out = 0): Vec => {
    const p = at(t);
    const [q, r] = [at(Math.max(t - 0.04, 0)), at(Math.min(t + 0.04, 1))];
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1;
    const n = [-(r[1] - q[1]) / l, (r[0] - q[0]) / l];
    return [
      p[0] + n[0] * a * (half + out),
      p[3] + (p[2] - p[3]) * b + (b > 0.8 ? out : 0),
      p[1] + n[1] * a * (half + out),
    ];
  };
  m.sheet(
    48,
    shape.length - 1,
    (u, v) => point(u, shape[Math.round(v * (shape.length - 1))]),
    skin,
    [300, 130],
  );
  m.sheet(48, 1, (u, v) => point(u, [1 - v * 2, 0]), paint("#a9a7a0"));
  // Cladding seams that follow the climb.
  for (let i = 0; i <= 26; i++) {
    m.fine = i % 26 > 0;
    m.bar(
      shape.map((s) => point(i / 26, s, 0.05)),
      i % 26 ? 0.22 : 0.9,
      rib,
      4,
    );
  }
  m.fine = false;
  // Blunt summit wall and the lower gable.
  for (const t of [0, 1])
    m.sheet(
      shape.length - 1,
      1,
      (u, v) => {
        const k = Math.round((t ? 1 - u : u) * (shape.length - 1));
        return point(t, [shape[k][0], shape[k][1] * v]);
      },
      skin,
    );
  // Legs carry the raised part above the car park and the mall roof.
  const concrete = paint("#b9b4a8");
  for (let i = 4; i <= 9; i++) {
    const t = i / 9;
    for (const a of [-0.82, 0, 0.82]) {
      const p = point(t * 0.985, [a, 0]);
      m.bar(
        [
          [p[0], 0, p[2]],
          [p[0], p[1], p[2]],
        ],
        1.9,
        concrete,
        10,
      );
    }
  }
  for (const a of [-0.9, 0.9])
    m.box(point(0.99, [a, 1]), [0.8, 0.8, 0.8], lamp("#ff3b2a", 1));
  return m.build();
}
