// White and glass towers on the lake side and north of Cluster M in Jumeirah
// Lakes Towers.
import {
  every,
  facade,
  grow,
  Model,
  metal,
  paint,
  rect,
  type Vec,
} from "./coat";
import {
  around,
  bow,
  boxy,
  DEEP,
  Faces,
  facing,
  finish,
  name,
  panel,
  side,
  wall,
} from "./jlt-kit";
import type { Point } from "./kit";

const SOUTH_WEST = 225;
const SOUTH_EAST = 135;

/** Dubai Gate 2, 143 m: wavy white balconies between dark glass columns. */
export function dubaiGate(ring: Point[]) {
  const { turn, w, d } = facing(ring, SOUTH_EAST);
  const m = new Model(900);
  const white = paint("#eceeea", 0.15);
  const storey = 3.4;
  const base = 6.4;
  const floors = 39;
  const roof = base + storey * floors;
  const mech = base + storey * 10;
  const glass = facade("#e6e9e8", "#256f88", {
    pane: 1.45,
    storey,
    band: 0.07,
    pier: 0.02,
    depth: 0.08,
  });
  const grid = facade("#e6e8e3", "#2f5266", {
    pane: 3,
    storey,
    band: 0.42,
    pier: 0.44,
    depth: 0.3,
  });
  const doors = facade("#b4c0c4", "#24404f", {
    pane: 1.65,
    storey,
    band: 0.1,
    pier: 0.12,
    depth: 0.6,
  });
  const [a, b] = [w - 2.6, d - 2.6];
  m.solid(rect(a, b), base, roof, white, paint("#b9bab4"));
  const slabs = new Faces();
  const rails = new Faces();
  const rail = metal("#c9d0d0");
  const levels = every(base, roof - 1, storey);
  for (const { turn: t, out, wide } of around(a, b))
    side(m, t, out, () => {
      if (t % Math.PI < 0.1) {
        // Six bowed columns of glass and five stacks of balconies.
        const g = wide * 0.075;
        const c = (wide - g * 6) / 5;
        for (let i = 0; i < 6; i++) {
          const x = -wide / 2 + i * (g + c);
          wall(m, bow(x, x + g, 1.15, 4, 0.06, 0.6), base, roof + 0.4, glass);
          if (i > 4) continue;
          panel(m, x + g, x + g + c, base, roof, 0.06, doors);
          const path = bow(x + g, x + g + c, 1.25, 4, 0.1, 0.55);
          for (const y of levels)
            if (Math.abs(y - mech) > 1) slabs.slab(path, y - 0.3, y + 0.95);
          rails.rails(
            path,
            levels.map((y) => y + 1.05),
          );
          new Faces()
            .band(path, mech - 0.3, mech + 3.1)
            .into(m, paint("#cfc9ba"));
          // Scalloped heads above every stack.
          new Faces()
            .slab(
              bow(x + g * 0.4, x + g * 1.6 + c, 1.5, 6, 0.06, 0.6),
              roof - 0.2,
              roof + 2.3,
              true,
            )
            .into(m, white);
        }
      } else {
        panel(m, -wide / 2, wide / 2, base, roof, 0.06, grid);
        for (const s of [-1, 1]) {
          const x = s * wide * 0.27;
          panel(m, x - 2, x + 2, base, roof, 0.14, doors);
          const path: Point[] = [
            [x - 2.2, 0],
            [x - 1.2, 1.3],
            [x + 1.2, 1.3],
            [x + 2.2, 0],
          ];
          for (const y of levels) slabs.slab(path, y - 0.3, y + 0.95);
          rails.rails(
            path,
            levels.map((y) => y + 1.05),
          );
        }
        panel(
          m,
          -wide / 2 + 1,
          wide / 2 - 1,
          mech + 0.2,
          mech + 3,
          0.2,
          paint("#2b5a72"),
        );
      }
      slabs.into(m, white, paint("#8f979a", 0.1));
      m.fine = true;
      rails.into(m, rail);
      m.fine = false;
    });
  m.solid(grow(rect(a, b), 0.2), roof, roof + 1.3, white, paint("#b9bab4"));
  m.box([0, roof, 0], [a * 0.45, 5, b * 0.4], white);
  podium(m, w, d, base);
  return finish(m, turn);
}

