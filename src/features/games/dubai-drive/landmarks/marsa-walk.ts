// The pavement of Al Marsa Street from Horizon Tower to the bakery: bricks in
// herringbone, a strip for bicycles in slabs of two greys between yellow lines,
// and what stands on it. After photographs from the street, December 2026.
import { metal, paint } from "./coat";
import type { Point } from "./kit";
import { clipped } from "./marsa-front";
import {
  COURT,
  HEDGE,
  LANES,
  TRAM_LAND,
  WALK,
  WALK_KERBS,
} from "./marsa-ground-data";
import { medianLamp } from "./marsa-median";
import { zebra } from "./marsa-paint";
import { attention, noRiding, toTheBeach } from "./marsa-plates";
import { signal, slotBin, steelPost } from "./marsa-things";
import { dense, Pavement } from "./street-ground";
import { near as close, type Street, shade } from "./street-kit";
import { letters, shape, trafficSign } from "./street-signs";

/** The kerb is one straight line; s metres along it, n metres into the pavement. */
const [O, U]: Point[] = [
  [-193.5, 670.5],
  [-0.6361, 0.7716],
];
export const spot = (s: number, n: number): Point => [
  O[0] + U[0] * s - U[1] * n,
  O[1] + U[1] * s + U[0] * n,
];
const ALONG = Math.atan2(U[1], U[0]);
/** Turn of something that looks down the street, away from the metro. */
const DOWN = Math.atan2(U[0], U[1]);

const BRICK = "#453b3e";
const GREY = "#5c6063";
/** Fields of the pavement between the side lanes, from s to s. */
const FIELDS: Point[] = [
  [36.4, 59.5],
  [86, 110.6],
  [124.4, 191],
];
/** Outer and inner edge of the strip for bicycles. */
const [NEAR, FAR] = [3.4, 6];

/** All of it, in the plan of the Marina, on the paving of the map. */
export function walkGround() {
  const g = new Pavement(() => 0);
  // Herringbone at the towers, running bond on the broad place at the bakery.
  for (const ring of WALK) {
    const plaza = ring.some(([x, z]) => x < -300 && z > 790);
    g.lay(ring, plaza ? "plum" : "zigzag", {
      along: ALONG,
      hue: BRICK,
      worn: 0.2,
    });
  }
  for (const ring of [...LANES, ...COURT])
    g.lay(ring, "asphalt", { up: -0.05, along: ALONG, worn: 0.9 });
  // Gravel beside the tracks of the tram, two fingers below the paving of the map.
  for (const [ring, ...holes] of TRAM_LAND)
    g.lay(ring, "soil", { up: -0.06, holes, hue: "#9d968a", worn: 0.6 });
  // Crossing of the lanes where the strip for bicycles ends, studs beside it.
  zebra(g, spot(171.2, -0.5), spot(171.2, -7), 3.2);
  for (let k = 0; k < 11; k++)
    for (const s of [169, 173.4])
      g.stroke(
        [spot(s, -0.5 - k * 0.6), spot(s + 0.12, -0.5 - k * 0.6)],
        0.12,
        "white",
        "asphalt",
        { up: -0.185 },
      );
  for (const kerb of WALK_KERBS) {
    const line = dense(kerb, 1.4);
    g.kerb(line, {
      up: -0.185,
      high: 0.2,
      laid: "kerb",
      hue: "#a3a098",
      worn: 0.6,
    });
    g.strip(line, "border", [0.15, 0.36], {
      up: 0.012,
      hue: "#83878a",
      worn: 0.5,
    });
  }
  const line = (s0: number, s1: number, n: number, step = 3) =>
    dense([spot(s0, n), spot(s1, n)], step);
  for (const [s0, s1] of FIELDS) {
    // The strip ends straight before each side lane.
    const [a, b] = [s0 + (s0 < 40 ? 0 : 1.6), Math.min(s1 - 1.6, 168.8)];
    g.strip(line(a, b, 0), "cycleway", [NEAR, FAR], {
      up: 0.014,
      hue: GREY,
      worn: 0.5,
    });
    for (const n of [NEAR + 0.06, FAR - 0.06])
      g.stroke(line(a, b, n), 0.12, "yellow", "cycleway", {
        up: 0.014,
        worn: 0.5,
      });
    for (let s = a + 1.2; s + 1.5 < b; s += 4)
      g.stroke(line(s, s + 1.5, (NEAR + FAR) / 2), 0.1, "yellow", "cycleway", {
        up: 0.014,
        worn: 0.6,
      });
    if (b < 168)
      g.stroke([spot(b, NEAR), spot(b, FAR)], 0.12, "yellow", "cycleway", {
        up: 0.014,
      });
    // Triangles as arrows, one for each direction.
    for (const [s, n, way] of [
      [a + 7, NEAR + 0.75, 1],
      [a + 9.4, FAR - 0.75, -1],
      [b - 7, NEAR + 0.75, 1],
    ])
      g.lay(
        [
          spot(s - way * 0.7, n - 0.32),
          spot(s + way * 0.8, n),
          spot(s - way * 0.7, n + 0.32),
        ],
        "cycleway",
        { up: 0.03, paint: "white", worn: 0.6 },
      );
    // Strip of concrete behind it, where the docks for bicycles are bolted down.
    g.strip(line(a, b, 0), "concrete", [FAR + 0.02, FAR + 0.36], {
      up: 0.016,
      hue: "#93918b",
      worn: 0.7,
    });
  }
  // Shafts: round lids in squares of concrete, and a double lid near the bakery.
  for (const [s, n] of [
    [44, 1.9],
    [92, 2],
    [105.6, 1.7],
    [137, 1.9],
    [172.5, 1.95],
  ]) {
    const [x, z] = spot(s, n);
    g.lay(square([x, z], 0.8), "concrete", {
      up: 0.016,
      along: ALONG,
      hue: "#8e8c86",
      worn: 0.8,
    });
    g.lid([x, z], 0.46, 0.008);
  }
  g.cover(spot(171.1, 9.1), [1.8, 1.4], ALONG, 0.014, 0.2);
  g.lay(rect(171.1, 9.1, 2.4, 2), "asphalt", {
    up: 0.012,
    along: ALONG,
    worn: 1,
  });
  return g.build();
}

