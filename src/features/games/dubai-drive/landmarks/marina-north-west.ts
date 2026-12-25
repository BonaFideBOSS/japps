// Towers on the western bank of the northern basin, from Marina Tower down to
// Dusit Princess by the bridge.
import {
  facade,
  grow,
  lamp,
  leaf,
  louvres,
  type Model,
  metal,
  paint,
  panels,
  type Vec,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  body,
  decked,
  fit,
  floors,
  from,
  hoop,
  looks,
  on,
  plot,
  type Side,
  type Strip,
  shop,
  type Tower,
} from "./marina-north-kit";

const MT: Point[] = [
  [527.6, -681.6],
  [520.8, -659.3],
  [556, -648.8],
  [562.7, -671.1],
];
const MT_BASE: Point[] = [
  [486, -699],
  [487, -677],
  [498, -676],
  [508, -667],
  [508, -654],
  [557, -639],
  [567, -656],
  [549, -704],
];

/** An upright bar of a frame, x from its middle. */
const bar = (f: Faces, x: number, w: number, y: Point, z: Point) =>
  block(f, [x - w / 2, x + w / 2], y, z);

/** Marina Tower, 145 m: tan uprights over dark glass, a lower wing, a cage on top. */
export const marinaTower: Tower = (m, signs) => {
  const F = 3.5;
  const foot = 18;
  const [wing, top, box] = [74, 111, 126];
  const tan = paint("#b99c80", 0.18);
  const { deep, glass } = looks(F);
  const strip = glass("#3a4b58", "#6f6a66", 1.2, 0.12);
  const blue = glass("#4f7488", "#8fa3ad", 1.5, 0.1);
  const open = deep("#cbb8a2", "#2b3033", 0.34, 4.6, 0.04);
  /** Uprights with glass between them, balconies at one end. */
  const ribs = (n: number, last = true): Strip[] => [
    ...Array.from(
      { length: n * 2 + 1 },
      (_, i): Strip =>
        i % 2 ? { w: 1.3, f: strip, z: -0.35 } : { w: 1.45, f: tan, z: 0.25 },
    ),
    ...(last
      ? [
          { w: 4.8, f: open, z: -0.4 },
          { w: 0.8, f: tan, z: 0.25 },
        ]
      : []),
  ];
  const turned = (list: Strip[]) => [...list].reverse();
  const [s] = from(MT, 107);
  const deep_ = from(MT, 197)[0].w;
  const h = s.w / 2;
  const shaft = plot(s, [-h + 4.6, h], [-deep_, -7]);
  const slab = paint("#d6c8b6", 0.12);
  const rail = metal("#a9b7b8", 0.05);
  body(
    m,
    shaft,
    foot,
    top,
    [ribs(4), turned(ribs(9)), ribs(4), ribs(9)],
    tan,
    tan,
    107,
  );
  for (const [k, q] of from(shaft, 107).entries()) {
    const list = [ribs(4), turned(ribs(9)), ribs(4), ribs(9)][k];
    const i = k === 1 ? 1 : list.length - 2;
    decked(m, q, list, [i], floors(foot, F, 26, 1), 1.3, slab, rail);
  }
  // The lower wing towards the water: blue glass left and right of balconies.
  const front: Strip[] = [
    { w: 1.2, f: tan, z: 0.3 },
    { w: 4, f: blue },
    { w: 1.3, f: tan, z: 0.3 },
    { w: 1.6, f: blue },
    { w: 4.4, f: open, z: -0.3 },
    { w: 1.4, f: tan, z: 0.3 },
    { w: 1.6, f: blue },
    { w: 1.3, f: tan, z: 0.3 },
    { w: 4, f: blue },
  ];
  const flank: Strip[] = [
    { w: 3.6, f: blue },
    { w: 1.2, f: tan, z: 0.3 },
    { w: 3.4, f: open, z: -0.3 },
    { w: 0.8, f: tan, z: 0.3 },
  ];
  const low = plot(s, [-h, h - 1.6], [-9, 0]);
  const walls = [front, turned(flank), front, flank];
  body(m, low, foot, wing, walls, tan, paint("#a99a88"), 107);
  const [f0, , , f3] = from(low, 107);
  decked(m, f0, front, [4], floors(foot, F, 16, 1), 1.4, slab, rail);
  decked(m, f3, flank, [2], floors(foot, F, 16, 1), 1.2, slab, rail);
  m.fine = true;
  for (const x of [-7, -2, 3.4])
    on(m, s, () => m.box([x, wing, -3], [2.2, 1.7, 2], leaf("#557a3a"), 0.4));
  m.fine = false;
  // Above: a smaller box of silver glass behind fins, then an open cage.
  const silver = facade("#a9aba9", "#7f949e", {
    pane: 1.5,
    storey: F,
    band: 0.14,
    pier: 0.2,
    depth: 0.2,
  });
  const upper = plot(s, [-h + 7.2, h - 1.6], [-26, -9.4]);
  m.solid(upper, top, box, silver, paint("#9a968e"));
  const steel = paint("#b7b1a8", 0.5);
  for (const [k, q] of from(upper, 107).entries())
    on(m, q, () => {
      const f = new Faces();
      const n = Math.round(q.w / 2.9);
      for (let i = 0; i <= n; i++) {
        const x = -q.w / 2 + (i * q.w) / n;
        // The posts towards the water stand free above everything.
        const proud = k === 0 && i < n - 1;
        const y1 = proud ? 146 - (i % 2) * 1.6 : box + 1.2;
        bar(f, x, 0.62, [top - 1, y1], [-0.4, proud ? 1.2 : 0.35]);
      }
      const e = q.w / 2 - 0.9;
      for (const x of [-e, e]) bar(f, x, 0.6, [box, 141.4], [-1.5, -0.9]);
      for (let i = 1; i < 4; i++)
        bar(f, -e + (i * e) / 2, 0.36, [box, 141], [-1.4, -1]);
      for (const y of [129.2, 132.4, 135.6, 138.6])
        block(f, [-e, e], [y, y + 0.34], [-1.5, -0.95]);
      block(f, [-e - 0.4, e + 0.4], [141, 141.8], [-1.8, -0.8]);
      f.into(m, steel);
    });
  on(m, from(upper, 107)[0], () => {
    const f = new Faces();
    const e = from(upper, 107)[0].w / 2 - 1;
    // Slats of the open roof, and the machines below them.
    for (let i = 0; i < 9; i++)
      block(f, [-e, e], [141.1, 141.5], [-2.6 - i * 1.6, -2.3 - i * 1.6]);
    f.into(m, steel);
    m.box([0, box, -8.4], [e * 1.3, 6.4, 9], louvres("#8e8a84", 3, 0.5));
  });
  podium(m, signs);
};

