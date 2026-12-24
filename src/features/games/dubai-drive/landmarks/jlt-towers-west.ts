// Towers of Clusters A to D, J, O and Q in Jumeirah Lakes Towers, and Verde
// beyond First Al Khail Street. Heights: CTBUH; shapes after photographs.
import {
  every,
  facade,
  grow,
  louvres,
  Model,
  metal,
  oval,
  paint,
  rect,
  type Vec,
} from "./coat";
import { bow, boxy, DEEP, Faces, facing, finish, name, side } from "./jlt-kit";
import {
  bareStoreys,
  centred,
  hoops,
  pane,
  ROOF,
  slat,
  sloped,
  towards,
} from "./jlt-towers-kit";
import type { Point } from "./kit";

const FOUR = [0, 1, 2, 3].map((k) => (k * Math.PI) / 2);

/** Goldcrest Executive Tower, 165 m: round glass ends between white ribs. */
export function goldcrestExecutive(ring: Point[]) {
  const { turn } = facing(ring, 221);
  const m = new Model(800);
  const white = paint("#e8e8e4", 0.32);
  const storey = 3.75;
  const glass = facade("#8d9aa3", "#2a4866", {
    pane: 1.4,
    storey,
    band: 0.1,
    pier: 0.03,
    depth: 0.03,
  });
  const silver = facade("#aeb9c0", "#557390", {
    pane: 1.3,
    storey: storey / 2,
    band: 0.08,
    pier: 0.03,
    depth: 0.02,
  });
  const dark = facade("#6f7a82", "#263a4c", {
    pane: 1.4,
    storey,
    band: 0.16,
    pier: 0.04,
    depth: 0.08,
  });
  const gap = storey * 24;
  const top = storey * 39;
  m.at(0, 0, 0, turn, () => {
    // Slab between the two long sides; its ends are drums of glass.
    m.solid(
      rect(33, 25).map(([x, z]): Point => [x - 4, z + 1]),
      DEEP,
      top,
      dark,
      ROOF,
    );
    for (const s of [1, -1]) {
      const cx = s > 0 ? 13.5 : -22;
      const drum = (r: number) =>
        oval(r, r, 24).map(([x, z]): Point => [x + cx, z + (s > 0 ? 0.5 : -1)]);
      m.solid(drum(10.6), DEEP, gap, silver, ROOF);
      m.solid(drum(8.4), gap, gap + storey * 1.4, dark, ROOF);
      m.solid(drum(10.6), gap + storey * 1.4, top - 3, silver, ROOF);
      m.solid(drum(11), gap + storey * 1.2, gap + storey * 1.4, white, ROOF);
    }
    const f = new Faces();
    for (const [t, out, along] of [
      [0, 15.4, -4],
      [Math.PI, 14.4, 4],
    ])
      side(
        m,
        t,
        out,
        () => {
          // Terraced walls: broad at the foot, five white ribs right to the top.
          slat(f, [-22.6, 22.6], [DEEP, storey * 13], [-3, 2.6]);
          slat(f, [-19.6, 19.6], [storey * 13, storey * 26], [-3, 1.6]);
          f.into(m, dark);
          slat(f, [-10, 10], [storey * 26, top + 4], [-3, 0.8]);
          f.into(m, glass);
          for (const x of [-10, -5, 0, 5, 10])
            slat(f, [x - 0.6, x + 0.6], [DEEP, 165], [-3, 3.4]);
          for (const e of [1, -1]) {
            slat(
              f,
              [e * 15 - 0.6, e * 15 + 0.6],
              [DEEP, storey * 27],
              [-3, 3.2],
            );
            slat(
              f,
              [e * 19.4 - 0.7, e * 19.4 + 0.7],
              [DEEP, storey * 27.4],
              [-3, 2.4],
            );
            slat(
              f,
              [e * 22.8 - 0.7, e * 22.8 + 0.7],
              [DEEP, storey * 13.6],
              [-3, 3],
            );
          }
          f.into(m, white);
        },
        along,
      );
    // White wall with a round opening over each drum.
    for (const s of [1, -1])
      side(m, (s * Math.PI) / 2, s > 0 ? 18 : 26, () => {
        const n = 10;
        for (let i = 0; i < n; i++) {
          const [t0, t1] = [(i / n) * Math.PI, ((i + 1) / n) * Math.PI];
          const p = (t: number, r: number): Vec => [
            Math.cos(t) * r,
            top - 3 + Math.sin(t) * r,
            0,
          ];
          const rim = (t: number): Vec => [
            Math.min(Math.max(Math.cos(t) * 40, -12.6), 12.6),
            top + 12,
            0,
          ];
          f.quad(p(t0, 9.4), rim(t0), rim(t1), p(t1, 9.4));
        }
        for (const e of [1, -1])
          slat(
            f,
            [e * 11.6 - 1.2, e * 11.6 + 1.2],
            [gap - storey * 8, top + 12],
            [-3, 0.1],
          );
        slat(f, [-12.8, 12.8], [top + 11, top + 12.6], [-4, 0.1]);
        f.into(m, white);
      });
  });
  return finish(m, 0);
}

