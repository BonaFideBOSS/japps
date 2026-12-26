// Marina Quays, two long blocks that reach out over the canal next to a tower,
// and the two Al Sahab towers across the bridge.
import { facade, finned, louvres, metal, paint, type Vec } from "./coat";
import { type Drive, moved, passage, pierced } from "./drive-under";
import type { Point } from "./kit";
import {
  type Bay,
  blank,
  boxOf,
  clad,
  decks,
  facingOut,
  type Place,
  RAIL,
  type Slab,
  shopGlass,
  type Tower,
  windows,
} from "./marina-west-kit";
import { PLANS } from "./marina-west-plans";
import { longest } from "./marina-west-promenade";

const SAND = "#cbbda6";
const sand = paint(SAND, 0.16);
const plain = blank(SAND);
const lid = paint("#a39a8b");
const grey = blank("#77787a");
/** Bands of green glass between bands of stone. */
const bands = windows(SAND, "#2b6a70", 1.5, 0.3, 0.04, 0.12);
const glass = windows("#5f7074", "#2a6570", 1.5, 0.14, 0.06, 0.1);
const loose = windows(SAND, "#29535a", 2.6, 0.36, 0.4, 0.4);
const open = windows(SAND, "#20424a", 3, 0.12, 0.06, 1);
const deck = (out: number, free: Point = [0, 0], more = {}): Slab => ({
  out,
  free,
  edge: sand,
  rail: RAIL,
  ...more,
});

/** Al Sahab 2, 152 m: a banded slab with a lower glass wing at its side. */
function sahabHigh(place: Place) {
  const t = place.tower(PLANS.sahab2, 128);
  const { w, d } = t;
  const F = 3.4;
  const base = 4.6;
  const top = base + 40 * F;
  const low = base + 33 * F;
  const x1 = 1.4;
  t.draw((m) => {
    const main = (k: number, bays: Bay[], width: number, along: number) =>
      side(t, k, along, width, bays, base - 0.3, top, F);
    main(
      0,
      [
        { w: 1, look: plain },
        { w: x1 + w / 2 - 1.6, look: bands },
        { w: 0.6, look: plain },
      ],
      x1 + w / 2,
      (x1 - w / 2) / 2,
    );
    main(
      3,
      [
        { w: 4.6, look: open, slab: deck(1.4, [-1.2, 0]) },
        { w: 9.6, look: bands },
        { w: 2.2, look: plain, out: 0.5 },
        { w: d - 18.6, look: bands },
        { w: 2.2, look: grey },
      ],
      d,
      0,
    );
    main(
      2,
      [
        { w: 1.6, look: grey },
        { w: 4, look: loose },
        { w: 3.6, look: open, slab: deck(1.6, [0, 0], { every: 2 }) },
        { w: 3.6, look: open, slab: deck(1.6, [0, 0], { every: 2, from: 2 }) },
        { w: x1 + w / 2 - 14.4, look: loose },
        { w: 1.6, look: open, slab: deck(1.4, [0, -1.2]) },
      ],
      x1 + w / 2,
      (w / 2 - x1) / 2,
    );
    m.solid(
      boxOf(-w / 2, x1, -d / 2, d / 2),
      low,
      top,
      facade(SAND, "#2b6a70", {
        pane: 6,
        storey: F,
        band: 0.3,
        pier: 0.3,
        depth: 0.12,
      }),
      lid,
    );
    // The blank top with a dark corner.
    m.solid(
      boxOf(-w / 2 - 0.1, x1 + 0.1, -d / 2 - 0.1, d / 2 + 0.1),
      top - 0.3,
      top + 10.4,
      sand,
      lid,
    );
    m.solid(
      boxOf(-w / 2 - 0.2, -w / 2 + 6, -d / 2 - 0.2, -d / 2 + 6),
      top - 0.3,
      top + 10.5,
      louvres("#6d6f71", 6, 0.6),
      lid,
    );
    m.solid(
      boxOf(x1 - 1.6, x1 + 0.25, d / 2 - 1.5, d / 2 + 0.25),
      top + 1,
      top + 10.5,
      paint("#4a4c4e"),
      lid,
    );
    // Wing: a slit with balconies, a pale glass strip and open corners.
    const z0 = -d / 2 + 1.5;
    const z1 = d / 2 - 1.4;
    m.solid(
      boxOf(x1, w / 2 - 1.2, z0 + 1, z1 - 1),
      0,
      low,
      facade("#5f7074", "#2a6570", {
        pane: 1.5,
        storey: F,
        band: 0.14,
        pier: 0.06,
        depth: 0.1,
      }),
      lid,
    );
    m.solid(
      boxOf(x1 + 1.8, x1 + 5.4, z1 - 1.6, z1 + 0.5),
      0,
      low + 2.6,
      facade("#a9c0c4", "#3f8596", {
        pane: 1.2,
        storey: F,
        band: 0.1,
        pier: 0.08,
        depth: 0.05,
      }),
      lid,
    );
    m.fine = true;
    const floors = Array.from({ length: 31 }, (_, i) => base + (i + 1) * F);
    decks(
      m,
      [
        [x1 + 5.4, z1 - 1],
        [x1 + 5.4, z1 + 0.4],
        [w / 2, z1 + 0.4],
        [w / 2, z1 - 8],
        [w / 2 - 1.2, z1 - 8],
      ],
      floors,
      deck(0),
    );
    decks(
      m,
      [
        [w / 2 - 1.2, z0 + 9],
        [w / 2, z0 + 9],
        [w / 2, z0],
        [x1 + 2, z0],
        [x1 + 2, z0 + 1],
      ],
      floors,
      deck(0),
    );
    decks(
      m,
      [
        [x1, z1 - 1],
        [x1, z1],
        [x1 + 1.8, z1],
        [x1 + 1.8, z1 - 1],
      ],
      floors,
      deck(0),
    );
    m.fine = false;
    m.solid(
      boxOf(-w / 2 - 0.2, w / 2, -d / 2 - 0.2, d / 2 + 0.2),
      -2.5,
      base,
      facade(SAND, "#2f4c50", {
        pane: 4,
        storey: 4.4,
        band: 0.24,
        pier: 0.2,
        depth: 0.7,
      }),
      lid,
    );
  });
}

