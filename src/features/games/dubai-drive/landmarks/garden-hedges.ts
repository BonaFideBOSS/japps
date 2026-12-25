// Clipped hedges, flat beds, loose ground cover and rows of thin young shrubs.
// Hedges and beds have a plain body of `Model` that stands at any distance; the
// leaves, twigs and stems on it show up close, see garden-sprays.ts.
import * as THREE from "three";
import { stage } from "../layers";
import { seeded } from "../leaf-atlas";
import { grow, leaf, type Model, type Vec } from "./coat";
import type { Sprigs } from "./garden-atlas";
import {
  anyWay,
  blend,
  clamp,
  drift,
  type Sprays,
  shaded,
  type Terrain,
  type Tint,
  upperSide,
} from "./garden-sprays";
import type { Point } from "./kit";

export interface HedgeLook {
  wide: number;
  high: number;
  /** What grows on it, and how large a sprig is. */
  sprig: Sprigs;
  size: number;
  /** Two greens that the top and the sides drift between. */
  tops: [Tint, Tint];
  sides: [Tint, Tint];
  /** Share of the sides, from the ground up, that shows bare twigs. */
  bare: number;
  twigs: Tint;
  /** Sprigs per square metre. */
  dense: number;
  /** How uneven the shears left it, in metres. */
  rough: number;
  /** Metres by which the green top stands out over the sides. */
  over: number;
  /** Height at both ends, against `high`. */
  slope?: [number, number];
  /**
   * Stretches of the top that sun or shears have changed: from and to in metres
   * along the line, their tint, and how much of them is dry twigs.
   */
  patches?: [from: number, to: number, tint: Tint, dry: number][];
  /** Top and sides from afar. */
  body: [string, string];
}

/** The low hedge of the plazas in Jumeirah Lakes Towers, green on brown. */
export const LOW_HEDGE: HedgeLook = {
  wide: 0.66,
  high: 0.46,
  sprig: "dense",
  size: 0.165,
  tops: [
    [0.19, 0.28, 0.088],
    [0.32, 0.42, 0.135],
  ],
  sides: [
    [0.07, 0.1, 0.035],
    [0.13, 0.12, 0.055],
  ],
  bare: 0.95,
  twigs: [0.4, 0.32, 0.25],
  dense: 190,
  rough: 0.035,
  over: 0.07,
  body: ["#4b5932", "#40372b"],
};
/** Dark box hedge as high as a person's chest. */
export const TALL_HEDGE: HedgeLook = {
  wide: 1.15,
  high: 0.95,
  sprig: "oval",
  size: 0.22,
  tops: [
    [0.118, 0.16, 0.036],
    [0.215, 0.258, 0.058],
  ],
  sides: [
    [0.14, 0.18, 0.062],
    [0.27, 0.315, 0.115],
  ],
  bare: 0.22,
  twigs: [0.29, 0.23, 0.155],
  dense: 150,
  rough: 0.03,
  over: 0.015,
  body: ["#4c582a", "#414a26"],
};

/** Points along a line, none further apart than `step`. */
function paced(line: Point[], step: number) {
  const path: Point[] = [];
  for (let i = 1; i < line.length; i++) {
    const [[x0, z0], [x1, z1]] = [line[i - 1], line[i]];
    const n = Math.max(Math.ceil(Math.hypot(x1 - x0, z1 - z0) / step), 1);
    for (let k = i > 1 ? 1 : 0; k <= n; k++)
      path.push([x0 + ((x1 - x0) * k) / n, z0 + ((z1 - z0) * k) / n]);
  }
  return path;
}

/**
 * Half of a cut through a hedge, from its foot to the middle of its top: metres
 * from the middle, height, and which way the surface faces there. The green top
 * is a cushion that stands out over the bare sides.
 */