/** Lake Terrace, 160 m at the roof: round balconies, a white wall behind. */
export function lakeTerrace(ring: Point[]) {
  const { turn } = facing(ring, 311);
  const m = new Model(800);
  const white = paint("#eceded", 0.32);
  const under = paint("#878c90");
  const storey = 3.62;
  const roof = storey * 43;
  const loggia = facade("#e3e6e7", "#2b4256", {
    pane: 3.4,
    storey,
    band: 0.26,
    pier: 0.08,
    depth: 1.4,
  });
  const blue = facade("#3f6d9a", "#20548c", {
    pane: 1.3,
    storey: storey / 2,
    band: 0.05,
    pier: 0.04,
    depth: 0.02,
  });
  const holes = facade("#e6e7e6", "#37536e", {
    pane: 2,
    storey,
    band: 0.5,
    pier: 0.24,
    depth: 0.2,
  });
  m.at(0, 0, 0, turn, () => {
    // Round balcony side, seen from the lake, in the axes of the street wall.
    const lake: Point[] = [
      [-16.4, 11],
      [-15.4, 0],
      [-14, -9],
      [-12.4, -16],
      [-9.4, -21],
      [-5.2, -24],
      [-0.6, -25],
      [4, -23.6],
      [8, -19.6],
      [11.4, -14.2],
      [13.8, -8],
      [15.6, -0.6],
      [17.2, 6.6],
      [18, 11],
    ];
    const plan = [...lake].reverse();
    m.solid([...plan], DEEP, roof, loggia, ROOF);
    const floors = every(storey * 2, roof - 1, storey).filter(
      (y) => Math.abs(y - storey * 22) > 1,
    );
    const path = grow([...lake].reverse(), 1.1).reverse();
    hoops(m, path, floors, [0.3, 0.42], white, under);
    // Street wall: pale panels, blue glass at both edges, two window columns.
    m.solid(
      rect(35, 6.6).map(([x, z]): Point => [x + 0.8, z + 13.6]),
      DEEP,
      roof + 4,
      white,
      ROOF,
    );
    side(m, 0, 17, () => {
      for (const [p, q] of [
        [-15.4, -11.4],
        [13, 17],
      ])
        pane(m, p, q, 0, roof - 4, 0.06, blue);
      for (const x of [-4.6, 6])
        pane(m, x - 1, x + 1, storey * 3, roof, 0.06, holes);
      const f = new Faces();
      for (const x of [-16.7, -10.4, -2.6, 4, 12, 18])
        slat(
          f,
          [x - 0.6, x + 0.6],
          [DEEP, roof + (Math.abs(x) > 12 ? 9 : 5)],
          [-3, 0.5],
        );
      f.into(m, white);
    });
    // Sail over the roof: high at the north-eastern edge, gone at the other.
    const sail = lake.map(([x, z]): Point => [x * 0.99, z * 0.99]).reverse();
    sloped(
      m,
      sail,
      roof - 0.2,
      ([x]) => roof + 1 + Math.max(16 - x, 0) * 0.32,
      white,
      ROOF,
    );
    const drum = oval(6.4, 6.4, 18).map(([x, z]): Point => [x + 5, z - 8]);
    m.solid(drum, roof, roof + 10, blue, ROOF);
    m.solid(
      drum.map(([x, z]): Point => [5 + (x - 5) * 1.12, -8 + (z + 8) * 1.12]),
      roof + 10,
      roof + 11.4,
      white,
      ROOF,
    );
  });
  return finish(m, 0);
}

