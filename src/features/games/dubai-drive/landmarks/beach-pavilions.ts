// The Beach at JBR, building by building: low houses under deep grey roofs,
// boxes of timber louvres in stone frames, restaurants with terraces upstairs.
// Outlines are mapped; looks and names follow walks in December and by night.
// Backs that were not seen repeat what stands beside them.
import { black, line, Site, soot, timber, upstairs } from "./blue-kit";
import { shop, washed } from "./blue-skin";
import {
  type Finish,
  fabric,
  grow,
  lamp,
  louvres,
  metal,
  paint,
  rect,
  type Vec,
} from "./coat";
import { heading, outward, PLAN } from "./jbr-kit";
import { PROMENADE } from "./jbr-walk-data";
import type { Point } from "./kit";
import { boards, clipped, pool, ribs } from "./marina-walk-skin";

const MIDDLE: Point = [-790, 170];
export const THE_BEACH: Point = [MIDDLE[0] + PLAN[0], MIDDLE[1] + PLAN[1]];

const STONE = "#b3aa9d";
const slats = louvres("#74503a", 3.2, 0.24);
const upright = ribs("#8a5f42", 0.36, "#2a1f19");
const steel = metal("#8f9192", 0.25);
const deep = paint("#6f6f6e", 0.22);
const pale = paint("#cfcac0", 0.45);
const glass = paint("#9fb6bb", 0.25);

/** Compass headings a front can look to. */
type Way = "sea" | "street" | "north" | "south";
const WAYS: Record<Way, Point> = {
  sea: [-0.74, -0.67],
  street: [0.74, 0.67],
  north: [0.67, -0.74],
  south: [-0.67, 0.74],
};
type Name = [Way, string, string?, number?];

interface House {
  ring: Point[];
  kind: "flat" | "louvre" | "terrace" | "dark" | "screen";
  top?: number;
  names: Name[];
  /** Colour of the light in its shops. */
  light?: string;
  wall?: string;
}

