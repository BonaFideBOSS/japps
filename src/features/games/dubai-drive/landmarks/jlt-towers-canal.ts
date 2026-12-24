// Towers on both sides of First Al Khail Street behind Jumeirah Lakes Towers:
// Amesco, Orra The Embankment, Viewz by Danube, Marriott Residences and Upper
// House. Those still being built stand as photographed in September 2026.
import {
  every,
  facade,
  grow,
  louvres,
  Model,
  metal,
  paint,
  rect,
  type Vec,
} from "./coat";
import { boxy, DEEP, Faces, facing, finish, name, side } from "./jlt-kit";
import {
  bareStoreys,
  CONCRETE,
  centred,
  guards,
  pane,
  RAIL,
  ROOF,
  rounded,
  slat,
  stack,
} from "./jlt-towers-kit";
import type { Point } from "./kit";

/** Amesco Tower, 195 m: a glass field held between two concrete slabs. */
export function amescoTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, 310);
  const m = new Model(700);
  const raw = paint("#b7b1a8", 0.05);
  const shade = paint("#6f6a62");
  const storey = 3.95;
  const foot = 14;
  const glazed = storey * 32;
  const open = storey * 35;
  const lintel = 160;
  const top = 194;
  const [a, b] = [w / 2, d / 2];
  const wing = 9.4;
  const glass = facade("#8fb4bd", "#35768c", {
    pane: 1.5,
    storey: storey / 2,
    band: 0.06,
    pier: 0.03,
    depth: 0.02,
  });
  const vents = louvres("#a8a39b", 3, 0.9, 0.3);
  m.solid(rect(w + 3, d + 9), DEEP, foot, vents, raw);
  m.solid(rect(w + 3.6, d + 9.6), foot - 1.4, foot + 1, raw, ROOF);
  for (const s of [1, -1])
    m.solid(
      rect(wing, d).map(([x, z]): Point => [x + s * (a - wing / 2), z]),
      foot,
      top - 3,
      raw,
      ROOF,
    );
  m.solid(rect(w - wing * 2, d - 1.6), foot, glazed, glass, ROOF);
  // Unfinished storeys, then a gap one looks through under the deep beam.
  bareStoreys(
    m,
    rect(w - wing * 2, d - 2),
    [glazed, glazed + storey, glazed + storey * 2],
    storey,
    { apart: 5.8 },
  );
  m.solid(rect(w - wing * 2, d - 1), lintel + 16, top - 5, raw, ROOF);
  m.plate({ y: lintel + 15.9, p: rect(w - wing * 2, d - 1.1) }, shade);
  const f = new Faces();
  for (const s of [0, Math.PI])
    side(m, s, b, () => {
      const holes = new Faces();
      for (const e of [1, -1])
        for (const y of every(foot + storey * 6, open + storey * 2, storey)) {
          const x = e * (a - wing + 2.6);
          holes.quad(
            [x - 1, y, 0.06],
            [x + 1, y, 0.06],
            [x + 1, y + 1.3, 0.06],
            [x - 1, y + 1.3, 0.06],
          );
        }
      holes.into(m, paint("#24211e"));
      // Ribs under the beam and a broken line of upstands on top.
      for (const y of [lintel + 17, lintel + 21, lintel + 25])
        slat(f, [-a + wing, a - wing], [y, y + 0.7], [-0.6, 0.35]);
      slat(f, [-a, a], [top - 3.4, top - 1.6], [-1.2, 0.25]);
      for (const x of every(-a + 3, a - 4, 6.4))
        slat(f, [x, x + 4.4], [top - 1.6, top], [-1, 0]);
      for (const x of every(-a + wing + 5, a - wing - 4, 5.8))
        slat(f, [x - 0.4, x + 0.4], [lintel + 16, top - 4], [-0.6, 0.3]);
      f.into(m, raw, shade);
    });
  m.fine = true;
  for (const s of [1, -1]) m.box([s * 9, open, 0], [5, 6.5, 7], raw);
  m.fine = false;
  return finish(m, turn);
}

