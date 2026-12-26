// The plaza level of Jumeirah Beach Residence: six decks a storey and a half
// above the streets, with arcades below, gardens and pools on top, stairs and
// ways into the car parks. Outlines, pools, stairs and paths are mapped; how
// arcades, corner blocks and planters look comes from photos of the fronts.
import * as THREE from "three";
import { diamonds, shop } from "./blue-skin";
import {
  type Finish,
  fabric,
  facade,
  leaf,
  Model,
  metal,
  paint,
  paved,
  stone,
  turned,
  type Vec,
  weave,
} from "./coat";
import { DECKS, type Deck, MADE } from "./jbr-data";
import {
  along,
  DECK,
  heading,
  notched,
  outward,
  PLAN,
  parasol,
  pierced,
  plate,
  project,
  SAND,
  slotted,
  warm,
  windows,
} from "./jbr-kit";
import { GROUPS } from "./jbr-residence";
import { words } from "./jbr-words";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import { dress } from "./marina-walk-skin";

/** Way from the towers to the sea. */
const SEA: Point = [-0.744, -0.668];

const CREAM = { wall: "#e0cda4", trim: "#d2b98c" };
const wall = paint(CREAM.wall, 0.3);
const ochre = paint(SAND.wall, 0.3);
const trim = paint(CREAM.trim, 0.3);
const tiles = stone("#9a5a44", 0.2);
const travertine = paved("#c3b196", 0.6, 0.4, 0.25);
const hedge = leaf("#4c6a30");
const bloom = leaf("#7d8f4a");

type Kind = "walk" | "side" | "tram";
interface Gap {
  at: number;
  wide: number;
  garage?: boolean;
  /** Built house by house in a file of its own. */
  made?: boolean;
}

/** Shop windows behind the arches, lit from inside. */
const glazing = facade("#4a4338", "#5d6c70", {
  pane: 1.3,
  storey: 3.5,
  band: 0.06,
  pier: 0.06,
  depth: 0.12,
});

/** Light of the shops behind the arches. */
const LIT = ["#ffe0b0", "#fff2dc", "#ffcf90"];

/** Tenants that paint their part of the arcade: a spot, its reach, a colour. */
const PAINTED: [number, number, number, Finish][] = [
  [-583, 57, 15, paint("#2fb4c6", 0.45)],
  [-604, 77, 7, diamonds("#c2459b", "#2fb5c7", 0.9, 0.55)],
  [-612, 87, 6, paint("#b8363c", 0.45)],
  [-672, 160, 9, paint("#2f2e2c", 0.3)],
  [-548, 12, 9, paint("#b52a30", 0.45)],
  [-508, -24, 9, paint("#86303a", 0.45)],
  [-474, -62, 9, paint("#2e3340", 0.3)],
  [-846, 336, 9, paint("#3a3a3a", 0.3)],
  [-430, -112, 9, paint("#d8d3c8", 0.4)],
  [-398, -148, 7, paint("#c8662c", 0.45)],
  [-905, 405, 9, paint("#2f6f78", 0.4)],
];
const painted = (x: number, z: number) =>
  PAINTED.find(([u, v, r]) => Math.hypot(x - u, z - v) < r)?.[3];

/** What an arcade looks like from far away: dark openings between piers. */
const distant = (hex: string) => (bay: number, storey: number) =>
  facade(hex, "#2f3335", {
    pane: bay,
    storey,
    band: 0.02,
    pier: 0.28,
    depth: 0.5,
  });

/** Stretches of an edge between its doors and stairs. */
function stretches(l: number, gaps: Gap[]) {
  const out: Point[] = [];
  let x = 0;
  for (const g of [...gaps].sort((a, b) => a.at - b.at)) {
    if (g.at - g.wide / 2 > x) out.push([x, g.at - g.wide / 2]);
    x = Math.max(x, g.at + g.wide / 2);
  }
  if (x < l) out.push([x, l]);
  return out.filter(([a, b]) => b - a > 1.5);
}