/** Podium of Marina Tower: flats behind terraces between pairs of stone uprights. */
function podium(m: Model, signs: Parameters<Tower>[1]) {
  const foot = 18;
  const stone = paint("#c3bdb1", 0.2);
  const pale = paint("#d9dcdc", 0.2);
  m.solid(MT_BASE, 0, foot - 0.4, stone, paint("#aba498"));
  for (const q of from(MT_BASE, 107))
    on(m, q, () => {
      const h = q.w / 2;
      const f = new Faces();
      if (q.heading > 20 && q.heading < 150) {
        const n = Math.max(1, Math.round(q.w / 8.6));
        const step = q.w / n;
        for (let i = 0; i <= n; i++) {
          const x = -h + i * step;
          for (const e of [-0.62, 0.62])
            if (Math.abs(x + e) < h)
              bar(f, x + e, 0.95, [0, foot + 0.4], [0, 1]);
        }
        f.into(m, stone);
        for (let i = 0; i < n; i++) {
          const [a, b] = [-h + i * step + 1.1, -h + (i + 1) * step - 1.1];
          panel(m, a, b, 0.1, 4.2, 0.06, shop("#1d1f20", "#4c5d63"));
          for (const y of [5.6, 9.2, 12.8]) {
            panel(m, a, b, y, y + 2.6, 0.06, rooms);
            block(f, [a, b], [y - 0.75, y + 0.55], [0, 1.6 - (i % 2) * 0.5]);
          }
          block(f, [a, b], [15.9, foot + 0.1], [0, 0.9]);
          f.into(m, pale);
          panel(m, a, b, 4.2, 4.9, 0.1, paint("#17181a", 0.1));
          // Awnings of steel laths that rise outwards.
          m.sheet(
            1,
            1,
            (u, v): Vec => [a + (b - a) * u, 3.5 + 0.55 * v, 0.1 + 2.3 * v],
            louvres("#b9bfc1", 2, 0.24),
          );
          // Half round lamps of copper on the uprights.
          for (const x of [a - 0.55, b + 0.55]) {
            m.box([x, 2.3, 1.08], [0.36, 0.62, 0.2], paint("#a4623a"));
            m.box([x, 2.24, 1.1], [0.26, 0.05, 0.16], lamp("#ffcf8f", 1));
          }
          m.fine = true;
          panel(
            m,
            a,
            b,
            6.2,
            6.7,
            1.62 - (i % 2) * 0.5,
            metal("#c9cfd0", 0.04),
          );
          m.fine = false;
        }
        if (q.heading < 80 || q.w < 15) return;
        // Black boards of the two restaurants beside the glass house.
        const x = h - step;
        for (const [u, text, wide] of [
          [x - step + 1.4, "wagyu", 1.9],
          [x + 1.4, "SHAFRAN", 1.9],
        ] as const) {
          m.box([u, 5, 1.1], [2.4, 2.4, 0.12], paint("#141414", 0.1));
          signs.push([text, wide, "#f3f0ea", q, u, 5.7, 1.2]);
        }
        signs.push([
          "Restaurant SHAFRAN Alma-Ata",
          5,
          "#f3f0ea",
          q,
          x + step / 2,
          4.55,
          0.2,
        ]);
        signs.push([
          "wagyu sushi restaurant",
          4.6,
          "#f3f0ea",
          q,
          x - step / 2,
          4.55,
          0.2,
        ]);
      } else {
        for (const y of [6.6, 10.4, 14.2])
          panel(m, -h * 0.84, h * 0.84, y, y + 1.6, 0.05, fit(slits, q.w));
        panel(m, -h * 0.6, -h * 0.1, 0.1, 3.6, 0.05, shop());
        block(f, [-h, h], [foot - 1.1, foot], [0, 0.4]);
        f.into(m, stone);
      }
    });
}
const rooms = facade("#8f989b", "#2f3d42", {
  pane: 2,
  storey: 2.6,
  band: 0.03,
  pier: 0.06,
  depth: 0.4,
});
const slits = facade("#c3bdb1", "#26282a", {
  pane: 5,
  storey: 1.6,
  band: 0,
  pier: 0.2,
  depth: 1,
});