/** Orra The Embankment, 184 m, and the Marriott wing on the same base. */
export function orraEmbankment(...rings: Point[][]) {
  const [tower, wing, base] = rings;
  const { turn, w, d } = facing(tower, 310);
  const m = new Model(900);
  const stone = paint("#c9ae86", 0.25);
  const bronze = paint("#8d7b60", 0.12);
  const under = paint("#6c6255");
  const silver = metal("#b9bcbc", 0.12);
  const foot = 19;
  const storey = 3.6;
  const roof = foot + storey * 44;
  const wingTop = foot + storey * 17;
  const mech = foot + storey * 20;
  const room = facade("#b79c74", "#26313b", {
    pane: 4.2,
    storey,
    band: 0.12,
    pier: 0.18,
    depth: 1.4,
  });
  const night = facade("#33465e", "#1f3b63", {
    pane: 1.7,
    storey: storey / 2,
    band: 0.05,
    pier: 0.05,
    depth: 0.02,
  });
  const parking = facade("#c9ae86", "#3a352c", {
    pane: 8.4,
    storey: 4.75,
    band: 0.42,
    pier: 0.12,
    depth: 0.5,
  });
  const shop = facade("#c0a57d", "#22303c", {
    pane: 6.4,
    storey: 5,
    band: 0.1,
    pier: 0.16,
    depth: 0.8,
  });
  m.solid(base, DEEP, 4.9, shop, stone);
  m.solid(grow(base, 0.15), 4.9, foot - 0.2, parking, stone);
  m.solid(grow(base, 0.35), foot - 1.2, foot + 0.6, stone, ROOF);
  const floors = (y1: number) =>
    every(foot + storey, y1 - 1, storey).filter((y) => Math.abs(y - mech) > 1);
  const [mid, own] = centred(wing);
  // Slabs with round corners, silver at their edges, piers in between.
  const block = (p: Point[], y1: number) => {
    const loop = rounded(p, 3.6);
    m.solid(grow(p, -1.7), foot, y1, room, ROOF);
    const f = new Faces();
    const g = new Faces();
    const closed = [...loop, loop[0]];
    for (const y of floors(y1)) f.band(closed, y - 0.3, y + 0.35);
    f.into(m, bronze);
    m.fine = true;
    for (const y of floors(y1)) {
      g.band(
        closed.map((q): Point => q),
        y + 0.35,
        y + 1.05,
      );
      m.plate({ y: y - 0.3, p: loop }, under);
    }
    g.into(m, silver);
    m.fine = false;
  };
  m.at(0, 0, 0, 0, () => block(tower, roof));
  m.at(mid[0], 0, mid[1], 0, () => {
    block(own, wingTop);
    m.solid(grow(own, 0.1), wingTop - 1.4, wingTop + 1.2, bronze, ROOF);
  });
  m.at(0, 0, 0, turn, () => {
    const [a, b] = [w / 2, d / 2];
    const f = new Faces();
    // Dark glass shafts in the middle of the two ends, taller than the rest.
    for (const s of [1, -1])
      side(m, (s * Math.PI) / 2, a, () => {
        slat(f, [-5.6, 4.6], [foot, roof + 5], [-3, 0.5]);
        f.into(m, night);
      });
    for (const s of [0, Math.PI])
      side(m, s, b, () => {
        for (const x of [-a + 7.6, a - 7.6])
          slat(f, [x - 0.55, x + 0.55], [foot, roof - storey], [-1.7, 0.25]);
        f.into(m, bronze);
        // Glass screen with stone posts round the roof.
        pane(m, -a + 2, a - 2, roof, roof + 5.6, -2, metal("#8ba3b8", 0.1));
        for (const x of every(-a + 2, a - 2, 4.4))
          slat(f, [x - 0.8, x + 0.8], [roof, roof + 6], [-2.4, -1.7]);
        f.into(m, stone);
      });
    m.solid(
      rect(w - 0.6, d - 0.6),
      mech - storey + 0.4,
      mech + 0.6,
      paint("#a8906b", 0.15),
      under,
    );
  });
  m.at(mid[0], 0, mid[1], turn, () => {
    const { w: u, d: v } = facing(own, 310);
    const f = new Faces();
    for (const s of [0, Math.PI])
      side(m, s, v / 2, () => {
        for (const x of [-u / 2 + 3, -4.6, 5, u / 2 - 9])
          slat(f, [x - 0.5, x + 0.5], [foot, wingTop], [-1.7, 0.3]);
        f.into(m, bronze);
      });
  });
  const [n, e] = [Math.sin(turn), Math.cos(turn)];
  const sign = (
    x: number,
    y: number,
    z: number,
    back = false,
  ): [Vec, number] => {
    const t = back ? turn + Math.PI : turn;
    const k = back ? -1 : 1;
    return [
      [mid[0] + n * z * k + e * x * k, y, mid[1] + e * z * k - n * x * k],
      t,
    ];
  };
  const v = facing(own, 310).d / 2;
  return finish(
    m,
    0,
    name("Marriott", 9, "#2a2622", [
      sign(0, wingTop + 3.4, v),
      sign(0, wingTop + 3.4, v, true),
    ]),
    name("EXECUTIVE APARTMENTS", 13, "#2a2622", [
      sign(0, wingTop + 1.9, v),
      sign(0, wingTop + 1.9, v, true),
    ]),
  );
}

