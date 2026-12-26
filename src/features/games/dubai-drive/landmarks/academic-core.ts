// The older half of Dubai International Academic City: blocks, courts and palm streets.
import * as THREE from "three";
import { amity } from "./academic-core-amity";
import {
  type Block,
  block,
  fin,
  glassLink,
  lantern,
  lowBlock,
  pavilion,
  porch,
} from "./academic-core-blocks";
import { universityOfDubai } from "./academic-core-dubai";
import { ground, place, signs, type Words } from "./academic-core-kit";
import { carParks } from "./academic-core-parking";
import {
  courtGround,
  courtThings,
  courtTowers,
  fan,
  foodCourt,
  forecourt,
  shops,
} from "./academic-core-plaza";
import type { Vec } from "./coat";
import type { Point } from "./kit";

/** A block from its corners: left and right of the court front, then behind. */
function from(
  [a, b, c, d]: [Point, Point, Point, Point],
  floors: number,
  gate = false,
): Block {
  const at: Point = [
    (a[0] + b[0] + c[0] + d[0]) / 4,
    (a[1] + b[1] + c[1] + d[1]) / 4,
  ];
  const front: Point = [(a[0] + b[0]) / 2 - at[0], (a[1] + b[1]) / 2 - at[1]];
  return {
    at,
    turn: Math.atan2(front[0], front[1]),
    size: [
      Math.hypot(a[0] - b[0], a[1] - b[1]),
      Math.hypot(a[0] - d[0], a[1] - d[1]),
    ],
    floors,
    gate,
  };
}

/** Feet of the blocks; the aerial picture leans, so roofs were moved back. */
const B5 = from(
  [
    [318.5, -1355],
    [347.5, -1325],
    [377.5, -1348],
    [350.5, -1379],
  ],
  4,
);
const B6 = from(
  [
    [357.5, -1275],
    [384.5, -1245],
    [355.5, -1221],
    [327.5, -1252],
  ],
  4,
);
const B7 = from(
  [
    [307.5, -1310],
    [335.5, -1281],
    [304.5, -1257],
    [277.5, -1287],
  ],
  5,
);
const B8 = from(
  [
    [277.5, -1361],
    [303.5, -1331],
    [274.5, -1309],
    [247.5, -1340],
  ],
  6,
  true,
);
const B9 = from(
  [
    [239, -1403],
    [265, -1374],
    [236, -1351],
    [209, -1380],
  ],
  7,
  true,
);
const B10 = from(
  [
    [245, -1449],
    [241.5, -1411],
    [202.5, -1414],
    [206, -1452],
  ],
  9,
  true,
);
const B11 = from(
  [
    [276, -1477],
    [245, -1452],
    [221, -1480],
    [254, -1504],
  ],
  6,
  true,
);
const B12 = from(
  [
    [334.5, -1502],
    [301.5, -1478],
    [277.5, -1505],
    [310.5, -1529],
  ],
  5,
  true,
);
const LOW: [Point, number][] = [
  [[408, -1320.5], 0.02],
  [[525, -1319], 0.02],
  [[432.5, -1265], 0.02],
  [[497, -1263.5], 0.02],
];

/** Hangs words on the court or the road side of a block. */
function on(
  b: Block,
  side: 1 | -1,
  x: number,
  y: number,
  out: number,
  words: Pick<Words, "text" | "wide" | "color" | "board">,
): Words {
  const turn = b.turn + (side < 0 ? Math.PI : 0);
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const z = b.size[1] / 2 + out;
  return {
    ...words,
    turn,
    at: [b.at[0] + x * c + z * s, ground(...b.at) + y, b.at[1] - x * s + z * c],
  };
}

