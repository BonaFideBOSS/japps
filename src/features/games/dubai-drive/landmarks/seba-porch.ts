// Porch of Marina Star under a canopy clad in small pale stones, its terrace and shops.
// After photographs from the street, December 2026.
import { facade, lamp, paint, type Vec } from "./coat";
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
  const y = paving(-818, 1050);
  const stone = hung("#a8a196", 0.42, 0.2, 0.05);
  const under = hung("#5a5046", 0.36, 0.22, 0.03);
  const line: Point[] = [
    [-803.9, 1039.7],
    [-803.9, 1054.2],
    [-818, 1055],
    [-833.4, 1052.6],
    [-833.4, 1039.7],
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
    for (let x = -831; x < -805; x += 4.4)
      for (const z of [1043.4, 1048, 1051.6]) {
        const [u, w] = to([x, z]);
        m.box([u, y + 4.56, w], [0.22, 0.05, 0.22], lamp("#ffe2b0", 0.9));
      }
  });
  // Broad piers of smooth beige stone, stepped at one side, and the end wall with the
  // names of the shops.
  const slab = hung("#a8a093", 2.2, 2.3, 0.03);
  for (const [x, z, long] of [
    [-808.6, 1049.1, 2.1],
    [-817.8, 1048.8, 1.6],
    [-826.6, 1048.4, 1.6],
    [-808.6, 1042.6, 1.4],
  ]) {
    const [u, w] = to([x, z]);
    m.box([u, y - 0.2, w], [0.9, 4.82, long], slab);
    m.box([u + 0.2, y - 0.2, w - 0.35], [0.9, 4.82, long - 0.7], slab);
  }
  onWall(
    m,
    to([-833.5, 1048]),
    to([-833.4, 1050.8]),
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
  const front = to([-830.6, 1046.6]);
  m.at(front[0], y, front[1], Math.PI / 2, () => {
    shopFront(m, [0, 0, 0], 0, 12.6, {
      trade: "supermarket",
      high: 3.1,
      seed: 4,
      board: {
        high: 1.1,
        color: "#141416",
        rows: [{ words: "freshmart Supermarket", high: 0.62, light: "front" }],
      },
    });
    m.box([5.4, 0.4, 0.3], [1.5, 2.2, 0.08], paint("#1a1b1d", 0.05));
    m.box([5.4, 0.5, 0.35], [1.36, 2, 0.02], lamp("#6f7bd6", 0.8));
  });
  lobby(m, to, y);
  // Tables under the canopy, fan palms and bougainvillea along the glass.
  for (const [x, z, k] of [
    [-812.4, 1052, 1],
    [-815.6, 1051.4, 2],
    [-820.6, 1052.2, 3],
    [-823.4, 1050.8, 4],
    [-813, 1046.4, 5],
    [-822, 1045.8, 6],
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
    -805.6, -807.4, -809.2, -811, -813, -815.2, -817.4, -819.8, -822.4, -825.4,
  ].entries()) {
    const [u, w] = to([x, 1054.1]);
    const fan = i < 2 || i === 6;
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
    if (fan) palm(m, [u, y + 0.5, w], "washingtonia", { high: 0.5 });
  }
  const [px, pz] = to([-826.8, 1052.6]);
  parasol(m, [px, y, pz], 0, { wide: 2.6, color: "#d9d2c2" });
  // Kerb of the terrace towards the pavement.
  const edge = trace(STAR_BACK, 44, 57, 5).map(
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

/** Lobby at the drive: a bow of glass with golden lamps, white tubs with bamboo. */
function lobby(m: Street, to: To, y: number) {
  const bow: Point[] = [
    [-829.4, 1040.4],
    [-821, 1040.2],
    [-814, 1041.2],
    [-810.4, 1040.8],
    [-807.4, 1039.6],
  ];
  for (let i = 1; i < bow.length; i++)
    onWall(
      m,
      to(bow[i - 1]),
      to(bow[i]),
      (f) => {
        f.wall(
          [0, 0, f.wide, 4.6],
          facade("#2b2c2d", "#2c3638", {
            pane: 1.4,
            storey: 4.6,
            band: 0.03,
            pier: 0.05,
            depth: 0.05,
          }),
        );
        near(m, () => {
          for (let x = 0.8; x < f.wide; x += 1.7)
            m.box([x, 3.1, -0.5], [0.28, 0.5, 0.28], lamp("#f2c56a", 1.1));
        });
      },
      y,
    );
  // Wall of dark stone with a round vent, and the tubs before it.
  const [vx, vz] = to([-805.2, 1041.6]);
  m.box([vx, y - 0.2, vz], [0.3, 4.8, 3.6], hung("#77756f", 1.4, 1.5, 0.03));
  shape(m, "disc", [vx + 0.16, y + 2.4, vz], Math.PI / 2, {
    size: 0.7,
    color: "#55585a",
  });
  for (const [x, z] of [
    [-804.4, 1046.2],
    [-804.3, 1044.6],
    [-804.4, 1042.6],
  ]) {
    const [u, w] = to([x, z]);
    potted(m, [u, y, w], {
      plant: "bush",
      wide: 0.62,
      high: 1,
      color: "#e2e0da",
      grows: { wide: 0.9, high: 2.1 },
    });
    potted(m, [u + 0.05, y + 0.02, w + 0.66], {
      plant: "bougainvillea",
      wide: 0.4,
      high: 0.6,
      color: "#e2e0da",
      grows: { petals: ["magenta"], wide: 0.8, high: 0.9 },
    });
  }
}