function section(w: number, high: number, over: number) {
  const lip = Math.min(0.17, high * 0.36);
  const foot = Math.max(w - over, w * 0.6);
  const line: Point[] = [
    [foot, 0],
    [foot, high - lip],
    [w, high - lip * 0.72],
    [w, high - lip * 0.42],
    [w - lip * 0.22, high - lip * 0.12],
    [Math.max(w - lip * 0.75, w * 0.35), high],
    [0, high],
  ];
  let total = 0;
  const lengths = line.slice(1).map(([x, y], i) => {
    const l = Math.hypot(x - line[i][0], y - line[i][1]);
    total += l;
    return l;
  });
  /** Everything at so many metres along the cut. */
  const at = (along: number) => {
    let s = along;
    let k = 0;
    while (k < lengths.length - 1 && s > lengths[k]) s -= lengths[k++];
    const [[x0, y0], [x1, y1]] = [line[k], line[k + 1]];
    const l = lengths[k] || 1;
    return {
      off: x0 + ((x1 - x0) * s) / l,
      y: y0 + ((y1 - y0) * s) / l,
      out: (y1 - y0) / l,
      up: (x0 - x1) / l,
      green: k > 0,
    };
  };
  return { line, total, at };
}

/** A clipped hedge along a line of the plan: its body, and its leaves up close. */
export function hedge(
  m: Model,
  sprays: Sprays,
  line: Point[],
  look: HedgeLook,
  ground: Terrain,
  seed: number,
) {
  const random = seeded(seed * 97 + 13);
  const { wide, high, rough, over, slope = [1, 1] } = look;
  const w = wide / 2;
  const path = paced(line, 0.3);
  const lengths = path
    .slice(1)
    .map(([x, z], i) => Math.hypot(x - path[i][0], z - path[i][1]));
  const total = lengths.reduce((sum, l) => sum + l, 0);
  // Both ends are round, seen from above and a little from the side.
  const round = Math.min(w * 0.95, total * 0.3);
  const swell = (s: number) => {
    const d = Math.min(s, total - s) / round;
    return d < 1 ? Math.sqrt(Math.max(1 - (1 - d) ** 2, 0.004)) : 1;
  };
  const tall = (x: number, z: number, s: number) =>
    slope[0] +
    ((slope[1] - slope[0]) * s) / total +
    (rough / high) *
      (drift(x * 1.6, z * 1.6) + drift(x * 3.7 + 9, z * 3.1) * 0.6);
  /** Place and direction at so many metres along the hedge. */
  const along = (s: number) => {
    let k = 0;
    let rest = s;
    while (k < lengths.length - 1 && rest > lengths[k]) rest -= lengths[k++];
    const [p, q] = [path[k], path[k + 1]];
    const l = lengths[k] || 1;
    const t = rest / l;
    return {
      x: p[0] + (q[0] - p[0]) * t,
      z: p[1] + (q[1] - p[1]) * t,
      dx: (q[0] - p[0]) / l,
      dz: (q[1] - p[1]) / l,
    };
  };
  const cut = section(w, high, over);

  // The body: sides and top as sheets along the line, a little inside.
  const steps: number[] = [0, round * 0.12, round * 0.4, round * 0.75];
  const inner = total - round * 1.5;
  const n = Math.max(Math.ceil(inner / 0.6), 1);
  for (let i = 0; i <= n; i++) steps.push(round * 0.75 + (inner * i) / n);
  steps.push(total - round * 0.4, total - round * 0.12, total);
  const inset = 0.035;
  const skin = [0, 1, 3, 5, 6].map((i) => cut.line[i]);
  const sheet = (from: number, to: number, side: number, hex: string) =>
    m.sheet(
      steps.length - 1,
      to - from,
      (u, v): Vec => {
        const s = steps[Math.round(u * (steps.length - 1))];
        const { x, z, dx, dz } = along(s);
        const [off, y] = skin[from + Math.round(v * (to - from))];
        // Both halves meet at the ends.
        const shut = s > 0 && s < total ? swell(s) : 0;
        const k = Math.max((off - inset) * shut, 0) * side;
        const h = y
          ? (y - inset) * tall(x, z, s) * (0.88 + 0.12 * swell(s))
          : -0.1;
        return [x - dz * k, ground(x, z) + h, z + dx * k];
      },
      leaf(hex),
    );
  for (const side of [-1, 1]) {
    sheet(0, 1, side, look.body[1]);
    sheet(1, skin.length - 1, side, look.body[0]);
  }
  if (stage.early) return;

  // Sprigs over all of it, thrown evenly by area: the round ends count by the
  // way round them.
  const bend = ((round + w) / 2) * (Math.PI / 2);
  const straight = total - round * 2;
  const way = straight + bend * 2;
  const count = Math.round(look.dense * way * cut.total * 2);
  for (let i = 0; i < count; i++) {
    const t = random() * way;
    const last = t > bend + straight;
    const turn = ((last ? way - t : t) / bend) * (Math.PI / 2);
    const inEnd = last || t < bend;
    const into = round * (1 - Math.cos(turn));
    const s = inEnd ? (last ? total - into : into) : round + t - bend;
    const k = inEnd ? Math.sin(turn) : 1;
    const { x, z, dx, dz } = along(s);
    const side = random() < 0.5 ? -1 : 1;
    const { off, y, out, up, green } = cut.at(random() * cut.total);
    const end = inEnd ? (last ? 1 : -1) * Math.cos(turn) : 0;
    const face = new THREE.Vector3(
      -dz * side * out * k + dx * end * out,
      up + 0.08,
      dx * side * out * k + dz * end * out,
    ).normalize();
    const h = y * tall(x, z, s) * (0.88 + 0.12 * k);
    const spot: Vec = [
      x - dz * off * k * side,
      ground(x, z) + h,
      z + dx * off * k * side,
    ];
    // Green hangs down here and there, and thins out towards the ground.
    const fringe =
      look.bare + 0.16 * drift(spot[0] * 2.6 + seed, spot[2] * 2.6 + y);
    const share = y / (high - Math.min(0.17, high * 0.36));
    if (!green && share < fringe && random() < 0.88)
      sprays.shingle(
        spot,
        face,
        look.size * 1.4,
        "twigs",
        shaded(look.twigs, (0.45 + 0.7 * share) * (0.7 + 0.6 * random())),
        random,
        0.12,
      );
    else {
      const [c, d] = green ? look.tops : look.sides;
      const mix =
        0.5 +
        0.5 * drift(spot[0] * 0.8 + seed, spot[2] * 0.8) +
        (random() - 0.5) * 0.5;
      const light = green ? 0.62 + 0.38 * up : 0.5 + 0.4 * share;
      // The stretches run into each other.
      const here =
        s + 0.22 * drift(spot[0] * 4, spot[2] * 4) + (random() - 0.5) * 0.3;
      const own = green
        ? look.patches?.find(([from, to]) => here >= from && here < to)
        : undefined;
      const dry = own && random() < own[3];
      sprays.shingle(
        spot,
        face,
        look.size * (dry ? 1.3 : 1),
        dry ? "twigs" : look.sprig,
        shaded(
          own ? own[2] : blend(c, d, clamp(mix)),
          light * (0.84 + 0.32 * random()),
        ),
        random,
      );
    }
  }
}