/** Part of wall k, `width` wide around `along`. */
function side(
  t: Tower,
  k: number,
  along: number,
  width: number,
  bays: Bay[],
  y0: number,
  y1: number,
  storey: number,
) {
  t.on(k, (m) => {
    m.at(along, 0, 0, 0, () => clad(m, width, y0, y1, storey, bays, sand));
  });
}

/** Al Sahab 1, 91 m: a round front of glass towards the street. */
function sahabLow(place: Place) {
  const t = place.tower(PLANS.sahab1, 167);
  const { w, d } = t;
  const F = 3.4;
  const base = 4.6;
  const top = base + 22 * F;
  t.draw((m) => {
    const steps: Bay[] = [
      { w: 1.4, look: plain },
      { w: 3.4, look: open, slab: deck(1.4, [0, 0]) },
      { w: 11, look: loose },
      { w: 2, look: plain },
    ];
    // The stone part looks towards the canal; glass wraps the rest.
    side(t, 0, w / 2 - 9, 18, [...steps].reverse(), base - 0.3, top, F);
    side(t, 1, -d / 2 + 6.5, 13, steps, base - 0.3, top, F);
    m.solid(
      boxOf(w / 2 - 18, w / 2 - 0.1, -d / 2 + 13, d / 2 - 0.1),
      base,
      top + 8.4,
      sand,
      lid,
    );
    m.solid(
      boxOf(w / 2 - 7, w / 2 + 0.15, d / 2 - 5, d / 2 + 0.15),
      top,
      top + 8.4,
      louvres("#6d6f71", 6, 0.6),
      lid,
    );
    m.solid(
      boxOf(w / 2 - 13.4, w / 2 - 10.4, d / 2 - 5, d / 2 + 0.15),
      top + 1.4,
      top + 8.4,
      louvres("#6d6f71", 6, 0.6),
      lid,
    );
    const round: Point[] = [];
    const [a, b] = [w / 2 - 0.4, d / 2 - 0.4];
    for (let i = 0; i <= 18; i++) {
      const q = Math.PI / 2 + ((i / 18) * Math.PI * 3) / 2;
      const [u, v] = [Math.cos(q), Math.sin(q)];
      const p = 2 / 3.4;
      round.push([
        Math.sign(u) * Math.abs(u) ** p * a - (i < 5 ? 0 : 0),
        Math.sign(v) * Math.abs(v) ** p * b,
      ]);
    }
    const ring: Point[] = [...round, [a, 2], [4, 2], [4, b]];
    m.solid(
      ring,
      base - 0.3,
      top + 1.2,
      facade("#8fa2a6", "#2d6b7c", {
        pane: 1.5,
        storey: F,
        band: 0.16,
        pier: 0.07,
        depth: 0.08,
      }),
      lid,
    );
    // A dark slit with balconies in the middle of the round front.
    m.box([-3.2, base, -b + 0.3], [2.8, top - base, 1.2], paint("#33393b"));
    m.solid(
      boxOf(-9, 6, -b + 7, 2),
      top + 1,
      top + 6,
      louvres("#8a8c8c", 6, 0.6),
      lid,
    );
    m.fine = true;
    decks(
      m,
      [
        [-1.6, -b + 1.2],
        [-1.6, -b - 0.7],
        [-4.8, -b - 0.7],
        [-4.8, -b + 1.2],
      ],
      Array.from({ length: 21 }, (_, i) => base + (i + 1) * F),
      deck(0),
    );
    m.fine = false;
    m.solid(
      boxOf(-w / 2, w / 2, -d / 2, d / 2),
      -2.5,
      base,
      facade("#7d8a8a", "#2f4c50", {
        pane: 2,
        storey: 4.4,
        band: 0.1,
        pier: 0.08,
        depth: 0.5,
      }),
      lid,
    );
  });
}

