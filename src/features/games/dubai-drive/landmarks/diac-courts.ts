// Sports courts of the park in Dubai International Academic City. South: two
// basketball courts with volleyball lines and two padel courts. East: football
// and, below it, tennis; both turned a little with the ring road.
import * as THREE from "three";
import { Model, paint, type Vec } from "./coat";
import {
  BLUE,
  CONCRETE,
  DARK,
  fence,
  floodlight,
  goal,
  hoop,
  Netting,
  stand,
  WHITE,
} from "./diac-kit";
import {
  arc,
  area,
  block,
  type Ctx,
  disc,
  frame,
  LAY,
  line,
  Painted,
  type Plan,
  words,
} from "./diac-paint";
import type { Point } from "./kit";

const PAINT = {
  navy: "#30507c",
  sky: "#5a9ecb",
  orange: "#dd6d48",
  salmon: "#d2685a",
  yellow: "#e9ab2a",
  white: "#efeee9",
  slab: "#c9c3b8",
  slate: "#5b6675",
  turf: "#4b7a2f",
  lawn: "#5a8436",
};
/** Text that runs north, with its feet to the east. */
const NORTH = -Math.PI / 2;

/** A court of 15 by 28 m around (x, z), its long side north to south. */
function basketball(ctx: Ctx, x: number, z: number) {
  const { navy, sky, orange, white, yellow } = PAINT;
  block(ctx, navy, x - 7.5, z - 14, 15, 28);
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(x, z + s * 14);
    ctx.scale(1, -s);
    // From here on the baseline is at 0 and the hoop at 1.575.
    block(ctx, sky, -2.45, 0, 4.9, 5.8);
    block(ctx, orange, -2.45, 4.7, 4.9, 1.1);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-3, 5.8, 6, 4);
    ctx.clip();
    disc(ctx, orange, 0, 5.8, 1.8);
    ctx.restore();
    arc(ctx, white, 0.07, 0, 5.8, 1.8, 0, Math.PI);
    arc(ctx, white, 0.07, 0, 5.8, 1.8, Math.PI, Math.PI * 2, [0.42, 0.42]);
    frame(ctx, white, 0.07, -2.45, 0, 4.9, 5.8);
    arc(ctx, white, 0.07, 0, 1.575, 1.25, 0, Math.PI);
    const side = Math.acos(6.6 / 6.75);
    arc(ctx, white, 0.07, 0, 1.575, 6.75, side, Math.PI - side);
    for (const u of [-6.6, 6.6])
      line(ctx, white, 0.07, [
        [u, 0],
        [u, 1.575 + Math.sin(side) * 6.75],
      ]);
    line(ctx, white, 0.07, [
      [7.5, 8.3],
      [6.9, 8.3],
    ]);
    ctx.restore();
  }
  disc(ctx, orange, x, z, 1.8);
  arc(ctx, white, 0.07, x, z, 1.8);
  frame(ctx, white, 0.07, x - 7.5, z - 14, 15, 28);
  // Volleyball in yellow, and the wider court for five-a-side football.
  frame(ctx, yellow, 0.07, x - 4.5, z - 9, 9, 18);
  for (const v of [-3, 0, 3])
    line(ctx, yellow, 0.07, [
      [x - 6.4, z + v],
      [x + 6.4, z + v],
    ]);
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      line(ctx, yellow, 0.1, [
        [x + t * 6.4, z + s * 3],
        [x + t * 6.4, z + s * 8.6],
      ]);
}

function padel(ctx: Ctx, x: number, z: number) {
  const { white } = PAINT;
  block(ctx, "#2c549b", x - 5, z - 10, 10, 20);
  for (const s of [-1, 1])
    line(ctx, white, 0.06, [
      [x - 5, z + s * 6.95],
      [x + 5, z + s * 6.95],
    ]);
  line(ctx, white, 0.06, [
    [x, z - 7.1],
    [x, z + 7.1],
  ]);
}

