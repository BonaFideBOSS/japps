// Marina Walk and Marina Promenade: everything between the fronts of the houses
// and the water on both banks of Dubai Marina, from inlet to inlet. Heights are
// metres above the water, so these models are placed, not stood on the ground.
import * as THREE from "three";
import { adopt, type Point } from "./kit";
import {
  CELL,
  type Cell,
  fittings,
  type Kind,
  pavement,
} from "./marina-walk-bank";
import { EAST, WEST } from "./marina-walk-data";
import { docks, gatesOf } from "./marina-walk-docks";
import { LEVEL, Quay } from "./marina-walk-kit";
import { GOLDEN, goldenMosque, RAHIM, rahimMosque } from "./marina-walk-mosque";
import {
  art,
  fittingsBySign,
  HARBOUR,
  harbour,
  named,
  type Part,
  places,
  pockets,
  restaurants,
  stations,
} from "./marina-walk-parts";
import { basin } from "./marina-walk-water";

/** World metres of the middle of the site. */
const SITE: Point = [-13600, 13200];
/** Metres within which paving and furniture are worth building. */
const [WITHIN, NEAR] = [2600, 760];

const banks = () => ({ west: new Quay(WEST), east: new Quay(EAST) });
let known: ReturnType<typeof banks> | null = null;
const quays = () => {
  known ??= banks();
  return known;
};

/** What the furniture looks like, in metres along each bank. */
const KINDS: Record<"west" | "east", Kind> = {
  east: {
    disc: [[650, 1052]],
    box: [[690, 1420]],
    white: [[2696, 2850]],
    cloth: [[2850, 2990]],
    ban: [
      [650, 1120],
      [1420, 1560],
    ],
  },
  west: { frost: [[1100, 1700]], open: [[3330, 3387]] },
};

/** Cells of a bank in groups of three. */
function along(name: "west" | "east", style: Cell["style"]): Part[] {
  const quay = quays()[name];
  // Besides the gangways there is the way to the deck of the charter kiosk.
  const gates = [...gatesOf(name), ...(name === "east" ? [1350] : [])];
  // Steps to sit on and art stand where benches would.
  const bare =
    name === "east"
      ? [
          [1300, 1358],
          [1046, 1073],
          [856, 951],
          [965, 984],
          [984, 1003],
          [1176, 1190],
          [2272, 2290],
          [3620, 3641],
        ]
      : [[500, 517]];
  const parts: Part[] = [];
  const group = (count: number, passing: boolean) => {
    for (let from = 0; from < quay.length - 4; from += CELL * count) {
      const cells: Cell[] = [];
      const end = Math.min(from + CELL * count, quay.length);
      for (let s = from; s < end - 4; s += CELL)
        cells.push({
          quay,
          from: s,
          to: Math.min(s + CELL, end),
          style,
          gates,
          bare,
          kind: KINDS[name],
        });
      const { x, z } = quay.at((from + end) / 2);
      const at: Point = [Math.round(x), Math.round(z)];
      const build = () => (passing ? fittings : pavement)(cells, at);
      const what = passing ? "railing" : "promenade";
      parts.push({ name: `Dubai Marina ${name} ${what}`, at, build, passing });
    }
  };
  // The ground first, then what stands on it.
  group(3, false);
  group(3, true);
  return parts;
}

/** Lines across the water: metres along the western and the eastern bank. */
const ACROSS: Point[] = [
  [0, 1e9],
  [904, 3600],
  [1560, 3161],
  [2353, 2096],
  [3029, 1501],
  [3545, 290],
  [1e9, 0],
];
/** Metres along the banks by which neighbouring sheets overlap. */
const LAP = 130;
/** Where the sheet goes on beyond the mouths, below the sea of the map. */
const SOUTH: Point[] = [
  [-2300, 100],
  [-1900, -200],
];
const NORTH: Point[] = [
  [-600, -2000],
  [-300, -2300],
  [420, -1300],
];

/** The water from inlet to inlet, in pieces that meet below the bridges. */
function water(): Part[] {
  const { west, east } = quays();
  const line = (quay: Quay, from: number, to: number) =>
    quay
      .span(Math.min(from, quay.length), Math.min(to, quay.length))
      .map(({ x, z }): Point => [x, z]);
  return ACROSS.slice(1).map(([w1, e1], i) => {
    const [w0, e0] = ACROSS[i];
    const [w, e] = [line(west, w0, w1), line(east, e1, e0)];
    const middle = [...w, ...e].reduce(
      (s, p): Point => [s[0] + p[0], s[1] + p[1]],
      [0, 0] as Point,
    );
    const n = w.length + e.length;
    const at: Point = [middle[0] / n, middle[1] / n];
    // The sheet reaches below its neighbours, which may still be on their way.
    const [ww, ee] = [
      line(west, Math.max(w0 - LAP, 0), w1 + LAP),
      line(east, Math.max(e1 - LAP, 0), e0 + LAP),
    ];
    const near = (ring: Point[]) =>
      ring.map(([x, z]): Point => [x - at[0], z - at[1]]);
    const last = i === ACROSS.length - 2;
    return {
      name: "Dubai Marina",
      at,
      build: () =>
        basin(
          near([...w, ...e]),
          near([...ww, ...(last ? NORTH : []), ...ee, ...(i ? [] : SOUTH)]),
          LEVEL - 0.03,
        ),
    };
  });
}

/** Every part with its place in the world, at its own height. */
export function marinaWalk(): [THREE.Group, number, number][] {
  const list: Part[] = [
    ...water(),
    ...docks(quays()),
    ...pockets(),
    ...places(quays()),
    ...art(quays()),
    ...restaurants(quays()),
    ...named(quays()),
    {
      name: "Signs and lawns of Marina Walk",
      at: [0, 0],
      build: () => fittingsBySign(quays()),
    },
    { name: "Water buses", at: [0, 0], build: () => stations(quays()) },
    { name: "Mosque on Marina Walk", at: GOLDEN, build: goldenMosque },
    { name: "Al Rahim Mosque", at: RAHIM, build: rahimMosque },
    { name: "Dubai Harbour letters", at: HARBOUR, build: harbour },
    ...along("west", () => 0),
    ...along("east", (s) => {
      if (s > 3250 && s < 3480) return 1;
      if (s < 702 || s > 1050) return 0;
      return s < 735 ? 3 : 2;
    }),
  ];
  return list.map(({ name, at: [x, z], build, passing, within }) => {
    const group = new THREE.Group();
    group.name = name;
    group.userData.placed = true;
    group.userData.within = within ?? (passing ? NEAR : WITHIN);
    group.userData.raise = () => {
      group.position.y = 0;
      adopt(group, build());
    };
    return [group, SITE[0] + x, SITE[1] + z];
  });
}