/** Blocks 1 to 12 and the names on their walls. */
function blocks() {
  const group = new THREE.Group();
  const turnFin = (a: Point, b: Point) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  group.add(
    place([222, -1430], 600, (m) => {
      block(m, B10);
      // Stair towers, domed pavilions and porches left and right of the gate.
      const north = turnFin([231, -1455], [206, -1467]);
      const south = turnFin([226, -1403], [198, -1396.5]);
      fin(m, [218.5, -1461], north, [8.6, 37, 26], true);
      fin(m, [212, -1399.8], south, [8.6, 37, 26], true);
      pavilion(m, [200, -1475], north, 18.6);
      pavilion(m, [193, -1387], south, 18.6);
      porch(m, [205.5, -1459], B10.turn + Math.PI - 0.25);
      porch(m, [200.5, -1405], B10.turn + Math.PI + 0.25);
      glassLink(m, [208.5, -1457], [207, -1451], 8);
      glassLink(m, [203.5, -1414.5], [204, -1408.5], 8);
    }),
    place([240, -1420], 480, (m) => {
      block(m, B9);
      block(m, B11);
    }),
    place([292, -1400], 480, (m) => {
      block(m, B12);
      block(m, B8);
      fin(
        m,
        [273, -1489],
        turnFin([283, -1479], [264, -1500]),
        [8.6, 25.5, 25],
        false,
      );
      fin(
        m,
        [288, -1310.5],
        turnFin([300, -1318], [276, -1302]),
        [8, 24, 27],
        false,
      );
    }),
    place([330, -1290], 480, (m) => {
      block(m, B7);
      block(m, B6);
      block(m, B5);
      fin(
        m,
        [331, -1268],
        turnFin([342, -1275], [320, -1261]),
        [8, 19, 25],
        false,
      );
      fin(
        m,
        [324, -1371],
        turnFin([338, -1380], [312, -1363]),
        [7.6, 19, 24],
        false,
      );
      // Lanterns with domes over the stairs of blocks 5 and 6.
      lantern(m, [330.5, -1338.5], B5.turn, 21);
      lantern(m, [339.5, -1235], B6.turn + Math.PI, 21);
    }),
    place([466, -1292], 480, (m) => {
      for (const [at, turn] of LOW)
        lowBlock(m, { at, turn: turn, size: [42, 36], floors: 3 });
    }),
    signs([
      on(B10, -1, 0, 41.6, 0.32, {
        text: "DUBAI INTERNATIONAL ACADEMIC CITY",
        wide: 22,
        color: "#6c7a7c",
      }),
      on(B10, -1, -13.6, 36.9, 0.2, {
        text: "SZABIST",
        wide: 4.6,
        color: "#24306b",
      }),
      on(B10, -1, -14.4, 27.9, 0.25, {
        text: "Curtin University",
        wide: 8,
        color: "#ffffff",
        board: "#1d1d1f",
      }),
      on(B10, 1, 0, 32.4, 1.1, { text: "SZABIST", wide: 5, color: "#24306b" }),
      on(B11, 1, 0, 18.9, 1.15, {
        text: "The British University in Dubai",
        wide: 10.5,
        color: "#54305f",
      }),
      on(B12, 1, 0, 14.4, 1.15, {
        text: "Curtin University",
        wide: 8,
        color: "#ffffff",
        board: "#1d1d1f",
      }),
      on(B6, 1, 0, 9.9, 1.4, {
        text: "AMERICAN UNIVERSITY IN THE EMIRATES",
        wide: 10.6,
      }),
      on(B7, 1, 0, 14.4, 1.15, {
        text: "AMERICAN UNIVERSITY IN THE EMIRATES",
        wide: 10.6,
      }),
      on(B8, 1, 0, 18.9, 1.15, { text: "KHDA", wide: 5, color: "#2d5d8c" }),
      on(B5, 1, 0, 9.9, 1.4, {
        text: "SP JAIN SCHOOL OF GLOBAL MANAGEMENT",
        wide: 10.4,
        color: "#1f3c74",
      }),
      {
        text: "DUBAI INTERNATIONAL ACADEMIC CITY",
        wide: 15,
        at: [172.6, ground(173, -1451) + 1.6, -1451],
        turn: -Math.PI / 2 + 0.09,
      },
      {
        text: "DUBAI INTERNATIONAL ACADEMIC CITY",
        wide: 17,
        at: [169.1, ground(169.5, -1415) + 1.6, -1415],
        turn: -Math.PI / 2 + 0.09,
      },
    ]),
  );
  return group;
}

/** The court between them, the forecourt and the shaded car parks. */
function court() {
  const group = new THREE.Group();
  const shop: Vec = [457.4, ground(461, -1330) + 3.75, -1311.1];
  group.add(
    signs([
      { text: "CIRCLE K", wide: 4, at: shop, turn: 0.02, color: "#ffffff" },
    ]),
    foodCourt(),
    shops(),
    courtGround(),
    courtThings(),
    fan(),
    forecourt(),
    ...carParks(),
  );
  return group;
}

/** The parts one by one, so that each can be built in a moment of its own. */
export const academicParts: [string, () => THREE.Group][] = [
  ["Blocks of Dubai International Academic City", blocks],
  ["Court of Dubai International Academic City", court],
  [
    "Flower towers of Dubai International Academic City",
    () => new THREE.Group().add(...courtTowers()),
  ],
  ["Amity University Dubai", amity],
  ["University of Dubai", universityOfDubai],
];