const rect = (s: number, n: number, l: number, w: number): Point[] => [
  spot(s - l / 2, n - w / 2),
  spot(s + l / 2, n - w / 2),
  spot(s + l / 2, n + w / 2),
  spot(s - l / 2, n + w / 2),
];
const square = ([x, z]: Point, h: number): Point[] => {
  const [c, s] = [Math.cos(ALONG) * h, Math.sin(ALONG) * h];
  return [
    [x - c + s, z - s - c],
    [x + c + s, z + s - c],
    [x + c - s, z + s + c],
    [x - c - s, z - s + c],
  ];
};

export function walkThings(m: Street, near: (p: Point) => Point) {
  const at = (s: number, n: number): [number, number, number] => {
    const [x, z] = near(spot(s, n));
    return [x, 0, z];
  };
  for (const [s, n] of [
    [48, 2.4],
    [86.6, 2.3],
    [126, 2.4],
    [150, 2.3],
    [180.2, 1.1],
  ])
    slotBin(m, at(s, n));
  stele(m, at(52, FAR + 0.5));
  // Dark posts with boards for who drives, seen from behind on the pavement.
  for (const [s, w, h] of [
    [42.4, 0.75, 1.1],
    [57, 0.62, 0.9],
    [101, 0.75, 1.1],
    [141, 0.62, 0.9],
  ])
    board(m, at(s, 0.75), [w, h]);
  const steel = metal("#a5a8a8", 0.05);
  for (const s of [39.5, 126]) steelPost(m, at(s, 8.4), 4, 0.075);
  close(m, () => {
    const [x, , z] = at(62.6, 1.2);
    m.at(x, 0, z, DOWN, () =>
      m.bar(
        [
          [0, 0, 0],
          [0, 2.6, 0],
        ],
        0.04,
        steel,
        7,
      ),
    );
  });
  walkerSign(m, at(174.5, 2.5));
  roundSign(m, at(169.4, 7.4));
  // Signals at both ends of the crossing, heads for people on foot under them.
  for (const [s, n, turn, walk] of [
    [168.9, 0.7, DOWN + Math.PI, -Math.PI / 2],
    [169.6, -7.7, DOWN + Math.PI, Math.PI / 2],
  ]) {
    signal(m, at(s, n), turn, { way: 0, heads: 2, walk });
    const [x, , z] = at(s, n);
    m.box([x, 1.05, z], [0.16, 0.24, 0.2], paint("#e3b41f", 0.15));
  }
  // Warnings of the tram at the kerb and on the median, the way to the beach.
  attention(m, at(82, 2), DOWN + Math.PI);
  attention(m, at(124, -8.9), DOWN + Math.PI);
  toTheBeach(m, at(128, 2.3), DOWN + Math.PI);
  noRiding(m, at(42.4, 0.75), DOWN);
  trafficSign(m, "stop", at(74.5, 2.4), DOWN + Math.PI, {
    high: 2.2,
    size: 0.45,
  });
  // The median: a lamp every forty metres, posters on two, signals on the last.
  medianLamp(m, at(108, -8.9), { poster: true });
  medianLamp(m, at(148, -8.9), { poster: true });
  medianLamp(m, at(188, -8.9), { arm: 4.2 });
  // Where the edge of the tram's land steps back across the lanes that leave the
  // main road, the hedge ends, and goes on beyond them.
  for (const line of HEDGE) {
    const parts: Point[][] = [[]];
    line.forEach((p, i) => {
      if (i && p[0] < line[i - 1][0]) parts.push([]);
      parts[parts.length - 1].push(p);
    });
    for (const part of parts)
      clipped(m, part.map(near), -0.1, {
        wide: 1.2,
        high: 1.15,
        hue: "#6f7a3c",
      });
  }
}