/** Four storeys of flats behind deep stone frames, with shops below. */
function frames(
  place: Place,
  ring: Point[],
  heading: number,
  high: number,
  n: number,
) {
  const p = facingOut(ring);
  const [a, b] = longest(p, heading);
  place.solid(
    ring,
    0,
    high - 1,
    facade("#8f8a7e", "#2f6468", {
      pane: 1.5,
      storey: high / 4,
      band: 0.2,
      pier: 0.08,
      depth: 0.1,
    }),
    lid,
  );
  place.rim(ring, high - 1.4, high, 0.5, sand);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const step = l / n;
  const bays: Bay[] = [];
  for (let i = 0; i < n; i++) {
    bays.push({ w: 0.9, look: plain, out: 1.7 });
    bays.push({
      w: (step - 0.9) * 0.55,
      look: glass,
      slab: deck(1.5, [0, 0], { rail: i % 2 ? RAIL : ("solid" as const) }),
    });
    bays.push({
      w: (step - 0.9) * 0.45,
      look: glass,
      out: 0.8,
      y: [high / 4, high * 0.75],
    });
  }
  bays.push({ w: 0.9, look: plain, out: 1.7 });
  place.wall(a, b, -2.5, high - 0.2, high / 4, bays, sand);
}

/** A block that stands on a wall in the water, its flats over the promenade. */
function quayBlock(place: Place, ring: Point[], heading: number, tall: 1 | -1) {
  const t = place.tower(ring, heading);
  const { w, d } = t;
  const F = 3.4;
  const y0 = 16;
  const top = y0 + 8 * F;
  t.draw((m) => {
    const long: Bay[] = [
      { w: 4.6, look: glass, slab: deck(1.3, [-1.2, 0]) },
      { w: 11, look: bands },
      { w: 3.4, look: open, slab: deck(1.6, [0, 0]) },
      { w: d - 23, look: bands },
      { w: 4, look: glass },
    ];
    t.walls(
      {
        front: [
          { w: 5.4, look: open, slab: deck(1.4, [-1.3, 0]) },
          { w: w - 10.8, look: bands, out: 0.6 },
          { w: 5.4, look: open, slab: deck(1.4, [0, -1.3]) },
        ],
        right: long,
        back: [
          { w: 4, look: glass },
          { w: w - 8, look: plain, out: 0.7 },
          { w: 4, look: glass },
        ],
        left: [...long]
          .reverse()
          .map(
            (bay): Bay =>
              bay.slab?.free?.[0]
                ? { ...bay, slab: { ...bay.slab, free: [0, -1.2] } }
                : bay,
          ),
      },
      y0 - 0.2,
      top,
      F,
      sand,
    );
    // Top floor set back under a wide roof with a sloping underside.
    m.solid(
      boxOf(-w / 2 + 2, w / 2 - 2, -d / 2 + 8, d / 2 - 3),
      top - 0.9,
      top + 3.4,
      facade("#5f7074", "#2a6570", {
        pane: 1.5,
        storey: 4.2,
        band: 0.06,
        pier: 0.05,
        depth: 0.1,
      }),
      lid,
    );
    const inner = boxOf(-w / 2 + 2, w / 2 - 2, -d / 2 + 8, d / 2 - 3);
    const outer = boxOf(-w / 2 - 1.4, w / 2 + 1.4, -d / 2 + 6, d / 2 + 2.2);
    m.tower(
      [
        { y: top + 2.6, p: inner },
        { y: top + 3.9, p: outer },
        { y: top + 4.7, p: outer },
      ],
      sand,
      lid,
    );
    m.solid(
      boxOf(-w / 2 + 4, w / 2 - 4, -d / 2 - 0.7, -d / 2 + 9),
      top - 1,
      top + 8,
      sand,
      lid,
    );
    // The blank skirt below the flats, narrower underneath.
    const skirt = boxOf(-w / 2 - 0.4, w / 2 + 0.4, -d / 2, d / 2 + 0.9);
    const foot = boxOf(-w / 2 + 3, w / 2 - 3, -d / 2, d / 2 - 3.6);
    m.tower(
      [
        { y: 9.8, p: foot },
        { y: 11.8, p: skirt },
        { y: y0 - 0.2, p: skirt },
        { y: y0 - 0.2, p: boxOf(-w / 2, w / 2, -d / 2, d / 2) },
      ],
      sand,
      null,
    );
    m.tower(
      [
        { y: 9.8, p: foot },
        { y: 9.81, p: boxOf(-0.2, 0.2, -d / 2, -d / 2 + 0.4) },
      ],
      paint("#b3a792"),
      null,
    );
    // Its wall in the water, leaning inwards towards the top, and columns.
    m.tower(
      [
        { y: -4, p: boxOf(-6.6, 6.6, d / 2 - 11, d / 2 - 1.4) },
        { y: 10, p: boxOf(-7.6, 7.6, d / 2 - 11.6, d / 2 - 2.6) },
      ],
      sand,
      null,
    );
    for (const z of [d / 2 - 29, d / 2 - 38])
      for (const x of [-7, 7]) m.box([x, -2, z], [1.2, 12.2, 1.2], sand);
    m.solid(
      boxOf(-w / 2 + 1, w / 2 - 1, -d / 2, d / 2 - 42),
      -2.5,
      10,
      facade(SAND, "#2f4c50", {
        pane: 4.2,
        storey: 4.6,
        band: 0.26,
        pier: 0.24,
        depth: 0.7,
      }),
      lid,
    );
    // Outside stairs from the promenade.
    m.fine = true;
    for (let i = 0; i < 18; i++)
      m.box(
        [tall * (w / 2 - 5.2), i * 0.55 - 0.2, d / 2 - 24 - i * 0.5],
        [2.4, 0.4, 0.6],
        sand,
      );
    m.box([0, top + 4.6, d / 2 + 1.9], [w + 2, 1, 0.08], metal("#aeb6b8"));
    m.fine = false;
  });
  t.sign("EMAAR", 1.9, 0, 0, 13.7, 1.15, "#3a3c3e", false);
}

