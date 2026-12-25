// What stands on and holds up a raised deck of Jumeirah Lakes Towers. The
// clusters share this plan; deck-data.ts says where each one ends, what its
// podiums and walls look like and which of its car parks have roofs.
import * as THREE from "three";
import {
  DECK,
  type Deck,
  gatesAt,
  hallAt,
  hasLanes,
  island,
  LANE,
  onDeck,
  PIT,
  PIT_DEPTH,
  rampAt,
  streetBelow,
  WAY,
} from "../decks";
import { deckBays } from "../parking";
import { type Finish, grow, lamp, leaf, Model, paint } from "./coat";
import { DeckTop, TOP } from "./deck-paint";
import { lakeFrontA } from "./jlt-a-front";
import { bayFurniture, canopies, poles } from "./jlt-canopies";
import { clusterBoard } from "./jlt-cluster-board";
import { porches } from "./jlt-cluster-doors";
import { podiums } from "./jlt-cluster-podium";
import {
  BLACK,
  CONCRETE,
  clip,
  front,
  GLOOM,
  KERB,
  pairs,
  SHADE,
  size,
  wall,
  wallsOf,
} from "./jlt-deck-kit";
import {
  armLamp,
  barrier,
  bollards,
  bowl,
  discLamp,
  locker,
  mast,
  sign,
} from "./jlt-deck-lamps";
import {
  apron,
  laneSide,
  recycling,
  serviceLane,
  wayDown,
} from "./jlt-deck-lanes";
import {
  closedSide,
  cut,
  descend,
  freeOf,
  MOUTH,
  mouth,
  openSide,
  openStorey,
  plotSide,
} from "./jlt-deck-sides";
import { deckThings } from "./jlt-deck-things";
import { lakeBridge } from "./jlt-lake-bridge";
import { lakeWalk } from "./jlt-lake-walk";
import { liftHouse } from "./jlt-lift";
import { emptyPlot } from "./jlt-m-plot";
import { bakery } from "./jlt-m-shops";
import { rim } from "./jlt-rim";
import { arcade, type Board, parallel, shopNames } from "./jlt-shops";
import { descents, LAKESIDE, LIFTS } from "./jlt-stair-plan";
import type { Point } from "./kit";

const flat = () => 0;

