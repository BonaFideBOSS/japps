// The curved towers of Business Bay: Iris Bay, J One, Al Noor Tower and
// Jumeirah Living. Plans follow the mapped outlines, profiles photographs.
import {
  base,
  clad,
  cloth,
  decks,
  dress,
  even,
  facing,
  fins,
  flanks,
  length,
  piece,
  porch,
  pushed,
  rails,
  ring,
  sign,
  towards,
} from "./bay-kit";
import { PLANS } from "./bay-plans";
import {
  chrome,
  every,
  facade,
  grow,
  lamp,
  louvres,
  Model,
  metal,
  paint,
  panels,
  stone,
  turned,
  type Vec,
} from "./coat";
import { boxy, DEEP, Faces, finish, name } from "./jlt-kit";
import type { Point } from "./kit";

/** Iris Bay, 175 m: two pointed silver shells over a black stone base. */
export function irisBay() {
  const [plot] = PLANS.iris.rings.map(ring);
  const m = new Model(1000);
  const sides = flanks(plot);
  const black = stone("#26292d");
  const pale = paint("#c9cbca", 0.1);
  const deck = 19;
  // Colonnade below, black box with loose slots above.
  base(m, plot, {
    top: deck,
    shops: 8,
    body: black,
    trim: black,
    glass: "#5a8a86",
    piers: 0,
    back: 5,
    doors: [309, 129],
  });
  const slots = new Faces();
  const white = new Faces();
  for (const f of sides) {
    const road =
      Math.abs(f.heading - 309) < 20 || Math.abs(f.heading - 129) < 20;
    if (!road) {
      // The long walls towards the neighbours are plain light cladding.
      dress(m, piece(f.path, 14, f.long, 0.08), 1, deck, {
        wall: "#b9bcbd",
        glass: "#b9bcbd",
        pane: 3,
        storey: 1.5,
        band: 0.03,
        pier: 0.01,
        depth: 0,
      });
      continue;
    }
    facing(m, f, () => {
      for (let i = 0; i < 26; i++) {
        const x = 3 + ((i * 7.7) % (f.long - 9));
        const y = 9.4 + ((i * 3) % 7) * 1.25;
        slots.band(boxy(x, x + 3.4, 0.05), y, y + 0.75);
        if (i % 4 === 0) white.band(boxy(x + 3.5, x + 4, 0.06), y - 0.7, y + 1);
      }
      slots.into(m, paint("#0c0d0f"));
      white.into(m, lamp("#e8eaea", 0.3));
    });
    const columns = [0.06, 0.24, 0.42, 0.58, 0.76, 0.94].map((k) => k * f.long);
    for (const d of columns) {
      const [q] = piece(f.path, d, d + 0.1, -1.6);
      turned(
        m,
        [q[0], DEEP, q[1]],
        [
          [0.7, 0],
          [0.7, 8.2 - DEEP],
        ],
        metal("#9ea3a7"),
        12,
      );
    }
  }
  // The tower: x along the shells, z across, in the turn of the mapped plan.
  const road = towards(sides, 218);
  const [a, b] = [road.path[0], road.path[road.path.length - 1]];
  const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
  const [low, high] = [27, 175];
  const oval = (v: number) =>
    v < 0.3
      ? 0.78 + 0.22 * Math.sin((v / 0.3) * (Math.PI / 2))
      : Math.sqrt(Math.max(1 - ((v - 0.3) / 0.703) ** 2, 0));
  // Steep edge and bulging edge of a shell; the other one is turned by half.
  const steep = (v: number) => -37 * (1 - v ** 1.5) - 0.5;
  const bulge = (v: number) => 37 * oval(v);
  const half = (v: number) => 1.1 + 9.8 * oval(v);
  const shell = panels("#b9bec1", 3.2, 1.25, 0.3);
  const lip = metal("#b7bbbd");
  m.at(2.8, 0, -3.4, turn, () => {
    for (const s of [1, -1]) {
      const at = (u: number, v: number, inset = 0): Vec => {
        const x = steep(v) + (bulge(v) - steep(v)) * u;
        const belly = 0.62 + 0.38 * Math.sin(Math.PI * (0.12 + u * 0.76));
        return [s * x, low + (high - low) * v, s * (half(v) * belly - inset)];
      };
      m.sheet(10, 18, (u, v) => at(u, v), shell);
      m.sheet(10, 9, (u, v) => at(1 - u, v, 1.1), lip);
      for (const u of [0, 1])
        m.sheet(1, 18, (w, v) => at(u, v, u ? w * 1.1 : (1 - w) * 1.1), lip);
    }
    // Glass between the edges of both shells, turned in seven zones.
    const glass = facade("#8f9b9b", "#4f6a6c", {
      pane: 1.6,
      storey: 3.9,
      band: 0.1,
      pier: 0.03,
      depth: 0.1,
    });
    const ribs = new Faces();
    for (const s of [1, -1]) {
      // Seen from the end at s * x < 0: the steep edge of one shell to the left.
      const edge = (k: number, v: number): Vec => {
        const e = (t: number) => 0.62 + 0.38 * Math.sin(Math.PI * t);
        const near: Point = [steep(v), half(v) * e(0.12)];
        const far: Point = [-bulge(v), -half(v) * e(0.88)];
        const inset = 1.6;
        return [
          s * (far[0] + (near[0] - far[0]) * k + inset),
          low + (high - low) * v,
          s * (far[1] + (near[1] - far[1]) * k),
        ];
      };
      m.sheet(4, 21, (u, v) => edge(u, v * 0.985), glass);
      m.fine = true;
      for (let i = 1; i < 14; i++)
        for (let z = 0; z < 7; z++) {
          const k = i / 14;
          const lean = 0.035 * Math.sin(i * 1.7 + z * 2.1);
          const [p, q] = [
            edge(k, z / 7 + 0.01),
            edge(k + lean, (z + 0.86) / 7),
          ];
          ribs.quad(
            [p[0] - s * 0.35, p[1], p[2] - s * 0.11],
            [p[0] - s * 0.35, p[1], p[2] + s * 0.11],
            [q[0] - s * 0.35, q[1], q[2] + s * 0.11],
            [q[0] - s * 0.35, q[1], q[2] - s * 0.11],
          );
        }
      ribs.into(m, paint("#24282a"));
      m.fine = false;
    }
    // Underside, resting on a lower glass storey set back on the terrace.
    m.box(
      [0, deck - 0.2, 0],
      [58, low - deck + 0.6, 13],
      cloth({
        wall: "#8d9496",
        glass: "#3d5657",
        pane: 2.2,
        storey: 4.1,
        band: 0.08,
        pier: 0.05,
        depth: 0.1,
      }),
    );
    m.box([0, low - 0.4, 0], [70, 0.9, 16.6], pale);
  });
  const front = towards(sides, 309);
  return finish(
    m,
    0,
    name(
      "IRIS bay",
      13,
      "#4a5fd0",
      [sign(front, front.long - 10, 15.5, 0.25)],
      {
        reach: 900,
      },
    ),
  );
}