/** The way in under the northern corner of Marina Quays West, through the gate. */
const GATE: Drive = {
  // biome-ignore format: a line of places
  floor: [[-307.2, 169.9], [-329.9, 145.2], [-326.4, 141.4], [-325.8, 141.1], [-325, 141.3], [-312.9, 152.1], [-301.4, 164.6]],
  // biome-ignore format: a line of places
  roof: [[-307.2, 169.9], [-301.4, 164.6], [-304.6, 161.2], [-325.7, 142.3], [-329.1, 146.1]],
  // biome-ignore format: lines of places
  walls: [[[-304.4, 161.5], [-301.4, 164.6], [-307.2, 169.9], [-329.1, 146.1]]],
  // biome-ignore format: a line of places
  lamps: [[-320.5, 149.7], [-315.9, 154.7], [-311.2, 159.7], [-306.6, 164.8]],
};
/** Height of its ceiling. */
const HEAD = 4.65;

/** Marina Quays West, 140 m. */
function quayTower(place: Place) {
  const t = place.tower(PLANS.quayWest, 132);
  const { w, d } = t;
  const F = 3.4;
  const base = 9.6;
  const top = base + 35 * F;
  const low = base + 31 * F;
  const x0 = -w / 2 + 8.4;
  t.draw((m) => {
    const wide = w / 2 - x0;
    const mid = (w / 2 + x0) / 2;
    side(
      t,
      0,
      mid,
      wide,
      [
        { w: 0.9, look: plain },
        { w: wide - 9.5, look: bands },
        { w: 1.7, look: plain, out: 0.4 },
        { w: 3.6, look: bands },
        { w: 3.3, look: open, slab: { ...deck(1.3, [0, -1.3]), rail: RAIL } },
      ],
      base - 0.3,
      top,
      F,
    );
    side(
      t,
      1,
      0,
      d,
      [
        { w: 3.4, look: open, slab: deck(1.3, [-1.3, 0]) },
        { w: 12, look: bands },
        { w: 1.8, look: plain, out: 0.4 },
        { w: d - 22.6, look: bands },
        { w: 1.8, look: plain, out: 0.4 },
        { w: 3.6, look: open, slab: deck(1.3, [0, -1.3]) },
      ],
      base - 0.3,
      top,
      F,
    );
    side(
      t,
      2,
      -mid,
      wide,
      [
        { w: 3.6, look: open, slab: deck(1.3, [-1.3, 0]) },
        { w: wide - 8, look: bands },
        { w: 1.6, look: plain, out: 0.4 },
        { w: 2.8, look: bands },
      ],
      base - 0.3,
      top,
      F,
    );
    m.solid(
      boxOf(x0, w / 2 - 0.1, -d / 2 + 0.1, d / 2 - 0.1),
      low - 4,
      top - 0.4,
      facade(SAND, "#2b6a70", {
        pane: 5,
        storey: F,
        band: 0.3,
        pier: 0.2,
        depth: 0.12,
      }),
      lid,
    );
    // Blank fascia with a row of small dark holes under a thin wide roof.
    m.solid(
      boxOf(x0 - 0.2, w / 2 + 0.3, -d / 2 - 0.3, d / 2 + 0.3),
      top - 0.3,
      top + 5.8,
      facade(SAND, "#4a463e", {
        pane: 2.2,
        storey: 6.1,
        band: 0.72,
        pier: 0.72,
        depth: 0.4,
      }),
      lid,
    );
    m.solid(
      boxOf(x0 + 1.6, w / 2 - 1.4, -d / 2 + 1.4, d / 2 - 1.4),
      top + 5,
      top + 8.4,
      facade("#5a5f60", "#2b4a50", {
        pane: 2,
        storey: 3.4,
        band: 0.1,
        pier: 0.08,
        depth: 0.2,
      }),
      lid,
    );
    m.solid(
      boxOf(x0 - 0.6, w / 2 + 1.4, -d / 2 - 1.4, d / 2 + 1.4),
      top + 8.4,
      top + 9.1,
      paint("#6b665c"),
      lid,
    );
    // The glass wing with open corners, four floors lower.
    m.solid(
      boxOf(x0 - 1.6, x0 + 0.2, -d / 2 + 2, d / 2 - 1.6),
      base,
      low + 4,
      paint("#5b5d5d"),
      lid,
    );
    m.solid(
      boxOf(-w / 2 + 1.3, x0 - 1.6, -d / 2 + 1, d / 2 - 1),
      base - 0.3,
      low,
      facade("#5f7074", "#2a6570", {
        pane: 1.5,
        storey: F,
        band: 0.14,
        pier: 0.06,
        depth: 0.1,
      }),
      lid,
    );
    m.fine = true;
    const floors = Array.from({ length: 30 }, (_, i) => base + (i + 1) * F);
    decks(
      m,
      [
        [-w / 2 + 1.3, d / 2 - 9],
        [-w / 2, d / 2 - 9],
        [-w / 2, d / 2 + 0.3],
        [x0 - 1.8, d / 2 + 0.3],
        [x0 - 1.8, d / 2 - 1],
      ],
      floors,
      deck(0),
    );
    decks(
      m,
      [
        [x0 - 1.8, -d / 2 + 1],
        [x0 - 1.8, -d / 2 - 0.3],
        [-w / 2, -d / 2 - 0.3],
        [-w / 2, -d / 2 + 9],
        [-w / 2 + 1.3, -d / 2 + 9],
      ],
      floors,
      deck(0),
    );
    m.fine = false;
    // The plan of the Marina as this tower sees it, from its own middle.
    const own = ([x, z]: Point): Point => {
      const [u, v] = [x + 321.05, z - 164.65];
      const [c, s] = [Math.cos(t.turn), Math.sin(t.turn)];
      return [u * c - v * s, u * s + v * c];
    };
    const gate = moved(GATE, own);
    pierced(
      m,
      boxOf(-w / 2, w / 2 + 0.2, -d / 2 - 0.2, d / 2 + 0.2),
      [-2.5, HEAD, base],
      [
        facade(SAND, "#3a4243", {
          pane: 4.4,
          storey: 4.8,
          band: 0.22,
          pier: 0.16,
          depth: 0.5,
        }),
        lid,
      ],
      [gate],
    );
    passage(m, gate, HEAD, [sand, paint("#8f8677", 0.1)]);
  });
}

