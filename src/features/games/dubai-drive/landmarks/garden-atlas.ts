// Leaves of the clipped hedges, grasses, ground covers and small trees that grow
// in Dubai's plazas, drawn by code. The picture holds no colours: red is how
// light a spot is, green where there is a leaf at all, blue how much of it is
// wood. The colour comes with each plant, so one drawing serves many kinds.
import * as THREE from "three";
import { seeded } from "../leaf-atlas";

const CELL = 256;
const ACROSS = 4;

/** A drawing as u, v, width and height; v runs down from its tips. */
export type Sprig = readonly [number, number, number, number];
const cell = (x: number, y: number, w = 1): Sprig => [
  x / ACROSS,
  y / ACROSS,
  w / ACROSS,
  1 / ACROSS,
];
export const SPRIG = {
  /** Small round leaves, as dense as shears leave them. */
  dense: cell(0, 0),
  /** Bare twigs from inside a hedge. */
  twigs: cell(1, 0),
  /** Long narrow leaves in tufts: ruellia. */
  lance: cell(2, 0),
  /** Broad heart-shaped leaves on their stalks. */
  heart: cell(3, 0),
  /** Round leaves along a hanging twig. */
  round: cell(0, 1),
  /** Leaves made of many tiny ones. */
  feather: cell(1, 1),
  /** Oval leaflets in pairs: thin shrubs. */
  paired: cell(2, 1),
  /** Oval leaves of a young hedge. */
  oval: cell(3, 1),
  blades: cell(0, 2),
  /** One frond of a date palm, rib upwards in the middle. */
  frond: cell(1, 2, 2),
  /** Dry blades that lie about. */
  straw: cell(3, 2),
  bark: cell(0, 3),
  /** Cut stubs of fronds round the trunk of a palm. */
  stubs: cell(1, 3),
  /** All leaf, for blades that are cut out by their own shape. */
  plain: cell(2, 3),
  /** Large leaves round the tip of a twig, seen from above: plumeria. */
  whorl: cell(3, 3),
} as const;
export type Sprigs = keyof typeof SPRIG;

type Ctx = CanvasRenderingContext2D;
type Shape = "round" | "oval" | "lance" | "heart" | "spoon";

/** Outline of a leaf that starts at 0, 0 and grows to the right. */
function outline(ctx: Ctx, l: number, w: number, shape: Shape) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  if (shape === "heart") {
    ctx.bezierCurveTo(
      -l * 0.22,
      -w * 0.35,
      -l * 0.02,
      -w * 0.72,
      l * 0.3,
      -w * 0.5,
    );
    ctx.bezierCurveTo(l * 0.62, -w * 0.38, l * 0.72, -w * 0.12, l, 0);
    ctx.bezierCurveTo(l * 0.72, w * 0.12, l * 0.62, w * 0.38, l * 0.3, w * 0.5);
    ctx.bezierCurveTo(-l * 0.02, w * 0.72, -l * 0.22, w * 0.35, 0, 0);
  } else {
    const [p, q] = {
      round: [0.1, 0.85],
      oval: [0.25, 0.7],
      lance: [0.3, 0.55],
      spoon: [0.5, 1],
    }[shape];
    ctx.bezierCurveTo(l * p, -w * 0.72, l * q, -w * 0.62, l, 0);
    ctx.bezierCurveTo(l * q, w * 0.62, l * p, w * 0.72, 0, 0);
  }
  ctx.closePath();
}