/** Tables of the restaurants: parasols between low walls, one bay in two. */
function terrace(m: Model, x0: number, n: number, w: number, seed: number) {
  const cloth = [
    "#e8dfc6",
    "#d9a72c",
    "#b3362e",
    "#2f6b4c",
    "#e8dfc6",
    "#30312f",
  ];
  for (let i = 0; i < n; i++) {
    const h = (i * 7 + seed * 3) % 8;
    if (h > 4) continue;
    const c = x0 + (i + 0.5) * w;
    const look = fabric(cloth[(Math.floor(i / 3) + seed) % cloth.length], 0.35);
    parasol(m, [c, 3.1], 3.3, 0, look, 2.55);
    m.box([c, 0, 5.1], [w * 0.7, 0.75, 0.3], paint("#d8cbb0", 0.3));
    m.box([c, 0.7, 5.1], [w * 0.68, 0.45, 0.28], hedge);
    for (const u of [-1.1, 1.1])
      m.box([c + u, 0.68, 2.9], [0.8, 0.07, 1.5], paint("#6d4f38"));
    m.box([c, 0.05, 2.9], [3.4, 0.42, 0.45], paint("#8a745c"));
  }
}

/** One stretch of the podium front, first its plain shape, then its depth. */
function front(
  m: Model,
  [x0, x1]: Point,
  kind: Kind,
  seed: number,
  fine: boolean,
  hue: (x: number) => Finish | undefined = () => undefined,
  tables = true,
) {
  const n = Math.max(Math.round((x1 - x0) / 5.2), 1);
  const w = (x1 - x0) / n;
  // Neighbouring bays of one colour are one piece of wall.
  const runs: { from: number; to: number; look: Finish | undefined }[] = [];
  for (let i = 0; i < n; i++) {
    const look = kind === "walk" ? hue(x0 + (i + 0.5) * w) : undefined;
    const last = runs[runs.length - 1];
    if (last && last.look === look) last.to = i + 1;
    else runs.push({ from: i, to: i + 1, look });
  }
  const face = kind === "walk" ? wall : ochre;
  const hex = kind === "walk" ? CREAM.wall : SAND.wall;
  if (!fine) {
    windows(m, [x0, x1], [-0.5, 5.7], -0.62, [n, 1], distant(hex));
    for (const { from, to, look } of runs)
      panel(m, x0 + from * w, x0 + to * w, 5.7, DECK, -0.02, look ?? face);
    m.box([(x0 + x1) / 2, DECK, -0.2], [x1 - x0, 1.25, 0.34], face);
    // Rooms on the plaza that look over the street, every fifth bay or so.
    for (let i = 0; i + 1 < n; i++) {
      if ((i + seed) % 6 !== 1) continue;
      const c = x0 + (i + 1) * w;
      m.box([c, DECK, -3.2], [w * 2, 4.6, 7], face);
      m.box([c, DECK + 4.6, -3.2], [w * 2 + 0.7, 0.5, 7.7], trim);
    }
    return;
  }
  // The far wall lies behind this one.
  const pointed = kind === "walk" ? (seed % 2 ? 1 : 0) : 1;
  if (kind === "walk" && tables) terrace(m, x0, n, w, seed);
  if (kind === "walk") {
    for (const { from, to, look } of runs)
      pierced(
        m,
        [x0 + from * w, x0 + to * w],
        [-0.5, DECK],
        Array.from({ length: to - from }, (_, k) => {
          const i = from + k;
          return {
            x: x0 + (i + 0.5) * w,
            w: w * 0.74,
            foot: 0.05,
            spring: 3.5,
            rise: 2,
            pointed,
            // One shop in seven has closed.
            back:
              (i + seed) % 7
                ? shop(
                    "#2b2724",
                    LIT[Math.floor((i + seed * 2) / 3) % 3],
                    Math.round(w * 0.37 * 20) / 20,
                    5.5,
                    (i * 5 + seed) % 60,
                  )
                : glazing,
            depth: 0.55,
          };
        }),
        look ?? face,
        face,
      );
  } else {
    // Blind arches with screens below, dark windows with a grid above.
    panel(m, x0, x1, -0.5, DECK, 0, face);
    const screen = weave("#e9dcbd", "#6b5a42", 0.15, 0.25);
    const dark = paint("#33302b", 0.1);
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * w;
      plate(m, c, w * 0.55, [0.65, 2.2, 1.1], 0.05, screen);
      for (const s of [-1, 1])
        plate(m, c + (s * w) / 4, w * 0.25, [4.4, 5.85, 0.8], 0.05, dark);
    }
    const f = new Faces();
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * w;
      f.band(
        [
          [x - 0.35, 0],
          [x - 0.35, 0.3],
          [x + 0.35, 0.3],
          [x + 0.35, 0],
        ],
        -0.5,
        DECK - 0.4,
      );
    }
    f.into(m, face);
  }
  m.box([(x0 + x1) / 2, DECK - 0.45, 0.1], [x1 - x0, 0.35, 0.5], trim);
  slotted(m, [x0, x1], DECK, -0.02);
  m.box([(x0 + x1) / 2, DECK + 1.06, -0.1], [x1 - x0, 0.22, 0.6], trim);
  // Upper rooms: three arched windows and a panel under the eaves.
  for (let i = 0; i + 1 < n; i++) {
    if ((i + seed) % 6 !== 1) continue;
    const c = x0 + (i + 1) * w;
    for (const k of [-1, 0, 1]) {
      const pointed = (i + seed) % 4 < 2 ? 0 : 1;
      const x = c + k * w * 0.55;
      const [y, z] = [DECK + 0.9, 0.31];
      plate(m, x, 1.9, [y - 0.15, y + 1.7, 1], z, trim, pointed);
      plate(
        m,
        x,
        1.45,
        [y, y + 1.7, 0.75],
        z + 0.03,
        paint("#2c3135", 0.05),
        pointed,
      );
    }
  }
}