const NINE: Point[] = [
  [528.7, -625.7],
  [513.5, -609.2],
  [531.9, -592.5],
  [547.1, -608.9],
];

/** No.9: black glass between grey uprights, balconies at the corners, a steel cage. */
export const numberNine: Tower = (m, signs) => {
  const F = 3.5;
  const foot = 12;
  /** Where the corners end, and the bays between them. */
  const [low, high] = [139, 148];
  const grey = paint("#8f867e", 0.16);
  const { glass, deep } = looks(F);
  const black = glass("#1b2634", "#2b3138", 1.5, 0.05);
  const open = deep("#a39b93", "#191c20", 0.36, 4.6, 0.03);
  const brown = deep("#6f655e", "#1b1f24", 0.3, 4, 0.05);
  const corner = 4.7;
  const slab = paint("#b8b1a9", 0.12);
  const rail = metal("#7d8789", 0.05);
  const list = from(NINE, 133);
  for (const [k, s] of list.entries()) {
    const face: Strip[] = [
      { w: corner, f: open, z: -0.5 },
      { w: 0.8, f: grey, z: 0.4 },
      { w: 3.1, f: black },
      { w: 0.7, f: grey, z: 0.4 },
      { w: s.w - corner * 2 - 10, f: k % 2 ? brown : black },
      { w: 0.7, f: grey, z: 0.4 },
      { w: 3.9, f: black },
      { w: 0.8, f: grey, z: 0.4 },
      { w: corner, f: open, z: -0.5 },
    ];
    on(m, s, () => {
      const h = s.w / 2;
      const f = new Faces();
      let x = -h;
      for (const { w, f: look, z = 0 } of face) {
        const e = x + w;
        const side_ = x < -h + 0.1 || e > h - 0.1;
        const y1 = side_ ? low : high;
        if (look === grey)
          bar(f, x + w / 2, w, [foot, high + 2.4], [-0.6, 0.6]);
        else panel(m, x, e, foot, y1, z, fit(look, w));
        x = e;
      }
      // A second, thinner upright beside each of them.
      for (const u of [-h + corner + 1.7, h - corner - 1.7])
        bar(f, u, 0.45, [foot, high + 1], [-0.4, 0.5]);
      f.into(m, grey);
    });
    decked(m, s, face, [0, 8], floors(foot, F, 37, 1), 1.2, slab, rail);
  }
  // Roofs: the four corners lower, the cross between them higher.
  m.plate({ y: low, p: NINE }, paint("#77736e"));
  const [a, b] = [list[0], list[1]];
  for (const [s, d] of [
    [a, b.w],
    [b, a.w],
  ] as [Side, number][]) {
    const h = s.w / 2 - corner;
    const ring = plot(s, [-h, h], [-d + 0.3, -0.3]);
    m.solid(ring, low - 0.2, high, black, paint("#77736e"));
  }
  // The cage: a frame of flat steel with a net of thin bars, open on top.
  const steel = paint("#a8a5a0", 0.45);
  const cage = (x: Point, z: Point, y1: number, n: number) => {
    const ring = plot(a, x, z);
    for (const q of from(ring, 133))
      on(m, q, () => {
        const f = new Faces();
        const h = q.w / 2;
        hoop(f, [-h, h], [high, y1], [-0.8, 0], 0.95);
        f.into(m, steel);
        for (let i = 1; i < n; i++)
          bar(f, -h + (i * q.w) / n, 0.2, [high, y1 - 0.9], [-0.6, -0.4]);
        for (let y = high + 2.2; y < y1 - 1.4; y += 2.2)
          block(f, [-h, h], [y, y + 0.2], [-0.6, -0.4]);
        f.into(m, steel);
      });
  };
  cage([-3.5, 5.5], [-17.5, -8], 164, 4);
  cage([-8, -3.5], [-15, -7], 156, 2);
  m.solid(
    plot(a, [-7, 5], [-16, -8.6]),
    high,
    high + 5,
    louvres("#6c6a68", 3, 0.5),
    grey,
  );
  lowWings(m, signs, a);
};