/** Whether a place lies in a ring, how far from its rim, and which way that is. */
export function rimOf(ring: Point[], x: number, z: number) {
  let inside = false;
  let near = Infinity;
  let away: Point = [0, 0];
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[ax, az], [bx, bz]] = [ring[i], ring[j]];
    if (az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax))
      inside = !inside;
    const [dx, dz] = [bx - ax, bz - az];
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1));
    const [ex, ez] = [ax + dx * t - x, az + dz * t - z];
    const d = Math.hypot(ex, ez);
    if (d < near) {
      near = d;
      away = [ex / (d || 1), ez / (d || 1)];
    }
  }
  return { inside, near, away };
}

const span = (ring: Point[]) => {
  const [xs, zs] = [ring.map(([x]) => x), ring.map(([, z]) => z)];
  return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
};
const middleOf = (ring: Point[]) =>
  ring.reduce(
    (s, [x, z]): Point => [s[0] + x / ring.length, s[1] + z / ring.length],
    [0, 0] as Point,
  );

export interface BedLook {
  high: number;
  sprig: Sprigs;
  size: number;
  tints: [Tint, Tint];
  dense?: number;
  body?: string;
  /** How uneven the leaves lie, in metres. */
  ragged?: number;
  /** Brown stems along the edge. */
  skirt?: Tint;
}