/** J One: two glass sails that lean apart, joined by a net of steel. */
export function jOne() {
  const [plot] = PLANS.jOne.rings.map(ring);
  const m = new Model(900);
  const sides = flanks(plot, 0.6);
  const canal = towards(sides, 122);
  const road = towards(sides, 302);
  const long = Math.min(canal.long, road.long);
  const white = paint("#dfe1df", 0.12);
  const grey = "#9b9fa1";
  const floors = 19;
  const storey = 3.75;
  const foot = 6;
  const crown = 87;
  const glass = facade("#8fa9b8", "#3f6f90", {
    pane: 1.9,
    storey: 1.875,
    band: 0.03,
    pier: 0.03,
    depth: 0.04,
  });
  const strip = facade(grey, "#22282c", {
    pane: 2.9,
    storey,
    band: 0.46,
    pier: 0.34,
    depth: 0.5,
  });
  const balcony = facade("#dfe1df", "#4a5860", {
    pane: 4.2,
    storey,
    band: 0.3,
    pier: 0.05,
    depth: 1.3,
  });
  // Metres along the canal from its left end: outer and inner edge of a sail.
  const inner = (y: number) => {
    const t = Math.min(Math.max(y / crown, 0), 1);
    return (
      0.53 -
      0.19 * Math.sin(Math.PI * Math.min(t * 0.86 + 0.02, 1)) ** 0.75 -
      0.05 * t
    );
  };
  const outer = (y: number) => 0.02 + 0.06 * (y / crown);
  const top = (k: number, tall: number) => tall - 9 * k;
  for (const [left, tall] of [
    [true, 87],
    [false, 84],
  ] as [boolean, number][]) {
    /** Point of the sail: k from its outer to its inner edge. */
    const at = (path: Point[], k: number, y: number, out = 0): Vec => {
      const share = outer(y) + (inner(y) - outer(y)) * k;
      const along = path === canal.path ? left : !left;
      const l = length(path);
      const mid = (l - long) / 2;
      const d = mid + long * (along ? share : 1 - share);
      const [q] = piece(path, d, d + 0.05, -4 - 5 * (y / crown) ** 2 + out);
      return [q[0], y, q[1]];
    };
    for (const { path } of [canal, road]) {
      const ltr = (path === canal.path) === left;
      const col = (u: number) => (ltr ? u : 1 - u);
      m.sheet(
        6,
        14,
        (u, v) => at(path, col(u), foot + (top(col(u), tall) - foot) * v),
        glass,
      );
      // Curved strips of stone with square windows.
      for (const k of [0.42, 0.62, 0.82]) {
        const wide = 0.075;
        m.sheet(
          1,
          12,
          (u, v) =>
            at(
              path,
              k + (col(u) - 0.5) * wide,
              foot + 2 + (floors * storey - 4) * v,
              0.35,
            ),
          strip,
          [2.9, floors * storey - 4],
        );
      }
    }
    // White balconies on the outer and the curved inner side.
    for (const k of [0, 1]) {
      const sideAt = (u: number, y: number, out = 0): Vec => {
        const [p, q] = [at(canal.path, k, y), at(road.path, k, y)];
        const flip = (k === 1) === left;
        const t = flip ? u : 1 - u;
        const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
        // Outwards from the sail, along the canal.
        const n: Point = [(q[2] - p[2]) / l, (p[0] - q[0]) / l];
        const way = flip ? 1 : -1;
        return [
          p[0] + (q[0] - p[0]) * (1 - t) + n[0] * out * way,
          y,
          p[2] + (q[2] - p[2]) * (1 - t) + n[1] * out * way,
        ];
      };
      m.sheet(1, 14, (u, v) => sideAt(u, foot + floors * storey * v), balcony);
      const slabs = new Faces();
      const glassy = new Faces();
      for (let i = 1; i <= floors; i++) {
        const y = foot + i * storey - 0.4;
        const line = [0.08, 0.92].map((u): Point => {
          const q = sideAt(u, y, 1.5);
          return [q[0], q[2]];
        });
        const back = [0.92, 0.08].map((u): Point => {
          const q = sideAt(u, y, 0);
          return [q[0], q[2]];
        });
        slabs.slab([back[1], ...line, back[0]], y, y + 0.45, true);
        glassy.band(line, y + 0.45, y + 1.4);
      }
      slabs.into(m, white);
      m.fine = true;
      glassy.into(m, metal("#9fb4bb"));
      m.fine = false;
      if (k !== 1 || !left) continue;
      // A round glass room hangs on the balconies, held by two white arms.
      turned(
        m,
        sideAt(0.5, 62, 6.4),
        Array.from({ length: 13 }, (_, n): Point => {
          const a = -Math.PI / 2 + (n / 12) * Math.PI;
          return [Math.max(Math.cos(a) * 6, 0.01), Math.sin(a) * 6];
        }),
        chrome("#9fb9c4"),
        20,
      );
      for (const e of [-1, 1])
        m.bar(
          [
            sideAt(0.5 + e * 0.13, 62, 3),
            sideAt(0.5 + e * 0.14, 50, 2.4),
            sideAt(0.5 + e * 0.18, 42, 2.2),
            sideAt(0.5 + e * 0.27, 36, 2),
          ],
          0.7,
          white,
          5,
        );
    }
    // Sloping roof behind the glass edge.
    m.sheet(
      1,
      3,
      (u, v) => {
        const y = top(v, tall) - 5;
        const [p, q] = [at(canal.path, v, y), at(road.path, v, y)];
        return [p[0] + (q[0] - p[0]) * u, y, p[2] + (q[2] - p[2]) * u];
      },
      paint("#9a9c9a"),
    );
  }
  // Glass podium between them and the net that spreads over it.
  const mid = grow(plot, -9);
  clad(
    m,
    mid,
    DEEP,
    13,
    {
      wall: "#5b6468",
      glass: "#37515c",
      pane: 2.6,
      storey: 4.55,
      band: 0.08,
      pier: 0.05,
      depth: 0.12,
    },
    paint("#b9b7af"),
  );
  const net = new Faces();
  for (const { path } of [canal, road]) {
    const l = length(path);
    const hem = pushed(path, -1.2);
    const n = 30;
    const nodeAt = (i: number, j: number): Vec => {
      const d = (l * i) / n;
      const [q] = piece(hem, d, d + 0.05, -j * 2.6);
      const wave = 1 + 0.35 * Math.sin((i / n) * Math.PI * 4 + 0.6);
      return [q[0], 0.6 + j * 4.2 * wave, q[1]];
    };
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++)
        for (const [c, d] of [
          [nodeAt(i, j), nodeAt(i + 1, j + 1)],
          [nodeAt(i + 1, j), nodeAt(i, j + 1)],
          [nodeAt(i, j + 1), nodeAt(i + 1, j + 1)],
        ])
          net.quad(
            [c[0], c[1] - 0.09, c[2]],
            [d[0], d[1] - 0.09, d[2]],
            [d[0], d[1] + 0.09, d[2]],
            [c[0], c[1] + 0.09, c[2]],
          );
  }
  net.into(m, metal("#d5dadb"));
  porch(m, road, metal("#c4c9cb"), { back: 8, out: 1.5, wide: 14, high: 5 });
  return finish(m, 0);
}