/** Square corner block with slim arches under a tiled roof. */
function cornerTower(m: Model, [x, z]: Point, turn: number, fine: boolean) {
  const W = 8.4;
  m.at(x, 0, z, turn, () => {
    for (let k = 0; k < 4; k++)
      m.at(
        (Math.sin((k * Math.PI) / 2) * W) / 2,
        0,
        (Math.cos((k * Math.PI) / 2) * W) / 2,
        (k * Math.PI) / 2,
        () => {
          if (!fine) {
            panel(m, -W / 2, W / 2, -0.5, 12.4, 0, wall);
            return;
          }
          for (const [y, h, w] of [
            [0.4, 3.6, 1.5],
            [8, 2.4, 1.1],
          ])
            for (const s of [-1, 0, 1]) {
              const c = s * 2.2;
              panel(
                m,
                c - w / 2,
                c + w / 2,
                y,
                y + h,
                0.04,
                paint("#34302a", 0.1),
              );
              m.box([c, y + h, 0.05], [w + 0.4, 0.25, 0.3], trim);
            }
          m.box([0, 7, 0.05], [W + 0.3, 0.4, 0.4], trim);
        },
      );
    if (fine) return;
    m.box([0, 12.4, 0], [W + 0.9, 0.5, W + 0.9], trim);
    m.tower(
      [
        {
          y: 12.9,
          p: [
            [-W / 2 - 0.7, -W / 2 - 0.7],
            [W / 2 + 0.7, -W / 2 - 0.7],
            [W / 2 + 0.7, W / 2 + 0.7],
            [-W / 2 - 0.7, W / 2 + 0.7],
          ],
        },
        {
          y: 15.2,
          p: [
            [-0.4, -0.4],
            [0.4, -0.4],
            [0.4, 0.4],
            [-0.4, 0.4],
          ],
        },
      ],
      tiles,
      tiles,
    );
  });
}

/** A flight between two rounded walls from the street up to the plaza. */
function stairs(m: Model, foot: Point, head: Point, wide: number) {
  const l = Math.hypot(head[0] - foot[0], head[1] - foot[1]);
  m.at(foot[0], 0, foot[1], heading(foot, head), () => {
    const n = 40;
    m.fine = false;
    // A slope stands in for the steps from far away.
    m.sheet(
      1,
      1,
      (u, v) => [u * l, u * DECK - 0.18, (v - 0.5) * wide],
      stone("#bfae92", 0.4),
    );
    for (const s of [-1, 1]) {
      m.box([l / 2, -0.5, (s * wide) / 2], [l, DECK + 1.6, 0.5], wall);
    }
    m.fine = true;
    const f = new Faces();
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i / n) * l, ((i + 1) / n) * l];
      const y = ((i + 1) / n) * DECK;
      const h = DECK / n;
      f.quad(
        [a, y - h, -wide / 2],
        [a, y - h, wide / 2],
        [a, y, wide / 2],
        [a, y, -wide / 2],
      );
      f.quad(
        [a, y, wide / 2],
        [b, y, wide / 2],
        [b, y, -wide / 2],
        [a, y, -wide / 2],
      );
    }
    f.into(m, stone("#c9b89a", 0.4));
    for (const z of wide > 6 ? [-1.4, 1.4] : [0])
      m.bar(
        [
          [0, 0.95, z],
          [l, DECK + 0.95, z],
        ],
        0.035,
        metal("#8b8f90"),
        5,
      );
    m.fine = false;
  });
}

