// Porch of Marina Star under a canopy clad in small pale stones, its terrace and shops.
// After photographs from the street, December 2026.
import { lamp, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { STAR_BACK, trace } from "./seba-lines";
import { paving } from "./seba-plan";
import { type Front, hung, onWall } from "./seba-walls";
import { shopFront } from "./shop-front";
import { palm, potted } from "./street-green";
import { chair, near, parasol, type Street, table } from "./street-kit";
import { dice, faces, rod } from "./street-shapes";
import { letters, shape } from "./street-signs";

type To = (p: Point) => Point;

/** Canopy, terrace and shops of Marina Star. */
export function porch(m: Street, to: To) {
  const y = paving(-826, 1050);
  const stone = hung("#a8a196", 0.42, 0.2, 0.05);
  const under = hung("#5a5046", 0.36, 0.22, 0.03);
  const line: Point[] = [
    [-809.6, 1040],
    [-808.6, 1051.4],
    [-826, 1052.4],
    [-849.2, 1052.8],
    [-849.6, 1043.6],
  ];
  const ring = line.map(to);
  m.tower(
    [
      { y: y + 4.6, p: ring },
      { y: y + 5.34, p: ring },
    ],
    stone,
    paint("#9a958b"),
  );
  // Small stones of every size with raised joints, as on the real edge.
  for (let i = 1; i < line.length; i++)
    onWall(
      m,
      ring[ring.length - i],
      ring[ring.length - i - 1],
      (f) => mosaic(f, 0.74, i),
      y + 4.6,
    );
  // Seen from below: a skin of the same stones, darker, with lamps in it.
  const flat = (h: number) =>
    ring.map(([x, z]): [number, number, number] => [x, h, z]);
  const [a, b, c, d, e] = flat(y + 4.6);
  faces(m, [a, e, d, c, a, c, b, b], under);
  near(m, () => {
    for (let x = -846; x < -811; x += 4.4)
      for (const z of [1046.4, 1050]) {
        const [u, w] = to([x, z]);
        m.box([u, y + 4.56, w], [0.22, 0.05, 0.22], lamp("#ffe2b0", 0.9));
      }
  });
  // Columns clad in pale slabs, and the end wall with the names of the shops.
  const slab = hung("#b9b0a3", 1.1, 0.9, 0.04);
  for (const x of [-813.6, -822, -830.4, -838.8]) {
    const [u, w] = to([x, 1046.2]);
    m.box([u, y - 0.2, w], [0.95, 4.82, 0.95], slab);
  }
  onWall(
    m,
    to([-849.5, 1050]),
    to([-849.2, 1052.7]),
    (f) => {
      const w = f.wide;
      m.box(
        [w / 2, -0.2, -0.16],
        [w, 4.8, 0.34],
        hung("#a5a7a8", 0.9, 1.6, 0.03),
      );
      m.box([w / 2, 4.05, 0.06], [w, 1.28, 0.16], stone);
      m.box([w / 2, 2.85, 0.05], [w * 0.8, 0.78, 0.08], lamp("#6d1d43", 0.35));
      letters(m, "freshmart", [w * 0.42, 3.3, 0.095], 0, {
        high: 0.24,
        font: "round",
        light: "front",
        wide: w * 0.42,
      });
      m.box(
        [w * 0.42, 3.05, 0.1],
        [w * 0.2, 0.035, 0.01],
        lamp("#e2602c", 0.5),
      );
      near(m, () =>
        letters(m, "Supermarket", [w * 0.75, 3.22, 0.095], 0, {
          high: 0.12,
          wide: w * 0.24,
        }),
      );
      shape(m, "disc", [w / 2, 2.3, 0.03], 0, { size: 0.86, color: "#1c3127" });
      letters(m, "ab", [w / 2 - 0.27, 2.3, 0.034], 0, { high: 0.17, layer: 1 });
      letters(m, "oo", [w / 2 - 0.03, 2.28, 0.034], 0, {
        high: 0.17,
        color: "#e2602c",
        layer: 1,
      });
      letters(m, "za", [w / 2 + 0.22, 2.3, 0.034], 0, { high: 0.17, layer: 1 });
      m.box([w * 0.35, 4.0, 0.01], [0.62, 0.16, 0.04], paint("#141516"));
    },
    y,
  );
  // Shops behind the terrace: the supermarket and a cafe.
  const front = to([-829, 1043.7]);
  const turn = 0.02;
  m.at(front[0], y, front[1], turn, () => {
    shopFront(m, [-6.5, 0, 0], 0, 22, {
      trade: "supermarket",
      high: 3.4,
      seed: 4,
      board: {
        rows: [{ words: "freshmart Supermarket", high: 0.5, light: "front" }],
      },
    });
    shopFront(m, [11.4, 0, 0], 0, 12, { trade: "cafe", high: 3.4, seed: 9 });
  });
  // Tables under the canopy, fan palms and bougainvillea along the glass.
  for (const [x, z, k] of [
    [-812.2, 1048.8, 1],
    [-815.6, 1048.4, 2],
    [-818.9, 1049, 3],
    [-824.6, 1048.7, 4],
    [-828, 1048.6, 5],
    [-833.4, 1049, 6],
  ]) {
    const [u, w] = to([x, z]);
    table(m, [u, y, w], k, { shape: "round", size: 0.8, laid: k });
    for (const s of [0, 1, 2, 3])
      chair(
        m,
        [
          u + Math.cos(s * 1.57 + k) * 0.85,
          y,
          w + Math.sin(s * 1.57 + k) * 0.85,
        ],
        -s * 1.57 - k - Math.PI / 2,
        { kind: "shell", color: "#3a3a3a" },
      );
  }
  for (const [i, x] of [
    -810.6, -812.4, -814.4, -816.6, -819, -821.6, -824.4, -827.4, -830.8, -836,
  ].entries()) {
    const [u, w] = to([x, 1050.4]);
    const fan = i % 5 === 0 || i % 5 === 2;
    potted(m, [u, y, w], {
      plant: fan ? "bush" : "bougainvillea",
      wide: 0.72,
      high: 0.6,
      color: "#d8d6cf",
      grows: fan
        ? { wide: 0.7, high: 0.4 }
        : { petals: ["magenta"], wide: 1.25, high: 0.95 },
    });
    // Young fan palms in some of the tubs.
    if (fan) palm(m, [u, y + 0.5, w], "washingtonia", { high: 0.4 });
  }
  const [px, pz] = to([-841, 1049]);
  parasol(m, [px, y, pz], 0, { wide: 2.6, color: "#d9d2c2" });
  // Kerb of the terrace towards the pavement.
  const edge = trace(STAR_BACK, 44, 67, 5).map(
    (p): [number, number, number] => {
      const [x, z] = to(p);
      return [x, paving(...p) + 0.12, z];
    },
  );
  rod(m, edge, 0.06, paint("#b1aea6"), 4);
}

/** Strip of rectangles that share no line, pale joints between grey stones. */
function mosaic(f: Front, high: number, seed: number) {
  const { m } = f;
  near(m, () => {
    const joint: Vec[] = [];
    const bar = (x0: number, y0: number, x1: number, y1: number) =>
      joint.push(
        [x0, y0, 0.012],
        [x1, y0, 0.012],
        [x1, y1, 0.012],
        [x0, y1, 0.012],
      );
    const t = 0.022;
    let k = 0;
    const split = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      n: number,
    ) => {
      const [w, h] = [x1 - x0, y1 - y0];
      const q = 0.32 + dice(seed, k++) * 0.36;
      if (n === 0 || (w < 0.26 && h < 0.26)) return;
      if (w > h * (0.7 + dice(seed + 9, k))) {
        const x = x0 + w * q;
        bar(x, y0, x + t, y1);
        split(x0, y0, x, y1, n - 1);
        split(x + t, y0, x1, y1, n - 1);
      } else {
        const v = y0 + h * q;
        bar(x0, v, x1, v + t);
        split(x0, y0, x1, v, n - 1);
        split(x0, v + t, x1, y1, n - 1);
      }
    };
    const cells = Math.max(1, Math.round(f.wide / 1.5));
    for (let i = 0; i < cells; i++) {
      const w = f.wide / cells;
      bar(i * w, 0, i * w + t, high);
      split(i * w + t, 0, (i + 1) * w, high, 4);
    }
    bar(0, 0, f.wide, t);
    bar(0, high - t, f.wide, high);
    faces(m, joint, paint("#d6d0c4", 0.06));
  });
}