/** The Palladium in Cluster C, 140 m: pink stone, a green strip, a pergola. */
export function palladiumTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, 309);
  const m = new Model(700);
  const stone = paint("#d8c2a4", 0.28);
  const under = paint("#8f8068");
  const storey = 3.7;
  const low = storey * 11;
  const top = storey * 36;
  const [a, b] = [w / 2, d / 2];
  const holes = facade("#d8c2a4", "#2f3b36", {
    pane: 2.6,
    storey,
    band: 0.42,
    pier: 0.62,
    depth: 0.3,
  });
  const green = facade("#5d8072", "#1f4a3f", {
    pane: 1.3,
    storey: storey / 2,
    band: 0.1,
    pier: 0.08,
    depth: 0.05,
  });
  const large = facade("#d8c2a4", "#24513f", {
    pane: 8.4,
    storey: storey * 2,
    band: 0.3,
    pier: 0.42,
    depth: 0.4,
  });
  const loggia = facade("#cdb797", "#2a2f2a", {
    pane: 3.6,
    storey,
    band: 0.3,
    pier: 0.1,
    depth: 1.3,
  });
  m.solid(rect(w, d), DEEP, low, large, ROOF);
  m.solid(rect(w, d), low, top, holes, ROOF);
  for (const t of FOUR) {
    const flat = Math.abs(Math.cos(t)) > 0.5;
    side(m, t, flat ? b : a, () => {
      const f = new Faces();
      if (flat) {
        pane(m, -2.4, 2.4, low, top - 4, 0.08, green);
        for (const x of [-3.2, 3.2])
          slat(f, [x - 0.7, x + 0.7], [low, top + 3], [0, 0.5]);
      }
      f.into(m, stone);
      for (const e of [1, -1]) {
        const x = e * (flat ? 9.4 : 6);
        pane(m, x - 2.4, x + 2.4, low, top - 3, 0.05, loggia);
        hoops(
          m,
          boxy(x - 2.4, x + 2.4, 1.4),
          every(low + storey, top - 5, storey),
          [0.35, 0.7],
          stone,
          under,
        );
      }
    });
  }
  // Pergola: posts and a broad open frame over the roof.
  m.solid(rect(w - 9, d - 9), top, top + 4.4, stone, ROOF);
  const f = new Faces();
  for (const t of FOUR) {
    const flat = Math.abs(Math.cos(t)) > 0.5;
    side(m, t, flat ? b : a, () => {
      const half = flat ? a : b;
      for (const x of every(-half + 1, half, (half * 2 - 2) / 6))
        slat(f, [x - 0.5, x + 0.5], [top, top + 5], [-1, 0]);
      slat(f, [-half - 1.6, half + 1.6], [top + 5, top + 6.4], [-3.4, 1.6]);
      f.into(m, stone, under);
    });
  }
  return finish(m, turn);
}

/** Reef Tower, 149 m: teal glass, white fins along the top like a reef. */
export function reefTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, 131);
  const m = new Model(800);
  const white = paint("#e6e9ea", 0.35);
  const storey = 3.9;
  const top = storey * 34;
  const [a, b] = [w / 2, d / 2];
  const teal = facade("#5f98a3", "#176376", {
    pane: 1.45,
    storey,
    band: 0.12,
    pier: 0.04,
    depth: 0.04,
  });
  const strip = facade("#6f9aa6", "#1b4256", {
    pane: 1.3,
    storey: storey / 3,
    band: 0.2,
    pier: 0.03,
    depth: 0.04,
  });
  m.solid(rect(w, d), DEEP, top, teal, ROOF);
  m.solid(rect(w - 7, d - 8), top, top + 8, teal, ROOF);
  for (const s of [0, Math.PI])
    side(m, s, b, () => {
      const f = new Faces();
      for (let i = 0; i < 8; i++) {
        const x = -a + 2.6 + (i * (w - 5.2)) / 7;
        // Each fin leans out at its tip and stands 0.7 m thick.
        for (const k of [-0.35, 0.35]) {
          const c: Vec[] = [
            [x + k, top - 7, 0.9],
            [x + k, top - 7, -3.4],
            [x + k, top + 3, -3.4],
            [x + k, 149, 1.7],
          ];
          if (k < 0) c.reverse();
          f.quad(c[0], c[1], c[2], c[3]);
        }
        f.quad(
          [x - 0.35, top - 7, 0.9],
          [x + 0.35, top - 7, 0.9],
          [x + 0.35, 149, 1.7],
          [x - 0.35, 149, 1.7],
        );
      }
      f.into(m, white);
      const lines = new Faces();
      for (const y of every(storey, top - 2, storey))
        lines.band(
          [
            [-a, 0.12],
            [a, 0.12],
          ],
          y - 0.12,
          y + 0.16,
        );
      m.fine = true;
      lines.into(m, metal("#a9c4ca"));
      m.fine = false;
    });
  // Narrow sides: two white piers beside a finely striped strip, the name on top.
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      const f = new Faces();
      pane(m, -2.6, 2.6, 0, top - 7, 0.1, strip);
      for (const x of [-3, 3])
        slat(f, [x - 0.4, x + 0.4], [DEEP, top - 5], [0, 0.8]);
      slat(f, [-b, b], [top - 1, top + 5], [-2, 0.4]);
      for (const x of [-b + 0.5, b - 0.5])
        slat(f, [x - 0.5, x + 0.5], [top - 8, top + 5], [-2, 0.5]);
      f.into(m, white);
    });
  return finish(
    m,
    turn,
    name(
      "REEF TOWER",
      13,
      "#2d7f95",
      [1, -1].map((s): [Vec, number] => [
        [s * (a + 0.6), top + 2, 0],
        (s * Math.PI) / 2,
      ]),
    ),
  );
}

