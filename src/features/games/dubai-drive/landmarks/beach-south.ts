import { darkRoof, glass, lit, shell, stoneWall } from "./beach-fronts";
import {
  bank,
  bed,
  graphite,
  guard,
  ink,
  oak,
  pergola,
  rust,
  slats,
  stepsOf,
  strip,
  terraceOf,
  travertine,
  umber,
} from "./beach-kit";
import { cheesecake, eataly, plaza, street } from "./beach-plaza";
import {
  golden,
  petrol,
  piers,
  plazaFront,
  shelf,
  shingles,
} from "./beach-shelves";
import { lamp, metal, paint, paved, weave } from "./coat";
import { field, Stage, spread } from "./jbr-stage";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { potted } from "./street-green";
import { bulbs, parasol, terrace, uplight } from "./street-kit";
import { blade, board, letters, shape } from "./street-signs";

const MIDDLE: Point = [-855, 215];

/** eatgreek at the north, the pizzeria in the middle, Awani at the south. */
function antica(s: Stage) {
  const { m } = s;
  const R: Point[] = [
    [-816.2, 131.7],
    [-826.2, 143.6],
    [-828.6, 141.7],
    [-834.1, 147.7],
    [-836.2, 145.7],
    [-847.4, 157.2],
    [-851.3, 167.7],
    [-843.1, 186.6],
    [-838, 185.1],
    [-833.3, 183.9],
    [-828.8, 183.5],
    [-824.3, 184.1],
    [-805.3, 163.3],
    [-798, 146.9],
  ];
  const dark = stoneWall("#5d5148", 1, 0.5);
  shell(s, R, 5.7, stoneWall("#8e8377"), { rim: 0 });
  // Rooms upstairs under a flat dark roof.
  const [cx, cz] = s.p([-824, 160]);
  m.at(cx, 5.7, cz, 0.86, () => {
    m.box([0, 0, 2], [34, 2.9, 14], paint("#4a3a2c", 0.5));
    panel(m, -16.6, 16.6, 0.2, 2.7, 9.05, paint("#8a6a44", 0.8));
    m.box([-3, 2.9, 1], [34, 0.34, 25], darkRoof);
    m.box([-3, 2.86, 1], [33.4, 0.03, 24.4], lamp("#e8b878", 0.35));
    for (const x of spread(-19, 13, 6))
      m.box([x, 0, 13], [0.16, 2.9, 0.16], ink);
  });
  // North front with its terrace behind a wall of grey stone.
  const T = 1.4;
  s.at(
    [-808.4, 136],
    40,
    () => {
      m.box([0, 0, 0], [22, T, 6.4], stoneWall("#8c8a86", 1.6, 0.7));
      m.box([0, T, 0], [22.2, 0.06, 6.6], paved("#a39c90", 1.2, 0.6, 0.3));
      m.at(0, T, 0, 0, () => {
        guard(m, -11, 11, 0.02, 3.1);
        terrace(m, field(-10.4, 10.4, -2.8, 2.8), {
          seed: 101,
          sets: [
            {
              seats: 4,
              chair: { kind: "wood", color: "#c9b48f", pad: "#efece5" },
              table: { shape: "square", size: 0.8, color: "#d8c8a8", laid: 4 },
            },
          ],
          parasol: { wide: 3, color: "#5f8fb5", closed: true, foot: "plate" },
          shaded: 0.9,
        });
      });
    },
    0.2,
  );
  s.on(
    R[13],
    R[0],
    (l) => {
      glass(m, [1, l - 8], 3.2, { doors: [2, 6], seed: 102 });
      shelf(m, [0, l - 6.4], { y: 3.3 });
      lit(m, "eatgreek", [l - 11, 3.86, 0.92], 0.5, { color: "#7fe0d8" });
      // Closed cube of travertine and beside it a tall black slab.
      m.box([l - 3, 0, -2.4], [6.6, 5.2, 6.8], travertine);
      m.box([l - 7.2, 0, 0.5], [1.1, 6, 0.6], ink);
      letters(m, "eatgreek", [l - 7.2, 3.6, 0.82], 0, {
        high: 0.42,
        up: 1,
        color: "#ffffff",
        light: "front",
      });
      letters(m, "kouzina", [l - 6.86, 3.1, 0.82], 0, {
        high: 0.16,
        up: 1,
        color: "#5fd8cf",
        light: "front",
      });
    },
    T,
  );
  // The pizzeria: golden name on the band, piers of dark stone.
  terraceOf(
    s,
    [304.6, 344],
    7.4,
    [
      [-847.8, 158],
      [-836, 145],
      [-834, 147],
      [-828.4, 141],
      [-826, 142.9],
      [-816, 131],
    ],
    0.85,
  );
  stepsOf(s, [305, 330], 7.4, 0.85, 5, 0.38, [305.4, 313.6, 321.8, 329.6]);
  stepsOf(s, [334, 342], 7.4, 0.85, 5, 0.38, [334.4, 341.6]);
  strip(s, [330.2, 333.8], [4.8, 7.4], { green: "straw", high: 0.7, seed: 14 });
  s.on(
    R[0],
    R[1],
    (l) => {
      piers(m, [0.6, 5.4, 10.2, l - 0.5], 3.7, dark);
      for (const [a, b, q] of [
        [1.2, 4.9, 104],
        [6, 9.7, 105],
        [10.8, l - 1, 106],
      ])
        glass(m, [a, b], 3.5, {
          doors: [1],
          open: q === 105 ? [1] : [],
          seed: q,
          room: { tone: 0.05 },
        });
      shelf(m, [6.2, l + 0.4], { y: 3.75 });
      m.box([3, 0, -2.6], [6.4, 5.8, 6.2], travertine);
      lit(m, "L'ANTICA PIZZERIA", [l - 4.3, 4.42, 0.93], 0.5, {
        color: golden,
        wide: 7.4,
        font: "roman",
      });
      lit(m, "da Michele", [l - 4.3, 4.02, 0.93], 0.2, {
        color: golden,
        font: "script",
      });
      pergola(m, [7, l + 4], [-5, 0.4], [4.9, 7.4], { look: umber, bays: 3 });
      terrace(m, field(0.4, l - 0.2, 1, 4.6), {
        seed: 107,
        sets: [
          {
            seats: 4,
            chair: { kind: "bentwood", color: "#1f1e1d" },
            table: { shape: "square", size: 0.8, color: "#efe9de", laid: 5 },
          },
        ],
        parasol: { wide: 3, color: "#f0ede6", closed: true, foot: "plate" },
        shaded: 0.7,
        margin: 0.15,
      });
    },
    0.85,
  );
  s.on(
    R[2],
    R[3],
    (l) => {
      // Dark glass box behind a frame of thin steel over both floors.
      glass(m, [0.3, l - 0.3], 3.6, {
        doors: [2],
        seed: 108,
        room: { tone: 0.05 },
      });
      m.box([l / 2, 3.7, 0], [l + 0.2, 1, 1], ink);
      for (const x of spread(0, l, 7))
        m.box([x, 0, 1.1], [0.1, 7.6, 0.1], umber);
      for (const y of [3.7, 7.5])
        m.box([l / 2, y, 1.1], [l + 0.3, 0.14, 0.14], umber);
      guard(m, 0, l, 4.75, 0.4);
    },
    0.85,
  );
  s.on(
    R[4],
    R[5],
    (l) => {
      // Awani: folding doors in warm light, a white band bent outwards.
      glass(m, [0.6, l - 1], 3.2, {
        doors: [1, 3, 5, 7],
        open: [1, 3, 5],
        frame: "#7a5236",
        seed: 109,
        bay: 1.8,
        room: { tone: 0, wall: "#c9a06a" },
      });
      shelf(m, [-0.4, l * 0.55], { y: 3.45, out: 1.1 });
      m.at(l * 0.55, 0, 0, -0.16, () =>
        shelf(m, [-0.2, l * 0.46], { y: 3.45, out: 1.1 }),
      );
      lit(m, "AWANI", [l * 0.42, 4, 1.14], 0.6, { color: "#fff3d6" });
      pergola(m, [2, l - 1], [-5.6, 0.2], [4.55, 7.2], {
        look: oak,
        bays: 4,
        slat: 0.36,
      });
      m.box([1, 7.4, -4], [7, 0.24, 9], paint("#efece4", 0.4));
      terrace(m, field(0.2, l - 0.4, 1.2, 5), {
        seed: 110,
        sets: [
          {
            seats: 4,
            chair: { kind: "metal", color: "#3a3632" },
            table: { shape: "square", size: 0.8, color: "#4a3a2e", laid: 6 },
          },
        ],
        parasol: {
          wide: 3,
          color: "#d9cbb0",
          closed: true,
          foot: "drum",
          pole: "#26272a",
        },
        shaded: 0.6,
        margin: 0.15,
      });
      for (const x of [0.4, 5, 9.6, l - 0.8])
        potted(m, [x, 0, 5.5], {
          shape: "egg",
          wide: 0.95,
          high: 1.05,
          color: "#f1efe9",
          plant: "areca",
          grows: { high: 1.4, wide: 1.2 },
        });
      for (const k of [0, 1, 2, 3])
        bulbs(
          m,
          [
            [2 + k * 4, 6.9, -0.4],
            [1 + k * 4.4, 4.4, 5.4],
          ],
          { gap: 0.55 },
        );
      m.box([4.4, 0, 6.2], [1.6, 1.05, 0.6], paint("#efece6", 0.8));
      lit(m, "AWANI", [4.4, 0.55, 6.52], 0.3);
    },
    0.85,
  );
  // Black gable that leans, the golden sign high up on it, a fin of pale stone.
  s.on(R[5], R[6], (l) => {
    m.box([l / 2, 0, -1], [l + 0.4, 8.8, 2.4], paint("#232324", 0.25), 0, 0.03);
    letters(m, "AWANI", [l / 2, 7.9, 0.4], 0, {
      high: 0.55,
      color: "#f3dca0",
      light: "front",
      deep: 0.05,
    });
    m.box([l / 2, 4.9, 0.26], [2.4, 2.7, 0.14], paint("#e8c469", 1));
    letters(m, "A", [l / 2, 6.2, 0.35], 0, {
      high: 1.9,
      color: "#232324",
      font: "heavy",
    });
    m.box([l + 0.6, 0, -0.4], [0.6, 9.4, 2.6], stoneWall("#cfc6b6", 1, 0.6));
  });
  // The lane: travertine in long courses, tall windows with white ornaments, steel.
  s.on(R[6], R[7], (l) => {
    m.box([l / 2, 0, -1.4], [l, 8.8, 3], travertine);
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * 2.1;
      m.box([x, 0.4, 0.14], [1.8, 4.3, 0.1], ink);
      panel(m, x - 0.78, x + 0.78, 0.6, 4.5, 0.21, lamp("#d8efd0", 0.7));
      shape(m, "leaf", [x, 3.3, 0.24], 0, { size: 1.3, color: "#f7faf2" });
      shape(m, "leaf", [x, 1.8, 0.24], 0, {
        size: 1.3,
        color: "#f7faf2",
        roll: 3.1,
      });
    }
    m.box(
      [12.2, 0, 0.1],
      [1.4, 8.8, 0.3],
      weave("#d8cbb0", "#b5a484", 0.42, 0.4),
    );
    m.box([l - 4, 0, 0.12], [8, 8.8, 0.3], shingles);
    for (const x of spread(1, l - 1, 9))
      uplight(m, [x, 0, 0.6], 0, { high: 5 });
    for (const x of [2.4, 13])
      potted(m, [x, 0, 1], {
        shape: "tall",
        wide: 0.6,
        high: 1.1,
        color: "#1f2022",
        made: "metal",
        plant: "bush",
        grows: { petals: ["white"] },
      });
  });
  plazaFront(s, R[7], R[9], { seed: 111, names: [{ x: 5, words: "AWANI" }] });
  plazaFront(s, R[9], R[11], {
    seed: 113,
    awnings: [{ x: 4.6, rows: ["AWANI", "RESTAURANT"] }],
  });
  s.on(R[11], R[12], (l) => {
    for (const x of [3, 11, 19])
      glass(m, [x, x + 6.4], 3.6, {
        trade: "clothes",
        doors: [2],
        seed: 115 + x,
      });
    slats(m, [0.6, l - 0.6], [4.2, 5.6], {
      look: rust,
      step: 0.26,
      high: 0.14,
    });
  });
  s.on(R[12], R[13], (l) =>
    glass(m, [1, l - 1], 3.6, { trade: "food", doors: [3], seed: 119 }),
  );
}