/** Two low storeys with glazed shopfronts and a railed terrace. */
function podium(
  m: Model,
  w: number,
  d: number,
  top: number,
  front = "#eceeea",
) {
  const white = paint("#eceeea", 0.15);
  const shops = facade("#e6e8e3", "#31444c", {
    pane: 1.6,
    storey: 3.4,
    band: 0.08,
    pier: 0.12,
    depth: 0.25,
  });
  m.solid(rect(w, d), DEEP, top, paint(front, 0.15), paint("#c9c4b8"));
  const rails = new Faces();
  for (const { turn, out, wide } of around(w, d))
    side(m, turn, out, () => {
      const n = Math.max(Math.round(wide / 8), 1);
      const bay = wide / n;
      for (let i = 0; i < n; i++) {
        const x = -wide / 2 + bay * i;
        panel(m, x + 0.8, x + bay - 0.8, 0, 3.1, 0.06, shops);
      }
      new Faces()
        .slab(boxy(-wide / 2, wide / 2, 0.5), 3.5, 3.8, true)
        .into(m, white);
      rails.rails(
        boxy(-wide / 2, wide / 2, 0, -0.2),
        [top + 0.5, top + 1],
        0.06,
      );
      rails.posts(every(-wide / 2 + 1, wide / 2, 2), top, top + 1, -0.2, 0.06);
    });
  m.fine = true;
  rails.into(m, metal("#c9d0d0"));
  m.fine = false;
}