// biome-ignore format: a table of places
const HOUSES: House[] = [
  // Buffalo Wild Wings
  { ring: [[-650.3, -1.4], [-666.7, -13], [-671, -7.3], [-695.9, 7.9], [-677.2, 23.4], [-666.4, 11], [-663.6, 13.3]], kind: "dark", top: 8.6, names: [["north", "BUFFALO WILD WINGS", "#ffd23a", 0.62], ["street", "BUFFALO WILD WINGS", "#ffd23a", 0.6], ["south", "LEOPOLD'S OF LONDON"]] },
  // Aprons & Hammers
  { ring: [[-690.1, 24.4], [-707.4, 44.6], [-725.5, 29.2], [-708.2, 9.6]], kind: "flat", names: [["sea", "APRONS & HAMMERS", "#ff4a3a", 0.7], ["north", "APRONS & HAMMERS", "#ff4a3a", 0.6]] },
  // Bombay Bungalow and its neighbours
  { ring: [[-737.6, 80.6], [-754.2, 88.2], [-778.7, 74], [-755.5, 45.9], [-745, 52.7], [-726.9, 46.6], [-716.7, 59.1]], kind: "flat", top: 5.6, names: [["sea", "BOMBAY BUNGALOW", "#fff0d8", 0.7], ["south", "CHIPOTLE MEXICAN GRILL", "#fff4e4", 0.62], ["north", "PIZZAIOLI EMIGRANTI"]], light: "#ffd9a0" },
  // Morelli's
  { ring: [[-709.4, 122.6], [-721.9, 112.3], [-715.1, 103.5], [-724, 96.3], [-700.7, 69.2], [-679.1, 86.8]], kind: "louvre", top: 9.8, names: [["south", "MORELLI'S GELATO", "#ffffff", 0.8], ["street", "URBAN BISTRO"], ["sea", "MORELLI'S GELATO", "#ffffff", 0.7]] },
  // Mothercare
  { ring: [[-745.6, 165.4], [-758.5, 154.6], [-727.3, 117.7], [-714.4, 128.5]], kind: "louvre", top: 9.2, names: [["street", "MOTHERCARE"], ["sea", "BOGGI"], ["north", "OLIVIER"]] },
  // Shake Shack
  { ring: [[-758.2, 121.3], [-772.5, 138.8], [-774.6, 137.2], [-779.7, 143.1], [-798.1, 127.8], [-789.6, 116.9], [-793, 114.3], [-789, 105], [-792.4, 101.6], [-784.5, 90.4], [-780, 95.2], [-776, 90.9], [-756.7, 106.7], [-763.8, 115.2]], kind: "flat", top: 5.4, names: [["sea", "SHAKE SHACK", "#ffffff", 0.75], ["north", "ROSA'S THAI", "#ff5a4a", 0.6], ["street", "SUSHI ART"]], light: "#ffdcae" },
  // Sephora and the shops at the roundabout
  { ring: [[-802.7, 213.4], [-802.1, 210.9], [-802.7, 205.8], [-805.4, 199.9], [-809.7, 194.9], [-793.1, 176], [-784, 183.1], [-772.1, 169], [-758.7, 180.9], [-796.9, 218.3]], kind: "louvre", top: 9.6, names: [["street", "VICTORIA'S SECRET", "#ffd6e6"], ["sea", "SEPHORA"], ["north", "OBICA"]] },
  // L'Antica Pizzeria, Eat Greek, Awani
  { ring: [[-847.4, 157.2], [-836.2, 145.7], [-834.1, 147.7], [-828.6, 141.7], [-826.2, 143.6], [-816.2, 131.7], [-798, 146.9], [-805.3, 163.3], [-824.3, 184.1], [-833.3, 183.9], [-843.1, 186.6], [-851.3, 167.7]], kind: "terrace", names: [["sea", "L'ANTICA PIZZERIA", "#ffd88a", 0.7], ["north", "EAT GREEK KOUZINA"], ["south", "AWANI", "#ffcf4a", 1]], light: "#ffd9a0" },
  // Zou Zou
  { ring: [[-861.2, 203.2], [-872.9, 192.9], [-858.6, 176.9], [-850.8, 183.9], [-849.8, 187.6], [-844.4, 196], [-851.8, 200.7], [-856.5, 204.8]], kind: "terrace", names: [["sea", "ZOU ZOU", "#8a6a4a", 0.9], ["north", "ZOU ZOU", "#fff0d8", 0.8]], light: "#ffb98a" },
  // P.F. Chang's
  { ring: [[-883.6, 221.2], [-890.9, 215.7], [-876.4, 199.8], [-864.8, 209.3], [-874.8, 225.1]], kind: "terrace", names: [["sea", "P.F. CHANG'S", "#ffcf8a", 0.8]], light: "#ffb98a" },
  // The Cheesecake Factory and Starbucks
  { ring: [[-898.9, 255.9], [-910.3, 269], [-924.2, 257.5], [-907.5, 237.6], [-914.1, 232.2], [-907.7, 225], [-904.5, 227.7], [-897.5, 220.3], [-881.3, 225], [-882.6, 233.4], [-881.9, 242.7], [-880.5, 247], [-877.9, 251.3], [-875, 254.2], [-886, 266.8]], kind: "terrace", names: [["sea", "THE CHEESECAKE FACTORY", "#ff5a4a", 0.8], ["south", "STARBUCKS RESERVE", "#ffffff", 0.7]], light: "#ffc98a" },
  // Cavalli and the row at the street
  { ring: [[-827.8, 274.7], [-823.9, 278.2], [-855.4, 314.6], [-880.9, 294.1], [-857.4, 267.9], [-849.7, 268], [-844.2, 267.3], [-839.5, 265.5], [-829.2, 276]], kind: "dark", top: 9.6, names: [["street", "ESSENTIAL"], ["north", "ROBERTO CAVALLI", "#ffd88a"], ["south", "ADIDAS"]] },
  // Eataly
  { ring: [[-948.0, 289.6], [-933.8, 302.2], [-919.3, 286.0], [-933.5, 273.5]], kind: "dark", top: 8.4, names: [["sea", "EATALY", "#ffffff", 1.1], ["north", "EATALY", "#ffffff", 1]], wall: "#dad7cf" },
  { ring: [[-905.0, 292.3], [-914.3, 284.4], [-926.7, 299.0], [-917.4, 306.8]], kind: "dark", top: 6.2, names: [["north", "HOLLAND & BARRETT"]], wall: "#dad7cf" },
  // Adventure HQ
  { ring: [[-599.0, 29.7], [-624.5, 15.0], [-643.5, 36.4], [-622.0, 55.1]], kind: "screen", top: 11, names: [["street", "ADVENTURE HQ"]] },
];

