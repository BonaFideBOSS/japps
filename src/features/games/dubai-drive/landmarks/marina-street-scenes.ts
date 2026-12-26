// Streets of Dubai Marina away from the water: garden walls, fences, signs and
// posts that the photographs show, each at its place in metres of the site.
import { metal, paint, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { block } from "./marina-north-kit";
import { trimmed } from "./marina-walk-garden";
import { clipped, ribs, walkSkin } from "./marina-walk-skin";
import { lantern, near, paced, Street } from "./street-kit";
import {
  board,
  directionBoard,
  letters,
  notice,
  signpost,
  trafficSign,
} from "./street-signs";

const SITE: Point = [-13600, 13200];

/** One group of things round a place; points count from the site. */
const scene = (
  name: string,
  at: Point,
  reach: number,
  build: (m: Street, near: (p: Point) => Point) => void,
) => ({
  name,
  at: [SITE[0] + at[0], SITE[1] + at[1]] as Point,
  build: () => {
    const m = new Street(reach, reach * 1.6);
    build(m, ([x, z]) => [x - at[0], z - at[1]]);
    return m.build(walkSkin());
  },
});

/** Works at a point of a line; x runs along it, z looks to its right. */
const along = (a: Point, b: Point) => ({
  long: Math.hypot(b[0] - a[0], b[1] - a[1]),
  turn: Math.atan2(a[1] - b[1], b[0] - a[0]),
  mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as Point,
});

const cream = paint("#dccfb2", 0.18);
const cap = paint("#c9bb9b", 0.18);
const white = paint("#e9e6dc", 0.2);

/** Golden bars whose tops run in waves, on a low kerb. */
function waveFence(m: Street, path: Point[]) {
  const gold = metal("#c9b27a", 0.14);
  const bars = new Faces();
  let far = 0;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const { long, turn, mid } = along(a, b);
    m.at(mid[0], 0, mid[1], turn, () => {
      const n = Math.round(long / 0.14);
      for (let k = 0; k < n; k++) {
        const x = -long / 2 + (k + 0.5) * (long / n);
        const top = 1.5 + 0.28 * Math.sin((far + x + long / 2) * 1.05);
        for (const z of [0.012, -0.012])
          bars.quad(
            ...((z > 0
              ? [
                  [x - 0.02, 0.18, z],
                  [x + 0.02, 0.18, z],
                  [x + 0.02, top, z],
                  [x - 0.02, top, z],
                ]
              : [
                  [x + 0.02, 0.18, z],
                  [x - 0.02, 0.18, z],
                  [x - 0.02, top, z],
                  [x + 0.02, top, z],
                ]) as [Vec, Vec, Vec, Vec]),
          );
      }
      near(m, () => bars.into(m, gold));
      m.box([0, 0, 0], [long, 0.18, 0.24], paint("#b9b2a2", 0.1));
      for (const y of [0.3, 1.12]) m.box([0, y, 0], [long, 0.05, 0.04], gold);
      for (let x = -long / 2; x <= long / 2 + 0.01; x += 2.4)
        m.box([x, 0, 0], [0.09, 1.86, 0.09], gold);
    });
    far += long;
  }
}

