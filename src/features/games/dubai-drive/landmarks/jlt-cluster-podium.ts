// The shop floors around the towers of Jumeirah Lakes Towers: walls with shops
// at the height of the deck, a terrace on top, and what stands on it.
import type { Deck } from "../decks";
import {
  facade,
  grow,
  leaf,
  type Model,
  metal,
  oval,
  paint,
  stone,
  tile,
} from "./coat";
import type { Board } from "./jlt-shops";
import { podiumFront } from "./jlt-shops";
import type { Point } from "./kit";

const ROOF = stone("#d9cdb8");
const COPING = paint("#e6e1d6", 0.08);
const WATER = tile("#2f86b5");
const DEEP_WATER = tile("#1b2f45");
const TIMBER = paint("#8a6242");
const SHADE = paint("#f1eee6", 0.15);
const STEEL = metal("#9aa0a4");

type Roof =
  "pool" | "dark" | "tiles" | "gazebo" | "tan" | "terracotta" | "bare";
/**
 * What is on the terraces, by eye from pictures of 2021 to 2025: on the wing
 * left or right of the tower by the lake, and behind the towers at the sides.
 */
const TERRACES: Record<
  string,
  { left?: Roof; right?: Roof; west?: Roof; east?: Roof }
> = {
  A: { right: "dark" },
  B: { right: "pool" },
  C: { east: "terracotta" },
  D: { right: "pool", east: "pool" },
  E: { east: "pool" },
  G: { east: "terracotta" },
  K: { left: "pool", right: "tiles" },
  L: { right: "terracotta" },
  O: { left: "tan", right: "tan" },
  P: { right: "pool" },
  Q: { right: "gazebo" },
  R: { right: "pool" },
  T: { east: "terracotta" },
  Y: { right: "pool" },
};

/** Heights read off photographs of December 2026, by deck and place. */
const MEASURED: Record<string, number> = { A1: 5.6, A2: 6.7 };
/** Tenants on the same photographs, by deck and the corner their wall starts at. */
const TENANTS: Record<string, (string | number)[]> = {
  "J 39.5 -75.3": ["", 0, "سبينس", 3, "Spinneys", 3],
};

const points = (flat: readonly number[]) => {
  const out: Point[] = [];
  for (let i = 0; i < flat.length; i += 2) out.push([flat[i], flat[i + 1]]);
  return out;
};

const inside = (ring: Point[], x: number, z: number) => {
  let hit = false;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + ring.length - 1) % ring.length];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax)
      hit = !hit;
  });
  return hit;
};

/** Whether a rectangle around x, z lies on the terrace. */
const fits = (ring: Point[], x: number, z: number, w: number, d: number) =>
  [-1, 0, 1].every((a) =>
    [-1, 0, 1].every((b) => inside(ring, x + (a * w) / 2, z + (b * d) / 2)),
  );

function parasol(m: Model, x: number, y: number, z: number, hex: string) {
  m.bar(
    [
      [x, y, z],
      [x, y + 2.5, z],
    ],
    0.04,
    STEEL,
    5,
  );
  m.tower(
    [
      { y: y + 2.2, p: oval(1.5, 1.5, 8).map(([a, b]) => [a + x, b + z]) },
      { y: y + 2.75, p: oval(0.05, 0.05, 8).map(([a, b]) => [a + x, b + z]) },
    ],
    paint(hex, 0.1),
    null,
  );
}

function furnish(
  m: Model,
  ring: Point[],
  kind: Roof,
  x: number,
  z: number,
  y: number,
) {
  if (kind === "pool" || kind === "dark") {
    const [w, d] = [6, 17].map((v) => v);
    if (!fits(ring, x, z, w + 2, d + 2)) return;
    const pool = (e: number): Point[] => [
      [x - w / 2 - e, z - d / 2 - e],
      [x + w / 2 + e, z - d / 2 - e],
      [x + w / 2 + e, z + d / 2 + e],
      [x - w / 2 - e, z + d / 2 + e],
    ];
    m.plate({ y: y + 0.03, p: pool(1.4) }, stone("#c48f73"));
    m.solid(pool(0.25), y, y + 0.14, COPING, COPING);
    m.plate({ y: y + 0.16, p: pool(0) }, kind === "pool" ? WATER : DEEP_WATER);
    m.fine = true;
    for (let i = -3; i <= 3; i++) {
      const u = x - w / 2 - 1.9;
      if (!fits(ring, u, z + i * 2.4, 1.2, 0.8)) continue;
      m.box([u, y + 0.1, z + i * 2.4], [1.9, 0.28, 0.65], SHADE);
      if (i % 2)
        parasol(
          m,
          u,
          y,
          z + i * 2.4 + 1.1,
          kind === "dark" ? "#2f56a4" : "#f1eee6",
        );
    }
    m.fine = false;
  } else if (kind === "gazebo") {
    if (!fits(ring, x, z, 9, 9)) return;
    const eight = (r: number) =>
      oval(r, r, 8, Math.PI / 8).map(([a, b]): Point => [a + x, b + z]);
    for (const [a, b] of eight(3.4))
      m.box([a, y, b], [0.25, 2.9, 0.25], TIMBER);
    m.tower(
      [
        { y: y + 2.9, p: eight(4.2) },
        { y: y + 4.6, p: eight(0.5) },
      ],
      paint("#c98d7d"),
      TIMBER,
    );
  } else if (kind === "tiles") {
    for (let i = -3; i < 3; i++)
      for (let k = -7; k < 7; k++)
        if (
          (i + k) % 2 &&
          fits(ring, x + i * 1.6 + 0.8, z + k * 1.6 + 0.8, 1.5, 1.5)
        )
          m.box(
            [x + i * 1.6 + 0.8, y - 0.04, z + k * 1.6 + 0.8],
            [1.6, 0.07, 1.6],
            paint("#8a4a42"),
          );
  }
}

