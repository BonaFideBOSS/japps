// The two concrete walls that hold the ring road round Almas Tower: the inner
// carriageway climbs above the outer one, the way to the tower above both. On
// each wall stands a railing of raked posts and three broad rails.
import * as THREE from "three";
import { leaf, Model, metal, paint, type Vec } from "./coat";
import { here } from "./jlt-almas-podium";

/** Middle of a carriageway: x and z as on the map, and the top of its wall. */
type Way = [number, number, number][];

/** Outer carriageway, from Cluster C round to the garden of Cluster J. */
const OUTER: Way = [
  [-437.4, 672, 0.25],
  [-438.2, 682.9, 0.75],
  [-439.5, 697.4, 1],
  [-440, 708.4, 1.15],
  [-438.7, 719.3, 1.3],
  [-436.1, 729.9, 1.4],
  [-432, 740.2, 1.5],
  [-426.5, 749.6, 1.6],
  // Here both carriageways come so close that the wall just fits between them.
  [-420.1, 759.1, 1.65],
  [-412.5, 766.9, 1.7],
  [-400.9, 776.4, 1.75],
  [-387.9, 784, 1.85],
  [-373.8, 789.2, 1.9],
  [-359, 791.9, 1.95],
  [-343.9, 792.1, 1.9],
  [-329.1, 789.9, 1.6],
  [-318.5, 786.9, 1.2],
  [-304.5, 782.5, 0.7],
  [-294, 780.2, 0.25],
];
/** Inner carriageway, from First Al Khail Street round to Cluster C. */
const INNER: Way = [
  [-228.8, 787.3, 0.3],
  [-239.1, 778.2, 1.2],
  [-246.8, 773.5, 1.9],
  [-255.1, 769.9, 2.3],
  [-263.8, 767.5, 2.6],
  [-272.7, 766.3, 2.8],
  [-281.8, 766.4, 2.9],
  [-298.8, 770.4, 3.1],
  [-320.4, 777.7, 3.6],
  [-331.5, 780.8, 3.9],
  [-344.9, 782.4, 4.05],
  [-358.5, 782, 4.1],
  [-371.8, 779.5, 4.1],
  [-384.6, 775.1, 4.05],
  [-396.6, 768.7, 4],
  [-406.7, 761.6, 4],
  [-414, 753.4, 4],
  [-419.4, 745.3, 4],
  [-423.8, 736.5, 4],
  [-427.2, 727.4, 3.95],
  [-429.5, 717.9, 3.95],
  [-430.7, 708.2, 3.9],
  [-430.5, 698.4, 3.85],
  [-429.1, 683.6, 3.6],
  [-428.1, 674.9, 3.3],
  [-428.6, 666.3, 2.9],
  [-430, 657.8, 2.4],
  [-432.6, 648.3, 1.8],
  [-437, 639.4, 1.1],
  [-442.7, 631.4, 0.4],
];

/** Metres from the middle of a carriageway to the face of its wall. */
const HALF = 4.1;
/** Posts stand this far apart; four bays make one length of wall. */
const BAY = 2.6;

/** Points every bay along a smooth line beside the way, on its left or right. */
function beside(way: Way, out: number): Vec[] {
  const curve = new THREE.CatmullRomCurve3(
    way.map(([x, z, y]) => {
      const p = here([x, z]);
      return new THREE.Vector3(p[0], y, p[1]);
    }),
    false,
    "centripetal",
  );
  const n = Math.round(curve.getLength() / BAY / 4) * 4;
  return Array.from({ length: n + 1 }, (_, i): Vec => {
    const p = curve.getPointAt(i / n);
    const d = curve.getTangentAt(i / n);
    const l = Math.hypot(d.x, d.z) || 1;
    return [p.x - (d.z / l) * out, p.y, p.z + (d.x / l) * out];
  });
}

function parapet(m: Model, line: Vec[], lean: number) {
  const concrete = paint("#cbc9c1", 0.1);
  const steel = metal("#7b7e7d", 0.05);
  m.run(
    line,
    [
      [0.19, -6],
      [0.19, 0],
      [-0.19, 0],
      [-0.19, -6],
    ],
    concrete,
  );
  for (const y of [0.24, 0.52, 0.8])
    m.run(
      line.map(([x, h, z]): Vec => [x, h + y, z]),
      [
        [-0.05, 0],
        [0.05, 0],
        [0.05, 0.15],
        [-0.05, 0.15],
        [-0.05, 0],
      ],
      steel,
    );
  const joint = paint("#4a4a48");
  line.forEach(([x, y, z], i) => {
    const [a, b] = [
      line[Math.max(i - 1, 0)],
      line[Math.min(i + 1, line.length - 1)],
    ];
    const turn = Math.atan2(b[0] - a[0], b[2] - a[2]) + Math.PI / 2;
    const [ux, uz] = [Math.cos(turn), -Math.sin(turn)];
    const whole = i % 4 === 0;
    for (const s of whole ? [-0.24, 0.24] : [0])
      m.box(
        [x + ux * s, y - 0.02, z + uz * s],
        [0.13, 1.02, 0.3],
        steel,
        turn,
        lean,
      );
    if (whole && i && i < line.length - 1)
      m.box([x, y - 4, z], [0.035, 3.97, 0.4], joint, turn);
  });
}

/** Walls and railings with the hedge that grows between them. */
export function almasWalls() {
  const m = new Model(420);
  const outer = beside(OUTER, -HALF);
  const inner = beside(INNER, HALF);
  parapet(m, outer, 0.16);
  parapet(m, inner, -0.16);
  // A low hedge stands behind the railing of the outer wall, but for the stretch
  // where the inner carriageway passes close behind it.
  const green = leaf("#4d6b33");
  const [from] = here([-431, 742]);
  const [to, low] = here([-392, 742]);
  const line = beside(OUTER, -HALF - 0.66).slice(3, -3);
  const close = ([x, , z]: Vec) => x > from && x < to && z > low;
  const first = line.findIndex(close);
  const last = line.findLastIndex(close);
  for (const part of [line.slice(0, first), line.slice(last + 1)])
    m.run(
      part,
      [
        [0.4, -2.4],
        [0.44, 0.3],
        [0.28, 0.42],
        [-0.28, 0.42],
        [-0.44, 0.3],
        [-0.4, -2.4],
      ],
      green,
    );
  return m.build();
}
