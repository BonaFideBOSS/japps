// Car parks of Dubai International Academic City and Dubai Outsource City:
// roofs with solar panels, pitched sheets and rows of pointed tents.
// After an aerial picture; the tents also after a photograph of 2012.
import {
  area,
  ground,
  KERB,
  LINE,
  pieces,
  place,
  ridge,
  SOLAR,
  STEEL,
  stand,
  TAR,
} from "./academic-core-kit";
import { fabric, type Model } from "./coat";
import type { Point } from "./kit";

type Row = [Point, Point, number];
const SHEET = fabric("#cdb996", 0.12);
const TENT = fabric("#dccba8", 0.15);

const SOUTH_LOT: Point[] = [
  [344, -1206],
  [370, -1220],
  [400, -1226.5],
  [560, -1226],
  [566, -1217],
  [545, -1206],
  [505, -1200],
  [478, -1200],
  [440, -1183],
  [400, -1166],
  [385, -1161],
  [370, -1163],
  [357, -1173],
];
const SOUTH_ROWS: Row[] = [
  [[351, -1203], [367, -1171], 9.6],
  [[363, -1209], [383, -1168], 10],
  [[378, -1213.5], [398, -1172], 10],
  [[393.5, -1217.5], [412.5, -1177.5], 10.4],
  [[410, -1220.5], [427.5, -1184], 10.4],
  [[426, -1222.5], [442.5, -1190], 10.4],
  [[442.5, -1223], [457, -1196], 10.4],
  [[459, -1223], [471, -1201.5], 10.4],
  [[474, -1220], [483, -1206], 7],
  [[488, -1214], [541, -1222], 5.2],
  // The way in passes between these two.
  [[372, -1164.5], [384.6, -1168.5], 5],
  [[395.8, -1172], [440, -1186], 5],
  [[440, -1186], [481, -1205], 5],
];
const NORTH_LOT: Point[] = [
  [326, -1584],
  [332, -1590],
  [394, -1637],
  [401, -1634],
  [429, -1595],
  [428, -1588],
  [371, -1541],
  [360, -1540],
];
const NORTH_ROWS: Row[] = [
  [[338, -1589], [371, -1551], 10.6],
  [[351, -1599], [384.5, -1561], 10.6],
  [[364, -1608.5], [398, -1571], 10.6],
  [[378, -1618], [411, -1581], 10.6],
  [[391, -1628], [424.5, -1590], 10.6],
];
/** Between the three lanes that OpenStreetMap has there. */
const WEST_ROWS: Row[] = [
  [[161.9, -1247.4], [195.8, -1205.3], 8],
  [[175.9, -1257.4], [213.6, -1210.6], 8],
];
const TENT_LOT: Point[] = [
  [1580, -1462],
  [1612, -1526],
  [1620, -1531],
  [1752, -1556],
  [1764, -1555],
  [1825, -1526],
  [1815, -1503],
  [1783, -1445],
  [1773, -1441],
  [1710, -1471],
  [1690, -1427],
  [1680, -1421],
];
const TENT_ROWS: Row[] = [
  [[1586, -1469], [1606, -1515], 5.6],
  [[1602, -1473], [1622, -1519], 11],
  [[1615, -1466], [1641, -1521], 11],
  [[1628, -1459], [1656, -1520], 11],
  [[1641, -1454], [1663, -1500], 11],
  [[1655, -1448], [1678, -1496], 11],
  [[1669, -1443], [1713, -1533], 11],
  [[1684, -1438], [1730, -1533], 11],
  [[1719, -1480], [1748, -1541], 11],
  [[1733, -1475], [1762, -1539], 11],
  [[1746, -1469], [1776, -1533], 11],
  [[1760, -1463], [1788, -1525], 11],
  [[1774, -1460], [1800, -1518], 7],
  [[1786, -1450], [1812, -1510], 5.6],
  [[1622, -1529], [1748, -1552.5], 5],
  [[1599, -1459], [1676, -1426], 5],
];
const PANEL_LOT: Point[] = [
  [1524, -1333],
  [1561, -1413],
  [1570, -1415],
  [1664, -1372],
  [1663, -1360],
  [1620, -1272],
  [1610, -1269],
  [1548, -1300],
];
const PANEL_ROWS: Row[] = [
  [[1563, -1404.5], [1657, -1361.5], 10.6],
  [[1552, -1388], [1649, -1343.5], 10.6],
  [[1545, -1371], [1641, -1327], 10.6],
  [[1537, -1354], [1634, -1310], 10.6],
  [[1531, -1337.5], [1626, -1293.5], 10.6],
  [[1541, -1316], [1616, -1281], 9],
];