export function podiums(m: Model, deck: Deck): Board[] {
  const boards: Board[] = [];
  const own = TERRACES[deck.name] ?? {};
  for (const { at, high: guessed, ring: flat } of deck.podiums) {
    const high = MEASURED[`${deck.name}${at}`] ?? guessed;
    const ring = points(flat);
    const base = deck.look.base[at];
    const wall = stone(base);
    const top = high - 0.85;
    // Tall ones have a row of windows over the shops.
    const upper =
      high > 7.9
        ? facade(base, "#5d6f78", {
            pane: 2.6,
            storey: 2.4,
            band: 0.45,
            pier: 0.3,
          })
        : wall;
    m.tower(
      [
        { y: -0.1, p: ring },
        { y: 5.8, p: ring },
      ],
      wall,
      null,
    );
    m.tower(
      [
        { y: 5.8, p: ring },
        { y: high, p: ring },
      ],
      high > 7.9 ? upper : wall,
      null,
    );
    const inner = grow(ring, -0.3);
    m.tower(
      [
        { y: high, p: ring },
        { y: high + 0.02, p: inner },
      ],
      COPING,
      null,
    );
    const middle: Point = [
      (Math.min(...ring.map((p) => p[0])) +
        Math.max(...ring.map((p) => p[0]))) /
        2,
      (Math.min(...ring.map((p) => p[1])) +
        Math.max(...ring.map((p) => p[1]))) /
        2,
    ];
    const kinds: [Roof | undefined, number, number][] =
      at === 1
        ? [
            [own.left, -26.5, -66],
            [own.right, 18.5, -72],
          ]
        : [[at ? own.east : own.west, middle[0] + (at ? 12 : -12), -19]];
    const floor = kinds.find(([k]) => k === "terracotta" || k === "tan")?.[0];
    m.plate(
      { y: top, p: inner },
      floor === "terracotta"
        ? stone("#c0714c")
        : floor === "tan"
          ? stone("#d8b98a")
          : ROOF,
    );
    // The parapet as seen from the terrace.
    m.tower(
      [
        { y: top, p: [...inner].reverse() },
        { y: high + 0.02, p: [...inner].reverse() },
      ],
      COPING,
      null,
    );
    for (const [kind, x, z] of kinds) {
      if (!kind) continue;
      if (at !== 1 && kind === "pool") {
        // Small pools behind the towers lie across.
        if (fits(ring, x, z, 13, 6)) {
          m.box([x, top, z], [11.6, 0.14, 5], COPING);
          m.box([x, top + 0.02, z], [11, 0.14, 4.4], WATER);
        }
      } else if (inside(ring, x, z)) furnish(m, inner, kind, x, z, top);
    }
    m.fine = true;
    // Hedges in tubs along the edge of the terraces of the O2 Residence.
    if (deck.name !== "O" || at !== 1) {
      m.fine = false;
      continue;
    }
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 9 || (i + deck.name.charCodeAt(0)) % 3 === 0) return;
      const [tx, tz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (let s = 2.5; s < l - 2; s += 4.2) {
        const [x, z] = [a[0] + tx * s, a[1] + tz * s];
        const n: Point = inside(ring, x - tz * 0.9, z + tx * 0.9)
          ? [-tz, tx]
          : [tz, -tx];
        m.box(
          [x + n[0] * 0.9, top, z + n[1] * 0.9],
          [3, 1.5, 0.8],
          leaf("#51662f"),
          Math.atan2(-tz, tx),
        );
      }
    });
    m.fine = false;
  }
  // The side towers of Cluster H are bare frames: no shops there yet.
  const empty = deck.name === "H";
  for (const {
    wall: [x, z, u, v],
    tenants,
  } of deck.fronts) {
    if (empty && Math.abs(x + u) > 50) continue;
    // Drawn after photographs in jlt-a-front.ts.
    if (deck.name === "A" && x > 30 && z < -25 && v < -25) continue;
    const high = Math.min(
      ...deck.podiums.map((p) => MEASURED[`${deck.name}${p.at}`] ?? p.high),
    );
    const names = TENANTS[`${deck.name} ${x} ${z}`] ?? tenants;
    boards.push(...podiumFront(m, [x, z], [u, v], names, high));
  }
  return boards;
}