/** How thick the arm of a deck is where it hangs over the street. */
const ARM = 1.35;
/**
 * An arm of the deck over the street: walls round its foot on the other side,
 * and a slab between parapets above the lanes.
 */
function armOver(m: Model, { foot, span }: NonNullable<Deck["arm"]>) {
  const [corner, near, far, back] = span;
  const under = DECK - ARM;
  m.fine = false;
  m.plate(
    { y: DECK, p: outward([corner, ...foot, back]) },
    paved("#b7a183", 0.4, 0.2, 0.2),
  );
  // Seen from below, and the plain wall of the deck behind it.
  m.sheet(
    1,
    1,
    (u, v): Vec => {
      const [x, z] = u ? (v ? near : far) : v ? corner : back;
      return [x, under + 0.015, z];
    },
    wall,
  );
  along(m, corner, back, (l) => panel(m, 0, l, -0.5, DECK, 0, ochre));
  for (const fine of [false, true]) {
    m.fine = fine;
    foot.forEach((a, i) => {
      const b = foot[(i + 1) % foot.length];
      along(m, a, b, (l) => {
        if (i < foot.length - 1) front(m, [0, l], "side", i, fine);
        else if (!fine) panel(m, 0, l, -0.5, DECK, 0, ochre);
      });
    });
    for (const [a, b] of [
      [corner, near],
      [far, back],
    ])
      along(m, a, b, (l) => {
        const mid = l / 2;
        if (!fine) {
          m.box([mid, under, -0.15], [l, ARM, 0.3], wall);
          m.box([mid, DECK, -0.2], [l, 1.25, 0.34], wall);
          return;
        }
        m.box([mid, under - 0.02, 0.1], [l, 0.3, 0.5], trim);
        m.box([mid, DECK - 0.45, 0.1], [l, 0.35, 0.5], trim);
        slotted(m, [0, l], DECK, -0.02);
        m.box([mid, DECK + 1.06, -0.1], [l, 0.22, 0.6], trim);
      });
  }
  m.fine = false;
}

/** Radius of the round courts, and the places on the rim they lie nearest. */
const COURT = 10.5;
const ROUND_STAIRS: Record<string, Point | undefined> = {
  Murjan: [-32, -123],
  Bahar: [-14, -115],
};

/**
 * Half-round court with broad steps, a niche in the middle of its wall and a
 * flight of stairs to both sides, all with stone balustrades.
 */
function roundStairs(m: Model) {
  const cream = stone("#dfcfab", 0.6);
  const rail = paint("#e6d8b8", 0.4);
  const on = (r: number, a: number): Point => [
    Math.cos(a) * r,
    -Math.sin(a) * r - 0.4,
  ];
  // Wall behind the flights.
  m.sheet(
    18,
    1,
    (u, v) => {
      const [x, z] = on(COURT, Math.PI * (1 - u));
      return [x, -0.5 + v * (DECK + 0.6), z];
    },
    cream,
  );
  for (const y of [DECK, DECK + 0.95])
    m.bar(
      Array.from({ length: 13 }, (_, i) => {
        const [x, z] = on(COURT + 0.1, (i / 12) * Math.PI);
        return [x, y + 0.12, z] as [number, number, number];
      }),
      0.16,
      rail,
      5,
    );
  // Three wide round steps to the landing before the niche.
  for (let i = 0; i < 6; i++) {
    const r = COURT * (0.98 - i * 0.09);
    m.solid(
      Array.from({ length: 15 }, (_, k): Point => {
        const a = (k / 14) * Math.PI;
        return [Math.cos(a) * r, -COURT + Math.sin(a) * (r * 0.9) - 0.3];
      }),
      -0.4,
      0.16 * (i + 1),
      cream,
      stone(i % 2 ? "#c9ab86" : "#b98f70", 0.4),
    );
  }
  const [low, high] = [1, DECK];
  for (const s of [-1, 1]) {
    const angle = (t: number) => Math.PI / 2 + s * (0.2 + t * 1.32);
    const rise = (t: number) => low + (high - low) * t;
    const inner = COURT - 2.7;
    m.sheet(
      12,
      1,
      (u, v) => {
        const [x, z] = on(inner + v * 2.7, angle(u));
        return [x, rise(u), z];
      },
      stone("#cbb491", 0.4),
    );
    m.sheet(
      12,
      1,
      (u, v) => {
        const [x, z] = on(inner, angle(u));
        return [x, -0.4 + v * (rise(u) + 0.4), z];
      },
      cream,
    );
    // Balustrade along the open side.
    m.bar(
      Array.from({ length: 10 }, (_, i) => {
        const [x, z] = on(inner, angle(i / 9));
        return [x, rise(i / 9) + 1, z] as [number, number, number];
      }),
      0.15,
      rail,
      5,
    );
    m.fine = true;
    for (let i = 0; i < 26; i++) {
      const [x, z] = on(inner, angle((i + 0.5) / 26));
      m.box([x, rise((i + 0.5) / 26), z], [0.16, 0.95, 0.16], rail, i);
    }
    for (let i = 0; i < 30; i++) {
      const a = angle((i + 0.5) / 30);
      const [x, z] = on(COURT - 1.35, a);
      m.box(
        [x, rise(i / 30) - 0.02, z],
        [2.6, (high - low) / 30 + 0.02, 0.44],
        stone("#d8c6a2", 0.4),
        a,
      );
    }
    m.fine = false;
  }
  m.fine = true;
  for (let i = 0; i < 40; i++) {
    const [x, z] = on(COURT + 0.1, ((i + 0.5) / 40) * Math.PI);
    m.box([x, DECK + 0.1, z], [0.17, 0.95, 0.17], rail, i);
  }
  m.fine = false;
  m.at(0, 0, -COURT - 0.2, 0, () => {
    plate(m, 0, 2.6, [1, 3.6, 1.1], 0.2, trim);
    plate(m, 0, 1.9, [1.1, 3.6, 0.8], 0.26, paint("#8fb4c8", 0.5));
  });
}