/** The longest wall that looks the wanted way, left to right from outside. */
function facing(ring: Point[], way: Way): [Point, Point] {
  const [wx, wz] = WAYS[way];
  let best: [Point, Point] = [ring[0], ring[1]];
  let most = -1;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const turn = heading(a, b);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const look = Math.sin(turn) * wx + Math.cos(turn) * wz;
    if (look > 0.6 && l * look > most) {
      most = l * look;
      best = [a, b];
    }
  });
  return best;
}

const centre = (ring: Point[]): Point => [
  ring.reduce((n, p) => n + p[0], 0) / ring.length,
  ring.reduce((n, p) => n + p[1], 0) / ring.length,
];
const shrunk = (ring: Point[], k: number) => {
  const [x, z] = centre(ring);
  return ring.map(([u, v]): Point => [x + (u - x) * k, z + (v - z) * k]);
};

/** Glass fronts on every wall that is long enough for a shop. */
function shops(
  s: Site,
  ring: Point[],
  h: number,
  light: string,
  seed: number,
  step = 11,
) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 4) return;
    const n = Math.max(Math.round(l / step), 1);
    s.on(a, b, () => {
      for (let k = 0; k < n; k++) {
        const w = l / n - 0.9;
        const x0 = (k * l) / n + 0.45;
        const cols = Math.max(Math.round(w / 1.9), 1);
        const bay = Math.round((w / cols) * 20) / 20;
        s.m.sheet(
          1,
          1,
          (u, v): Vec => [x0 + w * u, 0.15 + (h - 0.15) * v, 0.05],
          shop("#1b1c1e", light, bay, h - 0.15, seed * 7 + i * 3 + k),
          [bay * cols, h - 0.15],
        );
      }
    });
  });
}

/** Steel posts before a wall, under the edge of a roof. */
function posts(s: Site, ring: Point[], out: number, h: number, step = 6.5) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 12) return;
    const n = Math.max(Math.round(l / step), 1);
    s.on(a, b, () => {
      for (let k = 0; k <= n; k++)
        s.m.box([1 + ((l - 2) * k) / n, 0, out - 0.3], [0.2, h, 0.34], steel);
    });
  });
}