/** White waves in front of a dark parking base. */
function waves(m: Model, ring: Point[], y0: number, y1: number) {
  const white = paint("#e6e5e2", 0.35);
  m.solid(
    ring,
    DEEP,
    y0,
    facade("#6b6862", "#23211f", {
      pane: 5,
      storey: 5.2,
      band: 0.05,
      pier: 0.14,
      depth: 1,
    }),
    CONCRETE,
  );
  m.solid(ring, y0, y1, paint("#191a1c"), ROOF);
  m.solid(grow(ring, 0.5), y1 - 0.5, y1 + 0.7, white, ROOF);
  const f = new Faces();
  const n = ring.length;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const o = [-u[1] * 0.5, u[0] * 0.5];
    const steps = Math.round(l / 3.3);
    const phase = i * 2.1;
    const at = (k: number): Point => [
      a[0] + u[0] * l * (k / steps) + o[0],
      a[1] + u[1] * l * (k / steps) + o[1],
    ];
    const height = (k: number, row: number) => {
      const s = (k / steps) * l;
      return Math.sin((s / 21) * Math.PI * 2 + phase + row * 0.22) * 1.15;
    };
    const rows = 12;
    const pitch = (y1 - y0 - 1) / rows;
    for (let row = 0; row < rows; row++) {
      const base = y0 + 0.5 + row * pitch;
      for (let k = 0; k < steps; k++) {
        const [p, q] = [at(k), at(k + 1)];
        const h = (t: number, up: number) =>
          Math.min(Math.max(base + height(t, row) + up, y0), y1 - 0.4);
        const thick = (t: number) =>
          pitch * (0.5 + 0.12 * Math.cos((t / steps) * l * 0.3 + phase));
        f.quad(
          [p[0], h(k, 0), p[1]],
          [q[0], h(k + 1, 0), q[1]],
          [q[0], h(k + 1, thick(k + 1)), q[1]],
          [p[0], h(k, thick(k)), p[1]],
        );
      }
    }
  });
  f.into(m, white);
}