/** Laguna Tower with the Movenpick hotel, 153 m: white grid over cyan glass. */
export function lagunaTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, SOUTH_WEST);
  const m = new Model(900);
  const white = paint("#f0f1ed", 0.16);
  const roofing = paint("#b9bab4");
  const base = 7.4;
  const storey = 3.4;
  const floors = 39;
  const roof = base + storey * floors;
  const [a, b] = [w - 4, d - 2.4];
  const cyan = facade("#dbe5e6", "#2b8199", {
    pane: 1.35,
    storey: 1.7,
    band: 0.07,
    pier: 0.06,
    depth: 0.08,
  });
  const rooms = facade("#cdd5d6", "#2e6478", {
    pane: 3.1,
    storey,
    band: 0.18,
    pier: 0.3,
    depth: 0.7,
  });
  const single = facade("#eceeea", "#2a6a80", {
    pane: 4.8,
    storey,
    band: 0.3,
    pier: 0.36,
    depth: 0.3,
  });
  const dusk = facade("#dfe5e4", "#23566c", {
    pane: 1.35,
    storey: 3.4,
    band: 0.05,
    pier: 0.05,
    depth: 0.1,
  });
  m.solid(rect(a, b), base, roof, white, roofing);
  const slabs = new Faces();
  const rails = new Faces();
  const walls = new Faces();
  const levels = every(base, roof - 1, storey);
  const [plant, sign] = [levels[24], levels[25]];
  for (const { turn: t, out, wide } of around(a, b))
    side(m, t, out, () => {
      const h = wide / 2;
      const c = 0.06;
      if (t % Math.PI < 0.1) {
        panel(m, -h, -h + 6, base, roof, c, cyan);
        panel(m, -h + 6.1, -h + 10.9, base, roof, c, single);
        // Hotel rooms behind shallow balconies in a white frame.
        const [p, q] = [-h + 11.6, 3];
        panel(m, p, q, base, roof, c, rooms);
        const mid = (p + q) / 2;
        for (const y of levels) {
          if (y === sign || y === sign + storey) continue;
          for (const [x0, x1] of [
            [p, mid - 0.7],
            [mid + 0.7, q],
          ]) {
            slabs.slab(boxy(x0, x1, 1), y - 0.35, y + 0.25);
            rails.rails(boxy(x0, x1, 0.95), [y + 0.6, y + 1.05]);
          }
        }
        m.box(
          [(p + q) / 2, sign - 0.35, 0],
          [q - p, storey * 2 - 0.2, 1.8],
          white,
        );
        for (const x of [p - 0.35, mid, q + 0.35])
          m.box([x, base, 0], [x === mid ? 1.4 : 0.7, roof - base, 2.2], white);
        panel(m, q + 0.7, h, base, roof, c, cyan);
        m.box([9.2, base, 0], [1.5, roof - base + 2, 1.6], white);
        // White clips on every floor of the glass corner.
        m.fine = true;
        for (const y of levels)
          walls.slab(boxy(12.6, 13.8, 0.4), y, y + 0.22, true);
        m.fine = false;
      } else {
        panel(m, -h, -h + 9, base, roof, c, cyan);
        m.box([-h + 9.8, base, 0.2], [1.7, roof - base + 3, 1.4], white);
        const [p, q] = [-h + 10.6, h - 6.6];
        panel(m, p, q, base, roof, c, rooms);
        const path = bow(p, q, 2.3, 6, 0.4, 0.7);
        for (const y of levels) {
          if (y === plant) continue;
          slabs.slab([[p, 0], ...path, [q, 0]], y - 0.35, y + 0.4);
          rails.rails(path, [y + 0.7, y + 1.1]);
        }
        wall(
          m,
          bow(p, q, 1.6, 6, 0.2, 0.7),
          plant,
          plant + storey - 0.35,
          dusk,
        );
        m.fine = true;
        for (let i = 1; i < 4; i++) {
          const x = p + ((q - p) * i) / 4;
          for (const y of levels.slice(0, 18))
            walls.slab(boxy(x - 0.08, x + 0.08, 2.2), y + 0.3, y + 2.6);
        }
        m.fine = false;
        wall(m, bow(q + 0.2, h, 0.9, 4, c), base, roof, cyan);
      }
      slabs.into(m, white, paint("#aeb1ab", 0.12));
      m.fine = true;
      rails.into(m, metal("#d3dcdb"));
      walls.into(m, white);
      m.fine = false;
    });
  // Glass sails rise in an arc above the long sides, rimmed in white.
  for (const back of [0, 1])
    side(m, back * Math.PI, b / 2, () => {
      const s = back ? -1 : 1;
      const crest = (x: number) => 11 * (1 - ((a / 2 - x * s) / a) ** 2) + 0.4;
      m.sheet(
        12,
        1,
        (u, v): Vec => {
          const x = (u - 0.5) * a;
          return [x, roof + crest(x) * v, 0.1];
        },
        cyan,
        [a, 11],
      );
      const rim = new Faces();
      for (let i = 0; i < 12; i++) {
        const [x0, x1] = [i, i + 1].map((k) => (k / 12 - 0.5) * a);
        const [y0, y1] = [roof + crest(x0), roof + crest(x1)];
        for (const [z, flip] of [
          [0.35, false],
          [-0.5, true],
        ] as [number, boolean][]) {
          const q: Vec[] = [
            [x0, y0 - 0.9, z],
            [x1, y1 - 0.9, z],
            [x1, y1, z],
            [x0, y0, z],
          ];
          if (flip) q.reverse();
          rim.quad(q[0], q[1], q[2], q[3]);
        }
        rim.quad(
          [x0, y0, 0.35],
          [x1, y1, 0.35],
          [x1, y1, -0.5],
          [x0, y0, -0.5],
        );
      }
      rim.into(m, white);
      for (const x of [-a / 2 + 11.2, 3.35, 9.2])
        m.box([x * s, roof, -0.05], [0.9, crest(x * s) - 0.5, 0.9], white);
    });
  for (const s of [-1, 1])
    side(m, (s * Math.PI) / 2, a / 2, () => {
      const h = b / 2;
      const high = s > 0 ? 11.2 : 1.6;
      panel(m, -h, h, roof, roof + high, -0.1, cyan);
      m.box([0, roof + high - 1.2, -0.2], [b + 0.4, 1.2, 0.9], white);
    });
  m.box([a * 0.3, roof, 0], [a * 0.24, 9, b * 0.5], white);
  m.bar(
    [
      [a * 0.4, roof + 9, 2],
      [a * 0.4, roof + 17, 2],
    ],
    0.4,
    white,
    6,
    0.2,
  );
  podium(m, w, d, base);
  // Restaurant posters above the shopfronts.
  ["#b23a30", "#8a4a2c", "#a5352f", "#6f3b2a"].forEach((c, i) => {
    panel(m, i * 4.6 - 20, i * 4.6 - 16, 4.3, 6.6, d / 2 + 0.07, paint(c, 0.4));
  });
  return finish(
    m,
    turn,
    name("MÖVENPICK HOTEL", 11.5, "#a8485c", [
      [[-3.4, sign + 3, b / 2 + 1.25], 0],
    ]),
  );
}