/** Asphalt with a kerb, a little above the ground. */
function lot(m: Model, ring: Point[]) {
  area(m, ring, 0.07, TAR, 24);
  ridge(m, [...ring, ring[0]], 0.2, 0.18, KERB);
}

/** What a roof stands on: its middle, way, length and the ground below. */
function frame(
  m: Model,
  [a, b]: Row,
  build: (long: number, y: (x: number) => number) => void,
) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const rise = (ground(...b) - ground(...a)) / long;
  stand(m, mid, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
    build(long, (x) => x * rise),
  );
}

/** Bays of 2.5 m painted on both sides of the posts. */
function bays(m: Model, long: number, wide: number, y: (x: number) => number) {
  const corners: number[] = [];
  for (let i = 0; i <= Math.floor(long / 2.5); i++) {
    const x = -long / 2 + i * 2.5;
    for (const [u, z] of [
      [0, -0.5],
      [0, 0.5],
      [0.1, 0.5],
      [0.1, -0.5],
    ])
      corners.push(x + u, y(x) + 0.12, z * wide);
  }
  pieces(m, corners, LINE);
}

/** One slope of solar panels, or two of cloth, on a row of posts. */
function canopy(m: Model, row: Row, solar: boolean) {
  const wide = row[2];
  frame(m, row, (long, y) => {
    const slope = (z0: number, y0: number, z1: number, y1: number) =>
      m.sheet(
        1,
        1,
        (u, v) => {
          const x = (u - 0.5) * long;
          return [x, y(x) + y0 + (y1 - y0) * v, z0 + (z1 - z0) * v];
        },
        solar ? SOLAR : SHEET,
        [long, wide],
      );
    if (solar) slope(wide / 2, 2.7, -wide / 2, 3.45);
    else {
      slope(wide / 2, 2.5, 0.12, 3.1);
      slope(-wide / 2, 2.5, -0.12, 3.1);
    }
    m.fine = true;
    const n = Math.max(Math.round(long / 7.6), 1);
    for (let i = 0; i <= n; i++) {
      const x = (i / n - 0.5) * (long - 0.8);
      m.box([x, y(x) - 0.4, 0], [0.2, 3.5, 0.2], STEEL);
    }
    bays(m, long, wide, y);
    m.fine = false;
  });
}

/** Pointed tents side by side, two deep where the row is wide. */
function tents(m: Model, row: Row) {
  const wide = row[2];
  const deep = wide > 9 ? 2 : 1;
  const d = wide / deep;
  frame(m, row, (long, y) => {
    const n = Math.round(long / 5.6);
    const w = long / n;
    for (let i = 0; i < n; i++)
      for (let k = 0; k < deep; k++) {
        const x = (i + 0.5) * w - long / 2;
        const z = (k + 0.5) * d - wide / 2;
        m.sheet(
          4,
          1,
          (u, v) => {
            const a = u * Math.PI * 2 + Math.PI / 4;
            const r = (v ? 0.05 : 1) * Math.SQRT1_2;
            return [
              x + Math.cos(a) * w * r,
              y(x) + 2.4 + v * 1.8,
              z + Math.sin(a) * d * r,
            ];
          },
          TENT,
        );
      }
    for (let i = 0; i <= n; i += 2) {
      const x = i * w - long / 2;
      m.box([x, y(x) - 0.3, 0], [0.16, 2.9, 0.16], STEEL);
    }
    bays(m, long, wide, y);
  });
}

export function carParks() {
  return [
    place([440, -1200], 420, (m) => {
      lot(m, SOUTH_LOT);
      for (const row of SOUTH_ROWS) canopy(m, row, true);
    }),
    place([370, -1590], 380, (m) => {
      lot(m, NORTH_LOT);
      for (const row of NORTH_ROWS) canopy(m, row, false);
      for (const row of WEST_ROWS) canopy(m, row, false);
    }),
    place([1595, -1345], 420, (m) => {
      lot(m, PANEL_LOT);
      for (const row of PANEL_ROWS) canopy(m, row, true);
    }),
    place([1705, -1490], 620, (m) => {
      lot(m, TENT_LOT);
      m.fine = true;
      for (const row of TENT_ROWS) tents(m, row);
      m.fine = false;
    }),
  ];
}