const COURT_A: Point = [4.9, 161];
const COURT_B: Point = [27.7, 161];
const PADEL: Point[] = [
  [51.4, 161],
  [63.1, 161],
];
/** Red path that swings up from the pavilion, round a bed, to the courts. */
const PATH: Point[] = [
  [-18.2, 137],
  [-16.8, 135],
  [-12, 133.3],
  [-7, 132.7],
  [-3, 133.6],
  [0.5, 135.3],
  [3, 137.2],
  [7, 139.5],
  [12, 140.1],
  [17, 139.9],
  [21, 138.6],
  [24, 138.2],
  [30, 139.2],
  [36, 141],
  [40, 143.6],
  [-11, 143.6],
  [-11.4, 141],
  [-12.2, 137.8],
  [-14, 137],
  [-17.6, 138.8],
];
const BED: Point[] = [
  [-8, 139],
  [-7.4, 136.8],
  [-5, 136],
  [-2, 136.6],
  [0.5, 138],
  [1.6, 139.6],
  [0.5, 141.2],
  [-2.5, 142.4],
  [-5.5, 142.1],
  [-7.3, 141],
];
const LAWN: Point[] = [
  [0.5, 135.3],
  [2.6, 132.7],
  [7, 131.3],
  [12, 131.2],
  [17, 132.6],
  [21, 135.3],
  [22.8, 137.2],
  [21, 138.6],
  [17, 139.9],
  [12, 140.1],
  [7, 139.5],
  [3, 137.2],
];

/** Picture of the yellow wall by the basketball courts, beside the ground. */
const WEST_SIGN = [52, 131, 9.4, 2.3];

/** Yellow wall with the name of the courts in dark blue. */
function sportsSign(ctx: Ctx, [x, z, w, h]: number[]) {
  const dark = "#1f3557";
  ctx.save();
  ctx.translate(x, z);
  ctx.scale(w / 10.4, h / 2.7);
  block(ctx, "#dda61f", 0, 0, 10.4, 2.7);
  words(ctx, dark, "DIAC", 4.35, 0.82, 0, 1.9, 0.62);
  words(ctx, dark, "SPORTS COURT", 6.15, 1.68, 0, 5.5, 0.62);
  for (let i = 0; i < 3; i++)
    line(ctx, dark, 0.17, [
      [1.5 + i * 0.5, 0.6],
      [0.95 + i * 0.5, 1.25],
      [1.5 + i * 0.5, 1.9],
    ]);
  frame(ctx, dark, 0.09, 9.2, 1.1, 0.7, 0.8);
  ctx.restore();
}

function south(ctx: Ctx) {
  const { sky, salmon, slab, slate, white, lawn } = PAINT;
  block(ctx, slab, -20, 130, 102, 52);
  block(ctx, lawn, 0, 130, 23.5, 11);
  // Path: red with a blue edge towards the pavilion.
  area(ctx, salmon, PATH);
  area(ctx, "#8fa9c4", [
    [21.5, 137],
    [24, 137],
    [40, 140],
    [40, 143.7],
    [19.5, 143.7],
  ]);
  area(ctx, sky, [
    [-14.4, 136.2],
    [-11, 136.3],
    [-9.3, 138.6],
    [-8, 141.6],
    [-5.4, 143.1],
    [-1.6, 143.8],
    [-12, 143.8],
    [-13, 139],
  ]);
  block(ctx, sky, -11, 143.6, 27.4, 35);
  block(ctx, salmon, 16.4, 143.6, 23.6, 35);
  // Two practice lanes with rounded ends; one of them is a ladder.
  const track = (inset: number, w: number, color = "") => {
    ctx.beginPath();
    ctx.roundRect(
      -10.5 + inset,
      145 + inset,
      3.8 - inset * 2,
      31.8 - inset * 2,
      1.7,
    );
    ctx.fillStyle = color;
    ctx.strokeStyle = white;
    ctx.lineWidth = w;
    if (color) ctx.fill();
    else ctx.stroke();
  };
  track(0, 0, slate);
  track(0.1, 0.09);
  line(ctx, white, 0.08, [
    [-8.6, 145.1],
    [-8.6, 176.7],
  ]);
  for (let i = 0; i < 12; i++)
    line(ctx, white, 0.08, [
      [-8.6, 146.6 + i * 0.75],
      [-6.8, 146.6 + i * 0.75],
    ]);
  words(ctx, white, "TRAINING", -9.6, 151, NORTH, 5.6, 1);
  words(ctx, white, "START", -7.7, 173.4, NORTH, 3, 0.9);
  basketball(ctx, ...COURT_A);
  basketball(ctx, ...COURT_B);
  words(ctx, white, "BASKETBALL", 15.55, 168.3, NORTH, 12.8, 1.35);
  words(ctx, white, "VOLLEYBALL", 17.35, 155.2, NORTH, 12.8, 1.35);
  words(ctx, white, "VOLLEYBALL", 38.7, 151.6, NORTH, 12.8, 1.35);
  block(ctx, "#4a86bd", 45.6, 149.4, 23.6, 23.2);
  for (const at of PADEL) padel(ctx, ...at);
  sportsSign(ctx, WEST_SIGN);
}

