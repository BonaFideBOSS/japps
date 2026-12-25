// Fronds of the broad flat trees along Dubai's streets, drawn by code: a rib with
// pairs of narrow feathers, and each feather is a comb of tiny leaves with air
// between it and the next. No colours here: red is how light a spot is, green
// where there is a leaf at all, blue how much of it is wood.
import * as THREE from "three";
import { seeded } from "../leaf-atlas";

const SIZE = 1024;

/** A drawing as u, v, width and height; v runs down from its tips. */
type Cell = readonly [number, number, number, number];
export const LEAVES = {
  /** The end of a twig with all its fronds, seen from above. */
  fan: [0, 0, 0.5, 0.5],
  spray: [0.5, 0, 0.5, 0.5],
  /** One frond alone. */
  frond: [0.25, 0.5, 0.25, 0.5],
  bent: [0.5, 0.5, 0.25, 0.5],
  /** Same place as in the drawing of the gardens, so limbs find it. */
  bark: [0, 0.75, 0.25, 0.25],
} satisfies Record<string, Cell>;
export type Leaves = keyof typeof LEAVES;

type Ctx = CanvasRenderingContext2D;

const ink = (tone: number, wood = 0) =>
  `rgb(${Math.round(Math.min(Math.max(tone, 0), 255))},255,${wood})`;

interface Frond {
  /** Pairs of feathers. */
  pairs: number;
  /** Length of the longest feather, and how broad each is. */
  wide: number;
  broad: number;
  /** How far the rib turns on its way, in radians. */
  bend: number;
  tone: number;
}

/** One feather: a spindle with teeth, a little curved towards the tip. */
function feather(
  ctx: Ctx,
  [x, y]: [number, number],
  way: number,
  long: number,
  broad: number,
  curl: number,
  tone: number,
) {
  const steps = Math.max(Math.round(long / 2.6), 6);
  const at = (t: number): [number, number, number] => {
    const a = way + curl * t;
    const m = way + curl * t * 0.5;
    return [x + Math.cos(m) * long * t, y + Math.sin(m) * long * t, a];
  };
  const swell = (t: number) => Math.min(t * 7 + 0.25, 1, (1 - t) * 3.2 + 0.16);
  // The body first, a little narrower than its teeth.
  ctx.fillStyle = ink(tone * 0.86);
  ctx.beginPath();
  for (const s of [1, -1])
    for (let i = 0; i <= 10; i++) {
      const t = s > 0 ? i / 10 : 1 - i / 10;
      const [px, py, a] = at(t);
      const w = broad * 0.31 * swell(t) * s;
      ctx.lineTo(px - Math.sin(a) * w, py + Math.cos(a) * w);
    }
  ctx.closePath();
  ctx.fill();
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(broad * 0.13, 1.25);
  for (const s of [1, -1]) {
    ctx.strokeStyle = ink(tone * (s > 0 ? 1.1 : 0.94));
    ctx.beginPath();
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const [px, py, a] = at(t);
      const l = broad * 0.56 * swell(t);
      ctx.moveTo(px, py);
      ctx.lineTo(
        px + Math.cos(a + s * 1.08) * l,
        py + Math.sin(a + s * 1.08) * l,
      );
    }
    ctx.stroke();
  }
}

/** A whole frond from its foot, `long` pixels in the direction `way`. */
function frond(
  ctx: Ctx,
  [x, y]: [number, number],
  way: number,
  long: number,
  { pairs, wide, broad, bend, tone }: Frond,
  random: () => number,
) {
  const at = (t: number): [number, number, number] => {
    const m = way + bend * t * 0.5;
    return [
      x + Math.cos(m) * long * t,
      y + Math.sin(m) * long * t,
      way + bend * t,
    ];
  };
  const reach = (t: number) =>
    t < 0.4 ? 0.62 + 0.95 * t : 1 - 0.74 * ((t - 0.4) / 0.6) ** 1.5;
  for (let k = 0; k < pairs; k++) {
    const t = 0.15 + (0.85 * (k + 0.4)) / pairs;
    const [px, py, a] = at(t);
    for (const s of [1, -1])
      feather(
        ctx,
        [px, py],
        a + s * (1.24 - 0.62 * t) + (random() - 0.5) * 0.12,
        wide * reach(t) * (0.92 + random() * 0.16),
        broad * (1 - 0.3 * t),
        -s * (0.16 + random() * 0.22),
        tone * (0.86 + random() * 0.28),
      );
  }
  ctx.strokeStyle = ink(tone * 1.12, 70);
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(broad * 0.2, 1.6);
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 1; i <= 8; i++) ctx.lineTo(at(i / 8)[0], at(i / 8)[1]);
  ctx.stroke();
}