/** Two low wings of stone and glass by the water with terraces on top. */
function lowWings(m: Model, signs: Parameters<Tower>[1], s: Side) {
  const stone = paint("#cfc6b4", 0.2);
  const dark = paint("#1b1c1e", 0.12);
  for (const [x, y] of [
    [[-27, -13], 8.6],
    [[-13, 13], 12],
    [[13, 25], 9.8],
  ] as [Point, number][]) {
    const main = x[0] === -13;
    const plan = plot(s, x, [-16, main ? 3 : 7]);
    m.solid(plan, 0, y, main ? dark : stone, paint("#a9a194"));
    for (const q of from(plan, 133).slice(0, 4))
      on(m, q, () => {
        const h = q.w / 2;
        panel(m, -h + 0.5, h - 0.5, 0.1, y - 1.6, 0.05, hall);
        const f = new Faces();
        block(f, [-h, h], [3.7, 4.4], [0, 1.4]);
        block(f, [-h - 0.2, h + 0.2], [y - 1.4, y], [0, 0.5]);
        f.into(m, main ? dark : stone);
      });
  }
  signs.push(["No.9", 6, "#e4e6e6", s, 0, 11.3, 3.7]);
}
const hall = facade("#3a3f42", "#2c4650", {
  pane: 2.2,
  storey: 3.9,
  band: 0.12,
  pier: 0.06,
  depth: 0.2,
});