/** Al Noor Tower, 70 m: a barrel of stone cells with oval glass ends. */
export function alNoor() {
  const [plot, shaft] = PLANS.alNoor.rings.map(ring);
  const m = new Model(900);
  const beige = paint("#cfc6b6", 0.14);
  const bronze = metal("#7b705f");
  const deck = 17;
  const top = 72;
  base(m, plot, {
    top: deck,
    shops: 5,
    body: louvres("#8d8272", 0.9, 5.6, 0.35),
    trim: beige,
    back: 5,
    piers: 7,
    doors: [332, 82],
    floor: paint("#c4beb1"),
  });
  const sides = flanks(shaft);
  const front = towards(sides, 332);
  const long = front.long;
  const deep = 22;
  const [a, b] = [front.path[0], front.path[1]];
  const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
  const middle: Point = [
    shaft.reduce((s, [x]) => s + x, 0) / shaft.length,
    shaft.reduce((s, [, z]) => s + z, 0) / shaft.length,
  ];
  // Profile across the barrel: straight at the foot, closed at the top.
  const [rx, ry] = [deep / 2 + 0.6, 30];
  const waist = top - ry;
  const lean = (t: number): Point => {
    // t from the foot of one side over the top to the foot of the other.
    const k = Math.abs(t * 2 - 1);
    const s = t < 0.5 ? -1 : 1;
    if (k > 0.55) {
      const y = deck + ((1 - k) / 0.45) * (waist - deck);
      return [s * (rx - 0.8 * ((k - 0.55) / 0.45) ** 2), y];
    }
    const q = (k / 0.55) * (Math.PI / 2);
    return [s * Math.sin(q) * rx, waist + Math.cos(q) * ry];
  };
  const run = (steps: number) => {
    const points = Array.from({ length: steps + 1 }, (_, i) => lean(i / steps));
    let sum = 0;
    const at = points.map((p, i) => {
      if (i)
        sum += Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]);
      return sum;
    });
    return { points, at, sum };
  };
  m.at(middle[0], 0, middle[1], turn, () => {
    const half = long / 2;
    const { points, sum } = run(40);
    const inner = 1.7;
    const over = (i: number, less = 0): Point => {
      const [z, y] = points[i];
      const a0 = points[Math.max(i - 1, 0)];
      const b0 = points[Math.min(i + 1, points.length - 1)];
      const l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]);
      // Outwards is to the left of the way over the top.
      return [
        z + ((a0[1] - b0[1]) / l) * less,
        y + ((b0[0] - a0[0]) / l) * less,
      ];
    };
    const cells = 17;
    m.sheet(
      40,
      1,
      (u, v) => {
        const [z, y] = over(Math.round(u * 40), -inner);
        return [half - 2.2 - v * (long - 4.4), y, z];
      },
      facade("#8a8378", "#33505c", {
        pane: 3.55,
        storey: 3.2,
        band: 0.05,
        pier: 0.06,
        depth: 0.2,
      }),
      [sum, cells * 3.2],
    );
    // The stone grid over it: hoops across and ribs along.
    const grid = new Faces();
    for (let c = 0; c <= cells; c++) {
      const x = -half + 2.4 + ((long - 4.8) * c) / cells;
      for (let i = 0; i < 40; i++) {
        const [p, q, r, s] = [
          over(i),
          over(i + 1),
          over(i + 1, -inner),
          over(i, -inner),
        ];
        grid.quad(
          [x + 0.28, p[1], p[0]],
          [x + 0.28, q[1], q[0]],
          [x - 0.28, q[1], q[0]],
          [x - 0.28, p[1], p[0]],
        );
        grid.quad(
          [x + 0.28, s[1], s[0]],
          [x + 0.28, r[1], r[0]],
          [x + 0.28, q[1], q[0]],
          [x + 0.28, p[1], p[0]],
        );
        grid.quad(
          [x - 0.28, p[1], p[0]],
          [x - 0.28, q[1], q[0]],
          [x - 0.28, r[1], r[0]],
          [x - 0.28, s[1], s[0]],
        );
      }
    }
    const { at } = run(40);
    for (let k = 1; k * 3.55 < sum; k++) {
      let i = 0;
      while (i < 39 && at[i + 1] < k * 3.55) i++;
      const t = (k * 3.55 - at[i]) / (at[i + 1] - at[i]);
      const mix = (d: number): Point => {
        const [p, q] = [over(i, d), over(i + 1, d)];
        return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      };
      const [p, r] = [mix(0), mix(-inner)];
      const l = Math.hypot(
        points[i + 1][0] - points[i][0],
        points[i + 1][1] - points[i][1],
      );
      const w: Point = [
        ((points[i + 1][0] - points[i][0]) / l) * 0.24,
        ((points[i + 1][1] - points[i][1]) / l) * 0.24,
      ];
      const x = half - 2.4;
      grid.quad(
        [x, p[1] - w[1], p[0] - w[0]],
        [x, p[1] + w[1], p[0] + w[0]],
        [-x, p[1] + w[1], p[0] + w[0]],
        [-x, p[1] - w[1], p[0] - w[0]],
      );
      for (const s of [1, -1])
        grid.quad(
          [x * s, r[1] + w[1] * s, r[0] + w[0] * s],
          [x * s, p[1] + w[1] * s, p[0] + w[0] * s],
          [-x * s, p[1] + w[1] * s, p[0] + w[0] * s],
          [-x * s, r[1] + w[1] * s, r[0] + w[0] * s],
        );
    }
    grid.into(m, beige);
    // Ends: a broad flat ring around an oval of blue glass.
    const [ox, oy] = [7.2, 25.5];
    const eye = 44;
    for (const s of [1, -1]) {
      const x = s * half;
      const rim = (i: number, k: number): Vec => {
        const t = i / 40;
        const [z, y] = over(i);
        // The same way round on the oval, starting at its foot.
        const w = -Math.PI / 2 - t * Math.PI * 2;
        const o: Point = [Math.cos(w) * ox, eye + Math.sin(w) * oy];
        return [x, y + (o[1] - y) * k, z + (o[0] - z) * k];
      };
      m.sheet(
        40,
        1,
        (u, v) => rim(Math.round((s > 0 ? 1 - u : u) * 40), v),
        beige,
      );
      m.sheet(
        40,
        1,
        (u, v) => {
          const [, y, z] = rim(Math.round((s > 0 ? 1 - u : u) * 40), 1);
          return [x - s * v * 1.5, y, z];
        },
        metal("#8c8577"),
      );
      const pane = Array.from({ length: 40 }, (_, i): Point => {
        const w = (i / 40) * Math.PI * 2;
        return [Math.cos(w) * ox, eye + Math.sin(w) * oy];
      });
      const g = new Faces();
      for (let i = 0; i < 40; i++) {
        const [p, q] = [pane[i], pane[(i + 1) % 40]];
        const c: Vec = [x - s * 1.4, eye, 0];
        const [e, f]: Vec[] = [
          [x - s * 1.4, p[1], p[0]],
          [x - s * 1.4, q[1], q[0]],
        ];
        if (s > 0) g.quad(c, f, e, e);
        else g.quad(c, e, f, f);
      }
      g.into(
        m,
        facade("#6f93ab", "#3a76a4", {
          pane: 1.45,
          storey: 1.75,
          band: 0.04,
          pier: 0.04,
          depth: 0.04,
        }),
      );
      // The hoop at the edge is as deep as a cell.
      m.sheet(
        40,
        1,
        (u, v) => {
          const [z, y] = over(Math.round((s > 0 ? u : 1 - u) * 40));
          return [x - s * v * 2.6, y, z];
        },
        beige,
      );
    }
  });
  // Upright bronze bars before the parking floors.
  m.fine = true;
  const bars = new Faces();
  for (const f of flanks(plot)) {
    const n = Math.floor(f.long / 1.1);
    fins(
      bars,
      f.path,
      Array.from({ length: n }, (_, i) => 0.6 + i * 1.1).filter(
        (_, i) => (i * 7) % 5,
      ),
      5.8,
      16.4,
      0.32,
      0.3,
    );
  }
  bars.into(m, bronze);
  m.fine = false;
  return finish(m, 0);
}