function paint(ctx: Ctx) {
  const random = seeded(17);
  const between = (a: number, b: number) => a + (b - a) * random();
  const ink = (tone: number, wood = 0) =>
    `rgb(${Math.round(Math.min(Math.max(tone, 0), 255))},255,${wood})`;
  const inside = ([u, v, w]: Sprig, draw: () => void) => {
    const size = CELL * ACROSS;
    ctx.save();
    ctx.beginPath();
    ctx.rect(u * size, v * size, w * size, CELL);
    ctx.clip();
    ctx.translate(u * size, v * size);
    draw();
    ctx.restore();
  };
  const leaf = (
    x: number,
    y: number,
    turn: number,
    l: number,
    w: number,
    shape: Shape,
    tone: number,
    dry = 0,
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    // A dark rim keeps leaves apart that lie over each other.
    outline(ctx, l, w, shape);
    ctx.lineWidth = Math.max(l * 0.05, 1.2);
    ctx.strokeStyle = ink(tone * 0.42, dry);
    ctx.stroke();
    ctx.fillStyle = ink(tone, dry);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = ink(tone * 0.76, dry);
    ctx.fillRect(-l * 0.3, 0, l * 1.4, w);
    if (l > 26) {
      ctx.strokeStyle = ink(tone * 0.88, dry);
      ctx.lineWidth = 1;
      for (let k = 1; k < 5; k++)
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(l * k * 0.17, 0);
          ctx.lineTo(l * (k * 0.17 + 0.2), s * w * 0.6);
          ctx.stroke();
        }
    }
    ctx.restore();
    ctx.strokeStyle = ink(tone * 1.32, dry);
    ctx.lineWidth = Math.max(l * 0.025, 0.8);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(l * 0.9, 0);
    ctx.stroke();
    ctx.restore();
  };
  const twig = (points: number[][], wide: number, tone: number, wood = 255) => {
    ctx.strokeStyle = ink(tone, wood);
    ctx.lineWidth = wide;
    ctx.lineCap = "round";
    ctx.beginPath();
    points.forEach(([x, y], i) => {
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.stroke();
  };

  inside(SPRIG.dense, () => {
    for (let i = 0; i < 30; i++)
      twig(
        [
          [128, 128],
          [between(20, 236), between(20, 236)],
        ],
        2,
        70,
      );
    // Hundreds of small leaves in loose heads, the lowest and darkest first.
    for (let i = 0; i < 120; i++) {
      const r = 110 * Math.sqrt(random());
      const a = random() * 6.283;
      const [x, y] = [128 + Math.cos(a) * r, 128 + Math.sin(a) * r];
      const tone = 62 + i * 1.15 + between(-20, 20);
      for (let k = 0; k < 5; k++) {
        const b = random() * 6.283;
        const far = between(0, 9);
        leaf(
          x + Math.cos(b) * far,
          y + Math.sin(b) * far,
          b + between(-0.9, 0.9),
          between(9, 15),
          between(6, 9.5),
          "round",
          tone + between(-22, 26),
        );
      }
    }
  });
  inside(SPRIG.twigs, () => {
    for (let i = 0; i < 74; i++) {
      let [x, y] = [between(6, 250), between(6, 250)];
      let a = random() * 6.283;
      const path = [[x, y]];
      for (let k = 0; k < 4; k++) {
        a += between(-0.8, 0.8);
        x += Math.cos(a) * between(10, 26);
        y += Math.sin(a) * between(10, 26);
        path.push([x, y]);
      }
      twig(path, between(1.6, 3.8), 46 + i * 1.6 + between(-12, 12));
    }
    for (let i = 0; i < 46; i++)
      leaf(
        between(14, 240),
        between(14, 240),
        random() * 6.283,
        between(9, 16),
        between(5, 9),
        "round",
        between(80, 170),
        random() < 0.62 ? 190 : 40,
      );
  });
  inside(SPRIG.lance, () => {
    for (let i = 0; i < 13; i++) {
      const r = 66 * Math.sqrt(random());
      const a = random() * 6.283;
      const [x, y] = [128 + Math.cos(a) * r, 128 + Math.sin(a) * r];
      const turn = random() * 6.283;
      const n = 5 + Math.floor(random() * 3);
      const tone = 78 + i * 8;
      for (let k = 0; k < n; k++)
        leaf(
          x,
          y,
          turn + (k / n) * 6.283 + between(-0.25, 0.25),
          between(52, 84),
          between(12, 17),
          "lance",
          tone + between(-20, 24),
        );
    }
  });
  inside(SPRIG.heart, () => {
    twig(
      [
        [128, 252],
        [122, 160],
        [136, 70],
      ],
      4,
      90,
    );
    for (const [x, y, a, l, t] of [
      [120, 120, 2.7, 74, 88],
      [136, 128, 0.3, 78, 96],
      [122, 190, 2.95, 80, 104],
      [128, 196, 0.15, 82, 112],
      [130, 84, -2.3, 74, 120],
      [136, 84, -0.75, 78, 130],
      [128, 110, 1.75, 88, 146],
      [132, 72, -1.5, 62, 158],
      [124, 160, 2.1, 74, 134],
    ]) {
      const [ex, ey] = [x + Math.cos(a) * 16, y + Math.sin(a) * 16];
      twig(
        [
          [x, y],
          [ex, ey],
        ],
        2,
        120,
        120,
      );
      leaf(ex, ey, a, l, l * 0.94, "heart", t);
    }
  });
  inside(SPRIG.round, () => {
    // The twig comes from below and bends over at its end.
    const stem: number[][] = [];
    for (let k = 0; k <= 14; k++) {
      const t = k / 14;
      stem.push([128 + Math.sin(t * 2.2) * 34 - 10, 252 - t * 222]);
    }
    twig(stem, 2.6, 70);
    stem.forEach(([x, y], k) => {
      if (k < 1) return;
      for (const s of [-1, 1]) {
        const a = -1.57 + s * between(0.7, 1.7);
        const far = between(8, 34);
        const [ex, ey] = [x + Math.cos(a) * far, y + Math.sin(a) * far];
        twig(
          [
            [x, y],
            [ex, ey],
          ],
          1.3,
          90,
          200,
        );
        leaf(
          ex,
          ey,
          a + between(-0.5, 0.5),
          between(23, 33),
          between(22, 29),
          "round",
          between(80, 176),
        );
      }
    });
    for (let i = 0; i < 12; i++) {
      const [x, y] = [between(36, 220), between(50, 236)];
      leaf(
        x,
        y,
        random() * 6.283,
        between(20, 28),
        between(18, 25),
        "round",
        between(76, 150),
      );
    }
  });
  inside(SPRIG.feather, () => {
    for (const [x0, bend] of [
      [84, -46],
      [168, 48],
      [128, 4],
    ]) {
      const rib = (t: number): [number, number] => [
        x0 + bend * t * t,
        250 - t * 228,
      ];
      twig([0, 0.33, 0.66, 1].map(rib), 2, 90, 160);
      for (let k = 1; k <= 11; k++) {
        const t = k / 11.5;
        const [x, y] = rib(t);
        for (const s of [-1, 1]) {
          const a = -1.57 + s * (1.05 - 0.35 * t);
          const l = 58 * (1 - 0.55 * t) * between(0.86, 1.08);
          const tone = between(92, 168);
          for (let j = 1; j <= 11; j++) {
            const q = (j / 11) * l;
            const [px, py] = [x + Math.cos(a) * q, y + Math.sin(a) * q];
            for (const e of [-1, 1]) {
              ctx.save();
              ctx.translate(px, py);
              ctx.rotate(a + e * 1.2);
              ctx.fillStyle = ink(tone * (e > 0 ? 0.82 : 1.05));
              ctx.fillRect(0, -1.6, 8.5 * (1 - 0.4 * (j / 11)), 3.2);
              ctx.restore();
            }
          }
        }
      }
    }
  });
  inside(SPRIG.paired, () => {
    for (const [x0, y0, a0, n] of [
      [128, 250, -1.57, 6],
      [126, 190, -2.35, 5],
      [130, 200, -0.8, 5],
      [124, 130, -2.7, 4],
      [132, 140, -0.45, 4],
    ]) {
      let [x, y, a] = [x0, y0, a0];
      const path = [[x, y]];
      const spots: number[][] = [];
      for (let k = 0; k < n; k++) {
        a += between(-0.12, 0.12);
        x += Math.cos(a) * 25;
        y += Math.sin(a) * 25;
        path.push([x, y]);
        spots.push([x, y, a]);
      }
      twig(path, 2, 80, 230);
      spots.forEach(([u, v, b], k) => {
        const size = 1 - 0.08 * k;
        for (const s of [-1, 1])
          leaf(
            u,
            v,
            b + s * 0.95,
            30 * size,
            15 * size,
            "oval",
            between(90, 180),
          );
        if (k === n - 1) leaf(u, v, b, 30, 15, "oval", 170);
      });
    }
  });
  inside(SPRIG.whorl, () => {
    // Old leaves lie flat and dark below, young ones stand in the middle.
    for (const [n, l, w, tone] of [
      [9, 119, 35, 104],
      [8, 100, 31, 132],
      [5, 62, 20, 170],
    ])
      for (let k = 0; k < n; k++)
        leaf(
          128,
          128,
          ((k + between(-0.18, 0.18)) / n) * 6.283 + l,
          l * between(0.88, 1.02),
          w * between(0.9, 1.1),
          "spoon",
          tone + between(-20, 20),
        );
  });
  inside(SPRIG.oval, () => {
    for (let i = 0; i < 64; i++) {
      const r = 100 * Math.sqrt(random());
      const a = random() * 6.283;
      leaf(
        128 + Math.cos(a) * r,
        128 + Math.sin(a) * r,
        random() * 6.283,
        between(30, 42),
        between(15, 21),
        "oval",
        72 + i * 1.9 + between(-18, 18),
        random() < 0.07 ? 150 : 0,
      );
    }
  });
  inside(SPRIG.blades, () => {
    ctx.lineCap = "round";
    for (let i = 0; i < 130; i++) {
      const lean = between(-1, 1);
      const x = 128 + lean * 26 + between(-8, 8);
      const tall = between(120, 244) * (1 - 0.32 * Math.abs(lean));
      ctx.strokeStyle = ink(between(70, 200));
      ctx.lineWidth = between(1.3, 2.6);
      ctx.beginPath();
      ctx.moveTo(x, 256);
      ctx.quadraticCurveTo(
        x + lean * 18,
        256 - tall * 0.6,
        x + lean * between(40, 96),
        256 - tall,
      );
      ctx.stroke();
    }
  });
  inside(SPRIG.frond, () => {
    // The rib runs along the middle from left to right.
    for (let i = 0; i < 78; i++) {
      const t = (i + 0.5) / 78;
      const x = 14 + t * 470;
      const long =
        118 * Math.sin(Math.min(t * 5 + 0.35, 1.57)) * (1 - 0.45 * t * t);
      for (const s of [-1, 1]) {
        const a = s * between(0.62, 0.86);
        ctx.save();
        ctx.translate(x, 128);
        ctx.rotate(a);
        ctx.fillStyle = ink(between(84, 186));
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(long, 0);
        ctx.lineTo(0, 4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    twig(
      [
        [0, 128],
        [498, 128],
      ],
      5,
      170,
      120,
    );
  });
  inside(SPRIG.straw, () => {
    for (let i = 0; i < 60; i++) {
      const [x, y, a, l] = [
        between(30, 226),
        between(30, 226),
        random() * 6.283,
        between(20, 74),
      ];
      ctx.strokeStyle = ink(between(120, 235), 0);
      ctx.lineWidth = between(1.4, 2.8);
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l);
      ctx.quadraticCurveTo(
        x + between(-14, 14),
        y + between(-14, 14),
        x + Math.cos(a) * l,
        y + Math.sin(a) * l,
      );
      ctx.stroke();
    }
  });
  inside(SPRIG.bark, () => {
    // Smooth skin of young trees: soft spots, faint rings, a few scars.
    ctx.fillStyle = ink(128, 255);
    ctx.fillRect(0, 0, CELL, CELL);
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = `rgba(${Math.round(between(96, 158))},255,255,.16)`;
      ctx.beginPath();
      ctx.ellipse(
        between(0, CELL),
        between(0, CELL),
        between(10, 46),
        between(4, 15),
        0,
        0,
        7,
      );
      ctx.fill();
    }
    for (let i = 0; i < 26; i++) {
      const [y, x] = [between(4, 252), between(-60, 200)];
      twig(
        [
          [x, y],
          [x + between(40, 150), y + between(-3, 3)],
        ],
        between(0.8, 1.8),
        between(92, 116),
      );
    }
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = ink(84, 255);
      ctx.beginPath();
      ctx.ellipse(between(10, 246), between(10, 246), 7, 3.4, 0, 0, 7);
      ctx.fill();
    }
  });
  inside(SPRIG.stubs, () => {
    // Boots of cut fronds, like the scales of a cone: fourteen round the trunk.
    ctx.fillStyle = ink(74, 255);
    ctx.fillRect(0, 0, CELL, CELL);
    const [w, h] = [CELL / 14, CELL / 12];
    for (let row = -1; row < 13; row++)
      for (let col = -1; col < 15; col++) {
        const [x, y] = [(col + (row % 2 ? 0.5 : 0)) * w, row * h];
        const tone = between(128, 176);
        for (const [grow, t] of [
          [1, tone * 0.6],
          [0.82, tone],
        ]) {
          ctx.fillStyle = ink(t, 255);
          ctx.beginPath();
          ctx.moveTo(x + (w / 2) * (1 - grow), y);
          ctx.lineTo(x + (w / 2) * (1 + grow), y);
          ctx.lineTo(x + (w / 2) * (1 + grow * 0.92), y + h * 0.8 * grow);
          ctx.quadraticCurveTo(
            x + w / 2,
            y + h * 1.32 * grow,
            x + (w / 2) * (1 - grow * 0.92),
            y + h * 0.8 * grow,
          );
          ctx.closePath();
          ctx.fill();
        }
      }
  });
  inside(SPRIG.plain, () => {
    // Lighter towards the tips of the blades.
    const light = ctx.createLinearGradient(0, 0, 0, CELL);
    light.addColorStop(0, ink(200));
    light.addColorStop(0.6, ink(164));
    light.addColorStop(1, ink(104));
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, CELL, CELL);
  });
}

let drawn: THREE.CanvasTexture | null = null;
export function gardenAtlas() {
  if (drawn) return drawn;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = CELL * ACROSS;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "rgb(110,0,0)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    paint(ctx);
  }
  drawn = new THREE.CanvasTexture(canvas);
  drawn.flipY = false;
  drawn.anisotropy = 4;
  return drawn;
}