/** Balconies on the glass of Me Do Re: storey, start and width in metres. */
const SLABS = [
  [39, 1, 7],
  [38, 6, 9],
  [37, 11, 6],
  [35, -1, 5],
  [34, 1, 8],
  [33, -1, 9],
  [31, -1, 10],
  [31, 10, 11],
  [30, 15, 7],
  [29, -1, 9],
  [29, 11, 11],
  [28, -1, 6],
  [26, -1, 11],
  [25, -1, 11],
  [24, -1, 11],
  [23, -1, 11],
  [21, -1, 12],
  [22, 16, 9],
  [19, -1, 12],
  [18, -1, 11],
  [18, 16, 10],
  [17, -1, 11],
  [16, 12, 14],
  [14, -1, 13],
  [14, 17, 9],
  [12, -1, 12],
  [12, 17, 10],
  [11, -1, 13],
  [10, 17, 10],
  [8, 2, 10],
];

/** Me Do Re 1, 148 m: scattered pale balconies on a dark glass corner. */
export function meDoRe(ring: Point[]) {
  const { turn, w, d } = facing(ring, SOUTH_WEST);
  const m = new Model(900);
  const base = 8;
  const storey = 3.4;
  const roof = base + storey * 40;
  const stone = paint("#dcd9d2", 0.15);
  const lime = paint("#a3a78f", 0.15);
  const shade = paint("#6d7263", 0.1);
  const glass = facade("#3f5262", "#2f6288", {
    pane: 1.6,
    storey,
    band: 0.025,
    pier: 0.03,
    depth: 0.04,
  });
  const doors = facade("#a9aeae", "#25343c", {
    pane: 2.1,
    storey,
    band: 0.1,
    pier: 0.12,
    depth: 0.5,
  });
  const [a, b] = [w - 3, d - 3];
  m.solid(rect(a, b), base, roof, stone, paint("#a9aaa6"));
  const slabs = new Faces();
  const pale = new Faces();
  const rails = new Faces();
  const vents = new Faces();
  for (const { turn: t, out, wide } of around(a, b)) {
    const quarter = Math.round(t / (Math.PI / 2));
    side(m, t, out, () => {
      const h = wide / 2;
      if (quarter === 0 || quarter === 2) {
        panel(m, -h, h, base, roof + 3.4, 0.06, glass);
        for (const [k, x, l] of SLABS) {
          const y = base + k * storey;
          const p = boxy(-h + x, -h + x + l, 2.5);
          slabs.slab(p, y - 0.3, y + 0.8);
          // The upper edge catches the light like the real capping.
          m.fine = true;
          rails.slab(
            boxy(-h + x - 0.05, -h + x + l + 0.05, 2.58),
            y + 0.82,
            y + 0.92,
            true,
          );
          m.fine = false;
        }
        for (let i = 0; i < 9; i++)
          for (let k = 1; k < 40; k += 1)
            if ((i * 5 + k * 3) % 7 < 3) {
              const [x, y] = [-h + 2 + i * 3.5, base + k * storey + 1];
              vents
                .band(
                  [
                    [x, 0.13],
                    [x + 1.3, 0.13],
                  ],
                  y,
                  y + 0.09,
                )
                .band(
                  [
                    [x, 0.13],
                    [x + 1.3, 0.13],
                  ],
                  y + 1.35,
                  y + 1.44,
                )
                .posts([x, x + 1.3], y, y + 1.44, 0.13, 0.09);
            }
        for (const y of [base, base + 3 * storey, base + 6 * storey])
          pale.slab(boxy(-h, h, 0.25), y, y + 0.3, true);
      } else {
        // Ribs, a narrow stack of balconies, more glass, then a wide stack.
        const high = roof + 5.4;
        const rib = (x: number, l: number, z: number, top = high) =>
          m.box([-h + x + l / 2, base, 0], [l, top - base, z * 2], stone);
        panel(m, -h, -h + 3.4, base, roof + 3.4, 0.06, glass);
        rib(3.4, 2.9, 1.7);
        panel(m, -h + 6.3, -h + 10.6, base, roof, 0.06, doors);
        rib(8.5, 0.9, 1.2, roof + 2);
        rib(10.6, 2.6, 1.7);
        panel(m, -h + 13.2, -h + 16, base, roof + 3.4, 0.4, glass);
        rib(16, 1.5, 1.5, roof + 3.4);
        panel(m, -h + 17.5, h, base, roof, 0.06, doors);
        for (const y of every(base, roof - 1, storey)) {
          slabs.slab(boxy(-h + 6.3, -h + 8.5, 1.5), y - 0.25, y + 0.85);
          slabs.slab(boxy(-h + 9.4, -h + 10.6, 1.2), y - 0.25, y + 0.85);
          const jog = Math.round(y / storey) % 2 ? 0.9 : 0;
          slabs.slab(boxy(-h + 17.8, h + 0.4, 1.7 + jog), y - 0.3, y + 0.15);
          rails.rails(boxy(-h + 17.9, h + 0.3, 1.6 + jog), [
            y + 0.5,
            y + 0.8,
            y + 1.1,
          ]);
        }
      }
      slabs.into(m, quarter % 2 ? paint("#cfd0c4", 0.12) : lime, shade);
      pale.into(m, stone);
      m.fine = true;
      rails.into(m, quarter % 2 ? metal("#b9bfbe") : paint("#cfd6bd", 0.15));
      vents.into(m, paint("#1d2c3c"));
      m.fine = false;
    });
  }
  m.solid(grow(rect(a * 0.6, b * 0.6), 0), roof, roof + 4.5, stone, stone);
  podium(m, w, d, base, "#5a4238");
  const word = name(
    "ME DO RE",
    17,
    "#3d4246",
    [[[a / 2 + 1.78, roof - 12, b / 2 - 4.85], Math.PI / 2]],
    { down: true },
  );
  return finish(m, turn, word);
}