/** Madina Tower, 139 m: a grey frame with four portals round green glass. */
export function madinaTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, 313);
  const m = new Model(700);
  const white = paint("#dcdedc", 0.3);
  const under = paint("#82878a");
  const storey = 3.55;
  const top = storey * 35;
  const crown = 139.4;
  const [a, b] = [w / 2, d / 2];
  const corner = facade("#aeb2b5", "#33485a", {
    pane: 1.5,
    storey,
    band: 0.46,
    pier: 0.02,
    depth: 0.1,
  });
  const green = facade("#93877a", "#3f8a74", {
    pane: 1.4,
    storey,
    band: 0.42,
    pier: 0.03,
    depth: 0.1,
  });
  const loggia = facade("#d9dbd9", "#2a3530", {
    pane: 3,
    storey,
    band: 0.28,
    pier: 0.12,
    depth: 1.3,
  });
  m.solid(rect(w - 3, d - 3), DEEP, top, green, ROOF);
  for (const [x, z] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    const block = rect(8, 8).map(
      ([p, q]): Point => [p + x * (a - 4), q + z * (b - 4)],
    );
    m.solid(block, DEEP, top, corner, ROOF);
    m.solid(block, top, crown, white, ROOF);
  }
  for (const t of FOUR) {
    const flat = Math.abs(Math.cos(t)) > 0.5;
    side(m, t, flat ? b : a, () => {
      const half = (flat ? a : b) - 8;
      const f = new Faces();
      pane(m, -half, half, storey, top - 4, -1.2, green);
      pane(m, -2, 2, storey, top - 4, -1.1, loggia);
      hoops(
        m,
        boxy(-2, 2, 1.4, -1.1),
        every(storey * 2, top - 5, storey),
        [0.3, 0.6],
        white,
        under,
      );
      // Beam over a tall opening, with a strip of glass in it.
      slat(f, [-half - 1, half + 1], [crown - 8, crown], [-5, 0]);
      f.into(m, white, under);
      pane(m, -half, half, crown - 6.6, crown - 3.4, 0.08, corner);
      pane(m, -half, half, top, crown - 8, -4.6, paint("#3a4347"));
    });
  }
  m.solid(rect(w - 9, d - 9), top, crown - 2, under, ROOF);
  return finish(m, turn);
}

/** Bonnington Tower, 150 m: white stone, teal windows, a gable like a wave. */
export function bonningtonTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, 132);
  const m = new Model(800);
  const white = paint("#e6e5de", 0.35);
  const under = paint("#7f8485");
  const storey = 3.6;
  const top = storey * 40;
  const open = storey * 18;
  const [a, b] = [w / 2, d / 2];
  const holes = facade("#e6e5de", "#3a6f7c", {
    pane: 3.1,
    storey,
    band: 0.5,
    pier: 0.52,
    depth: 0.25,
  });
  const teal = facade("#e2e4e0", "#1e7f93", {
    pane: 1.6,
    storey,
    band: 0.2,
    pier: 0.03,
    depth: 0.1,
  });
  const loggia = facade("#dcdcd5", "#2b4048", {
    pane: 3.3,
    storey,
    band: 0.3,
    pier: 0.12,
    depth: 1.3,
  });
  m.solid(rect(w, d), DEEP, top - storey * 2, holes, ROOF);
  // Gable: a wave that rises behind the left shoulder and ends on the right.
  const rise = (x: number) => {
    const s = Math.min(Math.max(((x + a) / w - 0.28) / 0.72, 0), 1);
    return top - storey * 2 + 0.05 + 12.6 * Math.sin(s * Math.PI * 0.62);
  };
  for (const s of [0, Math.PI])
    side(m, s, b, () => {
      const dir = s ? -1 : 1;
      const f = new Faces();
      for (const z of [0.02, -5])
        for (let i = 0; i < 12; i++) {
          const [x0, x1] = [-a + (w * i) / 12, -a + (w * (i + 1)) / 12];
          f.quad(
            [x0, top - storey * 2, z],
            [x1, top - storey * 2, z],
            [x1, rise(x1 * dir), z],
            [x0, rise(x0 * dir), z],
          );
          if (z > 0)
            f.quad(
              [x0, rise(x0 * dir), 0],
              [x1, rise(x1 * dir), 0],
              [x1, rise(x1 * dir), -5],
              [x0, rise(x0 * dir), -5],
            );
        }
      f.into(m, white);
      // Teal fields in the middle, framed in groups of four storeys.
      for (const [p, q] of [
        [3, 16],
        [20, 24.4],
        [25.2, 29.6],
        [30.4, 34.6],
      ]) {
        pane(m, -7.4, 7.4, storey * p, storey * q, 0.1, teal);
        for (const e of [1, -1])
          slat(
            f,
            [e * 8 - 0.6, e * 8 + 0.6],
            [storey * p - 1, storey * q + 1],
            [0, 0.6],
          );
        slat(f, [-8.6, 8.6], [storey * q, storey * q + 1.2], [0, 0.7]);
      }
      // Loggia three storeys high with two columns.
      pane(m, -10, 10, storey * 16.6, storey * 19.2, 0.08, paint("#2a3236"));
      for (const x of [-3.4, 3.4])
        slat(f, [x - 0.6, x + 0.6], [storey * 16.6, storey * 19.2], [0, 0.5]);
      slat(f, [-12, 12], [storey * 16, storey * 16.6], [0, 1]);
      f.into(m, white);
      for (const e of [1, -1]) {
        const x = e * 17.4;
        pane(m, x - 2, x + 2, storey * 21, storey * 35, 0.06, loggia);
      }
    });
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      for (const x of [-8, 0, 8]) {
        pane(m, x - 2.4, x + 2.4, storey * 3, top - storey * 5, 0.05, loggia);
        hoops(
          m,
          boxy(x - 2.4, x + 2.4, 1.2),
          every(storey * 4, open + storey * 16, storey),
          [0.3, 0.7],
          white,
          under,
        );
      }
    });
  m.box([2, top - storey * 2, 0], [w * 0.5, 6, d * 0.5], white);
  return finish(
    m,
    turn,
    name(
      "BONNINGTON",
      14,
      "#3a4246",
      [0, Math.PI].map((t): [Vec, number] => [
        [0, storey * 36.4, t ? -b - 0.3 : b + 0.3],
        t,
      ]),
    ),
  );
}