/** A box without the side it stands on. */
function crate(
  m: Model,
  [x, y, z]: Vec,
  [w, h, d]: Vec,
  side: Finish,
  top = side,
) {
  const [a, b] = [w / 2, d / 2];
  m.solid(
    [
      [x - a, z - b],
      [x + a, z - b],
      [x + a, z + b],
      [x - a, z + b],
    ],
    y,
    y + h,
    side,
    top,
  );
}

/** Paths with planters along both sides: low walls, hedges and flowers. */
function walks(
  m: Model,
  deck: Deck,
  blocked: (x: number, z: number) => boolean,
  gone: (x: number, z: number) => boolean,
) {
  const slab = DECK + 0.05;
  deck.walks.forEach((line, k) => {
    for (let i = 1; i < line.length; i++) {
      let [a, b] = [line[i - 1], line[i]];
      // Ways end where stairs go down that are built elsewhere.
      const on = (p: Point, q: Point): Point => {
        const steps = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]));
        for (let j = 0; j <= steps; j++) {
          const [x, z] = [0, 1].map((c) => p[c] + ((q[c] - p[c]) * j) / steps);
          if (!gone(x, z) && !gone(x + 1.5, z) && !gone(x - 1.5, z))
            return [x, z];
        }
        return q;
      };
      [a, b] = [on(a, b), on(b, a)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1) continue;
      along(m, a, b, () => {
        m.box(
          [l / 2, slab + (k % 3) * 0.012, 0],
          [l + 1.4, 0.05, 4.2],
          travertine,
        );
      });
      if (l < 9) continue;
      const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (const s of [-1, 1]) {
        const n = Math.max(Math.floor(l / 9), 1);
        for (let j = 0; j < n; j++) {
          const t = ((j + 0.5) / n) * l;
          const [x, z] = [
            a[0] + ux * t - uz * s * 3.9,
            a[1] + uz * t + ux * s * 3.9,
          ];
          if (blocked(x, z)) continue;
          m.fine = true;
          m.at(x, 0, z, heading(a, b), () => {
            const w = l / n - 1.6;
            crate(m, [0, DECK, 0], [w, 0.92, 2.9], wall, trim);
            crate(m, [0, DECK + 0.9, -s * 0.25], [w - 0.5, 0.8, 1.5], hedge);
            crate(m, [0, DECK + 0.9, s * 0.95], [w - 0.4, 0.28, 0.6], bloom);
            // Slatted bench in front of the planter.
            if (j % 2)
              crate(
                m,
                [0, DECK + 0.05, -s * 1.95],
                [2.6, 0.5, 0.5],
                paint("#4a3b2c"),
              );
            m.fine = false;
          });
        }
      }
    }
  });
}