function southCourts() {
  const group = new THREE.Group();
  const m = new Model(420);
  const net = new Netting();
  const plan: Plan = { x: -20, z: 130, w: 102, d: 52, sharp: 26, draw: south };
  const ground = new Painted(plan);
  ground.flat(
    [
      [-17.6, 144.2],
      [-11, 144.2],
      [-11, 178.4],
      [-18.2, 178.4],
    ],
    0.08,
    LAY.slabs,
  );
  ground.flat(
    [
      [-11, 143.6],
      [40, 143.6],
      [40, 178.6],
      [-11, 178.6],
    ],
    0.08,
    LAY.rubber,
  );
  ground.flat(PATH, 0.08, LAY.rubber, [BED]);
  ground.flat(LAWN, 0.09, LAY.turf);
  ground.flat(
    [
      [40, 146.5],
      [45.6, 146.5],
      [45.6, 176],
      [40, 176],
    ],
    0.08,
    LAY.slabs,
  );
  ground.flat(
    [
      [45.6, 149.4],
      [69.2, 149.4],
      [69.2, 172.6],
      [45.6, 172.6],
    ],
    0.08,
    LAY.rubber,
  );
  // Kerbs and the white bench round the lawn.
  const kerb = (path: Point[], w: number, h: number, finish = WHITE) =>
    m.run(
      path.map(([x, z]): Vec => [x, 0, z]),
      [
        [w / 2, 0],
        [w / 2, h],
        [-w / 2, h],
        [-w / 2, 0],
      ],
      finish,
    );
  kerb([...LAWN, LAWN[0]], 0.14, 0.13, CONCRETE);
  kerb([...BED, BED[0]], 0.14, 0.16, CONCRETE);
  kerb(
    [
      [0.2, 134.6],
      [1.1, 133],
      [2.7, 131.8],
      [5, 131],
    ],
    0.6,
    0.46,
  );

  const [ax, az] = COURT_A;
  const [bx, bz] = COURT_B;
  const [n, s] = [144.6, 177.6];
  fence(m, net, [
    [-5.1, s],
    [-5.1, n],
    [37.2, n],
    [37.2, s],
    [-5.1, s],
  ]);
  fence(m, net, [
    [13.9, n],
    [13.9, s],
  ]);
  fence(m, net, [
    [18.9, n],
    [18.9, s],
  ]);
  m.fine = true;
  for (const [x, z] of [
    [ax, az],
    [bx, bz],
  ]) {
    hoop(m, x, z - 14 + 1.575, 0);
    hoop(m, x, z + 14 - 1.575, Math.PI);
  }
  // Volleyball net across the eastern court.
  for (const x of [bx - 4.9, bx + 4.9])
    m.box([x, 0, bz], [0.1, 2.5, 0.1], WHITE);
  net.sheet([bx - 4.8, bz], [bx + 4.8, bz], 1.45, 2.4, 1);
  m.box([bx, 2.38, bz], [9.6, 0.07, 0.03], WHITE);
  m.fine = false;
  for (const [x, turn] of [
    [-5.1, Math.PI / 2],
    [16.4, Math.PI / 2],
    [37.2, -Math.PI / 2],
  ])
    for (const z of [153, 169]) floodlight(m, x, z, turn);

  // West: a shelter on a terrace, its wall yellow towards the courts and blue
  // behind, with two tiers of seats down to the lanes and steps in orange.
  const patch = ["#dd7a3c", "#e8d9bd", "#e6b13f", "#c4553f"];
  const orange = paint("#de7038", 0.15);
  m.box([-15.2, 0, 161], [5.2, 0.9, 29], CONCRETE);
  m.box([-12, 0, 161], [1.2, 0.45, 27], CONCRETE);
  m.box([-12.3, 0.45, 150.6], [0.7, 0.24, 2.6], orange);
  m.box([-11.2, 0, 150.6], [0.6, 0.24, 2.6], orange);
  m.box([-12, 0.45, 150.6], [1.21, 0.01, 2.6], orange);
  m.box([-13.4, 0.9, 150.6], [1.6, 0.012, 2.6], orange);
  m.at(-14.8, 0.9, 160.4, Math.PI / 2, () => {
    stand(m, {
      length: 18,
      depth: 4.6,
      high: 3,
      roof: [
        ...patch.slice(0, 3),
        "#76b7dc",
        "#76b7dc",
        "#76b7dc",
        "#76b7dc",
        ...patch.slice(1),
      ],
    });
    m.box([0, 0, -2.2], [9.4, 2.6, 0.2], paint("#1f4f86", 0.15));
    for (const x of [-8, -6, -3.4, -1.4, 0.6, 2.6, 6.2, 8])
      m.box([x, 0, 1.1 - (x % 1)], [1.1, 0.45, 0.5], WHITE);
  });
  ground.wall([-16.89, 1.1, 165.05], [-16.89, 1.1, 155.75], 2.3, WEST_SIGN);
  // Tiers between court and padel, seen from both sides.
  m.at(42.6, 0, 162, -Math.PI / 2, () =>
    stand(m, {
      length: 23.4,
      depth: 4.6,
      roof: ["#e9c678", "#e8b54d", "#ecd9ad", "#e7a24b", "#eccf8c", "#e9bb58"],
      tiers: [
        [2, 1.1, 0.45, 0.86],
        [0.9, 0.9, 0.9, 0.86],
        [-0.8, 1.1, 0.45, 0.86],
      ],
    }),
  );
  // Padel cages: glass at the ends, mesh along the sides.
  const glass = paint("#9fb9c6", 0.1);
  for (const [x, z] of PADEL) {
    for (const u of [-5, 5]) {
      net.sheet([x + u, z - 10], [x + u, z + 10], 0.1, 4);
      for (let k = 0; k <= 10; k++)
        m.box([x + u, 0, z - 10 + k * 2], [0.08, 4, 0.08], BLUE);
      for (const y of [2, 3, 3.97])
        m.box([x + u, y, z], [0.06, 0.05, 20], BLUE);
    }
    for (const v of [-10, 10]) {
      net.sheet([x - 5, z + v], [x + 5, z + v], 0.1, 4);
      for (let k = 0; k <= 5; k++)
        m.box([x - 5 + k * 2, 0, z + v], [0.08, 4, 0.08], BLUE);
      for (const y of [3, 3.97]) m.box([x, y, z + v], [10, 0.05, 0.06], BLUE);
    }
    m.fine = true;
    net.sheet([x - 5, z], [x + 5, z], 0.1, 0.9, 1);
    m.box([x, 0.88, z], [10, 0.06, 0.03], WHITE);
    for (const u of [-3.4, 3.4])
      m.box([x + u, 0.55, z - 10], [0.7, 1.2, 0.03], glass);
    m.fine = false;
  }
  for (const z of [156, 166]) floodlight(m, 57.2, z, 0, 6.8);
  group.add(ground.build(), m.build(), net.build());
  return group;
}