export function jltDeck(deck: Deck) {
  wallsOf(deck);
  const m = new Model(650);
  /** Railings, joints, lamps in walls and steps: nothing to see from afar. */
  const near = new Model(240);
  const top = new DeckTop();
  /** What only one of the decks has. */
  const own =
    deck.name === "M"
      ? [...emptyPlot(top, deck), ...bakery(deck)]
      : deck.name === "A"
        ? lakeFrontA(deck)
        : [];
  const edge = pairs(deck.edge);
  const r = island(deck);
  const pit = r - 1;
  const { foot } = deck;
  const from = rampAt(deck);
  const lanes = hasLanes(deck);
  const rims = deck.shops.map(({ line }) => pairs(line));
  /** Cluster M: under most of its rims by the plot lies parking, no arcade. */
  const parked = deck.name === "M";
  const ways = descents(deck);

  // ----- the slab -----
  const hole: Point[] = [
    [-PIT, -pit],
    [PIT, -pit],
    [PIT, pit],
    [-PIT, pit],
  ];
  top.add(edge, flat, TOP.asphalt, [hole]);

  /** Brick footway behind a kerb, one step up. */
  const paved = (ring: Point[], kind: number = TOP.brick) => {
    if (ring.length < 3 || size(ring) < 3) return;
    // The kerb is the rim of a slab that shows round the paving.
    m.solid(ring, -0.03, 0.111, KERB, KERB);
    top.add(grow(ring, -0.2), () => 0.125, kind);
  };
  const kerb = deck.ring + 4.1;
  const wide = Math.max(...edge.map(([x]) => Math.abs(x)));
  // A walk all along the rim by the lake, around the car parks and the podium.
  for (const rim of rims) {
    const inner = parallel(rim, 3.3);
    paved([...parallel(rim, 0.1), ...inner.reverse()]);
  }
  // The place in front of the tower by the lake, between the two car parks.
  const inward = (s: number) => {
    const lot = deck.lots.find((q) => (q[0] + q[2]) * s > 0);
    return lot ? Math.min(Math.abs(lot[0]), Math.abs(lot[2]), 24) - 0.6 : 19;
  };
  // Cluster M has none there: only the strip beside its right car park.
  if (deck.name === "M") {
    paved(clip(edge, 7.4, -50.3, 10.3, -27.9));
    // Its kerb cuts the corner at the lake.
    paved([
      [10.2, -48.2],
      [10.2, -50.3],
      [13.3, -50.3],
    ]);
  } else paved(clip(edge, -inward(-1), -52, inward(1), -(kerb + 6.2)));
  for (const s of [-1, 1]) {
    const across = (a: number, z0: number, b: number, z1: number) =>
      s > 0 ? clip(edge, a, z0, b, z1) : clip(edge, -b, z0, -a, z1);
    // In front of the towers at the sides, up to the lane along their podiums.
    // A plot without a tower lies open, a storey below.
    let far = wide + 1;
    while (far > kerb + 8 && !onDeck(deck, s * (far - 1.4), 3)) far--;
    paved(across(kerb + 6.2, -16, far, lanes ? 22.2 : 28));
    const box = deck.halls.find((q) => (q[0] + q[2]) * s > 0);
    if (!box) continue;
    const half = hallAt(deck, s);
    const aisle = deck.aisles[s < 0 ? 0 : 1];
    const end = front(deck, s) - 0.35;
    const outer = Math.max(Math.abs(box[0]), Math.abs(box[2]));
    // Walks between the walls and the noses of the cars.
    paved(across(lanes ? aisle - 7.9 : 8, end - 1.7, outer - 0.3, end));
    if (!lanes) continue;
    paved(across(half + 0.25, 35.1, aisle - 8.1, end));
    paved(across(aisle - 8.1, 35.1, aisle - 3.2, 36.3));
  }

  // ----- the roundabout's island and the way down through it -----
  for (const s of [-1, 1]) {
    const start = Math.asin((PIT + 0.35) / r);
    const arc: Point[] = [];
    for (let i = 0; i <= 28; i++) {
      const a = start + ((Math.PI - 2 * start) * i) / 28;
      arc.push([Math.sin(a) * r * s, Math.cos(a) * r]);
    }
    paved(arc, TOP.gravel);
    const x = s * (PIT + 0.17);
    m.box(
      [x, -PIT_DEPTH - 1, 0.9],
      [0.34, PIT_DEPTH + 2.15, pit * 2 - 1.8],
      CONCRETE,
    );
    m.box([x - s * 0.19, 0.42, 0.9], [0.04, 0.2, pit * 2 - 2.2], BLACK);
    m.box(
      [x, -PIT_DEPTH - 1, -pit + 0.9],
      [0.34, PIT_DEPTH + 1.15, 1.8],
      CONCRETE,
    );
    // White slab over the air shaft beside the way down.
    m.box([s * (PIT + 2.5), 0.12, 0], [2.9, 0.55, 4.8], paint("#f0ede5", 0.1));
  }
  wall(m, [-PIT - 0.17, pit], [PIT + 0.17, pit], -1.1, 1.15, 0.34, CONCRETE);
  m.box(
    [0, -PIT_DEPTH - 1, pit + 0.2],
    [PIT * 2, PIT_DEPTH, 0.2],
    paint("#1b1a18"),
  );
  const down = (_x: number, z: number) => -((z + pit) / (2 * pit)) * PIT_DEPTH;
  top.add(hole, down, TOP.asphalt);

  // ----- the ramp from the street -----
  const run = foot - from;
  // The ramp comes down to the street, which may lie higher than the middle.
  const fall = DECK - streetBelow(deck, 0, foot) - 0.06;
  const tilt = Math.atan(fall / run);
  const slope = (_x: number, z: number) => -((z - from) / run) * fall;
  top.add(
    [
      [-WAY, from - 0.3],
      [WAY, from - 0.3],
      [WAY, foot],
      [-WAY, foot],
    ],
    (x, z) => slope(x, Math.max(z, from)),
    TOP.asphalt,
  );
  apron(m, top, deck);
  /** A bar that lies on the ramp, its top `high` above the road. */
  const along = (
    x: number,
    w: number,
    z0: number,
    z1: number,
    low: number,
    high: number,
    finish: Finish,
  ) => {
    const z = (z0 + z1) / 2;
    const cos = Math.cos(tilt);
    m.box(
      [x, slope(0, z) + low, z],
      [w, (high - low) * cos, (z1 - z0) / cos],
      finish,
      0,
      tilt,
    );
  };
  const strip = (x0: number, x1: number, z0: number, z1: number) => {
    along((x0 + x1) / 2, x1 - x0, z0, z1, -0.1, 0.13, KERB);
    top.add(
      [
        [x0 + 0.18, z0 + 0.18],
        [x1 - 0.18, z0 + 0.18],
        [x1 - 0.18, z1 - 0.18],
        [x0 + 0.18, z1 - 0.18],
      ],
      (x, z) => slope(x, z) + 0.145,
      TOP.brick,
    );
  };
  strip(-1, 1, from + 6, foot - 0.5);
  // Beyond this point the space below the ramp is too low to stand in.
  const shut = foot - (run * 1.9) / DECK;
  along(0, WAY * 2, from, shut, -0.72, -0.66, SHADE);
  for (const s of [-1, 1]) {
    const [a, b] = [s * (WAY - 1.9), s * (WAY - 0.15)];
    strip(Math.min(a, b), Math.max(a, b), from + 1, foot - 0.5);
    const side = s * WAY;
    along(side, 0.34, from - 0.2, foot - 1, -0.72, 0.95, CONCRETE);
    along(side, 0.44, from - 0.2, foot - 1, 0.95, 1.03, KERB);
    if (!lanes) {
      // The halls stand right beside the ramp, closed towards it.
      const x = s * hallAt(deck, s);
      wall(m, [x, from], [x, front(deck, s)], -DECK - 1, 1.05, 0.34, CONCRETE);
      wall(m, [x, from], [x, front(deck, s)], 1.05, 1.13, 0.44, KERB);
      continue;
    }
    along(side, 0.3, shut, foot - 1, -DECK - 1, -0.7, CONCRETE);
    along(s * (WAY - 2.6), 0.2, from, shut, -DECK - 1, -0.7, GLOOM);
    for (let z = LANE + 1; z < shut; z += 6.4)
      m.box(
        [side, -DECK - 0.5, z],
        [0.4, DECK - 0.1 + slope(0, z), 0.9],
        CONCRETE,
      );
    serviceLane(m, top, deck, s);
  }
  if (deck.name === "M")
    recycling(
      m,
      -WAY - 0.02,
      -DECK + streetBelow(deck, -WAY, LANE + 14.6),
      LANE + 14.6,
    );

  // ----- the open storey underneath -----
  for (const box of deck.halls) {
    const under = clip(
      edge,
      Math.min(box[0], box[2]) - 1.5,
      27,
      Math.max(box[0], box[2]) + 1.5,
      box[3] + 2,
    );
    if (under.length < 3) continue;
    top.add(under, (x, z) => -DECK + streetBelow(deck, x, z) + 0.05, TOP.under);
    m.plate({ y: -0.95, p: under }, paint("#7d776d"));
    const [x0, x1] = [
      Math.min(...under.map((p) => p[0])),
      Math.max(...under.map((p) => p[0])),
    ];
    wall(
      m,
      [x0 + 0.4, 28.5],
      [x1 - 0.4, 28.5],
      -DECK - 1,
      -0.5,
      0.3,
      paint("#8f887c"),
    );
    m.fine = true;
    // Columns stand between the noses of the cars, never on a space.
    deckBays(deck, true).forEach(({ x, z, turn, length }, i) => {
      if (i % (lanes ? 3 : 6) || x < x0 || x > x1) return;
      const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
      const n = length / 2 + 0.42;
      const p: Point = [x + sin * n + cos * 1.25, z + cos * n - sin * 1.25];
      if (!onDeck(deck, p[0], p[1])) return;
      m.box([p[0], -DECK - 0.5, p[1]], [0.6, DECK, 0.6], SHADE);
      m.box(
        [x - sin * 5, -1.05, z - cos * 5],
        [1.3, 0.05, 0.14],
        lamp("#fff6e0", 1),
      );
    });
    m.fine = false;
  }

  // ----- the rim -----
  const turnOf = Math.sign(
    edge.reduce((sum, [x, z], i) => {
      const [u, v] = edge[(i + 1) % edge.length];
      return sum + x * v - u * z;
    }, 0),
  );
  const boards: Board[] = [];
  const parts = rims.flatMap((line) =>
    line
      .slice(1)
      .map((b, i): Point => [(line[i][0] + b[0]) / 2, (line[i][1] + b[1]) / 2]),
  );
  // Sides with a parapet and railing, joined where they meet.
  const runs: Point[][] = [];
  const join = (a: Point, b: Point) => {
    const last = runs[runs.length - 1];
    const end = last?.[last.length - 1];
    if (end && Math.hypot(end[0] - a[0], end[1] - a[1]) < 0.05) last.push(b);
    else runs.push([a, b]);
  };
  edge.forEach((a, i) => {
    const b = edge[(i + 1) % edge.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.6) return;
    const [mx, mz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const out: Point = [
      ((b[1] - a[1]) / l) * turnOf,
      ((a[0] - b[0]) / l) * turnOf,
    ];
    if (parts.some(([x, z]) => Math.hypot(x - mx, z - mz) < 0.3)) {
      join(a, b);
      if (parked && mx < 9) openStorey(m, a, b, out);
      return;
    }
    // The mouth of the ramp stays open.
    const half = hallAt(deck, mx);
    if (Math.abs(mx) < half - 1 && mz > from - 2) return;
    if (
      Math.abs(Math.abs(mx) - half) < 1.5 &&
      Math.abs(out[0]) > 0.9 &&
      mz > from
    ) {
      if (lanes)
        laneSide(
          m,
          Math.sign(mx) * half,
          Math.max(a[1], b[1]),
          gatesAt(deck, mx),
        );
    } else if (
      !lanes &&
      out[1] > 0.9 &&
      Math.min(Math.abs(a[0]), Math.abs(b[0])) < 9
    )
      mouth(m, a, b, out);
    else if (mz > 33 && l > 3) openSide(m, a, b, out, deck.name === "M");
    else {
      closedSide(m, a, b, out);
      for (const [p, q] of freeOf(deck, a, b, out)) join(p, q);
    }
  });
  // The outline may start in the middle of a run.
  const [first, last] = [runs[0], runs[runs.length - 1]];
  if (
    runs.length > 1 &&
    Math.hypot(
      last[last.length - 1][0] - first[0][0],
      last[last.length - 1][1] - first[0][1],
    ) < 0.05
  )
    runs[0] = [...last, ...(runs.pop() ? first.slice(1) : [])];
  for (const run of runs)
    for (const piece of ways.reduce(
      (list: Point[][], way) => list.flatMap((line) => cut(line, way.gap)),
      [turnOf > 0 ? run : [...run].reverse()],
    ))
      rim(m, piece, { near, turns: ways.flatMap(({ gap }) => gap) });
  if (parked)
    boards.push(...arcade(m, LAKESIDE, [["", 0, "", 0], []], CONCRETE));
  else
    deck.shops.forEach(({ tenants }, i) => {
      boards.push(...arcade(m, rims[i], tenants, CONCRETE));
    });
  boards.push(...podiums(m, deck), ...porches(m, deck));
  for (const way of ways) descend(m, near, top, way);
  for (const [at, turn] of LIFTS[deck.name] ?? [])
    liftHouse(m, [at[0], 0.12, at[1]], turn);
  if (deck.name === "M") {
    plotSide(m, top);
    // Over the inlet to Cluster A.
    const [from, to]: [Point, Point] = [
      [52.7, -62.6],
      [52.7, -82.9],
    ];
    const ground = ([x, z]: Point) => -DECK + streetBelow(deck, x, z) + 0.15;
    lakeBridge(m, near, [from, to], [ground(from), ground(to)]);
  }
  lakeWalk(near, top, deck);

  // ----- street furniture, seen from nearby -----
  m.fine = true;
  for (const s of [-1, 1]) {
    bowl(m, s * (r - 1.7), 4.4);
    bowl(m, s * (PIT + 2.2), pit - 2.5);
    bowl(m, s * (PIT + 2), -pit + 2.4);
    bowl(m, s * (r - 1.9), -5.8);
    discLamp(m, s * (r - 1.2), -1.5, 0.3 * s, 0.1);
    discLamp(m, s * (PIT + 3.4), r - 4.3, 1.2, 0.1);
    discLamp(m, s * (kerb + 5.4), 15.2, 0.5 * s, 0.1);
    discLamp(m, s * (kerb + 5.4), -14.6, -0.5 * s, 0.1);
    sign(m, s * (kerb + 4), 18, s > 0 ? 0.4 : -0.4, "#efece4", "#2d2c2a");
    bollards(m, [s * (kerb + 6.7), -3.4], [s * (kerb + 6.7), 3.4], 1.7);
    for (const z of [from + 12, from + 32])
      if (z < foot - 4)
        m.at(s * (WAY - 1), slope(0, z), z, 0, () =>
          mast(m, 0, 0, s > 0 ? Math.PI : 0, 1),
        );
    if (!lanes) continue;
    const aisle = deck.aisles[s < 0 ? 0 : 1];
    barrier(m, s * (aisle - 3.8), 35.7, s > 0 ? 0 : Math.PI);
    sign(m, s * (aisle - 5.6), 35.7, 0, "#2161ad", "#f4f3ee");
  }
  for (const [x, z] of poles(deck)) mast(m, x, z, 0, 2);
  for (let z = from + 10; z < foot - 4; z += 11)
    m.at(0, slope(0, z), z, Math.PI / 2, () => discLamp(m, 0, 0, 0, 0.1));
  if (deck.name === "M") locker(m, -(deck.half[0] - 2.1), LANE - 1.2, Math.PI);
  wayDown(m, top, pit);
  // Lamps with one arm on the walk beside the car parks by the lake.
  for (const rim of rims) {
    const line = parallel(rim, 2.1);
    let rest = 6;
    line.slice(1).forEach((b, i) => {
      const a = line[i];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (; rest < l; rest += 17) {
        const p: Point = [
          a[0] + ((b[0] - a[0]) * rest) / l,
          a[1] + ((b[1] - a[1]) * rest) / l,
        ];
        if (onDeck(deck, p[0], p[1]))
          armLamp(m, p, Math.atan2(a[1] - b[1], b[0] - a[0]) + Math.PI);
      }
      rest -= l;
    });
  }
  if (deck.name === "K") {
    // Its island is planted, not only set with bowls.
    for (let i = 0; i < 26; i++) {
      const a = 0.62 + ((i % 13) / 12) * (Math.PI - 1.24);
      const d = i % 2 ? r - 1.6 : r - 3.6;
      const [x, z] = [Math.sin(a) * d * (i < 13 ? 1 : -1), Math.cos(a) * d];
      if (Math.abs(x) > PIT + 1)
        m.add(
          new THREE.IcosahedronGeometry(0.5 + (i % 3) * 0.12, 1).translate(
            x,
            0.6,
            z,
          ),
          leaf(i % 2 ? "#5a6b33" : "#46592a"),
        );
    }
  }
  m.fine = false;

  canopies(m, deck);
  bayFurniture(m, deck);
  // The board hangs on the front wall, right of the way in.
  const face = new THREE.Group();
  const at: Point = [
    lanes ? deck.half[1] + 0.5 : MOUTH + 0.9,
    front(deck, 1) + 0.2,
  ];
  m.at(at[0], 1.02, at[1], 0, () => {
    face.add(clusterBoard(m, deck));
  });
  face.position.set(at[0], 1.02, at[1]);
  const group = m.build();
  // The things on the deck are all fine parts: in the early step that list is empty.
  group.add(
    top.build(deck),
    face,
    ...near.build().children,
    ...own,
    ...deckThings(
      deck,
      rims,
      ways.map(({ bin }) => bin),
    ),
  );
  if (boards.length) group.add(shopNames(boards));
  group.rotation.y = deck.turn;
  return group;
}