/** One tower of Viewz: finished up to `clad`, raw concrete above that. */
function viewzTower(m: Model, tower: Point[], base: Point[]) {
  const foot = 27.5;
  const storey = 3.3;
  const clad = foot + storey * 23;
  const roof = foot + storey * 38;
  waves(m, base, 4.6, foot);
  const [[x, z], own] = centred(tower);
  const plain = [own[0], own[1], own[2], own[3]];
  const { turn } = facing(plain, 221);
  const [w, d] = [45, 25.4];
  const [a, b] = [w / 2, d / 2];
  const panel = paint("#d8d2d2", 0.12);
  const white = paint("#d9d7d3", 0.12);
  const under = paint("#76736e");
  const loggia = facade("#cfccc7", "#2a3036", {
    pane: 3.6,
    storey,
    band: 0.2,
    pier: 0.1,
    depth: 1.4,
  });
  const blue = facade("#5d7f9d", "#2f5f8d", {
    pane: 1.2,
    storey: storey / 2,
    band: 0.05,
    pier: 0.04,
    depth: 0.03,
  });
  m.at(x, 0, z, turn, () => {
    m.solid(rect(w - 1, d - 1), foot, clad, loggia, ROOF);
    bareStoreys(m, rect(w, d), every(clad, roof - 1, storey), storey, {
      apart: 7.5,
    });
    m.box([4, roof, 0], [12, 5.5, 9], CONCRETE);
    const floors = every(foot + storey, clad - 1, storey);
    const f = new Faces();
    const slabs = new Faces();
    const rails = new Faces();
    for (const s of [0, Math.PI])
      side(m, s, b, () => {
        for (const [p, q] of [
          [-9.5, -3],
          [9.5, 16.5],
        ])
          slat(f, [p, q], [foot, clad + storey * 5], [-1, 0.15]);
        f.into(m, panel);
        slat(f, [2.6, 6], [foot, clad + storey * 2], [-1, 0.2]);
        f.into(m, blue);
        const stacks = [
          boxy(-a, -9.7, 1.1, -0.5),
          boxy(-2.8, 2.4, 1, -0.5),
          boxy(6.2, 9.3, 1, -0.5),
          boxy(16.7, a, 1.1, -0.5),
        ];
        for (const p of stacks) {
          stack(slabs, p, floors, 0.25, 0.15);
          guards(rails, p, floors, 0.15, 1.05);
        }
        m.fine = true;
        slabs.into(m, white, under);
        rails.into(m, RAIL);
        m.fine = false;
      });
    for (const s of [1, -1])
      side(m, (s * Math.PI) / 2, a, () => {
        slat(f, [-4.5, 0.5], [foot, clad + storey * 4], [-1, 0.15]);
        f.into(m, panel);
        for (const p of [boxy(-b, -4.7, 1.1, -0.5), boxy(0.7, b, 1.1, -0.5)]) {
          stack(slabs, p, floors, 0.25, 0.15);
          guards(rails, p, floors, 0.15, 1.05);
        }
        m.fine = true;
        slabs.into(m, white, under);
        rails.into(m, RAIL);
        m.fine = false;
      });
  });
}

/** Viewz by Danube, two towers on wave-fronted bases (building site). */
export function viewzTowers(...rings: Point[][]) {
  const m = new Model(900);
  viewzTower(m, rings[0], rings[1]);
  viewzTower(m, rings[2], rings[3]);
  const [[x, z], own] = centred(rings[3]);
  const { turn, d } = facing(own, 221);
  return finish(
    m,
    0,
    name("DANUBE", 15, "#e8e7e4", [
      [
        [
          x + Math.sin(turn) * (d / 2 + 1.2) + Math.cos(turn) * 9,
          23.6,
          z + Math.cos(turn) * (d / 2 + 1.2) - Math.sin(turn) * 9,
        ],
        turn,
      ],
    ]),
  );
}

/** Marriott Residences JLT: raw slabs over six parking floors (site). */
export function marriottResidences(...rings: Point[][]) {
  const [tower, base] = rings;
  const m = new Model(700);
  bareStoreys(m, base, every(-0.5, 17, 3.5), 3.5, {
    apart: 8,
    deep: 5,
    hem: 1.1,
  });
  bareStoreys(m, rounded(tower, 4), every(20.5, 107, 3.5), 3.5, { apart: 7 });
  const [[x, z]] = centred(tower);
  m.box([x, 110, z], [12, 5, 10], CONCRETE, 0.7);
  return finish(m, 0);
}