/** Ground cover or a flat clipped bed over an outline of the plan. */
export function bed(
  m: Model,
  sprays: Sprays,
  ring: Point[],
  {
    high,
    sprig,
    size,
    tints,
    dense = 70,
    body = "#33402a",
    ragged = 0.06,
    skirt,
  }: BedLook,
  ground: Terrain,
  seed: number,
) {
  const random = seeded(seed * 71 + 5);
  const y0 = ground(...middleOf(ring));
  m.tower(
    [
      { y: y0 - 0.12, p: grow(ring, -0.04) },
      { y: y0 + high * 0.6, p: grow(ring, -0.06) },
      { y: y0 + high * 0.84, p: grow(ring, -Math.min(high * 0.5, 0.22)) },
    ],
    leaf(body),
    leaf(body),
  );
  if (stage.early) return;
  const [x0, x1, z0, z1] = span(ring);
  const count = Math.round(dense * (x1 - x0) * (z1 - z0));
  for (let i = 0; i < count; i++) {
    const [x, z] = [x0 + random() * (x1 - x0), z0 + random() * (z1 - z0)];
    const { inside, near, away } = rimOf(ring, x, z);
    if (!inside) continue;
    const slope = clamp(1 - near / (high * 0.75));
    const y =
      high * Math.sqrt(1 - slope * slope * 0.55) +
      ragged * drift(x * 3.1, z * 2.7);
    const out = new THREE.Vector3(
      away[0] * slope * 1.3,
      1,
      away[1] * slope * 1.3,
    ).normalize();
    const t = clamp(
      0.5 + 0.45 * drift(x * 1.1 + seed, z * 1.3) + (random() - 0.5) * 0.7,
    );
    sprays.shingle(
      [x, ground(x, z) + y, z],
      out,
      size,
      sprig,
      shaded(blend(tints[0], tints[1], t), 0.7 + 0.5 * random()),
      random,
      0.6,
    );
  }
  // Leaves and stems down the sides.
  for (let i = 0; i < ring.length; i++) {
    const [[ax, az], [bx, bz]] = [ring[i], ring[(i + 1) % ring.length]];
    const l = Math.hypot(bx - ax, bz - az);
    const [nx, nz] = [(bz - az) / l, -(bx - ax) / l];
    const mid = rimOf(
      ring,
      (ax + bx) / 2 + nx * 0.04,
      (az + bz) / 2 + nz * 0.04,
    );
    const s = mid.inside ? -1 : 1;
    const n = Math.round(l * high * dense * 1.3);
    for (let k = 0; k < n; k++) {
      const t = random();
      const [x, z] = [ax + (bx - ax) * t, az + (bz - az) * t];
      const out = new THREE.Vector3(nx * s, 0.25, nz * s).normalize();
      const y = random() * high * 0.86;
      const spot: Vec = [x, ground(x, z) + y, z];
      if (
        skirt &&
        y < high * (0.45 + 0.2 * drift(x * 3, z * 3)) &&
        random() < 0.8
      )
        sprays.shingle(
          spot,
          out,
          size * 1.25,
          "twigs",
          shaded(skirt, 0.5 + 0.7 * random()),
          random,
          0.2,
        );
      else
        sprays.shingle(
          spot,
          out,
          size,
          sprig,
          shaded(tints[0], 0.45 + 0.6 * (y / high) + 0.2 * random()),
          random,
          0.5,
        );
    }
  }
}