const PELAGOS: Point[] = [
  [461.5, -640.6],
  [446.2, -626],
  [467.2, -604.1],
  [482.4, -618.9],
];
const PELAGOS_BASE: Point[] = [
  [461.5, -640.6],
  [446.2, -626],
  [441.5, -617.6],
  [446.7, -601.3],
  [466, -602.8],
  [482.4, -618.9],
  [488.2, -629.8],
  [487.3, -637.5],
  [474.8, -648.3],
  [467, -648.9],
];

/** Pelagos, 126 m: white ladders of balconies between plain grey walls. */
export const pelagos: Tower = (m, signs) => {
  const F = 3.4;
  const foot = 18;
  const top = 120;
  const grey = panels("#c9cbc9", 2.4, 1.1, 0, 0.16);
  const white = paint("#dcdedc", 0.18);
  const { deep } = looks(F);
  const open = deep("#d5d7d5", "#2c3237", 0.32, 3.6, 0.09);
  const broad: Strip[] = [
    { w: 0.16, f: grey },
    { w: 0.68, f: open, z: -0.5 },
    { w: 0.16, f: grey },
  ];
  const narrow: Strip[] = [
    { w: 0.26, f: grey },
    { w: 0.48, f: open, z: -0.5 },
    { w: 0.26, f: grey },
  ];
  body(m, PELAGOS, foot, top, [narrow, broad], white, white, 316);
  for (const [k, s] of from(PELAGOS, 316).entries()) {
    decked(
      m,
      s,
      k % 2 ? broad : narrow,
      [1],
      floors(foot, F, 30, 1),
      0.7,
      white,
      metal("#93a3a9", 0.05),
    );
    on(m, s, () => {
      const f = new Faces();
      hoop(f, [-s.w / 2, s.w / 2], [top - 0.6, top + 6], [-0.6, 0.15], 1.2);
      block(f, [-s.w * 0.24, s.w * 0.24], [68, 71.4], [-0.5, 0.2]);
      f.into(m, white);
    });
  }
  m.solid(grow(PELAGOS, -2.4), top, top + 5, louvres("#a9adad", 3, 0.5), white);
  // Podium of travertine blocks with slots; the lobby is dark carved stone.
  const stone = panels("#a9a7a2", 3, 1.5, 0, 0.16);
  m.solid(PELAGOS_BASE, 0, foot + 1, stone, paint("#8e8c86"));
  for (const s of from(PELAGOS_BASE, 316))
    on(m, s, () => {
      const h = s.w / 2;
      const door = s.heading > 280;
      if (door && s.w > 15) {
        panel(m, -h * 0.8, h * 0.8, 6, 13.6, 0.12, panels("#4b4540", 1.6, 0.8));
        panel(m, -h * 0.8, h * 0.8, 0, 6, 0.1, shop("#1d1d1d", "#3f4a4c"));
        signs.push(["PELAGOS", 9, "#c3b9a5", s, 0, 9.8, 0.3]);
        return;
      }
      if (s.w < 8) return;
      panel(m, -h * 0.8, h * 0.8, 0.1, 4, 0.05, shop());
      for (const y of [6.4, 10.4, 14.2])
        panel(
          m,
          -h * 0.7,
          h * (y > 10 ? 0.1 : 0.6),
          y,
          y + 1.4,
          0.05,
          louvres("#55534f", 2, 0.24),
        );
      m.box([0, foot + 1, -1.2], [s.w * 0.8, 1.2, 1.4], leaf("#3d6a30"));
    });
};