function house(s: Site, q: House, seed: number) {
  const { m } = s;
  const ring = outward(q.ring);
  const local = s.ring(ring);
  const light = q.light ?? "#ffeccb";
  const wall = washed(q.wall ?? STONE, "#ffdcaa", 0.55, {
    at: 0.2,
    foot: true,
    fall: 6,
    w: 1.4,
    h: 0.22,
  });
  const top = q.top ?? 5.2;
  if (q.kind === "flat") {
    s.block(ring, 0, top, wall, { rim: 0 });
    shops(s, ring, 3.7, light, seed);
    // Timber stands upright beside the glass, bay by bay.
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l > 13 && (i + seed) % 2)
        s.band(a, b, 0.1, top, upright, {
          from: l * 0.62,
          to: l - 0.4,
          out: 0.3,
          deep: 0.35,
        });
    });
    const roof = grow(local, 2.3);
    m.solid(roof, top, top + 0.6, deep, paint("#8d8b87", 0.05));
    m.plate({ y: top - 0.02, p: roof }, pale);
    m.solid(grow(local, 2.34), top + 0.06, top + 0.1, line, line);
    posts(s, ring, 2.2, top);
  } else if (q.kind === "terrace") {
    s.block(ring, 0, 4.6, wall, { rim: 0 });
    shops(s, ring, 3.9, light, seed);
    const band = grow(local, 0.9);
    m.solid(
      band,
      4.6,
      5.7,
      washed("#d6ccbb", "#ffd9a0", 0.9, { at: 5.7, fall: 2 }),
      boards("#8c7b6b", 0.16),
    );
    m.solid(grow(local, 0.94), 4.54, 4.62, line, line);
    // Balustrade of glass, set back rooms, a roof on dark steel.
    m.tower(
      [
        { y: 5.7, p: grow(local, 0.8) },
        { y: 6.75, p: grow(local, 0.8) },
      ],
      glass,
      null,
    );
    const inner = shrunk(local, 0.62);
    m.solid(inner, 5.7, 9, upstairs("#5b4a38", "#25211e", 2.1), deep);
    const roof = shrunk(local, 0.78);
    m.solid(roof, 9, 9.5, deep, paint("#8d8b87", 0.05));
    m.plate({ y: 8.98, p: roof }, lamp("#ffd6a0", 0.3));
    // A pergola of timber runs along the side of the sea.
    const [a, b] = facing(ring, "sea");
    s.on(a, b, (l) => {
      for (const x of [0.6, l / 2, l - 0.6])
        m.box([x, 5.7, 0.3], [0.16, 3.2, 0.16], black);
      m.box([l / 2, 8.8, 0.4], [l + 0.6, 0.26, 0.2], timber);
      for (let x = 0.4; x < l; x += 0.75)
        m.box([x, 9.02, -1.3], [0.1, 0.24, 4], timber);
    });
  } else {
    const h = q.kind === "screen" ? 4.6 : 4.5;
    s.block(
      ring,
      0,
      top,
      q.kind === "dark" && !q.wall
        ? washed("#6b6865", "#ffd9a8", 0.6, {
            at: 0.2,
            foot: true,
            fall: 7,
            w: 1.2,
            h: 0.6,
          })
        : wall,
      { edge: soot },
    );
    shops(s, ring, h - 0.7, light, seed, 14);
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 7) return;
      const cover: Finish =
        q.kind === "louvre"
          ? slats
          : q.kind === "dark"
            ? louvres("#45423f", 3.2, 0.14)
            : black;
      const part = q.kind === "dark" ? l * 0.6 : l - 1;
      s.band(a, b, h, top - 0.35, cover, {
        from: 1,
        to: part,
        out: 0.24,
        deep: 0.4,
      });
      s.band(a, b, h - 0.75, h, soot, {
        from: 0.3,
        to: l - 0.3,
        out: 0.2,
        deep: 0.5,
      });
      if (q.kind === "louvre" && l > 16)
        s.band(a, b, h + 0.4, top - 0.8, upstairs("#6a5a48", "#2a2320", 2), {
          from: l * 0.66,
          to: l - 1.4,
          out: 0.5,
        });
    });
  }
  // Names stand on the band over the glass, never at the roof.
  for (const [way, text, color = "#fff4de", high = 0.6] of q.names) {
    const [a, b] = facing(ring, way);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [y, out] =
      q.kind === "flat"
        ? [4.1, 0.34]
        : q.kind === "terrace"
          ? [4.24, 0.3]
          : [4.12, 0.6];
    s.sign(a, b, l * 0.45, y, text, { color, high: Math.min(high, 0.6), out });
  }
  // Machines on the roof.
  const [cx, cz] = centre(local);
  const up = q.kind === "terrace" ? 9.5 : q.kind === "flat" ? top + 0.6 : top;
  for (const [x, z, w] of [
    [-2.4, 0.6, 3],
    [2.2, -1, 2.2],
  ])
    m.box([cx + x, up, cz + z], [w, 1.1, 1.8], paint("#c4c3be", 0.05), 0.75);
}

/** Terraces: house by its first name, the side, colour, and closed or open. */
const SEATS: [string, Way, string, boolean][] = [
  ["LEOPOLD", "south", "#e9e4d8", true],
  ["BUFFALO", "sea", "#2b2b2c", true],
  ["APRONS", "sea", "#d8d2c4", false],
  ["BOMBAY", "sea", "#efeae0", false],
  ["CHIPOTLE", "south", "#242526", true],
  ["MORELLI", "sea", "#2f9aa0", false],
  ["SHAKE", "sea", "#3c5a3a", true],
  ["ROSA", "north", "#c22a3a", true],
  ["L'ANTICA", "sea", "#e9e4d8", false],
  ["ZOU ZOU", "sea", "#1f8f96", false],
  ["P.F.", "sea", "#8c1f26", true],
  ["CHEESECAKE", "sea", "#1f2021", true],
  ["STARBUCKS", "south", "#4a4540", true],
  ["EATALY", "sea", "#d8d2c4", true],
];