/** Preatoni Tower, 189 m: windows and curved balconies in a checker. */
export function preatoniTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, SOUTH_WEST);
  const m = new Model(1000);
  const white = paint("#eceee9", 0.15);
  const base = 6.4;
  const storey = 3.6;
  const floors = 50;
  const roof = base + storey * floors;
  const mech = base + storey * 28;
  const [a, b] = [w - 4, d - 3];
  m.solid(rect(a, b), base, roof, white, paint("#b9bab4"));
  const slabs = new Faces();
  const rails = new Faces();
  const seams = new Faces();
  around(a, b).forEach(({ turn: t, out, wide }, k) => {
    side(m, t, out, () => {
      const cols = k % 2 ? 7 : 9;
      const pitch = wide / cols;
      panel(
        m,
        -wide / 2,
        wide / 2,
        base,
        roof,
        0.06,
        facade("#e6e9e5", "#246c80", {
          pane: pitch,
          storey,
          band: 0.42,
          pier: 0.14,
          depth: 0.2,
        }),
      );
      for (let i = 1; i < cols; i += 2) {
        const x = -wide / 2 + pitch * i;
        panel(
          m,
          x + 0.1,
          x + pitch - 0.1,
          base,
          roof,
          0.14,
          facade("#dfe3df", "#28454f", {
            pane: (pitch - 0.2) / 2,
            storey,
            band: 0.1,
            pier: 0.1,
            depth: 0.7,
          }),
        );
        const path = bow(
          x + 0.1,
          x + pitch - 0.1,
          1.05,
          k < 2 ? 3 : 2,
          0.15,
          0.6,
        );
        for (const y of every(base, roof - 1, storey)) {
          if (y === mech) continue;
          slabs.slab(path, y - 0.3, y + 0.85);
          rails.rails(path, [y + 1.1], 0.06);
        }
      }
      // Louvred plant floor.
      new Faces()
        .band(boxy(-wide / 2, wide / 2, 0.2), mech - 0.2, mech + 3.7)
        .into(m, paint("#c9bfae"));
      seams.posts(
        every(-wide / 2 + pitch, wide / 2 - 1, pitch),
        base,
        roof,
        0.12,
        0.1,
      );
      slabs.into(m, white);
      m.fine = true;
      rails.into(m, metal("#ccd3d1"));
      seams.into(m, paint("#9ea6a5"));
      m.fine = false;
    });
  });
  m.solid(
    grow(rect(a, b), 0.3),
    roof - 0.4,
    roof + 1.6,
    white,
    paint("#b9bab4"),
  );
  m.box([0, roof, 0], [a * 0.4, 2.6, b * 0.4], white);
  podium(m, w, d, base);
  return finish(m, turn);
}