/** Lake City Tower, 147 m: green ribbons, cream floors, a pointed glass top. */
export function lakeCityTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, 305);
  const m = new Model(700);
  const cream = paint("#d8c493", 0.28);
  const under = paint("#857750");
  const storey = 3.55;
  const top = storey * 36;
  const mech = storey * 12;
  const [a, b] = [w / 2, d / 2];
  const green = facade("#d8c493", "#1f5a4c", {
    pane: 1.5,
    storey,
    band: 0.34,
    pier: 0.02,
    depth: 0.15,
  });
  const plain = facade("#4a7f72", "#1c5f52", {
    pane: 1.4,
    storey,
    band: 0.08,
    pier: 0.04,
    depth: 0.03,
  });
  m.solid(rect(w, d), DEEP, top, green, ROOF);
  m.solid(rect(w + 0.5, d + 0.5), mech, mech + storey * 1.6, cream, ROOF);
  // Glass prism over two corners, higher towards the lake.
  const prism = rect(w * 0.62, d * 0.96).map(
    ([x, z]): Point => [x + w * 0.16, z],
  );
  sloped(
    m,
    prism,
    top,
    ([x, z]) => top + 3 + (x / a) * 7 + (z < 0 ? 5 : 0),
    plain,
    ROOF,
  );
  for (const t of FOUR) {
    const flat = Math.abs(Math.cos(t)) > 0.5;
    side(m, t, flat ? b : a, () => {
      const half = flat ? a : b;
      const f = new Faces();
      const x = flat ? 5 : 0;
      hoops(
        m,
        boxy(x - 3.6, x + 3.6, 1.5),
        every(storey * 2, top - 2, storey).filter(
          (y) => Math.abs(y - mech - 3) > 4,
        ),
        [0.3, 0.7],
        cream,
        under,
      );
      for (const e of [1, -1])
        slat(
          f,
          [e * (half - 0.8) - 0.8, e * (half - 0.8) + 0.8],
          [DEEP, top],
          [-1, 0.12],
        );
      f.into(m, plain);
      slat(
        f,
        [-half * 0.55 - 0.4, -half * 0.55 + 0.4],
        [mech, top + 6],
        [0, 0.8],
      );
      f.into(m, cream);
    });
  }
  // Two cream blades, back to back, over the balconies.
  const f = new Faces();
  for (const x of [-3.4, 1.8])
    for (const z of [b, b - 0.6])
      f.quad(
        [x, top - 6, z],
        [x + 3.4, top - 6, z],
        [x + 3.4, top + 2, z],
        [x + (x < 0 ? 3.4 : 0), 147, z],
      );
  f.into(m, cream);
  return finish(m, turn);
}

/** Lake View Tower, 146 m: cream balconies all round, a glass box on top. */
export function lakeViewTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, 129);
  const m = new Model(700);
  const cream = paint("#d9c491", 0.28);
  const under = paint("#8a7a52");
  const storey = 3.4;
  const top = storey * 37;
  const loggia = facade("#cdb57f", "#33302a", {
    pane: 3.4,
    storey,
    band: 0.3,
    pier: 0.12,
    depth: 1.4,
  });
  const blue = facade("#a9bccb", "#3d6b93", {
    pane: 1.4,
    storey: 3.4,
    band: 0.12,
    pier: 0.06,
    depth: 0.06,
  });
  m.solid(rect(w - 3, d - 3), DEEP, top, loggia, ROOF);
  const [a, b] = [w / 2, d / 2];
  const loop: Point[] = [
    [-a, b],
    [a, b],
    [a, -b],
    [-a, -b],
    [-a, b],
  ];
  const floors = every(storey, top, storey).filter(
    (y) => Math.abs(y - storey * 23) > 1,
  );
  const f = new Faces();
  for (const y of floors) f.band(loop, y - 0.35, y + 0.6);
  f.into(m, cream);
  m.fine = true;
  for (const y of floors) m.plate({ y: y - 0.35, p: rect(w, d) }, under);
  for (const y of floors) f.band(loop, y + 0.6, y + 1.15);
  f.into(m, metal("#bfc9bd"));
  m.fine = false;
  for (const t of FOUR) {
    const flat = Math.abs(Math.cos(t)) > 0.5;
    side(m, t, flat ? b : a, () => {
      for (const x of flat ? [-4.6, 4.6] : [-10, 0, 10])
        slat(f, [x - 0.45, x + 0.45], [DEEP, top], [-1.5, 0.2]);
      f.into(m, cream);
    });
  }
  m.solid(rect(w * 0.55, d * 0.42), top, 142, blue, ROOF);
  for (const [x, z] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ])
    m.box([x * w * 0.27, 142, z * d * 0.2], [1, 3.4, 1], paint("#dfe0dc", 0.3));
  m.solid(rect(w * 0.6, d * 0.46), 145.2, 146.5, paint("#dfe0dc", 0.3), ROOF);
  return finish(m, turn);
}