/** Turn of the eastern courts and where the middle of the pitch lies. */
export const EAST = { x: 146, z: 62.2, turn: -0.2 };
const PITCH: Point = [27.8, 38.6];
/** Middle of the tennis court from the middle of the pitch. */
const TENNIS: Point = [-4.8, 45.4];

/** Upright panels, drawn off to the side of the ground: x, z, width, height. */
const SIGNS = {
  tennis: [21, -30, 14.2, 3.3],
  sports: [21, -26, 10.4, 2.7],
  tiers: [21, -22.5, 18, 0.9],
  lower: [20.5, -21, 18.9, 0.45],
  upper: [20.5, -20, 18.9, 0.45],
};

function east(ctx: Ctx) {
  const { sky, salmon, slab, white, turf, orange, navy } = PAINT;
  block(ctx, slab, -20, -36, 60, 101);
  // Football.
  block(ctx, sky, -17.4, -27.2, 34.8, 49);
  block(ctx, salmon, -17.4, -24.6, 34.8, 5.4);
  block(ctx, salmon, -17.4, -24.6, 3.6, 21);
  block(ctx, salmon, 13.8, -24.6, 3.6, 12);
  block(ctx, salmon, 13.8, 5, 3.6, 13);
  const [w, d] = PITCH;
  block(ctx, turf, -w / 2, -d / 2, w, d);
  const [pw, pd] = [w - 3, d - 3.4];
  frame(ctx, white, 0.1, -pw / 2, -pd / 2, pw, pd);
  line(ctx, white, 0.1, [
    [-pw / 2, 0],
    [pw / 2, 0],
  ]);
  arc(ctx, white, 0.1, 0, 0, 3);
  disc(ctx, white, 0, 0, 0.15);
  for (const s of [-1, 1]) {
    frame(ctx, white, 0.1, -6.5, s > 0 ? pd / 2 - 6 : -pd / 2, 13, 6);
    disc(ctx, white, 0, s * (pd / 2 - 4.6), 0.14);
    arc(
      ctx,
      white,
      0.1,
      0,
      s * (pd / 2 - 4.6),
      3,
      s > 0 ? Math.PI * 1.155 : Math.PI * 0.155,
      s > 0 ? Math.PI * 1.845 : Math.PI * 0.845,
    );
    for (const t of [-1, 1])
      arc(
        ctx,
        white,
        0.1,
        (t * pw) / 2,
        (s * pd) / 2,
        0.7,
        t > 0 ? (s > 0 ? Math.PI : Math.PI / 2) : s > 0 ? -Math.PI / 2 : 0,
        t > 0 ? (s > 0 ? Math.PI * 1.5 : Math.PI) : s > 0 ? 0 : Math.PI / 2,
      );
  }
  words(ctx, white, "FOOTBALL", -15.7, -12.4, NORTH, 13, 1.9);
  // White chevrons on the strip in front of the seats.
  for (let i = 0; i < 9; i++)
    area(ctx, white, [
      [-12 + i * 2.8, -25.2],
      [-11.3 + i * 2.8, -25.2],
      [-10.6 + i * 2.8, -26.6],
      [-11.3 + i * 2.8, -26.6],
    ]);
  // Tennis.
  const [tx, tz] = TENNIS;
  block(ctx, sky, tx - 7.8, tz - 17, 15.6, 34);
  block(ctx, orange, tx - 5.485, tz - 11.885, 10.97, 23.77);
  frame(ctx, white, 0.09, tx - 5.485, tz - 11.885, 10.97, 23.77);
  for (const u of [-4.115, 4.115])
    line(ctx, white, 0.06, [
      [tx + u, tz - 11.885],
      [tx + u, tz + 11.885],
    ]);
  for (const s of [-1, 1]) {
    line(ctx, white, 0.06, [
      [tx - 4.115, tz + s * 6.4],
      [tx + 4.115, tz + s * 6.4],
    ]);
    line(ctx, white, 0.06, [
      [tx, tz + s * 11.885],
      [tx, tz + s * 11.6],
    ]);
  }
  line(ctx, white, 0.06, [
    [tx, tz - 6.4],
    [tx, tz + 6.4],
  ]);
  words(ctx, white, "JUST ACE IT", tx - 6.65, tz + 3.4, NORTH, 15.4, 0.95);
  for (const s of [-1, 1])
    arc(ctx, white, 0.14, tx, tz + s * 14.4, 0.8, 0.4, 5.9);

  // Practice wall with rings and balls.
  let [x, z, sw, sh] = SIGNS.tennis;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, z, sw, sh);
  ctx.clip();
  block(ctx, "#a3a09c", x, z, sw, sh);
  const rings = (u: number, v: number, r: number, list: string[]) =>
    list.forEach((c, i) => {
      disc(ctx, c, x + u, z + v, r * (1 - i / list.length));
    });
  rings(0, 0, 2.1, [white, orange, white, navy, white, orange]);
  rings(sw, 0, 1.7, [white, orange, navy, white, orange]);
  rings(10.6, 1.6, 1.15, [navy, orange, white, navy, orange]);
  rings(5.1, 0.85, 0.7, [navy, orange, navy, orange]);
  rings(8, 0.8, 0.5, [orange, navy, orange]);
  for (const [u, v, r] of [
    [3.2, 0.85, 0.5],
    [12.9, 2.3, 0.5],
    [6.8, 1.1, 0.3],
    [9.4, 0.9, 0.24],
  ]) {
    disc(ctx, orange, x + u, z + v, r);
    arc(ctx, white, 0.06, x + u - r * 1.2, z + v, r, -0.8, 0.8);
    arc(ctx, white, 0.06, x + u + r * 1.2, z + v, r, 2.35, 3.95);
  }
  words(ctx, orange, "TENNIS", x + 4.9, z + 2.35, 0, 7.6, 1.15);
  ctx.restore();

  sportsSign(ctx, SIGNS.sports);

  [x, z, sw, sh] = SIGNS.tiers;
  block(ctx, "#bdb7ac", x, z, sw, sh);
  words(ctx, "#d9742e", "EVERY MOVE COUNTS", x + 9, z + 0.6, 0, 5.4, 0.26);
  words(ctx, "#33415c", "ONE TEAM ONE DREAM", x + 3.2, z + 0.3, 0, 4.6, 0.26);
  words(ctx, "#d9742e", "KICK", x + 15.6, z + 0.55, 0, 1.2, 0.26);
  for (let i = 0; i < 4; i++)
    block(
      ctx,
      i % 2 ? white : "#4aa3cf",
      x + 7 + i * 0.95,
      z + 0.05,
      0.95,
      0.32,
    );
  for (const [u, v] of [
    [13.3, 0.35],
    [0.9, 0.4],
  ]) {
    disc(ctx, white, x + u, z + v, 0.3);
    disc(ctx, "#d9742e", x + u, z + v, 0.13);
  }

  // Slogans and stripes on the seats by the tennis court.
  const dark = "#3b4a68";
  for (const sign of [SIGNS.lower, SIGNS.upper]) {
    [x, z, sw, sh] = sign;
    block(ctx, "#c6bfb2", x, z, sw, sh);
  }
  [x, z] = SIGNS.lower;
  words(ctx, dark, "ONE TEAM ONE DREAM", x + 7.6, z + 0.23, 0, 4.4, 0.24);
  for (const [i, c] of ["#5a9ecb", "#b9c24a", "#e2872e"].entries())
    block(
      ctx,
      c,
      x + 14.6 + (i % 2) * 0.5,
      z + 0.07 + i * 0.12,
      3 - (i % 2) * 0.5,
      0.07,
    );
  for (let i = 0; i < 4; i++)
    block(
      ctx,
      "#e2872e",
      x + 1.6 + i * 0.5,
      z + 0.12 + (i % 2) * 0.14,
      0.36,
      0.08,
    );
  [x, z] = SIGNS.upper;
  words(ctx, dark, "GET SOME POWER", x + 7.4, z + 0.23, 0, 3.6, 0.24);
  words(ctx, dark, "WINNER", x + 15.4, z + 0.23, 0, 1.9, 0.24);
  area(ctx, "#e2872e", [
    [x + 12.4, z + 0.45],
    [x + 12.6, z + 0.45],
    [x + 12.9, z],
    [x + 12.7, z],
  ]);
}