/** Garden wall between two points, seen from its right side. */
function gardenWall(
  m: Street,
  a: Point,
  b: Point,
  {
    high,
    pier,
    wide,
    more = 0.4,
    finish = cream,
    lace = false,
    lamps = false,
    slots = false,
  }: {
    high: number;
    /** Metres from pier to pier, and how wide one is. */
    pier: number;
    wide: number;
    more?: number;
    finish?: typeof cream;
    lace?: boolean;
    lamps?: boolean;
    slots?: boolean;
  },
) {
  const { long, turn, mid } = along(a, b);
  m.at(mid[0], 0, mid[1], turn, () => {
    const f = new Faces();
    const h = long / 2;
    block(f, [-h, h], [0, high], [-0.3, 0]);
    f.into(m, finish);
    block(f, [-h, h], [high, high + 0.14], [-0.36, 0.07]);
    f.into(m, cap);
    const n = Math.max(1, Math.round(long / pier));
    for (let i = 0; i <= n; i++) {
      const x = -h + (i * long) / n;
      m.box([x, 0, -0.12], [wide, high + more, 0.6], finish);
      m.box([x, high + more, -0.12], [wide + 0.16, 0.14, 0.76], cap);
      if (lamps)
        lantern(m, [x, high + more + 0.32, -0.12], { r: 0.17, high: 0.32 });
      if (lace) {
        near(m, () => {
          m.box([x, 1.15, 0.185], [1.6, 2.4, 0.02], paint("#8d8069", 0.1));
          for (let k = -7; k <= 7; k++) {
            m.box([x + k * 0.105, 1.15, 0.2], [0.03, 2.4, 0.02], white);
            m.box([x, 2.35 + k * 0.158, 0.2], [1.6, 0.03, 0.02], white);
          }
        });
        m.box([x, 1.05, 0.18], [1.8, 0.1, 0.04], white);
        m.box([x, 3.55, 0.18], [1.8, 0.1, 0.04], white);
      }
    }
    near(m, () => {
      const joint = paint("#a99a7d", 0.05);
      for (let y = 0.7; y < high - 0.2; y += 0.7)
        m.box([0, y, 0.003], [long, 0.014, 0.008], joint);
      if (slots)
        for (let x = -h + 2.4; x < h - 2; x += 4.7)
          m.box([x, 1.55, 0.004], [2.3, 0.14, 0.01], paint("#4a4238"));
      else
        for (let i = 0; i < n; i++) {
          const x = -h + ((i + 0.5) * long) / n;
          const w = long / n - wide - 0.5;
          m.box([x, 0.35, 0.004], [w, high - 0.75, 0.01], finish);
          for (const y of [0.33, high - 0.42])
            m.box([x, y, 0.01], [w + 0.06, 0.04, 0.03], cap);
        }
    });
  });
}

/** Trees clipped to flat cushions on thin stems. */
function cushions(m: Street, a: Point, b: Point, count: number, y: number) {
  const green = clipped("#4f7a2c");
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    m.bar(
      [
        [x, y, z],
        [x + 0.05, y + 0.6, z],
        [x, y + 1.15, z],
      ],
      0.05,
      paint("#6d5945"),
      6,
    );
    m.box([x, y + 1.1, z], [1.5, 0.62, 1.1], green, 0.4);
  }
}

/** Orange plate of the paid parking zones, a small one with a code below it. */
export function parkingSign(m: Street, at: Vec, turn: number, code: string) {
  notice(
    m,
    {
      w: 0.6,
      h: 0.9,
      color: "#ef7a1a",
      rows: [
        {
          words: "P",
          high: 0.2,
          font: "bold",
          color: "#ffffff",
          ground: "#1b4fa0",
        },
        { words: "مواقف مدفوعة", high: 0.055, color: "#191a1c" },
        { words: "ادفع عند العداد", high: 0.045, color: "#191a1c" },
        { shapes: ["arrow"], high: 0.12, color: "#191a1c" },
        { words: "Pay at Meter", high: 0.045, color: "#191a1c" },
        { words: "Paid Parking Zone", high: 0.045, color: "#191a1c" },
      ],
    },
    at,
    turn,
    { post: 2.8 },
  );
  m.at(...at, turn, () =>
    board(m, [0, 1.76, 0.02], 0, {
      w: 0.5,
      h: 0.2,
      color: "#ef7a1a",
      rows: [{ words: code, high: 0.1, font: "bold", color: "#191a1c" }],
    }),
  );
}

const up = ([x, z]: Point, y = 0): Vec => [x, y, z];