/** Jumeirah Living, 130 m: white ribs that sweep out into a shell. */
export function jumeirahLiving() {
  const [plot] = PLANS.jumeirah.rings.map(ring);
  const m = new Model(1000);
  const white = paint("#c9cbc8", 0.2);
  const silver = metal("#c3c7c8");
  // The mapped tower: a lens 70 m long, blunt at both ends.
  const axis = Math.atan2(-37.5, 60.5);
  const lens = (y: number, grow_ = 0): Point[] => {
    const n = 44;
    const cap = Math.min(Math.max((y - 8) / 30, 0), 1);
    return Array.from({ length: n }, (_, i) => {
      const t = -(i / n) * Math.PI * 2;
      const [c, s] = [Math.cos(t), Math.sin(t)];
      const u = Math.sign(c) * Math.abs(c) ** 0.82 * (35 + grow_);
      const w =
        Math.sign(s) * Math.abs(s) ** 0.9 * (10.6 + grow_ + (1 - cap) * 0.5);
      return [
        -8.5 + u * Math.cos(axis) - w * Math.sin(axis),
        2.5 + u * Math.sin(axis) + w * Math.cos(axis),
      ];
    });
  };
  const floor = 3.55;
  const deck = 21;
  const roofs = 128;
  const levels = every(deck + floor * 2, roofs, floor);
  // Rounded ends: open balconies between white discs. Long sides: dark glass.
  const body = lens(60);
  m.solid(
    body,
    deck - 2,
    roofs - 3,
    facade("#2a3136", "#33434c", {
      pane: 1.5,
      storey: floor,
      band: 0.05,
      pier: 0.08,
      depth: 0.15,
    }),
    paint("#a4a49f"),
  );
  const n = body.length;
  const end = (from: number) =>
    Array.from({ length: 11 }, (_, i) => body[(from + i + n) % n]);
  const ends = [end(-5), end(n / 2 - 5)];
  const discs = new Faces();
  const panes = new Faces();
  for (const path of ends) {
    decks(discs, path, levels, 1.7, { thick: 0.35, up: 0.18 });
    m.fine = true;
    rails(panes, pushed(path, 0.05), levels, 1.5);
    m.fine = false;
  }
  discs.into(m, white, paint("#c9cac6", 0.25));
  m.fine = true;
  panes.into(m, metal("#93a5a8"));
  m.fine = false;
  // Ribs on both long sides, taller towards the point at the water.
  const water: Point = [-37, 22];
  const heightAt = ([x, z]: Point) =>
    roofs + 11 - 0.14 * Math.hypot(x - water[0], z - water[1]);
  const ribs = new Faces();
  const wide = [
    ...Array.from({ length: 13 }, (_, i) => i + 5),
    ...Array.from({ length: 13 }, (_, i) => i + 27),
  ];
  for (const i of wide) {
    const f = [body[i % n], body[(i + 1) % n]];
    const l = length(f);
    const tall = heightAt(f[0]);
    for (const k of [0.2, 0.7])
      fins(ribs, f, [l * k], deck + 1, tall, 0.95, 0.34);
  }
  ribs.into(m, white);
  // The shell: white louvres around the base, drawn up into the ribs.
  const cx = -2;
  const cz = 4;
  const hem = even([...plot, plot[0]], 56);
  const band = (j: number) => {
    const y = 4.2 + j * 2;
    const lift = j / 8;
    return hem.map((p, i): Vec => {
      const q = body[Math.round((i / 56) * n) % n];
      // Nearest place on the tower, so that the shell can lean in to it.
      let best = q;
      for (const b of body)
        if (
          Math.hypot(b[0] - p[0], b[1] - p[1]) <
          Math.hypot(best[0] - p[0], best[1] - p[1])
        )
          best = b;
      const k = 0.02 + 0.1 * lift;
      const dx = p[0] - cx;
      const dz = p[1] - cz;
      // Towards the south-east tip the shell sweeps up.
      const sweep = Math.max(0, (dx * 0.86 + dz * 0.5) / 45) ** 2;
      return [
        p[0] + (best[0] - p[0]) * k,
        y + sweep * lift * 5,
        p[1] + (best[1] - p[1]) * k,
      ];
    });
  };
  for (let j = 0; j < 9; j++) {
    const row = band(j);
    m.sheet(
      56,
      1,
      (u, v) => {
        const [x, y, z] = row[Math.round(u * 56)];
        return [x, y + v * 1.35, z];
      },
      white,
    );
    m.sheet(
      56,
      1,
      (u, v) => {
        const [x, y, z] = row[Math.round(u * 56)];
        const s = 1 - v * 0.05;
        return [x * s, y, z * s];
      },
      silver,
    );
  }
  m.solid(
    grow(plot, -2.2),
    DEEP,
    deck - 1,
    facade("#3a4043", "#2b3438", {
      pane: 2.4,
      storey: 4.55,
      band: 0.1,
      pier: 0.05,
      depth: 0.2,
    }),
    paint("#c9c6bd"),
  );
  // On the side of the lake the wall runs out into the shell in one sweep.
  const [from, to] = [body.length * 0.56, body.length * 0.92];
  const spread = (u: number, v: number, lift = 0): Vec => {
    const i = from + (to - from) * u;
    const [a, b] = [body[Math.floor(i) % n], body[(Math.floor(i) + 1) % n]];
    const f = i % 1;
    const p: Point = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    const l = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const out: Point = [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
    const way = out[0] * p[0] + out[1] * p[1] > 0 ? 1 : -1;
    // A quarter of an ellipse from the wall down to the edge of the plot.
    const t = v * (Math.PI / 2);
    const high = 24 + 16 * u;
    const reach = (4 + 9 * u) * (1 - Math.cos(t)) + 1.1 + lift;
    return [
      p[0] + out[0] * reach * way,
      5 + (1 - Math.sin(t)) * high,
      p[1] + out[1] * reach * way,
    ];
  };
  m.sheet(18, 10, (u, v) => spread(u, 1 - v), white);
  const seams = new Faces();
  for (let i = 0; i <= 26; i++)
    for (let k = 0; k < 8; k++) {
      const [a, b] = [(i - 0.12) / 26, (i + 0.12) / 26];
      seams.quad(
        spread(a, (k + 1) / 8, 0.12),
        spread(b, (k + 1) / 8, 0.12),
        spread(b, k / 8, 0.12),
        spread(a, k / 8, 0.12),
      );
    }
  m.fine = true;
  seams.into(m, paint("#9da19f"));
  m.fine = false;
  const north = piece([...plot, plot[0]], 2, 18);
  porch(m, { path: north, long: 16, heading: 0 }, white, { back: 2 });
  return finish(m, 0);
}