/** Dubai Gate 1, 151 m: tan stone piers, blue bays, a scalloped parapet. */
export function dubaiGateOne(ring: Point[]) {
  const { turn } = facing(ring, 309);
  const m = new Model(700);
  const tan = paint("#cdb387", 0.3);
  const under = paint("#8c7955");
  const storey = 3.5;
  const top = storey * 42;
  const cornice = storey * 14;
  const body = facade("#cdb387", "#3f5f86", {
    pane: 2.7,
    storey,
    band: 0.42,
    pier: 0.4,
    depth: 0.25,
  });
  const bays = facade("#c9b080", "#25427c", {
    pane: 1.4,
    storey,
    band: 0.18,
    pier: 0.1,
    depth: 0.12,
  });
  m.solid(ring, DEEP, top, body, ROOF);
  m.solid(grow(ring, 0.7), cornice, cornice + 1.6, tan, ROOF);
  m.solid(grow(ring, 0.6), top - 1, top + 2.6, tan, ROOF);
  // The outline is a little deeper towards the lake than towards the street.
  const [a, b] = [13.6, 17.4];
  const middle = (build: () => void) =>
    m.at(0, 0, 0, turn, () => m.at(-1, 0, -0.6, 0, build));
  middle(() => {
    for (const s of [0, Math.PI])
      side(m, s, b, () => {
        // Wide blue field with a column of tan balconies in the middle.
        pane(m, -11, 11, storey, cornice - 3, 0.3, bays);
        pane(m, -11, 11, cornice + 4, top - 4, 0.3, bays);
        hoops(
          m,
          boxy(-3, 3, 1.6),
          every(storey * 2, top - 6, storey).filter(
            (y) => Math.abs(y - cornice) > 3,
          ),
          [0.35, 0.75],
          tan,
          under,
        );
      });
    for (const s of [1, -1])
      side(m, (s * Math.PI) / 2, a, () => {
        const f = new Faces();
        // Three bays of blue glass under round caps between tan piers.
        for (const x of [-7.6, 0, 7.6]) {
          const bay = bow(x - 2.2, x + 2.2, 1.2, 4, 0.3);
          f.band(bay, 0, cornice - 1);
          f.band(bay, cornice + 4, top - 3);
          f.into(m, bays);
          f.slab(bow(x - 2.8, x + 2.8, 1.8, 4, 0.2), top + 1, top + 3.6, true);
          f.slab(
            bow(x - 2.8, x + 2.8, 1.8, 4, 0.2),
            cornice - 1.6,
            cornice + 0.6,
            true,
          );
          f.into(m, tan, under);
        }
        for (const x of [-11.6, -3.8, 3.8, 11.6])
          slat(f, [x - 0.9, x + 0.9], [DEEP, top + 1], [-0.4, 0.9]);
        for (const y of every(cornice + storey * 7, top - 5, storey * 7))
          slat(f, [-11, 11], [y, y + 0.9], [0, 1.2]);
        f.into(m, tan, under);
      });
  });
  return finish(m, 0);
}