/**
 * Loose ground cover that is never clipped, such as ruellia: single plants of
 * different height, every leaf cut out, with gaps and bare stems at the foot.
 */
export function looseBed(
  m: Model,
  far: Sprays,
  near: Sprays,
  ring: Point[],
  {
    high,
    tints,
    stems,
    apart,
    length,
    body,
  }: {
    high: number;
    tints: [Tint, Tint];
    stems: Tint;
    /** Metres from plant to plant, and of a leaf. */
    apart: number;
    length: number;
    body: string;
  },
  ground: Terrain,
  seed: number,
) {
  const random = seeded(seed * 61 + 7);
  const y0 = ground(...middleOf(ring));
  // Only the dark inside: what one sees of the shape is made of the leaves.
  m.tower(
    [
      { y: y0 - 0.12, p: grow(ring, -0.08) },
      { y: y0 + high * 0.3, p: grow(ring, -0.1) },
      { y: y0 + high * 0.58, p: grow(ring, -0.26) },
    ],
    leaf(body),
    leaf(body),
  );
  if (stage.early) return;
  const [x0, x1, z0, z1] = span(ring);
  /** Hummocks and hollows of the whole, 0.6 to 1.15 of its height. */
  const lie = (x: number, z: number) =>
    0.9 + 0.16 * drift(x * 2.9 + 4, z * 2.7) + 0.09 * drift(x * 7.1, z * 6.3);
  let row = 0;
  for (let z = z0; z < z1 + apart; z += apart * 0.88, row++)
    for (let x = x0 + (row % 2 ? apart / 2 : 0); x < x1 + apart; x += apart) {
      const [px, pz] = [
        x + (random() - 0.5) * apart * 0.8,
        z + (random() - 0.5) * apart * 0.8,
      ];
      const { inside, near: rim, away } = rimOf(ring, px, pz);
      // The outline is ragged: some plants stand outside it, others are missing.
      if (!inside && rim > 0.03 * random()) continue;
      const edge = clamp(1 - rim / 0.32);
      const foot = ground(px, pz);
      const tall =
        high * lie(px, pz) * (0.86 + 0.24 * random()) * (1 - 0.2 * edge);
      const shoots = 3 + Math.round(random() * 1.8);
      for (let s = 0; s < shoots; s++) {
        const a = random() * Math.PI * 2;
        const lean = (0.05 + random() * 0.1) * (1 - 0.55 * edge);
        const top = new THREE.Vector3(
          px + Math.cos(a) * lean + away[0] * edge * 0.045,
          foot + tall * (0.74 + 0.3 * random()),
          pz + Math.sin(a) * lean + away[1] * edge * 0.045,
        );
        const root = new THREE.Vector3(
          px + Math.cos(a) * 0.025,
          foot - 0.03,
          pz + Math.sin(a) * 0.025,
        );
        if (edge > 0.05)
          near.limb(
            [
              [...root.toArray(), 0.0042],
              [...root.clone().lerp(top, 0.55).toArray(), 0.0034],
              [...top.toArray(), 0.002],
            ],
            3,
            "bark",
            0.4,
            shaded(stems, 0.7 + 0.6 * random()),
          );
        // Pairs of leaves, each across the one below; the lowest have fallen.
        const nodes = 6;
        const turn = random() * Math.PI;
        const own = shaded(
          blend(tints[0], tints[1], random()),
          0.78 + 0.44 * random(),
        );
        for (let k = 0; k < nodes; k++) {
          const t = 0.38 + (0.62 * (k + 0.5 * random())) / (nodes - 1);
          if (k < 2 && random() < 0.3) continue;
          const spot = root.clone().lerp(top, Math.min(t, 1));
          const light = 0.5 + 0.5 * Math.min(t, 1);
          for (let q = 0; q < 2; q++) {
            const b = turn + k * 1.57 + q * 3.14;
            // The youngest pair stands up, older ones lie flat or hang.
            const rise =
              k === nodes - 1
                ? 0.5 + 0.5 * random()
                : 0.55 - 0.8 * random() - (k < 2 ? 0.3 : 0);
            const c = Math.cos(rise);
            const way = new THREE.Vector3(
              Math.cos(b + (random() - 0.5) * 0.5) * c,
              Math.sin(rise),
              Math.sin(b + (random() - 0.5) * 0.5) * c,
            ).normalize();
            const size =
              length * (0.72 + 0.5 * random()) * (k === nodes - 1 ? 0.72 : 1);
            near.leaf(
              spot,
              way,
              upperSide(way),
              size,
              size * (0.185 + 0.05 * random()),
              shaded(own, light),
              0.6,
            );
          }
        }
      }
      // Sprigs between them carry the look further away.
      for (const up of [0.62, 0.8])
        far.shingle(
          [px + (random() - 0.5) * 0.1, foot + tall * up, pz],
          new THREE.Vector3(away[0] * edge, 1, away[1] * edge).normalize(),
          0.17,
          "lance",
          shaded(
            blend(tints[0], tints[1], random()),
            up * (0.72 + 0.4 * random()),
          ),
          random,
          0.5,
        );
    }
}