function inside(ring: Point[], [x, z]: Point) {
  let hit = false;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax)
      hit = !hit;
  });
  return hit;
}

/** Tables below parasols behind low beds, where there is room for them. */
function seats(s: Site) {
  const { m } = s;
  const rings = HOUSES.map((q) => grow(outward(q.ring), 1.2));
  const free = (p: Point) =>
    !rings.some((r) => inside(r, p)) &&
    PROMENADE.every(([x, z]) => Math.hypot(x - p[0], z - p[1]) > 5.5);
  const stoneEdge = washed("#9d958a", "#ffcf90", 0.6, {
    at: 0.5,
    fall: 1,
    w: 1.4,
    h: 0.5,
  });
  const hedge = clipped("#5f7f3c", "#c98a3a");
  const table = paint("#d9d4c9", 0.4);
  const chair = paint("#7b5a42", 0.3);
  m.fine = true;
  for (const [name, way, hue, open] of SEATS) {
    const q = HOUSES.find((h) => h.names.some(([, t]) => t.startsWith(name)));
    if (!q) continue;
    const [a, b] = facing(outward(q.ring), way);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const turn = heading(a, b);
    const look = fabric(hue, 0.4);
    const n = Math.max(Math.floor(l / 3.8), 1);
    for (let i = 0; i < n; i++)
      for (const out of [4.4, 8]) {
        const t = ((i + 0.5) / n) * l;
        const p: Point = [a[0] + dx * t - dz * out, a[1] + dz * t + dx * out];
        if (!free(p)) continue;
        const [x, z] = s.p(p);
        m.at(x, 0, z, turn, () => {
          m.box([0, 0, 0], [0.07, open ? 2.9 : 2.6, 0.07], black);
          if (open)
            m.tower(
              [
                { y: 2.3, p: rect(3, 3) },
                { y: 2.48, p: rect(3, 3) },
                { y: 2.95, p: rect(0.1, 0.1) },
              ],
              look,
              null,
            );
          else
            m.tower(
              [
                { y: 0.95, p: rect(0.5, 0.5) },
                { y: 2.1, p: rect(0.34, 0.34) },
                { y: 2.7, p: rect(0.06, 0.06) },
              ],
              look,
              null,
            );
          m.box([0, 0.7, 0], [1.3, 0.06, 0.8], table);
          for (const e of [-1, 1]) {
            m.box([e * 0.95, 0.42, 0], [0.5, 0.08, 0.95], chair);
            m.box([e * 1.18, 0.42, 0], [0.06, 0.45, 0.95], chair);
          }
          // Every other bay of the outer row ends at a bed.
          if (out < 8 || i % 3 === 2) return;
          m.box([0, 0, 2.3], [3.3, 0.54, 0.9], stoneEdge);
          m.box([0, 0.5, 2.3], [3.1, 0.42, 0.7], hedge);
        });
      }
  }
  m.fine = false;
}