/** Green stele of the rental bicycles, twice a man's width and lit at the edges. */
function stele(m: Street, [x, y, z]: [number, number, number]) {
  m.at(x, y, z, DOWN + Math.PI / 2, () => {
    m.box([0, 0, 0], [1.02, 2.3, 0.2], paint("#17191a", 0.06));
    m.box([0, 0.12, 0], [0.98, 2.1, 0.22], paint("#1f9d57", 0.3));
    for (const e of [0, Math.PI])
      m.at(0, 0, 0, e, () =>
        letters(m, "Careem.", [0.02, 1.2, 0.122], 0, {
          high: 0.34,
          font: "bold",
          color: "#0f1a14",
          stack: false,
        }),
      );
    m.box([0, 2.3, 0], [0.2, 0.14, 0.14], paint("#232527"));
    shade(m, [0, 0, 0], 1.02, 0.24);
  });
}

function board(m: Street, [x, y, z]: [number, number, number], [w, h]: Point) {
  const dark = paint("#3b3f43", 0.06);
  m.at(x, y, z, DOWN + Math.PI, () => {
    m.box([0, 0, 0], [0.12, 3.25, 0.06], dark);
    m.box([0, 3.2 - h, 0.06], [w, h, 0.05], dark);
    close(m, () => {
      for (const k of [0.2, 0.8])
        m.box(
          [0, 3.2 - h + h * k, -0.035],
          [w * 0.9, 0.05, 0.03],
          paint("#55595d", 0.06),
        );
    });
  });
}

/** A tall dark post with a round sign, seen from its edge in every picture. */
function roundSign(m: Street, [x, y, z]: [number, number, number]) {
  const dark = paint("#34373b", 0.05);
  m.at(x, y, z, DOWN, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 3.75, 0],
      ],
      0.05,
      dark,
      8,
    );
    m.bar(
      [
        [0, 3.42, 0.06],
        [0, 3.42, 0.09],
      ],
      0.32,
      dark,
      20,
    );
  });
}

/** Two walkers on yellow-green and the way to tram and metro, before the crossing. */
function walkerSign(m: Street, [x, y, z]: [number, number, number]) {
  m.at(x, y, z, DOWN + Math.PI, () => {
    m.box([0, 0, 0], [0.11, 3.5, 0.06], paint("#3b3f43", 0.06));
    for (const e of [0, Math.PI])
      m.at(0, 0, 0, e, () => {
        m.box([0, 2.78, 0.05], [0.62, 0.62, 0.02], paint("#c5e02a", 0.35));
        shape(m, "walker", [0, 3.09, 0.066], 0, {
          size: 0.46,
          color: "#17181a",
        });
      });
    m.box([0, 2.24, 0.05], [0.95, 0.46, 0.02], paint("#eeefec", 0.25));
    shape(m, "disc", [-0.33, 2.47, 0.066], 0, { size: 0.26, color: "#e6c92a" });
    shape(m, "arrow", [-0.33, 2.47, 0.068], 0, {
      size: 0.16,
      color: "#1b1c1e",
      roll: Math.PI,
      layer: 1,
    });
    for (const dx of [-0.06, 0.2])
      shape(m, "tile", [dx, 2.53, 0.066], 0, {
        size: 0.17,
        tall: 0.2,
        color: "#2a2c2f",
      });
    letters(m, "160m", [0.07, 2.32, 0.066], 0, {
      high: 0.09,
      font: "bold",
      color: "#1b1c1e",
    });
  });
  trafficSign(m, "crossing", [x + 1.2, y, z + 1.4], DOWN + Math.PI, {
    high: 2.8,
    size: 0.66,
  });
}