/** A row of thin young shrubs that one can look through. */
export function thicket(
  sprays: Sprays,
  line: Point[],
  high: number,
  tints: [Tint, Tint],
  ground: Terrain,
  seed: number,
  /** Metres from plant to plant, and sprigs on each. */
  [step, each]: [number, number] = [0.42, 30],
) {
  if (stage.early) return;
  const random = seeded(seed * 53 + 3);
  const bark: Tint = [0.12, 0.09, 0.062];
  for (let i = 1; i < line.length; i++) {
    const [[x0, z0], [x1, z1]] = [line[i - 1], line[i]];
    const l = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(Math.round(l / step), 1);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5 + (random() - 0.5) * 0.5) / n;
      const [x, z] = [
        x0 + (x1 - x0) * t + (random() - 0.5) * 0.14,
        z0 + (z1 - z0) * t + (random() - 0.5) * 0.14,
      ];
      const y = ground(x, z);
      const tall = high * (0.86 + random() * 0.24);
      const tips: Vec[] = [];
      for (let s = 0; s < 5; s++) {
        const a = random() * 6.283;
        const far = 0.1 + random() * 0.24;
        const top: Vec = [
          x + Math.cos(a) * far,
          y + tall * (0.62 + random() * 0.3),
          z + Math.sin(a) * far,
        ];
        tips.push(top);
        sprays.limb(
          [
            [x + Math.cos(a) * 0.03, y - 0.04, z + Math.sin(a) * 0.03, 0.009],
            [
              x + Math.cos(a) * far * 0.45,
              y + tall * 0.36,
              z + Math.sin(a) * far * 0.45,
              0.0065,
            ],
            [...top, 0.003],
          ],
          3,
          "bark",
          0.5,
          bark,
        );
      }
      for (let s = 0; s < each; s++) {
        const tip = tips[s % tips.length];
        const down = random() ** 1.4 * 0.78;
        const root = new THREE.Vector3(
          x + (tip[0] - x) * (1 - down * 0.7),
          y + (tip[1] - y) * (1 - down),
          z + (tip[2] - z) * (1 - down * 0.7),
        );
        const up = anyWay(random, 0.1, 0.9);
        const side = new THREE.Vector3(random() - 0.5, 0.4, random() - 0.5)
          .cross(up)
          .normalize();
        const light = up
          .clone()
          .add(new THREE.Vector3(0, 0.8, 0))
          .normalize();
        const size = 0.17 + random() * 0.1;
        const tone = 0.7 + 0.5 * random();
        sprays.card(
          root,
          up,
          side,
          size * 0.5,
          size,
          "paired",
          shaded(blend(tints[0], tints[1], random()), tone * (1 - 0.35 * down)),
          light,
          0.8,
        );
      }
    }
  }
}