function pools(m: Model, deck: Deck) {
  for (const ring of deck.pools) {
    const p = outward(ring);
    const [cx, cz] = [
      p.reduce((n, q) => n + q[0], 0) / p.length,
      p.reduce((n, q) => n + q[1], 0) / p.length,
    ];
    const wider = (d: number) =>
      p.map(([x, z]): Point => {
        const l = Math.hypot(x - cx, z - cz) || 1;
        return [x + ((x - cx) / l) * d, z + ((z - cz) / l) * d];
      });
    m.plate({ y: DECK + 0.09, p: wider(4) }, paved("#cdbb9d", 0.5, 0.5, 0.3));
    m.plate({ y: DECK + 0.13, p: wider(0.7) }, stone("#e4dac4", 0.4));
    m.plate({ y: DECK + 0.16, p }, paint("#3fa9c4", 0.7));
    // Glass screen on a low wall round the bathing deck.
    m.fine = true;
    const rim = wider(4.1);
    rim.forEach((a, i) => {
      const b = rim[(i + 1) % rim.length];
      along(m, a, b, (l) => {
        if (i) panel(m, 0, l, DECK, DECK + 1.3, 0, metal("#a9bcc0", 0.2));
      });
    });
    m.fine = false;
  }
}

/** Ground of the plaza with holes where stairs come up. */
function floor(m: Model, ring: Point[], holes: Point[][]) {
  const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const h of holes)
    shape.holes.push(
      new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))),
    );
  m.add(
    new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2).translate(0, DECK, 0),
    paved("#b7a183", 0.4, 0.2, 0.2),
  );
}

function within(ring: Point[], x: number, z: number) {
  let inside = false;
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a)
      inside = !inside;
  });
  return inside;
}