/** Terrace full of closed petrol parasols, a pale tower with upright letters. */
function zouzou(s: Stage) {
  const { m } = s;
  const R: Point[] = [
    [-858.6, 176.9],
    [-872.9, 192.9],
    [-866.1, 198.5],
    [-861.2, 203.2],
    [-856.5, 204.8],
    [-851.8, 200.7],
    [-847.7, 197.8],
    [-844.4, 196],
    [-848.1, 190.7],
    [-849.8, 187.6],
    [-850.8, 183.9],
  ];
  const T = 0.9;
  shell(s, R, 5.7, stoneWall("#8a7f73"), { rim: 0 });
  terraceOf(
    s,
    [364, 392],
    9,
    [
      [-874, 193.6],
      [-858, 176],
    ],
    T,
  );
  // Six long low steps fan out from the walk, a bed of silver shrubs beside them.
  stepsOf(s, [347.4, 362], 12.6, T, 6, 0.92);
  terraceOf(
    s,
    [346, 363.4],
    12.6,
    [
      [-858.4, 176.4],
      [-851.4, 183],
      [-845, 176],
      [-851, 168.4],
    ],
    T,
  );
  bed(s, [bank(343.6, 5), bank(346.8, 5), bank(346.8, 15), bank(344.8, 16)], {
    green: "grey",
    high: 0.7,
    petals: ["magenta"],
    bloom: 0.18,
    seed: 21,
  });
  strip(s, [365, 379], [5, 8.8], { green: "ficus", high: 0.85, seed: 22 });
  stepsOf(s, [380, 391], 9, T, 5, 0.4, [380.4, 390.6]);
  bed(s, [bank(383, 13), bank(390, 12), bank(394, 16), bank(388, 20)], {
    green: "olive",
    high: 0.6,
    seed: 24,
  });
  s.on(
    R[0],
    R[1],
    (l) => {
      // Square tower of pale slabs at the corner, loggia with timber beside it.
      m.box([1.5, 0, 0.6], [3, 8.8, 3.4], stoneWall("#d3cabb", 1, 0.6));
      letters(m, "ZOUZOU", [0.9, 6.2, 2.32], 0, {
        high: 0.6,
        up: 1,
        color: golden,
        metal: true,
        deep: 0.06,
        light: "back",
      });
      letters(m, "زوزو", [2.2, 7, 2.32], 0, {
        high: 0.5,
        up: 1,
        color: golden,
        metal: true,
        deep: 0.05,
        light: "back",
      });
      glass(m, [3.4, 11.4], 3.3, {
        doors: [2],
        open: [2],
        seed: 121,
        room: { tone: 0 },
      });
      glass(m, [12.6, l - 0.6], 3.3, {
        doors: [1, 3],
        seed: 122,
        room: { tone: 0 },
      });
      piers(m, [12, l - 0.2], 3.4, travertine, 0.8);
      shelf(m, [3, l + 0.6], { y: 3.5 });
      lit(m, "ZOUZOU", [8.4, 4.04, 0.93], 0.42, { color: golden });
      pergola(m, [6, l + 0.6], [-6, 0.2], [4.6, 7.3], {
        look: umber,
        bays: 5,
        slat: 0.42,
      });
      for (const x of spread(7.4, l - 0.6, 4))
        m.box([x, 7.62, 0.3], [0.2, 0.18, 0.2], lamp("#ffb861", 1));
      for (const x of [4, 9, 14, 19])
        parasol(m, [x, 4.62, -2.6], 0, {
          wide: 2.8,
          color: petrol,
          closed: true,
          pole: "#f1efea",
        });
      terrace(m, field(3.2, l + 0.4, 1.2, 12), {
        seed: 123,
        sets: [
          {
            seats: 4,
            chair: { kind: "wood", color: "#f1efea", pad: "#1c9aa0" },
            table: { shape: "square", size: 0.8, color: "#f3f1ec", laid: 5 },
          },
        ],
      });
      // The parasols stand shoulder to shoulder along the edge.
      for (let k = 0; k < 13; k++)
        parasol(m, [3.6 + k * 1.45, 0, 12.6 - ((k * 5) % 3) * 0.25], 0, {
          wide: 2.8,
          high: 2.1,
          color: petrol,
          closed: true,
          pole: "#f1efea",
          foot: "plate",
        });
      for (let k = 0; k < 8; k++)
        parasol(m, [4.4 + k * 2.3, 0, 7.4], 0, {
          wide: 2.8,
          high: 2.1,
          color: petrol,
          closed: true,
          pole: "#f1efea",
          foot: "plate",
        });
      for (const k of [0, 1, 2])
        bulbs(
          m,
          [
            [4 + k * 6, 7.2, 0.4],
            [6 + k * 6, 3.6, 12],
          ],
          { gap: 0.6 },
        );
      m.box([l - 2, 0, 12.4], [1.4, 1.1, 0.6], rust);
      lit(m, "ZOUZOU", [l - 2, 0.6, 12.72], 0.22);
    },
    T,
  );
  s.on(R[10], R[0], (l) => {
    m.box([l / 2, 3.8, -0.2], [l, 4.6, 1], travertine);
    m.box([l / 2, 4.6, 0.32], [l - 1.4, 3, 0.1], rust);
    slats(m, [0.4, l - 0.4], [0.4, 3.6], {
      look: graphite,
      step: 0.34,
      high: 0.24,
    });
  });
  s.on(R[9], R[10], (l) => m.box([l / 2, 0, 0.1], [l, 8.8, 0.3], shingles));
  s.on(R[8], R[9], (l) => m.box([l / 2, 0, 0.1], [l, 8.8, 0.3], shingles));
  s.on(R[7], R[8], (l) => {
    m.box([l / 2, 0, 0.1], [l, 7, 0.3], paved("#7b847e", 1.6, 0.2, 0.3));
    for (const x of spread(0.6, l - 0.6, 4))
      uplight(m, [x, 0, 0.6], 0, { high: 5 });
  });
  plazaFront(s, R[4], R[7], {
    seed: 125,
    names: [{ x: 4.4, words: "ZOUZOU", high: 0.55 }],
    awnings: [
      { x: 4.4, rows: ["ZOUZOU", "TURKISH LEBANESE RESTAURANT"] },
      { x: 10.4, rows: ["ZOUZOU", "TURKISH LEBANESE RESTAURANT"] },
    ],
  });
  s.on(R[1], R[3], (l) => {
    m.box([l / 2, 0, 0.06], [l, 5.6, 0.16], stoneWall("#cbc1b0", 1.6, 0.3));
    m.box([l - 4, 0, 0.16], [7.4, 8.8, 0.3], shingles);
    m.box([1.4, 0, 0.6], [1.1, 5.4, 1.4], travertine, 0, 0.08);
    blade(m, [6.4, 2.4, 0.4], 0, {
      w: 0.7,
      h: 1.1,
      color: "#15407a",
      lit: true,
      rows: [
        { words: "المواقف", high: 0.13 },
        { words: "PARKING", high: 0.11 },
        { shapes: ["lift"], high: 0.34 },
      ],
    });
    for (const x of spread(1, l - 1, 6))
      uplight(m, [x, 0, 0.7], 0, { high: 5 });
  });
}

