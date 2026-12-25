// The Burj Khalifa above its podium: the shaft with its bays and setbacks, slim
// bodies round the core, and the telescoping pinnacle up to 828 m.
import { burjLight } from "./burj-light";
import { lamp, metal, type Vec } from "./coat";
import { STEEL, standing } from "./khalifa-kit";
import { AXIS } from "./khalifa-plan";
import {
  CLOSE,
  drawClose,
  drawLamps,
  drawLobes,
  drawRings,
  drawRoofs,
  lobesOf,
  upper,
} from "./khalifa-shaft";

/** Bodies round the core as mapped, metres from the axis: height, then x, z. */
const CORE: [number, number[]][] = [
  [
    545,
    [
      4.2, -17, 1.8, -18.4, -6.9, -13.6, -9.2, -11.9, -12.5, -8.6, -8.1, -10.4,
      -3.6, -11.3, 1.1, -11.4, 6.3, -10.5, 11.4, -8.4, 14.2, -6.5, 11.5, -10.4,
      9.5, -12.5,
    ],
  ],
  [
    560,
    [
      9.7, 6, 6.8, 9.5, 3.4, 12.4, -1.8, 15, 3, 14.7, 5.8, 14.1, 15.2, 10.6,
      15.8, 3.9, 15.7, 0.8, 15.4, -2, 14.2, -6.5, 13.3, -1.4, 11.9, 2.4,
    ],
  ],
  [
    580,
    [
      -11.6, 11.2, -6.3, 13.9, -1.8, 15, -3.6, 13.7, -6.8, 10.5, -9.2, 7.2,
      -11.3, 2.8, -12.3, -1.4, -12.5, -8.6, -14.5, -4.3, -15.3, -1.5, -16, 1.5,
      -16.6, 7.9,
    ],
  ],
  [
    605,
    [
      11.4, -8.4, 6.3, -10.5, 1.1, -11.4, 4.9, -8.1, 8.3, -3.7, 9.2, 1.3, 9.3,
      6.6, 11.9, 2.4, 13.3, -1.4, 14, -4.8, 14.2, -6.5,
    ],
  ],
  [
    625,
    [
      3.4, 12.4, 6.8, 9.5, 9.3, 6.6, 1.8, 8.7, -1.1, 8.9, -4.3, 8.1, -10.2, 5,
      -9.2, 7.2, -6.8, 10.5, -3.6, 13.7, -1.8, 15,
    ],
  ],
  [
    645,
    [
      -5.4, -7.1, 1.1, -11.4, -3.6, -11.3, -8.1, -10.4, -12.5, -8.6, -12.3,
      -1.4, -11.3, 2.8, -10.2, 5, -10, 2.6, -8.9, -2.1, -7.5, -5,
    ],
  ],
  [
    660,
    [
      -2.9, -5.9, 0.7, -6, 4.8, -5.3, 8.3, -3.7, 4.9, -8.1, 1.1, -11.4, -5.4,
      -7.1, -7.5, -5,
    ],
  ],
  [
    680,
    [9.3, 6.6, 9, -0.9, 8.3, -3.7, 7, 0, 5, 3.4, 3, 5.6, -1.1, 8.9, 1.8, 8.7],
  ],
  [
    700,
    [-10.2, 5, -4.3, 8.1, -1.1, 8.9, -4.5, 4.5, -6.1, 1, -7.5, -5, -9.5, 0.1],
  ],
  [
    710,
    [
      -1.1, 8.9, 3, 5.6, 5, 3.4, 7, 0, 8.3, -3.7, 4.8, -5.3, 0.7, -6, -2.9,
      -5.9, -7.5, -5, -6.1, 1, -4.5, 4.5,
    ],
  ],
];
/** Pipes of the pinnacle slide out of one another: upper end and radius. */
const PIPES = [
  [733, 6.1],
  [752, 4.7],
  [770, 3.5],
  [788, 2.5],
  [804, 1.7],
  [817, 1.1],
];
const RING = metal("#f0f3f4", 0.4);

export const burjKhalifa = () => {
  const lobes = lobesOf();
  const core = upper(CORE);
  const group = standing(AXIS, 200, (m) => {
    drawLobes(m, lobes);
    drawLobes(m, core);
    drawRoofs(m, lobes);
    const at = (y: number): Vec => [AXIS[0], y, AXIS[1]];
    let low = 700;
    for (const [high, r] of PIPES) {
      m.bar([at(low), at(high)], r, STEEL, 20, r * 0.94);
      m.bar([at(high - 1.4), at(high)], r * 1.05, RING, 20);
      low = high - 0.5;
    }
    m.bar([at(low), at(828)], 0.7, STEEL, 12, 0.22);
    // Three slim blades steady the foot of the pinnacle.
    for (const a of [2.53, -0.41, 1.69]) {
      const p = (r: number, y: number): Vec => [
        AXIS[0] + Math.cos(a) * r,
        y,
        AXIS[1] + Math.sin(a) * r,
      ];
      m.bar([p(7, 700), p(6.4, 722), p(4.6, 745)], 1.1, STEEL, 8, 0.4);
    }
    for (const y of [733, 770, 804])
      m.bar([at(y), at(y + 0.5)], 1.2, lamp("#ff3018", 1), 8);
    m.fine = true;
    drawClose(m, lobes, CLOSE);
    const near = lobes.filter(({ y }) => y[1] < 170);
    drawLamps(m, near);
    m.fine = false;
  });
  group.add(burjLight([...lobes, ...core]));
  return group;
};

/** Thin steel that would only flicker from further away. */
export const khalifaCrowns = () =>
  standing(AXIS, 700, (m) => {
    m.fine = true;
    drawRings(m, lobesOf());
    m.fine = false;
  });