/**
 * Upper House, 146 m each: white floor bands, balconies strewn over dark
 * glass, a round striped car park. The top storeys are still scaffolded.
 */
export function upperHouse(...rings: Point[][]) {
  const [tower, base] = rings;
  const long = facing(tower, 130).w > facing(tower, 40).w ? 130 : 40;
  const { turn, w, d } = facing(tower, long);
  const m = new Model(800);
  const white = paint("#e4dfd6", 0.28);
  const under = paint("#8d877c");
  const sand = paint("#cbb48f", 0.2);
  const storey = 3.4;
  const foot = 21;
  const belt = foot + storey * 21;
  const clad = foot + storey * 32;
  const roof = foot + storey * 36.6;
  const [a, b] = [w / 2, d / 2];
  const bands = facade("#dfd9cf", "#26333c", {
    pane: 1.5,
    storey,
    band: 0.34,
    pier: 0.03,
    depth: 0.08,
  });
  // The car park follows the curved plot, its floors as white stripes.
  m.solid(grow(base, -1.4), DEEP, foot, paint("#4a4640"), ROOF);
  const f = new Faces();
  const loop = [...base, base[0]];
  for (const y of every(4.6, foot, 1.65)) f.band(loop, y - 0.95, y);
  f.into(m, white);
  m.plate({ y: foot - 0.1, p: base }, ROOF);
  m.fine = true;
  for (const y of every(6.25, foot, 3.3))
    m.plate({ y: y - 0.95, p: base }, under);
  m.fine = false;
  m.at(0, 0, 0, turn, () => {
    m.solid(
      rect(w, d),
      DEEP,
      foot,
      facade("#8d8679", "#2a2f31", {
        pane: 4,
        storey: 7,
        band: 0.06,
        pier: 0.12,
        depth: 1,
      }),
      ROOF,
    );
    m.solid(rect(w, d), foot, clad, bands, ROOF);
    bareStoreys(
      m,
      rect(w - 0.4, d - 0.4),
      every(clad, roof - 2, storey),
      storey,
      { apart: 6.5 },
    );
    m.solid(rect(w + 0.8, d + 0.8), belt, belt + 1.1, white, under);
    m.solid(
      rect(w + 0.8, d + 0.8),
      belt + storey * 1.5,
      belt + storey * 1.5 + 0.8,
      white,
      under,
    );
    const slabs = new Faces();
    const rails = new Faces();
    const floors = every(foot + storey, clad - 1, storey).filter(
      (y) => y < belt - 1 || y > belt + storey * 2,
    );
    const place = (wide: number, seed: number) => {
      const n = Math.floor(wide / 5.6);
      floors.forEach((y, row) => {
        for (let k = 0; k < n; k++) {
          // Pairs of floors share a rhythm that shifts along the front.
          const pick = (Math.floor(row / 2) * 3 + k * 5 + seed) % 7;
          if (pick > 3) continue;
          const x = -wide / 2 + 1.6 + k * 5.6 + (pick % 2) * 1.3;
          const p = boxy(x, Math.min(x + 4.1, wide / 2 - 0.3), 1.35, 0);
          slabs.slab(p, y - 0.12, y + 0.24);
          rails.band(p.slice(1, 3), y + 0.24, y + 1.1);
        }
      });
    };
    for (const [t, out, wide, seed] of [
      [0, b, w, 0],
      [Math.PI, b, w, 3],
      [Math.PI / 2, a, d, 1],
      [-Math.PI / 2, a, d, 5],
    ])
      side(m, t, out, () => {
        m.fine = true;
        place(wide, seed);
        slabs.into(m, sand, under);
        rails.into(m, RAIL);
        m.fine = false;
      });
    m.box([0, roof - 1, 0], [w * 0.4, 4.4, d * 0.5], CONCRETE);
  });
  return finish(m, 0);
}