/** Restaurant with a long pale band, joined to Zou Zou by a small bridge. */
function changs(s: Stage) {
  const { m } = s;
  const R: Point[] = [
    [-876.4, 199.8],
    [-890.9, 215.7],
    [-883.6, 221.2],
    [-874.8, 225.1],
    [-872.9, 221.2],
    [-870.1, 216.7],
    [-867.4, 212.4],
    [-864.8, 209.3],
  ];
  const T = 0.8;
  shell(s, R, 5.7, stoneWall("#8a7f73"), { rim: 0 });
  terraceOf(
    s,
    [397, 427],
    10,
    [
      [-891.6, 216.4],
      [-876, 199],
    ],
    T,
  );
  strip(s, [398, 419], [7.6, 9.8], { green: "ficus", high: 0.95, seed: 31 });
  stepsOf(s, [420, 426.6], 10, T, 5, 0.4, [420.4, 426.2]);
  strip(s, [398, 412], [4.9, 7], {
    green: "straw",
    high: 0.6,
    petals: ["red"],
    bloom: 0.1,
    seed: 32,
  });
  s.on(
    R[0],
    R[1],
    (l) => {
      piers(m, [0.8, 7, 13.2, l - 0.6], 3.5, travertine, 0.9);
      for (const [a, b, q] of [
        [1.4, 6.4, 131],
        [7.6, 12.6, 132],
        [13.8, l - 1.2, 133],
      ])
        glass(m, [a, b], 3.4, {
          doors: [1],
          frame: q === 132 ? "#a3232b" : "#1c1c1d",
          seed: q,
          room: { tone: 0 },
        });
      shelf(m, [0, l + 0.6], { y: 3.6 });
      lit(m, "P.F. CHANG'S", [l / 2 + 2, 4.14, 0.93], 0.42, {
        color: golden,
        font: "roman",
      });
      pergola(m, [0.6, l * 0.52], [-6, 0.1], [4.7, 7.4], {
        look: umber,
        bays: 3,
      });
      m.box([1, 4.7, -2], [1.4, 3.4, 5], stoneWall("#d3cabb", 1, 0.6));
      terrace(m, field(0.6, l, 1.2, 10), {
        seed: 134,
        sets: [
          {
            seats: 4,
            chair: { kind: "wood", color: "#8d6a4a", pad: "#d9cfbe" },
            table: { shape: "square", size: 0.85, color: "#a5805a", laid: 5 },
          },
        ],
        parasol: { wide: 3.2, color: "#a9a7a1", foot: "plate" },
        shaded: 0.6,
      });
      for (const x of [2, 9, 16])
        bulbs(
          m,
          [
            [x, 7, 0.2],
            [x + 3, 4, 9.4],
            [x + 6, 7, 0.2],
          ],
          { gap: 0.6 },
        );
    },
    T,
  );
  s.on(R[7], R[0], (l) => {
    // Timber in a pale frame above, dark panes below.
    m.box([l / 2, 0, 0.05], [l, 5.6, 0.1], stoneWall("#cbc1b0", 1.6, 0.3));
    glass(m, [l - 7, l - 1], 3, { doors: [], seed: 135 });
    m.box([4, 4.4, 0.4], [7.4, 4.2, 0.9], travertine);
    m.box([4, 4.9, 0.9], [6.2, 3.2, 0.1], rust);
    board(m, [9.4, 3.2, 0.2], 0, {
      w: 2,
      h: 1.2,
      color: "#7a1f5a",
      lit: true,
      rows: [
        { words: "المواقف", high: 0.3 },
        { words: "PARKING", high: 0.26 },
      ],
    });
    for (const x of spread(1, l - 1, 5))
      uplight(m, [x, 0, 0.7], 0, { high: 5 });
  });
  s.on(R[1], R[3], (l) => {
    // Black cube upstairs beside a wall of cream ribs.
    m.box([2.6, 4.2, 0.8], [5, 4.6, 2], ink);
    for (let i = 0; i < 14; i++)
      m.box([6 + i * 0.3, 0, 0.3], [0.15, 4.6, 0.3], paint("#e6dcc6", 0.4));
    glass(m, [l - 7, l - 0.8], 3.4, {
      doors: [1],
      seed: 137,
      room: { tone: 0 },
    });
  });
  plazaFront(s, R[3], R[5], {
    seed: 138,
    names: [{ x: 4.8, words: "P.F. CHANG'S" }],
    awnings: [{ x: 4.8, rows: ["P.F. CHANG'S"] }],
  });
  plazaFront(s, R[5], R[7], {
    seed: 141,
    awnings: [{ x: 4.6, rows: ["بي. إف. تشانغز"] }],
  });
  // Footbridge of grey steel between the two roof terraces.
  s.on([-862.6, 197.4], [-873.4, 207], (l) => {
    m.box([l / 2, 4.6, 0], [l + 1.6, 0.45, 2.5], metal("#85898c", 0.2));
    for (const e of [-1.2, 1.2]) guard(m, -0.6, l + 0.6, 5.05, e);
  });
}

export const southHouses = new Stage(MIDDLE).place;

export function beachSouth() {
  const s = new Stage(MIDDLE);
  antica(s);
  zouzou(s);
  changs(s);
  cheesecake(s);
  eataly(s);
  street(s);
  plaza(s);
  return s.build();
}