function paint(ctx: Ctx) {
  const random = seeded(71);
  const inside = ([u, v, w, h]: Cell, draw: (w: number, h: number) => void) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(u * SIZE, v * SIZE, w * SIZE, h * SIZE);
    ctx.clip();
    ctx.translate(u * SIZE, v * SIZE);
    draw(w * SIZE, h * SIZE);
    ctx.restore();
  };
  const twig = (points: number[][], wide: number) => {
    ctx.strokeStyle = ink(96, 235);
    ctx.lineCap = "round";
    ctx.lineWidth = wide;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.stroke();
  };
  const small = { pairs: 11, wide: 50, broad: 10.5 };
  // Side fronds first and darker, the one at the tip lies on top.
  inside(LEAVES.fan, () => {
    twig(
      [
        [256, 512],
        [252, 420],
        [257, 318],
      ],
      4,
    );
    for (const [x, y, a, l, bend, tone] of [
      [254, 452, 2.98, 226, 0.34, 100],
      [254, 436, 0.18, 230, -0.36, 108],
      [252, 392, -2.62, 236, 0.3, 122],
      [254, 372, -0.5, 240, -0.28, 128],
      [256, 332, -2.16, 238, 0.2, 140],
      [257, 326, -0.98, 236, -0.2, 146],
      [257, 316, -1.56, 288, 0.06, 158],
    ])
      frond(ctx, [x, y], a, l, { ...small, bend, tone }, random);
  });
  inside(LEAVES.spray, () => {
    twig(
      [
        [256, 512],
        [264, 430],
        [246, 350],
        [250, 296],
      ],
      4,
    );
    for (const [x, y, a, l, bend, tone] of [
      [262, 440, 0.32, 236, -0.7, 104],
      [256, 402, -2.86, 238, 0.62, 112],
      [248, 356, -0.42, 246, -0.5, 130],
      [247, 340, -2.36, 250, 0.42, 138],
      [250, 298, -1.28, 278, -0.3, 156],
    ])
      frond(ctx, [x, y], a, l, { ...small, bend, tone, wide: 54 }, random);
  });
  const large = { pairs: 13, wide: 104, broad: 19 };
  inside(LEAVES.frond, () =>
    frond(
      ctx,
      [128, 510],
      -1.57,
      486,
      { ...large, bend: 0.05, tone: 140 },
      random,
    ),
  );
  inside(LEAVES.bent, () =>
    frond(
      ctx,
      [104, 510],
      -1.62,
      478,
      { ...large, wide: 96, bend: 0.36, tone: 134 },
      random,
    ),
  );
  inside(LEAVES.bark, (w, h) => {
    // Smooth grey-pink skin with soft spots, level rings and a few scars.
    ctx.fillStyle = ink(132, 255);
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 380; i++) {
      ctx.fillStyle = `rgba(${Math.round(104 + random() * 56)},255,255,.15)`;
      ctx.beginPath();
      ctx.ellipse(
        random() * w,
        random() * h,
        8 + random() * 34,
        4 + random() * 12,
        0,
        0,
        7,
      );
      ctx.fill();
    }
    ctx.lineCap = "round";
    for (let i = 0; i < 44; i++) {
      const [x, y, l] = [random() * w, random() * h, 14 + random() * 90];
      ctx.strokeStyle = `rgba(${random() < 0.7 ? 92 : 156},255,255,.55)`;
      ctx.lineWidth = 0.8 + random() * 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + l / 2, y + 3 - random() * 6, x + l, y);
      ctx.stroke();
    }
  });
}

let drawn: THREE.CanvasTexture | null = null;
export function umbrellaAtlas() {
  if (drawn) return drawn;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "rgb(118,0,0)";
    ctx.fillRect(0, 0, SIZE, SIZE);
    paint(ctx);
  }
  drawn = new THREE.CanvasTexture(canvas);
  drawn.flipY = false;
  drawn.anisotropy = 4;
  return drawn;
}