const frosted = finned("#b9cbc8", "#8ba6a5", 6, 0.75);

/** A curved screen of frosted glass slats over a gate. */
function screen(
  place: Place,
  a: Point,
  b: Point,
  y0: number,
  y1: number,
  swell: number,
) {
  const [p, q] = place.ring([a, b]);
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const n: Point = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
  place.m.sheet(
    8,
    1,
    (u, v): Vec => {
      const o = swell * Math.sin(u * Math.PI) + 0.3 * v;
      return [
        p[0] + (q[0] - p[0]) * u + n[0] * o,
        y0 + (y1 - y0) * v,
        p[1] + (q[1] - p[1]) * u + n[1] * o,
      ];
    },
    frosted,
    [l, y1 - y0],
  );
}

export function marinaQuays(place: Place) {
  const P = PLANS;
  sahabHigh(place);
  sahabLow(place);
  // Flats and shops of Al Sahab along the canal, stairs with palms between.
  place.solid(
    P.sahabBase,
    0,
    11,
    facade(SAND, "#3d5c60", {
      pane: 3.4,
      storey: 3.7,
      band: 0.34,
      pier: 0.3,
      depth: 0.5,
    }),
    lid,
  );
  place.rim(P.sahabBase, 10.6, 11.6, 0.4, sand);
  frames(
    place,
    [
      [-465.8, 293],
      [-426.2, 282.4],
      [-428.8, 272.6],
      [-463.3, 281.8],
    ],
    165,
    14.6,
    5,
  );
  frames(place, P.sahabRow, 147, 14.6, 6);
  place.solid(
    P.sahabPool,
    0,
    10.4,
    facade("#7d8a8a", "#2f4c50", {
      pane: 2.4,
      storey: 5,
      band: 0.1,
      pier: 0.08,
      depth: 0.5,
    }),
    lid,
  );
  screen(place, [-428, 283], [-389, 272], 6.4, 10.8, -4);
  quayTower(place);
  quayBlock(place, P.quayNorth, 94, 1);
  quayBlock(place, P.quayEast, 114, -1);
  // Rows between them: three-storey frames to the street, four to the water.
  frames(place, P.quayRow, 295, 15.4, 5);
  const row = facingOut(P.quayRow);
  const [a, b] = longest(row, 115);
  place.wall(
    a,
    b,
    -2.5,
    15.2,
    3.85,
    Array.from(
      { length: 11 },
      (_, i): Bay =>
        i % 2
          ? { w: 2.8, look: glass, slab: deck(1.4) }
          : { w: 0.5, look: plain, out: 1.6 },
    ),
    sand,
  );
  frames(place, P.quayRow2, 133, 15.4, 5);
  const [c, e] = longest(row, 204);
  place.sign(c, e, 4.9, 11.9, "EMAAR", 1.9, "#33302c", false);
  place.sign(c, e, 4.9, 8, "MARINA QUAYS", 1, "#6b5f50", false);
  screen(place, [-320, 124], [-342, 152], 5.6, 13.4, 5);
  // Under the screen: a porch on square posts; brown louvres in the base.
  const m = place.m;
  const [[px, pz]] = place.ring([[-334, 139]]);
  const [co, si] = [Math.cos(0.72), Math.sin(0.72)];
  m.box([px + 0.45 * co, 4.65, pz - 0.45 * si], [15.9, 0.95, 8], sand, 0.72);
  // Two of them stand on the far side of the drive.
  for (const [dx, dz] of [
    [-6, -3],
    [7.2, -3],
    [-6, 3],
    [7.2, 3],
  ]) {
    m.box(
      [px + dx * co + dz * si, -1, pz - dx * si + dz * co],
      [1.3, 5.7, 1.3],
      sand,
      0.72,
    );
  }
  const west = facingOut(P.quayWest);
  const [w0, w1] = longest(west, 312);
  // The gate takes the first metres of it.
  const from = 5.8 / Math.hypot(w1[0] - w0[0], w1[1] - w0[1]);
  place.wall(
    [w0[0] + (w1[0] - w0[0]) * from, w0[1] + (w1[1] - w0[1]) * from],
    w1,
    0,
    8.4,
    4.4,
    [
      { w: 3, look: shopGlass },
      { w: 1, look: plain, out: 0.4 },
      { w: 8, look: () => louvres("#6d5f50", 4, 0.16) },
      { w: 1, look: plain, out: 0.4 },
      { w: 8, look: () => louvres("#6d5f50", 4, 0.16) },
    ],
    sand,
    0.45,
  );
  const shops = facingOut(P.quayRow2);
  const [g, h] = longest(shops, 133);
  place.sign(g, h, 9, 4.4, "W MART SUPERMARKET", 0.7, "#4b2f63", true, 1.9);
}