/** Wind Tower 1, 139 m: blue strips and white piers; its top is being glazed. */
export function windTowerOne(ring: Point[]) {
  const { turn, w, d } = facing(ring, 127);
  const m = new Model(700);
  const white = paint("#d9dbd9", 0.22);
  const under = paint("#5d6265");
  const tan = paint("#7d6a58", 0.08);
  const storey = 3.6;
  const belt = storey * 22;
  const top = storey * 37;
  const [a, b] = [w / 2, d / 2];
  const glass = facade("#3f6f7f", "#1d5f78", {
    pane: 1.4,
    storey,
    band: 0.08,
    pier: 0.04,
    depth: 0.03,
  });
  const loggia = facade("#c9ccca", "#22282c", {
    pane: 3.2,
    storey,
    band: 0.24,
    pier: 0.1,
    depth: 1.4,
  });
  bareStoreys(m, rect(w, d), [-0.2, storey], storey, { apart: 6 });
  m.solid(rect(w - 1, d - 1), storey * 2, belt, glass, ROOF);
  m.solid(rect(w - 4, d - 5), belt, top, loggia, ROOF);
  m.solid(rect(w, d), belt, belt + storey * 1.2, tan, ROOF);
  for (const t of FOUR) {
    const flat = Math.abs(Math.cos(t)) > 0.5;
    side(m, t, flat ? b : a, () => {
      const half = flat ? a : b;
      const f = new Faces();
      if (flat) {
        // Balconies of growing width below the belt, all round above it.
        hoops(
          m,
          boxy(-5, half - 1, 1.6, -0.5),
          every(storey * 9, belt - 2, storey),
          [0.3, 0.7],
          white,
          under,
        );
        hoops(
          m,
          boxy(-1, half, 2.4, -0.5),
          every(storey * 3, storey * 9 - 1, storey),
          [0.3, 0.7],
          white,
          under,
        );
        hoops(
          m,
          boxy(-half + 1, half - 1, 1.6, -2.4),
          every(belt + storey * 2, top - 1, storey),
          [0.3, 0.5],
          white,
          under,
        );
      } else {
        for (const x of [-half + 5, -half * 0.3, half * 0.3, half - 5])
          slat(f, [x - 1, x + 1], [storey * 2, top - 2], [-2.4, 0.3]);
        f.into(m, white);
        for (const x of [-half * 0.62, 0, half * 0.62])
          slat(f, [x - 1.3, x + 1.3], [belt + storey, top], [-2.6, -0.4]);
        f.into(m, glass);
      }
    });
  }
  m.solid(rect(w - 7, d - 9), top, top + 5.6, tan, ROOF);
  return finish(m, turn);
}

/** Wind Tower 2, 137 m: a white lattice with round holes, a pale middle wall. */
export function windTowerTwo(ring: Point[]) {
  const { turn, w, d } = facing(ring, 128);
  const m = new Model(700);
  const white = paint("#e6e7e4", 0.32);
  const under = paint("#6d7275");
  const storey = 3.6;
  const low = storey * 13;
  const top = storey * 37;
  const [a, b] = [w / 2, d / 2];
  const blue = facade("#3c6c9c", "#1f5796", {
    pane: 1.4,
    storey,
    band: 0.06,
    pier: 0.04,
    depth: 0.03,
  });
  const loggia = facade("#d6d8d6", "#1f3140", {
    pane: 3.4,
    storey,
    band: 0.24,
    pier: 0.1,
    depth: 1.4,
  });
  m.solid(rect(w, d), DEEP, low, blue, ROOF);
  m.solid(rect(w - 3, d - 2.6), low, top, loggia, ROOF);
  m.solid(
    rect(w + 0.4, d + 0.4),
    low,
    low + storey,
    paint("#97815f", 0.1),
    ROOF,
  );
  for (const s of [0, Math.PI])
    side(m, s, b, () => {
      const f = new Faces();
      // Pale wall flanked by blue glass, balconies outside; round windows once.
      slat(f, [-4.4, 4.4], [low, top + 3], [-2, 0.4]);
      f.into(m, paint("#dcd9d0", 0.25));
      for (const e of [1, -1]) {
        slat(f, [e * 6.4 - 1.9, e * 6.4 + 1.9], [low, top + 2], [-2, 0.1]);
        f.into(m, blue);
        const [p, q] = e > 0 ? [8.6, a - 0.4] : [0.4 - a, -8.6];
        const floors = every(low + storey * 2, top - 1, storey).filter(
          (y) => Math.abs(y - storey * 22.5) > 4,
        );
        hoops(m, boxy(p, q, 2, -1.3), floors, [0.35, 0.8], white, under);
        slat(f, [p, q], [storey * 21.4, storey * 23.8], [-1, 0.7]);
        f.into(m, white);
        for (const x of [p + 3, q - 3]) {
          const c = oval(2.4, 2.4, 14);
          for (let i = 1; i + 1 < c.length; i++)
            f.quad(
              [x + c[0][0], storey * 22.6 + c[0][1], 0.78],
              [x + c[i][0], storey * 22.6 + c[i][1], 0.78],
              [x + c[i + 1][0], storey * 22.6 + c[i + 1][1], 0.78],
              [x + c[i + 1][0], storey * 22.6 + c[i + 1][1], 0.78],
            );
        }
        f.into(m, blue);
      }
      hoops(
        m,
        boxy(-a + 7, a - 7, 1.4, 0),
        every(storey * 3, low - 2, storey),
        [0.35, 0.8],
        white,
        under,
      );
    });
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      const f = new Faces();
      hoops(
        m,
        boxy(-b + 2, b - 2, 1, -1.4),
        every(low + storey * 2, top - 1, storey),
        [0.3, 0.4],
        white,
        under,
      );
      // Two long arcs that cross in front, tied by short struts.
      const [y0, y1] = [storey * 6, top + 6];
      const arc = (t: number, e: number): Point => [
        e * (b - 2.4 - 15 * Math.sin(t * Math.PI * 0.5) ** 1.5),
        y0 + (y1 - y0) * t,
      ];
      for (const e of [1, -1])
        for (let i = 0; i < 9; i++) {
          const [[x0, h0], [x1, h1]] = [arc(i / 9, e), arc((i + 1) / 9, e)];
          for (const z of [1, -0.2])
            f.quad(
              [x0 - 0.8, h0, z],
              [x0 + 0.8, h0, z],
              [x1 + 0.8, h1, z],
              [x1 - 0.8, h1, z],
            );
          f.quad(
            [x0 + 0.8, h0, 1],
            [x0 + 0.8, h0, -0.2],
            [x1 + 0.8, h1, -0.2],
            [x1 + 0.8, h1, 1],
          );
        }
      for (const e of [1, -1])
        slat(
          f,
          [e * (b - 1) - 0.7, e * (b - 1) + 0.7],
          [low, top + 2],
          [-1, 1],
        );
      for (const t of [0.3, 0.45, 0.6, 0.75, 0.9]) {
        const [x, y] = arc(t, 1);
        slat(f, [-x, x], [y - 0.5, y + 0.5], [0, 0.9]);
      }
      f.into(m, white);
    });
  m.solid(rect(w - 8, d - 8), top, top + 5, white, ROOF);
  return finish(m, turn);
}