function eastCourts() {
  const group = new THREE.Group();
  group.position.set(EAST.x, 0, EAST.z);
  group.rotation.y = EAST.turn;
  const m = new Model(420);
  const net = new Netting();
  const ground = new Painted({
    x: -20,
    z: -36,
    w: 60,
    d: 101,
    sharp: 26,
    draw: east,
  });
  const box = (x0: number, z0: number, x1: number, z1: number): Point[] => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  const [w, d] = PITCH;
  ground.flat(box(-17.4, -27.2, 17.4, 21.8), 0.08, LAY.rubber, [
    box(-w / 2, -d / 2, w / 2, d / 2),
  ]);
  ground.flat(box(-w / 2, -d / 2, w / 2, d / 2), 0.09, LAY.turf);
  ground.flat(box(-15.5, -34, 15.5, -27.2), 0.08, LAY.slabs);
  ground.flat(box(-14, 21.8, 10.5, 28.4), 0.08, LAY.slabs);
  const [tx, tz] = TENNIS;
  ground.flat(box(tx - 7.8, tz - 17, tx + 7.8, tz + 17), 0.08, LAY.rubber);
  ground.flat(box(tx + 7.8, tz - 17, tx + 13.2, tz + 9), 0.08, LAY.slabs);

  // Football: fence, goals and lights.
  fence(m, net, [
    [-17.2, 21.6],
    [-17.2, -23],
    [17.2, -23],
    [17.2, 21.6],
    [-17.2, 21.6],
  ]);
  const same = (x: number, z: number): Point => [x, z];
  goal(m, net, same, 0, -(d - 3.4) / 2, 1);
  goal(m, net, same, 0, (d - 3.4) / 2, -1);
  for (const x of [-17.2, 17.2])
    for (const z of [-15, 0, 15])
      floodlight(m, x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2);

  // Seats north of the pitch, in front of the yellow wall.
  m.at(0, 0, -30.4, 0, () => {
    stand(m, {
      length: 26,
      depth: 5.2,
      high: 3.8,
      roof: ["#d5d3cc", "#dedcd5", "#e2e0da", "#dedcd5", "#d5d3cc"],
      tiers: [
        [2.9, 1, 0.45, 0.94],
        [1.9, 3.4, 0.9, 0.94],
      ],
    });
    m.box([0, 0.9, -2.2], [10.4, 2.9, 0.18], paint("#dda61f", 0.2));
    for (const x of [
      -10.2, -7.6, -4.6, -3.2, -1.6, 0.4, 2.2, 3.6, 5.1, 7.4, 10,
    ])
      m.box(
        [x, 0.9, 0.9 - Math.abs(x % 1.7)],
        [x % 2 ? 1.2 : 0.8, 0.45, 0.45],
        WHITE,
      );
  });
  ground.wall([-5.2, 1, -32.45], [5.2, 1, -32.45], 2.7, SIGNS.sports);
  ground.wall([-9, 0, -27.47], [9, 0, -27.47], 0.45, SIGNS.tiers);

  // Shelter between football and tennis, with seats towards both.
  m.at(-2, 0, 24.6, 0, () =>
    stand(m, {
      length: 21.6,
      depth: 5.2,
      roof: ["#e8c988", "#ecdcb4", "#e5b65a", "#ecdcb4", "#e8c988"],
      tiers: [
        [2.4, 1, 0.45, 0.92],
        [1.4, 0.9, 0.9, 0.92],
        [-0.6, 1, 0.45, 0.92],
      ],
    }),
  );

  // Tennis: fence, practice wall, net and seats to the east.
  const [x0, x1, z0, z1] = [tx - 7.7, tx + 7.7, tz - 16.9, tz + 16.9];
  const [w0, w1] = [tz - 8.4, tz + 5.8];
  fence(m, net, [
    [x0, w0],
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
    [x0, w1],
  ]);
  m.box([x0 - 0.2, 0, (w0 + w1) / 2], [0.3, 3.3, 14.2], paint("#96938f", 0.15));
  ground.wall([x0 - 0.03, 0, w1], [x0 - 0.03, 0, w0], 3.3, SIGNS.tennis);
  for (const x of [x0, x1])
    for (const z of [tz - 8.6, tz + 8.6])
      floodlight(m, x, z, x < tx ? Math.PI / 2 : -Math.PI / 2);
  m.fine = true;
  for (const u of [-6.4, 6.4]) m.box([tx + u, 0, tz], [0.1, 1.08, 0.1], WHITE);
  net.sheet([tx - 6.4, tz], [tx + 6.4, tz], 0.08, 0.98, 1);
  m.box([tx, 0.94, tz], [12.8, 0.08, 0.04], WHITE);
  m.box([tx, 0.05, tz], [0.06, 0.9, 0.04], WHITE);
  m.fine = false;
  const [sx, sz] = [tx + 10.6, tz - 5.4];
  ground.wall(
    [sx + 1.52, 0, sz + 9.45],
    [sx + 1.52, 0, sz - 9.45],
    0.45,
    SIGNS.lower,
  );
  ground.wall(
    [sx + 0.37, 0.45, sz + 9.45],
    [sx + 0.37, 0.45, sz - 9.45],
    0.45,
    SIGNS.upper,
  );
  m.at(sx, 0, sz, -Math.PI / 2, () =>
    stand(m, {
      length: 21,
      depth: 3.4,
      roof: ["#e9e4dc", "#dd8f72", "#ece8e0", "#d77f63", "#e9e4dc"],
      tiers: [
        [1.5, 0.95, 0.45, 0.9],
        [0.55, 0.9, 0.9, 0.9],
        [-0.55, 0.95, 0.45, 0.9],
      ],
    }),
  );
  m.fine = true;
  for (const [x, z] of [
    [-17.2, 17],
    [x1, z0 + 3],
  ]) {
    // Gate frames.
    m.box([x, 0, z - 0.6], [0.12, 2.3, 0.12], DARK);
    m.box([x, 0, z + 0.6], [0.12, 2.3, 0.12], DARK);
  }
  m.fine = false;
  group.add(ground.build(), m.build(), net.build());
  return group;
}

export function diacCourts() {
  const group = new THREE.Group();
  group.add(southCourts(), eastCourts());
  return group;
}
