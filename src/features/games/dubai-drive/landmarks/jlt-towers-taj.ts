// The two large plots at the eastern end of Jumeirah Lakes Towers: the Taj
// hotel with its glass boxes, and the raw frame of Golf Views Seven City.
import {
  every,
  facade,
  grow,
  louvres,
  Model,
  paint,
  stone,
  type Vec,
} from "./coat";
import { DEEP, entrance, Faces, finish, name, side } from "./jlt-kit";
import { bareStoreys, pane, RAIL, ROOF, slat, towards } from "./jlt-towers-kit";
import type { Point } from "./kit";

/**
 * Taj Jumeirah Lakes Towers, 203 m: ribbed blue glass with glass boxes pushed
 * out on every second floor, and one block of five storeys at a corner.
 */
export function tajTower(...rings: Point[][]) {
  const [, base] = rings;
  const m = new Model(900);
  const ribbed = facade("#8fa3c6", "#33588f", {
    pane: 0.95,
    storey: 3.95,
    band: 0.03,
    pier: 0.13,
    depth: 0.12,
  });
  const smooth = facade("#6f8fc0", "#2f5fa8", {
    pane: 1.6,
    storey: 3.95,
    band: 0.02,
    pier: 0.03,
    depth: 0.02,
  });
  const box = facade("#a3b6d4", "#3c639e", {
    pane: 0.9,
    storey: 3.6,
    band: 0.04,
    pier: 0.1,
    depth: 0.04,
  });
  const pale = paint("#c9c9c6", 0.12);
  const soffit = paint("#4b4f58");
  const slabs = stone("#b9bab8", 0.2);
  const storey = 3.95;
  const foot = 13;
  const roof = 195;
  // The middle of the main slab, seen from the first ring's own middle.
  const [ox, oz] = [-3.8, -1.1];
  m.solid(base, DEEP, foot, slabs, ROOF);
  m.solid(grow(base, 0.25), foot - 0.5, foot + 1.1, pale, ROOF);
  // Slots of dark glass in the stone, loosely strewn.
  m.at(0, 0, 0, 0, () => {
    const f = new Faces();
    base.forEach((a, i) => {
      const b = base[(i + 1) % base.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 30) return;
      const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const at = (s: number): Point => [
        a[0] + u[0] * s - u[1] * 0.08,
        a[1] + u[1] * s + u[0] * 0.08,
      ];
      for (const s of every(4, l - 6, 2.7)) {
        const k = Math.round(s / 2.7);
        const low = 3 + ((k * 5) % 4) * 0.9;
        f.band([at(s), at(s + 1)], low, low + 3.4 + ((k * 3) % 3));
      }
    });
    f.into(m, paint("#3c4248"));
  });
  m.at(ox, 0, oz, towards(17), () => {
    // Front looks north; x runs west. A taller blade closes the eastern end.
    const main: Point[] = [
      [-22.3, -11.3],
      [22.3, -11.3],
      [22.3, 11.3],
      [-13.8, 11.3],
      [-13.8, 7.5],
      [-22.3, 7.5],
    ];
    m.solid([...main].reverse(), foot, roof, ribbed, ROOF);
    m.solid(
      [
        [-31.8, -1.5],
        [-13, -1.5],
        [-13, 7.6],
        [-31.8, 7.6],
      ].map(([x, z]): Point => [x, z]),
      foot,
      203,
      ribbed,
      ROOF,
    );
    const f = new Faces();
    const g = new Faces();
    const rails = new Faces();
    /** A glass box w wide that stands out from the wall, open terrace on top. */
    const cube = (x: number, y: number, w = 4.6, h = 3.6, out = 2.5) => {
      slat(f, [x - w / 2, x + w / 2], [y, y + h], [-0.1, out]);
      g.quad(
        [x - w / 2, y, -0.1],
        [x + w / 2, y, -0.1],
        [x + w / 2, y, out],
        [x - w / 2, y, out],
      );
      rails.band(
        [
          [x - w / 2, 0],
          [x - w / 2, out],
          [x + w / 2, out],
          [x + w / 2, 0],
        ],
        y + h,
        y + h + 1,
      );
    };
    const flush = () => {
      f.into(m, box);
      m.fine = true;
      g.into(m, soffit);
      rails.into(m, RAIL);
      m.fine = false;
    };
    const levels = every(10, 46, 2);
    const at = (level: number) => foot + (level - 3) * storey;
    // North front.
    side(m, 0, 11.3, () => {
      for (const k of levels) {
        if (k > 11) cube(-11.4, at(k));
        if (k > 9) cube(-6 + (k % 4 ? 0.8 : -0.6), at(k) + storey);
        if (k > 21 && k < 43) cube(-0.2 + (k % 4 ? 1.4 : 0), at(k));
        if (k > 21 && k < 41) cube(6.6 + (k % 4 ? -1 : 0.6), at(k) + storey);
        if (k > 19 && k < 43) cube(13.4 + (k % 4 ? 1.2 : 0), at(k));
        if (k > 19 && k < 43) cube(20, at(k) + storey);
      }
      flush();
    });
    side(m, 0, 7.6, () => {
      for (const k of levels) if (k > 9 && k < 45) cube(-28, at(k), 4.4);
      flush();
    });
    // Ends: boxes in pairs that step from floor to floor.
    side(m, -Math.PI / 2, 31.8, () => {
      for (const k of levels)
        if (k > 7 && k < 45) cube(k % 4 ? 0.4 : 4.6, at(k), 4.4);
      flush();
    });
    side(m, Math.PI / 2, 22.3, () => {
      for (const k of levels) {
        if (k > 19 && k < 43) cube(-7.6, at(k) + storey, 4.6);
        if (k > 19 && k < 43) cube(k % 4 ? 3.2 : 6.4, at(k), 4.6);
      }
      flush();
    });
    // South front: a pale concrete strip with a dark slit, boxes to its right.
    side(m, Math.PI, 11.3, () => {
      const lift = new Faces();
      slat(lift, [-13.4, -9.8], [DEEP, 200], [-0.5, 0.7]);
      slat(lift, [-8.4, -3.8], [DEEP, 202], [-0.5, 0.7]);
      lift.into(m, pale);
      pane(m, -9.8, -8.4, 0, 199, 0.2, paint("#1d2a45"));
      for (const k of levels) {
        if (k > 13) cube(-19.4, at(k), 4.4);
        if (k > 17) cube(0.4 + (k % 4 ? 0.8 : 0), at(k) + storey);
        if (k > 11) cube(7.4 + (k % 4 ? 1.6 : 0), at(k));
        if (k > 11) cube(14.6 + (k % 4 ? -0.8 : 0.6), at(k) + storey);
        if (k > 7) cube(20, at(k));
      }
      flush();
    });
    // The hanging block with the name, a smaller one at the roof, and the
    // smooth glass hall over the way in.
    const hang = (
      x0: number,
      x1: number,
      y0: number,
      y1: number,
      z0: number,
      z1: number,
    ) => {
      const p: Point[] = [
        [x0, z0],
        [x0, z1],
        [x1, z1],
        [x1, z0],
      ];
      m.solid(p, y0, y1, ribbed, ROOF);
      m.plate({ y: y0 - 0.02, p }, soffit);
    };
    hang(-1, 25.6, 43, 63.5, -9.6, 17.4);
    hang(8, 24.6, 176, 198, -11, 15);
    m.solid(
      [
        [0.5, 8],
        [0.5, 18],
        [27.5, 18],
        [27.5, 2],
        [22, 2],
        [22, 8],
      ],
      DEEP,
      27,
      smooth,
      ROOF,
    );
    side(m, 0, 18, () => entrance(m, 13, 6.4, paint("#8f949b")));
  });
  const t = towards(17);
  const sign = (
    x: number,
    y: number,
    z: number,
    turn: number,
  ): [Vec, number] => [
    [
      ox + Math.cos(t) * x + Math.sin(t) * z,
      y,
      oz - Math.sin(t) * x + Math.cos(t) * z,
    ],
    t + turn,
  ];
  return finish(
    m,
    0,
    name("TAJ", 8.4, "#1f2126", [
      sign(18, 21, 18.3, 0),
      sign(25.9, 53, 4, Math.PI / 2),
    ]),
  );
}