/** Verde by Sobha, 230 m: white ribs between balconies, glass at the corners. */
export function verdeTower(...rings: Point[][]) {
  const [tower, base] = rings;
  const m = new Model(1000);
  const white = paint("#dfddd6", 0.3);
  const under = paint("#7d8184");
  const storey = 3.5;
  const foot = 24;
  const belt = storey * 34;
  const top = storey * 63;
  const loggia = facade("#d3d2cc", "#2f4a57", {
    pane: 3.6,
    storey,
    band: 0.22,
    pier: 0.08,
    depth: 1.4,
  });
  const glass = facade("#a9bcc4", "#3f6f85", {
    pane: 1.4,
    storey,
    band: 0.1,
    pier: 0.04,
    depth: 0.03,
  });
  const slats = louvres("#a58b63", 3, 1.1);
  m.solid(base, DEEP, foot, slats, ROOF);
  m.solid(grow(base, 0.4), foot - 1, foot + 0.6, white, ROOF);
  m.solid(grow(tower, -1.3), foot, top, loggia, ROOF);
  m.at(0, 0, 0, towards(38), () => {
    const floors = every(foot + storey, top - 1, storey).filter(
      (y) => Math.abs(y - belt) > 2,
    );
    const f = new Faces();
    // Long fronts step in like stairs towards the south-west.
    for (const s of [0, Math.PI])
      side(m, s, 0, () => {
        const k = s ? -1 : 1;
        for (const [x0, x1, z] of [
          [7.7, 24.7, 18.2],
          [-3.6, 7.7, 15.2],
          [-13.8, -3.6, 13],
          [-23, -13.8, 11],
        ]) {
          const [p, q] = [Math.min(x0 * k, x1 * k), Math.max(x0 * k, x1 * k)];
          const n = Math.round((q - p) / 5.6);
          for (let i = 0; i <= n; i++) {
            const x = p + ((q - p) * i) / n;
            slat(f, [x - 0.45, x + 0.45], [foot, top + 7], [z - 2, z + 0.6]);
          }
          f.into(m, white);
          hoops(
            m,
            [
              [p + 0.4, z - 0.3],
              [q - 0.4, z - 0.3],
            ],
            floors,
            [0.3, 0.35],
            white,
            under,
          );
          slat(f, [p, q], [top + 5.6, top + 7], [z - 2, z + 0.5]);
          slat(f, [p, q], [belt, belt + storey * 1.2], [z - 1.6, z + 0.1]);
          f.into(m, paint("#8c8f90", 0.1));
        }
      });
    for (const [t, out, half] of [
      [Math.PI / 2, 25.4, 17.6],
      [-Math.PI / 2, 23.2, 11.6],
    ])
      side(m, t, out, () => {
        for (const e of [1, -1]) {
          slat(
            f,
            [
              Math.min(e * half, e * (half - 5)),
              Math.max(e * half, e * (half - 5)),
            ],
            [foot, top + 3],
            [-2, 0],
          );
          f.into(m, glass);
        }
        slat(f, [-1.2, 1.2], [foot, top + 4], [-2, 0.4]);
        f.into(m, glass);
        for (const x of [-half + 5, -1.8, 1.8, half - 5])
          slat(f, [x - 0.45, x + 0.45], [foot, top + 7], [-2, 0.7]);
        f.into(m, white);
        const reach = half - 5.6;
        for (const p of [
          boxy(-reach, -2.4, 0.9, -0.6),
          boxy(2.4, reach, 0.9, -0.6),
        ])
          hoops(m, p, floors, [0.3, 0.35], white, under);
      });
  });
  const [mid] = centred(tower);
  m.box([mid[0], top, mid[1]], [16, 8, 14], white, towards(38));
  return finish(m, 0);
}