export const streetScenes = [
  scene("Wave fence of King Salman Street", [306, -627], 220, (m, p) =>
    // In the median, a metre beside the lanes to the north.
    waveFence(
      m,
      (
        [
          [265, -568.8],
          [277.2, -578.8],
          [289.7, -590.3],
          [301.6, -603.4],
          [311.7, -616.8],
          [320.7, -631.3],
          [327.8, -645.3],
          [333.4, -659],
          [338.1, -673.8],
          [341.1, -688.2],
        ] as Point[]
      ).map(p),
    ),
  ),
  scene("Garden wall of Al Mesk Tower", [997, -730], 300, (m, p) => {
    // From the turning circle to the pavement of the street, past the low house.
    const [a, b] = [p([1003.6, -720]), p([989, -757.1])];
    gardenWall(m, a, b, {
      high: 3.6,
      more: 0.6,
      pier: 14,
      wide: 4,
      lace: true,
      slots: true,
    });
    // Towards the street a stepped bed: hedges, cushion trees, low cover.
    const off = (q: Point, d: number): Point => [
      q[0] + d * 0.931,
      q[1] + d * -0.366,
    ];
    trimmed(m, [off(b, 0.4), off(a, 0.4)], 0, { wide: 0.9, high: 1.1 });
    trimmed(m, [off(b, 2.7), off(a, 2.7)], 0, { wide: 0.7, high: 0.6 });
    cushions(m, off(a, 1.9), off(b, 1.9), 10, 0.1);
    // Behind it a hedge on thin stems looks over the wall.
    const back = [off(b, -1.4), off(a, -1.4)];
    trimmed(m, back, 4.1, { wide: 1, high: 0.8 });
    for (const { a: stem } of paced(back, 2.2))
      m.bar([up(stem), up(stem, 4.3)], 0.06, paint("#6d5945"), 6);
    parkingSign(m, up(p([1008.9, -713.8])), 1.2, "393C");
    // White sails over the playground behind the wall.
    for (const [x, z] of [
      [984, -724],
      [980, -738],
    ]) {
      const [u, v] = p([x, z]);
      const c: Vec[] = [
        [u - 3.4, 6.6, v - 2.6],
        [u + 3.2, 5.2, v - 3],
        [u + 3, 7, v + 3],
        [u - 3, 5.4, v + 2.8],
      ];
      m.sheet(1, 1, (s, t) => c[t ? (s ? 2 : 3) : s ? 1 : 0], white);
      m.sheet(1, 1, (s, t) => c[t ? (s ? 3 : 2) : s ? 0 : 1], white);
      for (const [cx, cy, cz] of c)
        m.bar([up([cx, cz]), [cx, cy, cz]], 0.07, white, 7);
    }
  }),
  scene("Garden walls of Marina Diamond", [582, -290], 260, (m, p) => {
    gardenWall(m, p([545, -258]), p([620, -322]), {
      high: 2.2,
      pier: 3.2,
      wide: 0.45,
      more: 0.18,
      finish: white,
    });
  }),
  scene("Walls with ball lamps", [532, -204], 260, (m, p) => {
    // It begins beyond the lanes that lead in to the houses, before their corner.
    gardenWall(m, p([526, -195.8]), p([560, -228]), {
      high: 1.7,
      pier: 6,
      wide: 0.6,
      more: 0.3,
      finish: white,
      lamps: true,
    });
    trafficSign(m, "walk-cycle", up(p([530, -188])), 0.9);
  }),
  scene("Signs at Murjan Avenue", [152, -470], 200, (m, p) => {
    // On the lawn beside the lanes to the south, before the avenue leaves them.
    directionBoard(m, up(p([152.6, -472.5])), 2.4, {
      w: 3.6,
      lines: [
        {
          arabic: "محطة أبراج شاطئ جميرا 1",
          english: "Jumeirah Beach Residence 1 Stn",
          arrow: 0,
        },
      ],
    });
    const post = p([150.5, -466.6]);
    m.box(up(post), [0.34, 2.2, 0.34], ribs("#cfc4ac", 0.11, "#7d725e"), 0.4);
    m.box(up(post, 2.2), [0.42, 0.5, 0.42], paint("#1d2f63", 0.2), 0.4);
    signpost(m, up([post[0], post[1] + 0.02]), [
      {
        words: "Murjan Avenue",
        arabic: "شارع مرجان",
        way: 0.5,
        color: "#1d3a86",
      },
      {
        words: "Al Waha Avenue",
        arabic: "شارع الواحة",
        way: 2.1,
        color: "#1d3a86",
      },
    ]);
  }),
  scene("Street before Trident Grand", [136, -660], 220, (m, p) => {
    // Posts that keep the taxi bay apart from the street.
    const [from, to] = [p([160, -690]), p([110, -632])];
    for (const {
      a: [x, z],
    } of paced([from, to], 4.8))
      m.bar([up([x, z]), up([x, z], 0.8)], 0.05, paint("#8a4634", 0.1), 7);
    const at = p([128, -640]);
    m.at(at[0], 0, at[1], Math.atan2(0.75, 0.66), () => {
      m.box([0, 3.3, 0], [8, 1.4, 0.16], paint("#f1f1ee", 0.5));
      letters(m, "AL SHORFA الشرفة", [-1.6, 4.05, 0.085], 0, {
        high: 0.42,
        color: "#1f58a8",
      });
      letters(m, "Restaurant & Cafe", [2.4, 3.95, 0.085], 0, {
        high: 0.26,
        color: "#1f58a8",
      });
    });
  }),
  scene("Bicycle docks behind Marina Gate", [834, -1027], 160, (m, p) => {
    const [a, b] = [p([826, -1033]), p([842, -1021])];
    const { long, turn, mid } = along(a, b);
    m.at(mid[0], 0, mid[1], turn, () => {
      m.box([0, 0, 0], [long, 0.1, 0.42], paint("#222426"));
      for (let i = 0; i < 14; i++) {
        const x = -long / 2 + ((i + 0.5) * long) / 14;
        m.box([x, 0.1, 0], [0.12, 0.78, 0.2], paint("#2fae5a", 0.2));
        m.box([x, 0.88, 0.02], [0.18, 0.2, 0.28], paint("#1d1f21"));
      }
    });
    parkingSign(m, up(p([789, -1052.6])), 2.6, "392A");
  }),
  scene("Parking ground at Al Daal Street", [362, -680], 150, (m, p) => {
    let last: Point | null = null;
    for (let i = 0; i < 8; i++) {
      // Along the outer kerb of the slip road.
      const q = p([360.3 + i * 0.75 - i * i * 0.004, -669.6 - i * 2.77]);
      for (let k = 0; k < 5; k++)
        m.bar(
          [up(q, k * 0.2), up(q, (k + 1) * 0.2)],
          0.05,
          k % 2 ? paint("#eceae4") : paint("#c4302a"),
          8,
        );
      if (last) {
        const [x, z] = [(q[0] + last[0]) / 2, (q[1] + last[1]) / 2];
        m.bar(
          [up(last, 0.92), up([x, z], 0.68), up(q, 0.92)],
          0.018,
          paint("#c4302a"),
          4,
        );
      }
      last = q;
    }
  }),
  scene("Signs of King Salman Street", [290, -560], 160, (m, p) => {
    const at = up(p([290, -560]));
    directionBoard(m, at, -0.6, {
      color: "#6d3f24",
      lines: [
        {
          english: "Mohammed Bin Ahmed Al Mulla Mosque",
          arabic: "مسجد محمد بن أحمد الملا",
          arrow: 0.8,
        },
      ],
    });
  }),
  scene("Signs at Al Gharbi Street", [-524, -43], 160, (m, p) => {
    directionBoard(m, up(p([-524, -43])), 2.35, {
      w: 2.6,
      lines: [
        { english: "To", arabic: "إلى", box: "E11", arrow: 1.57 },
        {
          english: "King Salman Bin Abdulaziz Al Saud St",
          arabic: "شارع الملك سلمان بن عبدالعزيز آل سعود",
          box: "D94",
          arrow: 1.57,
        },
      ],
    });
  }),
  scene("Signs at the end of Al Marsa Street", [-118, 632], 150, (m, p) => {
    notice(
      m,
      {
        w: 1,
        h: 1.3,
        color: "#f2f1ec",
        rows: [
          { shapes: ["bend"], high: 0.5, color: "#191a1c" },
          { shapes: ["ban", "bicycle"], high: 0.4, color: "#c4221c" },
        ],
      },
      up(p([-118, 632])),
      0.7,
      { post: 2.2 },
    );
  }),
  scene("Benches before Marina Quays", [-327, 84], 140, (m, p) => {
    const slats = ribs("#3a3431", 0.09, "#151312");
    const seat = ribs("#7a4332", 0.11, "#2a1510");
    // In a row along the kerb, at the back of the pavement.
    for (const [x, z, turn] of [
      [-314.75, 74.4, 1.22],
      [-316.9, 80, 1.22],
      [-323.55, 92.75, 1.13],
      [-325.9, 97.75, 1.13],
    ]) {
      const [u, v] = p([x, z]);
      m.at(u, 0.14, v, turn, () => {
        m.box([0, -0.2, 0], [2.6, 0.63, 0.86], slats);
        m.box([0, 0.43, 0], [2.6, 0.06, 0.9], seat);
        m.bar(
          [
            [1.3, -0.2, 0],
            [1.3, 0.43, 0],
          ],
          0.43,
          slats,
          14,
          0.43,
        );
        m.bar(
          [
            [1.3, 0.43, 0],
            [1.3, 0.49, 0],
          ],
          0.45,
          seat,
          14,
          0.45,
        );
      });
    }
  }),
];