/** Dark houses in screens at the roundabout: the shop and the cinema. */
function screens(s: Site) {
  const { m } = s;
  const show = (
    a: Point,
    b: Point,
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    hue: string,
    second: string,
    out = 0.55,
  ) =>
    s.on(a, b, () => {
      m.box(
        [(x0 + x1) / 2, y0 - 0.25, out - 0.3],
        [x1 - x0 + 0.5, y1 - y0 + 0.5, 0.5],
        black,
      );
      m.sheet(
        1,
        1,
        (u, v): Vec => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, out],
        lamp(hue, 0.75),
      );
      const w = (x1 - x0) * 0.42;
      m.sheet(
        1,
        1,
        (u, v): Vec => [
          x0 + (x1 - x0) * 0.08 + w * u,
          y0 + (y1 - y0) * (0.2 + 0.55 * v),
          out + 0.03,
        ],
        lamp(second, 0.8),
      );
    });
  const hq = outward(HOUSES[HOUSES.length - 1].ring);
  const [n0, n1] = facing(hq, "north");
  const [t0, t1] = facing(hq, "street");
  show(n0, n1, 1, 26, 5.2, 10.6, "#273a78", "#8fb4ff", 0.75);
  show(t0, t1, 1, 28, 5.2, 10.6, "#7a1f4a", "#ffd0b8", 0.75);
  // Letters taller than people, in a glowing frame, on the square before them.
  const [x, z] = s.p([-610, 2]);
  m.at(x, 0, z, 1.02, () => {
    m.box([0, 0, 0], [13.6, 0.55, 1.5], black);
    m.box([-3.2, 3.3, -0.3], [7.2, 0.1, 0.1], lamp("#6dff9a", 1));
    for (const e of [-6.75, 0.35])
      m.box([e, 0.55, -0.3], [0.1, 2.8, 0.1], lamp("#6dff9a", 1));
  });
  s.names.push({
    text: "THE BEACH",
    at: [x + Math.sin(1.02) * 0.1, 1.72, z + Math.cos(1.02) * 0.1, 1.02],
    high: 2.05,
    color: "#46e06a",
  });
  s.names.push({
    text: "THE BEACH",
    at: [
      x - Math.sin(1.02) * 0.1,
      1.72,
      z - Math.cos(1.02) * 0.1,
      1.02 + Math.PI,
    ],
    high: 2.05,
    color: "#e8f4ea",
  });
}

/** Square basin of still water with olive trees in boxes between the houses. */
function square(s: Site) {
  const { m } = s;
  const dark = washed("#4a4440", "#ffcf98", 0.3, {
    at: 0,
    foot: true,
    fall: 2,
    w: 1.8,
    h: 0.3,
  });
  const edge: Point[] = [
    [-757.4, 101.6],
    [-742.3, 86.9],
    [-732.6, 98],
    [-748.5, 113.6],
  ];
  const local = s.ring(edge);
  m.tower(
    [
      { y: 0, p: grow(local, 0.5) },
      { y: 0.5, p: grow(local, 0.5) },
      { y: 0.5, p: grow(local, -0.1) },
      { y: 0.4, p: grow(local, -0.1) },
    ],
    dark,
    null,
  );
  m.plate({ y: 0.42, p: local }, pool("#23292c", "#ffb870"));
  for (const [x, z] of [
    [-755.6, 97],
    [-741, 90.6],
    [-737, 103.4],
    [-749, 109],
  ] as Point[]) {
    const [u, v] = s.p([x, z]);
    m.box([u, 0, v], [3.4, 0.62, 3.4], dark, 0.75);
    m.box([u, 0.58, v], [3, 0.08, 3], paint("#5b4b3a"), 0.75);
  }
  // Light timber roofs bridge the lanes towards the street.
  const roof = (list: Point[], y: number) => {
    const p = s.ring(list);
    m.tower(
      [
        { y, p },
        { y: y + 0.4, p },
      ],
      deep,
      null,
    );
    const [a, b, c, d] = p;
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.55);
    for (let i = 0; i <= n; i++) {
      const at = (q: Point, r: Point): Vec => [
        q[0] + ((r[0] - q[0]) * i) / n,
        y + 0.2,
        q[1] + ((r[1] - q[1]) * i) / n,
      ];
      m.run(
        [at(a, b), at(d, c)],
        [
          [0.05, -0.12],
          [0.05, 0.12],
          [-0.05, 0.12],
          [-0.05, -0.12],
        ],
        timber,
      );
    }
    for (const q of p) m.box([q[0], 0, q[1]], [0.24, y, 0.24], steel);
  };
  roof(
    [
      [-727, 47.4],
      [-716.6, 60],
      [-700, 69],
      [-709, 45.6],
    ],
    6.4,
  );
  roof(
    [
      [-734.4, 80],
      [-722.4, 95],
      [-714.6, 103],
      [-726, 116],
    ],
    6.6,
  );
}

export function beachPavilions() {
  const s = new Site(MIDDLE, 420);
  HOUSES.forEach((q, i) => {
    house(s, q, i + 1);
  });
  screens(s);
  square(s);
  seats(s);
  return s.build(260);
}