/** Golf Views Seven City: a raw frame of 27 storeys on eight parking floors. */
export function sevenCity(...rings: Point[][]) {
  const [ring, site] = rings;
  const m = new Model(900);
  const foot = 33.6;
  bareStoreys(m, grow(site, -9), every(0, foot - 4, 4.2), 4.2, {
    apart: 9.5,
    deep: 6,
    hem: 0.7,
  });
  bareStoreys(m, ring, every(foot, 88, 3.4), 3.4, {
    apart: 5.4,
    deep: 3.4,
    hem: 0.4,
  });
  // Slanted walls carry the frame over the open floor above the car park.
  const f = new Faces();
  const n = ring.length;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 25) return;
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const o = [-u[1], u[0]];
    for (const s of every(4, l - 3, 5.4))
      for (const k of [-0.25, 0.25]) {
        const p = (out: number, y: number): Vec => [
          a[0] + u[0] * (s + k) + o[0] * out,
          y,
          a[1] + u[1] * (s + k) + o[1] * out,
        ];
        const c: [Vec, Vec, Vec, Vec] = [
          p(0, foot),
          p(5, foot),
          p(0.2, foot + 13),
          p(0, foot + 13),
        ];
        if (k > 0) f.quad(c[1], c[0], c[3], c[2]);
        else f.quad(...c);
      }
  });
  f.into(m, paint("#8f8576", 0.03));
  // Stair cores and starter bars above the last slab.
  const raw = paint("#8a8071", 0.03);
  for (const [x, z] of [
    [-4, 0],
    [-11, -44],
    [5, 44],
  ])
    m.box([x, foot + 3.4 * 17, z], [8, 4.4, 7], raw, -0.17);
  // Sheet hoarding around the site.
  const fence = new Faces();
  const loop = grow(site, 1.4);
  fence.band([...loop, loop[0]], -2.4, 2.4);
  fence.into(m, louvres("#c4c1b8", 0.9, 4.8, 0));
  return finish(m, 0);
}