export function deck(name: string) {
  const plan = DECKS[name];
  const group = GROUPS[name as keyof typeof GROUPS];
  const m = new Model(420);
  const ring = outward(plan.ring);
  const n = ring.length;
  /** Nearest spot on the outline of the deck. */
  const rim = (p: Point) => {
    let best = { off: 1e9, spot: p };
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % n];
      const { t, l, off } = project(a, b, p);
      if (off < best.off)
        best = {
          off,
          spot: [
            a[0] + ((b[0] - a[0]) * t) / l,
            a[1] + ((b[1] - a[1]) * t) / l,
          ],
        };
    });
    return best;
  };
  const round = ROUND_STAIRS[name];
  const made = MADE[name];
  const own = (list: Point[]) =>
    list.map(([x, z]): Point => [x - group.origin[0], z - group.origin[1]]);
  const fronts = (made?.walls ?? []).map(own);
  /** Whether a spot at the edge lies in a front that is built elsewhere. */
  const taken = (p: Point) =>
    fronts.some(([a, b]) => {
      const { t, l, off } = project(a, b, p);
      return off < 1.5 && t > -0.1 && t < l + 0.1;
    });
  // Long flights only, and only those that start at the edge of the deck.
  const flights = plan.stairs
    .map((s) => [s[0], s[s.length - 1]])
    .filter(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 7)
    .map(([a, b]) => (rim(a).off < rim(b).off ? [a, b] : [b, a]))
    .filter(([a]) => rim(a).off < 9 && !taken(rim(a).spot))
    .filter(
      ([a, b]) =>
        !round ||
        Math.hypot(
          (a[0] + b[0]) / 2 - rim(round).spot[0],
          (a[1] + b[1]) / 2 - rim(round).spot[1],
        ) > 16,
    )
    .map(([a, b]) => [rim(a).spot, b]);
  const wide = flights.length > 3 ? 5 : 6.5;
  const holes = flights.map(([a, b]) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const [vx, vz] = [(-uz * wide) / 2, (ux * wide) / 2];
    // Keep the hole inside the outline of the deck.
    let s = 0;
    const ok = (t: number) =>
      [-1, 1].every((k) =>
        within(ring, a[0] + ux * t + vx * k, a[1] + uz * t + vz * k),
      );
    while (s < l * 0.8 && !ok(s)) s += 0.5;
    const [p, q]: Point[] = [
      [a[0] + ux * (s + 0.4), a[1] + uz * (s + 0.4)],
      [b[0] - ux * 0.1, b[1] - uz * 0.1],
    ];
    return [
      [p[0] - vx, p[1] - vz],
      [q[0] - vx, q[1] - vz],
      [q[0] + vx, q[1] + vz],
      [p[0] + vx, p[1] + vz],
    ] as Point[];
  });
  // Round court cut into the front, with a double flight up its wall.
  const court = round
    ? (() => {
        const at = rim(round).spot;
        const i = ring.findIndex(
          (a, k) => project(a, ring[(k + 1) % n], at).off < 0.05,
        );
        return { at, turn: heading(ring[i], ring[(i + 1) % n]) };
      })()
    : null;
  if (court) {
    const [c, s] = [Math.cos(court.turn), Math.sin(court.turn)];
    holes.push(
      Array.from({ length: 15 }, (_, i): Point => {
        const a = (i / 14) * Math.PI;
        const [u, v] = [Math.cos(a) * COURT, -Math.sin(a) * COURT - 0.45];
        return [court.at[0] + u * c + v * s, court.at[1] - u * s + v * c];
      }),
    );
    m.at(court.at[0], 0, court.at[1], court.turn, () => roundStairs(m));
  }
  // A cut that is open at the edge of the deck belongs to its outline.
  const cut = made?.notch && own(made.notch);
  const lid = cut ? notched(ring, cut) : ring;
  const gone = [...(cut ? [cut] : []), ...(made?.holes ?? []).map(own)];
  floor(m, lid, [...holes, ...(made?.holes ?? []).map(own)]);
  for (const [a, b] of flights) stairs(m, a, b, wide);
  const kinds = ring.map((a, i): Kind => {
    const b = ring[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // The outside lies to the right of the way from a to b.
    const out: Point = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const d = out[0] * SEA[0] + out[1] * SEA[1];
    return d > 0.55 ? "walk" : d < -0.35 ? "tram" : "side";
  });
  const gapsOf = ring.map((a, i) => {
    const b = ring[(i + 1) % n];
    const gaps: Gap[] = [];
    for (const [foot] of flights) {
      const { t, off } = project(a, b, foot);
      if (off < 0.1) gaps.push({ at: t, wide: wide + 0.6 });
    }
    if (court) {
      const { t, off } = project(a, b, court.at);
      if (off < 0.1) gaps.push({ at: t, wide: COURT * 2 + 1 });
    }
    for (const [p, q] of fronts) {
      const [u, v] = [project(a, b, p), project(a, b, q)];
      if (u.off < 0.8 && v.off < 0.8)
        gaps.push({
          at: (u.t + v.t) / 2,
          wide: Math.abs(u.t - v.t),
          made: true,
        });
    }
    for (const g of plan.garages) {
      const { t, l, off } = project(a, b, g);
      if (off < 0.6 && !taken(g))
        gaps.push({
          at: Math.min(Math.max(t, 5), l - 5),
          wide: 8.5,
          garage: true,
        });
    }
    return gaps;
  });
  const walls = (fine: boolean) => {
    m.fine = fine;
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % n];
      along(m, a, b, (l) => {
        if (l < 1) return;
        const hue = (x: number) =>
          painted(
            a[0] + ((b[0] - a[0]) * x) / l + group.origin[0],
            a[1] + ((b[1] - a[1]) * x) / l + group.origin[1],
          );
        const room = !plan.tight?.some((p) => project(a, b, p).off < 1);
        for (const s of stretches(l, gapsOf[i]))
          front(m, s, kinds[i], i, fine, hue, room);
        for (const g of gapsOf[i]) {
          const [x0, x1] = [g.at - g.wide / 2, g.at + g.wide / 2];
          if (!g.garage) continue;
          if (fine) {
            m.box(
              [g.at, 3.35, 0.35],
              [g.wide - 1.2, 0.5, 0.25],
              paint("#b3202a", 0.8),
            );
            for (const x of [x0 + 0.35, x1 - 0.35])
              m.box([x, -0.5, 0.2], [0.5, 4.3, 0.6], trim);
            continue;
          }
          // Way into the car park: dark inside with a lit ceiling.
          panel(m, x0, x1, 3.8, DECK, 0, ochre);
          m.box([g.at, DECK, -0.2], [g.wide, 1.25, 0.34], ochre);
          m.box([g.at, -0.5, -9], [g.wide, 0.5, 18], paint("#5a5852"));
          panel(m, x0, x1, 0, 3.8, -12, paint("#23211e"));
          m.box([g.at, 3.7, -5], [0.25, 0.08, 7], warm);
        }
      });
    });
    ring.forEach((p, i) => {
      const before = (i + n - 1) % n;
      if (kinds[i] === kinds[before]) return;
      if (kinds[i] !== "walk" && kinds[before] !== "walk") return;
      const [a, b] = [ring[before], ring[(i + 1) % n]];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]);
      const lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      if (Math.min(la, lb) < 12 || taken(p)) return;
      const x = p[0] + ((a[0] - p[0]) / la) * 3.9 + ((b[0] - p[0]) / lb) * 3.9;
      const z = p[1] + ((a[1] - p[1]) / la) * 3.9 + ((b[1] - p[1]) / lb) * 3.9;
      cornerTower(m, [x, z], heading(p, b), fine);
    });
    m.fine = false;
  };
  walls(false);
  walls(true);
  if (plan.arm) armOver(m, plan.arm);
  pools(m, plan);
  for (const p of plan.lawns)
    m.plate({ y: DECK + 0.12, p: outward(p) }, leaf("#6d8f3f"));
  const towers = group.towers.map((t) => ({
    x: t.at[0] - group.origin[0],
    z: t.at[1] - group.origin[1],
    r:
      Math.max(
        ...t.parts.map((q) => Math.min(q.x[1] - q.x[0], q.z[1] - q.z[0])),
      ) / 2,
  }));
  const blocked = (x: number, z: number) =>
    !within(ring, x, z) ||
    towers.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + 5) ||
    [...plan.pools, ...plan.pavilions, ...holes].some((q) => {
      const cx = q.reduce((s, p) => s + p[0], 0) / q.length;
      const cz = q.reduce((s, p) => s + p[1], 0) / q.length;
      return (
        within(q, x, z) ||
        Math.hypot(cx - x, cz - z) <
          6 + Math.max(...q.map((p) => Math.hypot(p[0] - cx, p[1] - cz))) * 0.7
      );
    });
  walks(m, plan, blocked, (x, z) => gone.some((g) => within(g, x, z)));
  // Low buildings: gyms, clinics and shops around the plaza.
  for (const p of plan.pavilions) {
    const q = outward(p);
    const inside =
      within(ring, ...(q[0] as Point)) ||
      within(ring, ...(q[Math.floor(q.length / 2)] as Point));
    const [y0, y1] = inside ? [DECK, DECK + 4.8] : [-0.5, 5];
    m.solid(
      q,
      y0,
      y1,
      facade(SAND.wall, "#3b464a", {
        pane: 2.6,
        storey: 4.4,
        band: 0.12,
        pier: 0.3,
        depth: 0.4,
      }),
      paint("#cbb48a"),
    );
    q.forEach((a, i) => {
      along(m, a, q[(i + 1) % q.length], (l) => {
        m.box([l / 2, y1 - 0.1, 0], [l + 0.5, 0.6, 0.7], trim);
      });
    });
  }
  // Round fountains in a ring of clipped hedge.
  for (const [x, z, r] of plan.round) {
    turned(
      m,
      [x, DECK, z],
      [
        [r + 1.6, 0],
        [r + 1.6, 0.75],
        [r + 1, 0.8],
        [r + 1, 0.7],
      ],
      wall,
      28,
    );
    turned(
      m,
      [x, DECK, z],
      [
        [r + 1, 0.7],
        [r + 0.9, 1.05],
        [r - 0.4, 1.05],
        [r - 0.5, 0.5],
      ],
      hedge,
      28,
    );
    m.plate(
      {
        y: DECK + 0.5,
        p: Array.from({ length: 20 }, (_, i): Point => {
          const a = (i / 20) * Math.PI * 2;
          return [x + Math.cos(a) * (r - 0.4), z + Math.sin(a) * (r - 0.4)];
        }),
      },
      paint("#5f8f94", 0.6),
    );
  }
  const out = dress(m.build());
  // Names of the shops, on the wall over their arches.
  const signs = plan.shops.flatMap(([x, z, text]) => {
    if (taken(rim([x, z]).spot)) return [];
    let best = { off: 99, at: null as [number, number, number, number] | null };
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % n];
      const { t, l, off } = project(a, b, [x, z]);
      if (off >= best.off || l < 6) return;
      const turn = heading(a, b);
      const s = Math.min(Math.max(t, 4), l - 4) / l;
      best = {
        off,
        at: [
          a[0] + (b[0] - a[0]) * s + Math.sin(turn) * 0.42,
          6.35,
          a[1] + (b[1] - a[1]) * s + Math.cos(turn) * 0.42,
          turn,
        ],
      };
    });
    return best.at ? [{ text, at: best.at }] : [];
  });
  if (signs.length) out.add(words(signs, 0.62));
  return out;
}

export const JBR_DECKS = Object.entries(GROUPS).map(([name, { origin }]) => ({
  name: `Plaza of ${name}`,
  at: [origin[0] + PLAN[0], origin[1] + PLAN[1]] as Point,
  build: () => deck(name),
}));
export type { Finish };
