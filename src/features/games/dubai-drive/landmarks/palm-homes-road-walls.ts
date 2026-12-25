// Walls of the underpass and the tunnel of Palm Jumeirah's trunk road, laid before the
// plain walls of the map: a mosaic from dark blue at the foot to pale blue above, with
// cream panels, floodlights and a concrete barrier; white tiles with two waves on the
// way into the tunnel. After street pictures of 26 February 2023.
import * as THREE from "three";
import { hash } from "../hash";
import {
  type Finish,
  lamp,
  louvres,
  Model,
  metal,
  paint,
  tile,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { walkSkin } from "./marina-walk-skin";
import { Skins } from "./palm-homes-kit";
import { type Cutting, TUNNEL, UNDERPASS } from "./palm-homes-road-data";
import { Street } from "./street-kit";
import { letters, shape } from "./street-signs";

const ALONG = -0.6955;
const CREAM = paint("#e4d6bd", 0.08);
const JOINT = paint("#8d8372");
const BARRIER = paint("#d6cfc0", 0.08);
const LEDGE = paint("#2f3234", 0.1);
const FLOOD = metal("#2b2e30", 0.1);
/** From pale at the top to dark at the foot. */
const BLUES = [
  ...["#c4e0e4", "#b3d6de", "#a2cbd8", "#8bbad0", "#6fa3c2"],
  ...["#5288b0", "#376a9b", "#23507f", "#173a62"],
].map((hex) => tile(hex, 0.45));
const TILES = tile("#e6e2d8", 0.32);
const SKY = tile("#8fc6d8", 0.32);
const NAVY = tile("#1f4a74", 0.32);
const VENT = louvres("#d3cec2", 1.2, 0.09);
const [WARM, COLD] = [lamp("#ff9d3f", 1), lamp("#fff1da", 1)];

/** Top of the wall over the ground, height of the panels, room under a cover. */
const [TOP, PANEL, ROOM] = [1.05, 2.15, 5.15];
/** Height of the barrier before the mosaic. */
const GUARD = 0.85;

/** A wall as seen by the drivers: from left to right, with the way to its foot. */
class Wall {
  readonly long: number;
  private at: number[] = [];
  private line: { u: number; z: number; foot: number }[];

  constructor({ side, edge }: Cutting, from: number, to: number) {
    const all = edge.map(([u, z, h]) => ({
      u: u / 10,
      z: z / 10,
      foot: h / 10,
    }));
    const cut = (u: number) => {
      const i = Math.max(
        all.findIndex((p) => p.u >= u),
        1,
      );
      const [a, b] = [all[i - 1], all[i]];
      const f = Math.min(Math.max((u - a.u) / (b.u - a.u), 0), 1);
      return {
        u,
        z: a.z + (b.z - a.z) * f,
        foot: a.foot + (b.foot - a.foot) * f,
      };
    };
    this.line = [
      cut(from),
      ...all.filter((p) => p.u > from && p.u < to),
      cut(to),
    ];
    // The wall across the road is looked at from the other side.
    if (side > 0) this.line.reverse();
    let long = 0;
    this.line.forEach((p, i) => {
      if (i) long += Math.abs(p.u - this.line[i - 1].u);
      this.at.push(long);
    });
    this.long = long;
  }

  /** Place `a` metres along the wall, `out` metres before it, and the road there. */
  spot(a: number, out: number) {
    let i = this.at.findIndex((v) => v >= a - 1e-6);
    i = Math.min(Math.max(i, 1), this.line.length - 1);
    const [p, q] = [this.line[i - 1], this.line[i]];
    const f = Math.min(
      Math.max((a - this.at[i - 1]) / (this.at[i] - this.at[i - 1] || 1), 0),
      1,
    );
    const way = Math.sign(q.u - p.u);
    return {
      u: p.u + (q.u - p.u) * f,
      z: p.z + (q.z - p.z) * f + out * way,
      foot: p.foot + (q.foot - p.foot) * f + 0.05,
    };
  }

  /** Bends of the wall. */
  get bends() {
    return this.at;
  }
}

/** Two borders of a band along a wall, as heights over the road or the ground. */
type Edge = (a: number, foot: number) => number;

/** A band between two heights, broken wherever the wall bends. */
function band(
  s: Skins,
  w: Wall,
  finish: Finish,
  a0: number,
  a1: number,
  low: Edge,
  high: Edge,
  out: number,
) {
  const stops = [
    a0,
    ...w.bends.filter((v) => v > a0 + 0.01 && v < a1 - 0.01),
    a1,
  ];
  for (let i = 1; i < stops.length; i++) {
    const [p, q] = [w.spot(stops[i - 1], out), w.spot(stops[i], out)];
    const [y0, y1] = [low(stops[i - 1], p.foot), low(stops[i], q.foot)];
    const [y2, y3] = [high(stops[i], q.foot), high(stops[i - 1], p.foot)];
    if (y2 - y1 < 0.02 && y3 - y0 < 0.02) continue;
    s.face(
      finish,
      ...([
        [p.u, y0, p.z],
        [q.u, y1, q.z],
        [q.u, y2, q.z],
        [p.u, y3, p.z],
      ] as [number, number, number][]),
    );
  }
}

const isCovered = ({ covered }: Cutting, u: number) =>
  covered.some(([a, b]) => u > a && u < b);

/** Top of a wall with its back, for open stretches. */
function coping(s: Skins, w: Wall, a: number, b: number) {
  const [p, q] = [w.spot(a, 0.05), w.spot(b, 0.05)];
  const [r, t] = [w.spot(b, -0.3), w.spot(a, -0.3)];
  s.face(
    CREAM,
    [p.u, TOP, p.z],
    [q.u, TOP, q.z],
    [r.u, TOP, r.z],
    [t.u, TOP, t.z],
  );
  s.face(
    CREAM,
    [r.u, -0.1, r.z],
    [t.u, -0.1, t.z],
    [t.u, TOP, t.z],
    [r.u, TOP, r.z],
  );
}

/** Cream panels of the parapet, and a barrier with a sloping foot before the wall. */
function frame(s: Skins, w: Wall, one: Cutting) {
  for (let a = 0; a < w.long - 0.01; a += 6) {
    const b = Math.min(a + 6, w.long);
    const under = isCovered(one, w.spot((a + b) / 2, 0).u);
    const top: Edge = (_, foot) => (under ? Math.min(foot + ROOM, TOP) : TOP);
    band(
      s,
      w,
      CREAM,
      a,
      b,
      (_, foot) => Math.max(foot, TOP - PANEL - 0.7),
      top,
      0.03,
    );
    if (!under) coping(s, w, a, b);
  }
  for (const [o0, y0, o1, y1] of [
    [0.5, 0, 0.44, 0.12],
    [0.44, 0.12, 0.26, 0.36],
    [0.26, 0.36, 0.2, GUARD],
    [0.2, GUARD, 0.03, GUARD],
  ])
    for (let i = 1; i < w.bends.length; i++) {
      const [a, b] = [w.bends[i - 1], w.bends[i]];
      const [p, q, r, t] = [
        w.spot(a, o0),
        w.spot(b, o0),
        w.spot(b, o1),
        w.spot(a, o1),
      ];
      s.face(
        BARRIER,
        ...[p, q].map((k): Vec => [k.u, k.foot + y0, k.z]),
        ...[r, t].map((k): Vec => [k.u, k.foot + y1, k.z]),
      );
    }
}

/**
 * Tiles of 90 by 45 cm in level courses, darkest at the foot; the dark ones climb
 * towards the middle of the underpass. From afar larger fields stand for them.
 */
function mosaic(s: Skins, w: Wall, one: Cutting, coarse: boolean) {
  const [W, H] = coarse ? [6, 0.9] : [0.9, 0.45];
  const n = Math.max(Math.round(w.long / W), 1);
  const wide = w.long / n;
  for (let y = -6; y < TOP - PANEL; y += H) {
    const low: Edge = (_, foot) => Math.max(y, foot + GUARD - 0.03);
    const high: Edge = (a, foot) =>
      Math.max(Math.min(y + H, TOP - PANEL), low(a, foot));
    let from = 0;
    let last = -1;
    for (let i = 0; i <= n; i++) {
      let tone = -1;
      const { u, foot } = w.spot(Math.min(i + 0.5, n) * wide, 0);
      const up = y + H - foot - GUARD;
      if (i < n && up > 0) {
        const middle = Math.max(1 - Math.abs(u - 967) / 125, 0);
        const luck = coarse
          ? 0.5
          : hash(i * 1.7 + one.side, y * 7.3 + u * 0.01);
        const deep =
          (0.2 + 2.8 * middle - up) / 2.1 + 0.42 + (luck - 0.5) * 0.55;
        tone = Math.round(Math.min(Math.max(deep, 0), 1) * 8);
      }
      if (tone === last) continue;
      if (last >= 0)
        band(
          s,
          w,
          BLUES[last],
          from * wide,
          i * wide,
          low,
          high,
          coarse ? 0.036 : 0.05,
        );
      [from, last] = [i, tone];
    }
  }
}

/** Ledge over the mosaic with floodlights every eight metres. */
function lights(m: Model, w: Wall, one: Cutting) {
  const s = new Skins();
  const deep = (a: number) => TOP - PANEL - w.spot(a, 0).foot > GUARD + 0.5;
  for (let a = 0; a < w.long; a += 2) {
    const b = Math.min(a + 2, w.long);
    if (!deep(a) || !deep(b)) continue;
    band(
      s,
      w,
      LEDGE,
      a,
      b,
      () => TOP - PANEL - 0.06,
      () => TOP - PANEL + 0.06,
      0.09,
    );
    if (Math.round(a / 2) % 4 !== 1 || isCovered(one, w.spot(a, 0).u)) continue;
    const { u, z } = w.spot(a + 1, 0.3);
    m.box([u, TOP - PANEL - 0.3, z], [1.3, 0.24, 0.4], FLOOD, 0, 0);
    m.box([u, TOP - PANEL - 0.32, z], [1.1, 0.02, 0.3], COLD, 0, 0);
  }
  s.into(m);
}

function underpass(from: number, to: number) {
  return () => {
    const [outer, inner] = [new Model(), new Model()];
    const [far, fine] = [new Skins(), new Skins()];
    // Counted along the road from the middle of the piece.
    const inside = (m: Model, build: () => void) =>
      m.at(0, 0, 0, ALONG, () => m.at(-(from + to) / 2, 0, 0, 0, build));
    for (const one of UNDERPASS) {
      const w = new Wall(one, from, to);
      frame(far, w, one);
      mosaic(far, w, one, true);
      mosaic(fine, w, one, false);
      for (let a = 6; a < w.long; a += 6)
        if (!isCovered(one, w.spot(a, 0).u))
          band(
            fine,
            w,
            JOINT,
            a,
            a + 0.03,
            (_, foot) => Math.max(foot, TOP - PANEL),
            () => TOP,
            0.044,
          );
      inside(inner, () => lights(inner, w, one));
    }
    inside(outer, () => far.into(outer));
    inside(inner, () => fine.into(inner));
    const group = new THREE.Group();
    group.add(outer.build(), inner.fineOnly(190));
    return group;
  };
}

/** The dark wave and the pale one behind it, heights over the road. */
const waves = (u: number) => {
  const swell = 0.62 + 0.2 * Math.sin(u * 0.031);
  const crest =
    1.75 + swell * Math.sin(u * 0.21) + 0.22 * Math.sin(u * 0.083 + 1);
  const thick = 1.05 + 0.3 * Math.sin(u * 0.21 + 1.9);
  const back = 1.95 + (swell + 0.12) * Math.sin(u * 0.21 + 0.85) + 0.15;
  return { crest, foot: crest - thick, back, under: back - 1.9 };
};

function tunnel(from: number, to: number) {
  return () => {
    const m = new Street(190);
    const s = new Skins();
    const inside = (build: () => void) =>
      m.at(0, 0, 0, ALONG, () => m.at(-(from + to) / 2, 0, 0, 0, build));
    for (const one of TUNNEL) {
      const w = new Wall(one, from, to);
      const n = Math.max(Math.round(w.long / 1.5), 1);
      for (let i = 0; i < n; i++) {
        const [a, b] = [(i * w.long) / n, ((i + 1) * w.long) / n];
        const under = isCovered(one, w.spot((a + b) / 2, 0).u);
        const lid = (foot: number) =>
          under ? foot + ROOM : Math.max(TOP - 0.9, foot);
        const line =
          (key: "crest" | "foot" | "back" | "under"): Edge =>
          (at, foot) =>
            Math.min(
              foot + Math.max(waves(w.spot(at, 0).u)[key], 0.16),
              lid(foot),
            );
        band(
          s,
          w,
          TILES,
          a,
          b,
          (_, foot) => foot,
          (_, foot) => lid(foot),
          0.035,
        );
        band(s, w, SKY, a, b, line("under"), line("back"), 0.049);
        band(s, w, NAVY, a, b, line("foot"), line("crest"), 0.063);
        if (under) continue;
        band(
          s,
          w,
          CREAM,
          a,
          b,
          (_, foot) => Math.max(foot, TOP - 0.9),
          () => TOP,
          0.05,
        );
        coping(s, w, a, b);
      }
      inside(() => {
        for (let a = 0.5; a < w.long; a += 1) {
          const { u, foot } = w.spot(a, 0);
          // Orange lamps close to each other at the mouth, white ones further in.
          const mouth = u > -28;
          if (!isCovered(one, u) || (!mouth && Math.round(a) % 5)) continue;
          for (const out of mouth ? [0.8, 1.5] : [1.1]) {
            const { u: x, z } = w.spot(a, out);
            const wide = mouth ? 0.5 : 1.5;
            m.box(
              [x, foot + ROOM - 0.13, z],
              [wide, 0.08, 0.16],
              mouth ? WARM : COLD,
            );
          }
        }
        if (one.side < 0 && from < 12 && to > 30)
          // Doors and vents of the plant room beside the mouth.
          for (const [u, wide, high] of [
            [43, 1.5, 2.6],
            [48, 2.2, 2.9],
            [51.5, 1.1, 2.4],
          ]) {
            const a = u - from;
            const { foot, z } = w.spot(a, 0.09);
            m.box([u, foot + 0.1, z], [wide, high, 0.1], VENT);
          }
      });
    }
    inside(() => {
      s.into(m);
      if (from < 2 && to > 2) portal(m);
    });
    return m.build(walkSkin());
  };
}

/** Over the mouth towards Atlantis: name of the tunnel, signals and the speed. */
function portal(m: Model) {
  const [u, z0, z1] = [1.95, -12.4, -0.5];
  const mid = (z0 + z1) / 2;
  m.box([u + 0.16, -1.1, mid], [0.16, 2.6, z1 - z0], CREAM);
  m.box([u + 0.16, -1.1, 13.6], [0.16, 2.3, 12], CREAM);
  m.at(u + 0.24, 0, mid, Math.PI / 2, () => {
    m.box([-0.2, 0.62, 0.02], [2, 1.35, 0.05], paint("#1c4c8f", 0.2));
    for (const [i, t] of [
      "نفق جزيرة النخلة",
      "Palm Jumeirah",
      "Tunnel",
    ].entries())
      letters(m, t, [-0.2, 1.68 - i * 0.36, 0.05], 0, {
        ...{ high: 0.2, color: "#f4f3ee", font: "bold", layer: 1 },
      });
    for (const x of [-3.6, 0, 3.6]) {
      m.box([x, -0.35, 0.1], [0.95, 0.34, 0.2], paint("#1a1c1d", 0.2));
      m.box([x - 0.3, -0.28, 0.21], [0.2, 0.2, 0.03], lamp("#35e08a", 1));
    }
    for (const x of [-1.9, 1.9]) {
      shape(m, "disc", [x, -0.18, 0.02], 0, { size: 0.62, color: "#c8202b" });
      shape(m, "disc", [x, -0.18, 0.021], 0, {
        size: 0.48,
        color: "#f4f3ee",
        layer: 1,
      });
      letters(m, "50", [x, -0.18, 0.022], 0, {
        ...{ high: 0.2, color: "#17181a", font: "bold", layer: 2 },
      });
    }
  });
}

/** World place of a point on the middle of the road. */
const place = (u: number): Point => [
  -15000 - 270 + u * 0.76772 - 22 * 0.64078,
  6900 + 950 + u * 0.64078 + 22 * 0.76772,
];

/** The walls in pieces of about 75 m, each round its own middle. */
export const underpasses = [815, 891, 967, 1043].map((from) => ({
  name: `Underpass of Palm Jumeirah Road, ${from} m`,
  at: place(from + 38),
  build: underpass(from, from + 76),
}));
export const tunnels = [-120, -40, 40].map((from) => ({
  name: `Tunnel of Palm Jumeirah Road, ${from} m`,
  at: place((from + Math.min(from + 80, 114)) / 2),
  build: tunnel(from, Math.min(from + 80, 114)),
}));
