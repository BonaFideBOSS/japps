// Draws every leaf, frond, flower and bark the plants are made of.
import * as THREE from "three";

export const CELL = 512;
const COLS = 4;
const ROWS = 3;

/** A region of the atlas in texture units: u, v, width, height. */
const cell = (x: number, y: number, w = 1, h = 1) =>
  [x / COLS, y / ROWS, w / COLS, h / ROWS] as const;
export const ART = {
  broad: cell(0, 0),
  fine: cell(1, 0),
  feather: cell(2, 0),
  bougainvillea: cell(3, 0),
  frond: cell(0, 1, 0.5),
  plume: cell(0.5, 1, 0.5),
  fan: cell(1, 1),
  hedge: cell(2, 1),
  boots: cell(3, 1, 0.25),
  ringed: cell(3.25, 1, 0.25),
  bark: cell(3.5, 1, 0.25),
  thatch: cell(3.75, 1, 0.25),
  flowers: cell(0, 2),
  tuft: cell(1, 2),
  grass: cell(2, 2),
  dry: cell(3, 2),
};
export type Art = readonly [number, number, number, number];

export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

export function leafAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = CELL * COLS;
  canvas.height = CELL * ROWS;
  const ctx = canvas.getContext("2d");
  if (ctx) paint(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.premultiplyAlpha = true;
  texture.anisotropy = 4;
  texture.flipY = false;
  return texture;
}

function paint(ctx: CanvasRenderingContext2D) {
  const random = seeded(5);
  const inside = (col: number, row: number, w: number, draw: () => void) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(col * CELL, row * CELL, w * CELL, CELL);
    ctx.clip();
    ctx.translate(col * CELL, row * CELL);
    draw();
    ctx.restore();
  };
  const leaf = (
    x: number,
    y: number,
    a: number,
    l: number,
    w: number,
    color: string,
    rib = 0.22,
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(l * 0.4, -w, l, 0);
    ctx.quadraticCurveTo(l * 0.4, w, 0, 0);
    ctx.fill();
    if (rib) {
      ctx.strokeStyle = `rgba(255,255,220,${rib})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(l * 0.9, 0);
      ctx.stroke();
    }
    ctx.restore();
  };
  const green = (tone: number) => `rgb(${tone * 0.94},${tone},${tone * 0.74})`;

  /** A branch from the bottom centre with side twigs; `at` dresses them. */
  const branch = (
    count: number,
    reach: number,
    droop: number,
    at: (x: number, y: number, a: number, t: number, layer: number) => void,
  ) => {
    // Twigs at the back are drawn first and darker.
    for (let layer = 0; layer < 3; layer++)
      for (let i = 0; i < count; i++) {
        const t = (i + random()) / count;
        const side = (i + layer) % 2 ? 1 : -1;
        let x = 256 + Math.sin(t * 5 + layer * 2) * 16;
        let y = 505 - t * 400;
        let a = -Math.PI / 2 + side * (0.35 + 0.85 * (1 - t) + random() * 0.35);
        const length =
          reach * (0.55 + 0.45 * Math.sin(Math.min(t * 2.6 + 0.35, 2.7)));
        const steps = Math.ceil(length / 9);
        ctx.strokeStyle = "#6a5a42";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        const stops: number[][] = [];
        for (let s = 0; s < steps; s++) {
          x += Math.cos(a) * 9;
          y += Math.sin(a) * 9;
          a += side * droop + (random() - 0.5) * 0.16;
          ctx.lineTo(x, y);
          stops.push([x, y, a, s / steps]);
        }
        ctx.stroke();
        for (const [u, v, b, s] of stops) at(u, v, b, s, layer);
      }
  };

  inside(0, 0, 1, () => {
    // Loose, irregular twigs: gaps between them break up the outline.
    branch(7, 215, 0.03, (x, y, a, s, layer) => {
      if (random() < 0.12 + 0.2 * (1 - s)) return;
      for (let k = 0; k < 3; k++)
        leaf(
          x + (random() - 0.5) * 14,
          y + (random() - 0.5) * 14,
          a + (random() - 0.5) * 3.4,
          24 + random() * 17,
          7.5 + random() * 3.5,
          green(104 + layer * 30 + random() * 74),
        );
    });
  });
  inside(1, 0, 1, () => {
    branch(15, 235, 0.075, (x, y, a, _, layer) => {
      for (let k = 0; k < 4; k++)
        leaf(
          x + (random() - 0.5) * 9,
          y + (random() - 0.5) * 9,
          a + (k % 2 ? 1 : -1) * (0.7 + random() * 0.7),
          9 + random() * 7,
          2.2,
          green(122 + layer * 28 + random() * 60),
          0,
        );
    });
  });
  inside(2, 0, 1, () => {
    branch(12, 235, 0.03, (x, y, a, s, layer) => {
      if (random() < 0.35) return;
      // Each leaf is itself a tiny feather.
      const b = a + (random() < 0.5 ? 1 : -1) * (0.5 + random() * 0.6);
      const color = green(112 + layer * 34 + random() * 45);
      for (let k = 0; k < 8; k++)
        for (const side of [-1, 1])
          leaf(
            x + Math.cos(b) * k * 5,
            y + Math.sin(b) * k * 5,
            b + side * 1.1,
            9 - k * 0.5,
            1.9,
            color,
            0,
          );
      if (layer === 2 && s > 0.7 && random() < 0.3)
        for (let k = 0; k < 5; k++)
          leaf(
            x,
            y,
            random() * 6.3,
            13,
            5.5,
            `rgb(${225 + random() * 30},${62 + random() * 44},34)`,
          );
    });
  });
  inside(3, 0, 1, () => {
    branch(12, 225, 0.05, (x, y, a, s, layer) => {
      if (s < 0.45 || random() < 0.12)
        leaf(
          x,
          y,
          a + (random() - 0.5) * 2,
          17,
          6,
          `rgb(${66 + layer * 16},${92 + layer * 18},${40 + layer * 8})`,
        );
      if (s > 0.12)
        for (let k = 0; k < 3; k++) {
          const tone = 0.62 + layer * 0.15 + random() * 0.22;
          leaf(
            x + (random() - 0.5) * 16,
            y + (random() - 0.5) * 16,
            random() * 6.3,
            13 + random() * 5,
            7,
            `rgb(${196 * tone},${44 * tone},${122 * tone})`,
            0.12,
          );
        }
    });
  });

  // Fronds, base at the bottom. Date palms are stiff and grey-green, royal
  // and coconut palms long and soft.
  const frond = (soft: boolean) => {
    ctx.strokeStyle = "rgb(178,172,112)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 512);
    ctx.lineTo(128, 10);
    ctx.stroke();
    const n = soft ? 70 : 78;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const y = (soft ? 455 : 480) - t * (soft ? 440 : 466);
      const l =
        (soft ? 124 : 118) *
        Math.sin(Math.min(t * 3 + (soft ? 0.3 : 0.12), 1.57)) *
        (1 - t ** 3 * (soft ? 0.5 : 0.78));
      for (const side of [-1, 1]) {
        const tone = 128 + random() * 82;
        const up = soft ? 0.35 : 0.72 + random() * 0.25;
        leaf(
          128,
          y,
          side > 0 ? -up : Math.PI + up,
          l / Math.cos(up) / (soft ? 1 : 1.12),
          soft ? 6.4 : 4.4,
          green(tone),
          0.14,
        );
      }
    }
  };
  inside(0, 1, 0.5, () => frond(false));
  inside(0.5, 1, 0.5, () => frond(true));
  inside(1, 1, 1, () => {
    // Washingtonia: a wide pleated fan on a long stalk.
    ctx.strokeStyle = "rgb(150,140,84)";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(256, 512);
    ctx.lineTo(256, 268);
    ctx.stroke();
    for (let pass = 0; pass < 2; pass++)
      for (let i = 0; i < 34; i++) {
        const a = -Math.PI / 2 + ((i + pass * 0.5) / 33 - 0.5) * 4.5;
        const l = 232 - Math.abs(a + Math.PI / 2) * 26 + random() * 14;
        leaf(256, 270, a, l, 15, green(118 + pass * 34 + random() * 48), 0.3);
      }
  });
  inside(2, 1, 1, () => {
    // A clipped hedge seen face on: dense, with dark gaps.
    ctx.fillStyle = "rgb(46,52,34)";
    ctx.fillRect(0, 0, CELL, CELL);
    for (let i = 0; i < 5200; i++) {
      const tone = 62 + (i / 5200) * 105 + random() * 50;
      leaf(
        random() * 530 - 10,
        random() * 530 - 10,
        random() * 6.3,
        11 + random() * 8,
        4.6,
        green(tone),
        0.1,
      );
    }
  });
  const strip = (x: number, draw: () => void) =>
    inside(3 + x / 4, 1, 0.25, draw);
  strip(0, () => {
    // Date palm: cut leaf bases, overlapping like roof tiles.
    ctx.fillStyle = "#5f4d38";
    ctx.fillRect(0, 0, 128, 512);
    for (let j = 27; j > -2; j--)
      for (let i = -1; i < 6; i++) {
        const x = i * 25.6 + (j % 2 ? 12.8 : 0) + (random() - 0.5) * 5;
        const y = 512 - j * 19 + (random() - 0.5) * 6;
        const tone = 108 + random() * 44;
        const g = ctx.createLinearGradient(0, y - 22, 0, y + 8);
        g.addColorStop(0, `rgb(${tone * 1.12},${tone * 0.97},${tone * 0.77})`);
        g.addColorStop(1, `rgb(${tone * 0.62},${tone * 0.5},${tone * 0.38})`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x - 13, y + 7);
        ctx.quadraticCurveTo(x - 12, y - 14, x - 5, y - 20 - random() * 5);
        ctx.lineTo(x + 5, y - 20 - random() * 5);
        ctx.quadraticCurveTo(x + 12, y - 14, x + 13, y + 7);
        ctx.fill();
      }
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = `rgba(${random() < 0.6 ? "52,38,24" : "186,166,132"},.3)`;
      ctx.fillRect(random() * 128, random() * 512, 1.2, 5 + random() * 16);
    }
  });
  strip(1, () => {
    // Royal palm and Washingtonia: pale, smooth, with fine rings.
    ctx.fillStyle = "#b0a798";
    ctx.fillRect(0, 0, 128, 512);
    for (let y = 0; y < 512; y += 9 + random() * 9) {
      ctx.fillStyle = `rgba(78,68,56,${0.18 + random() * 0.3})`;
      ctx.fillRect(0, y, 128, 1.6 + random() * 1.6);
    }
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(${random() < 0.5 ? "70,60,50" : "214,206,192"},.16)`;
      ctx.fillRect(random() * 128, random() * 512, 3, 10 + random() * 30);
    }
  });
  strip(2, () => {
    // Fissured bark.
    ctx.fillStyle = "#7c6a55";
    ctx.fillRect(0, 0, 128, 512);
    for (let i = 0; i < 620; i++) {
      const tone = 60 + random() * 110;
      ctx.fillStyle = `rgba(${tone},${tone * 0.87},${tone * 0.72},.5)`;
      ctx.fillRect(
        random() * 128,
        random() * 512,
        3 + random() * 4,
        18 + random() * 38,
      );
    }
  });
  strip(3, () => {
    // Dry leaves hanging under the crown.
    ctx.fillStyle = "#54432e";
    ctx.fillRect(0, 0, 128, 470);
    for (let i = 0; i < 240; i++) {
      const tone = 120 + random() * 90;
      ctx.strokeStyle = `rgb(${tone},${tone * 0.82},${tone * 0.56})`;
      ctx.lineWidth = 1.5 + random() * 2.5;
      const x = random() * 128;
      const y = random() * 380;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (random() - 0.5) * 22, y + 70 + random() * 62);
      ctx.stroke();
    }
  });
  inside(0, 2, 1, () => {
    // Petunias from above; the petals stay near white so beds can be tinted.
    ctx.fillStyle = "rgb(38,56,26)";
    ctx.fillRect(0, 0, CELL, CELL);
    for (let i = 0; i < 1500; i++)
      leaf(
        random() * CELL,
        random() * CELL,
        random() * 6.3,
        15,
        6,
        `rgb(${48 + random() * 40},${78 + random() * 50},${30 + random() * 20})`,
      );
    for (let i = 0; i < 640; i++) {
      const [x, y, r] = [random() * CELL, random() * CELL, 10 + random() * 5];
      const tone = 200 + random() * 55;
      ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
      ctx.beginPath();
      for (let k = 0; k <= 30; k++) {
        const a = (k / 30) * Math.PI * 2;
        const q = r * (0.86 + 0.14 * Math.cos(a * 5 + i));
        ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
      }
      ctx.fill();
      ctx.fillStyle = "rgba(120,110,60,.6)";
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
  });
  const blades = (
    count: number,
    spread: number,
    height: number,
    width: number,
    color: () => string,
  ) => {
    for (let i = 0; i < count; i++) {
      const x = 256 + (random() - 0.5) * spread;
      const lean = (random() - 0.5) * 1.5 + (x - 256) / 260;
      const h = height * (0.5 + random() * 0.5);
      ctx.fillStyle = color();
      ctx.beginPath();
      ctx.moveTo(x - width, 512);
      ctx.quadraticCurveTo(x, 512 - h * 0.6, x + lean * h * 0.55, 512 - h);
      ctx.quadraticCurveTo(x + width * 1.4, 512 - h * 0.55, x + width, 512);
      ctx.fill();
    }
  };
  inside(1, 2, 1, () => {
    // Desert shrub: many thin grey-green stems with specks of leaf.
    for (let i = 0; i < 130; i++) {
      const a = -Math.PI / 2 + (random() - 0.5) * 2.7;
      const l = 200 + random() * 280 * (1 - Math.abs(a + Math.PI / 2) * 0.3);
      const tone = 105 + random() * 95;
      ctx.strokeStyle = `rgb(${tone},${tone * 0.93},${tone * 0.68})`;
      ctx.lineWidth = 1.6 + random() * 1.6;
      ctx.beginPath();
      ctx.moveTo(256 + (random() - 0.5) * 40, 512);
      const [x, y] = [256 + Math.cos(a) * l, 512 + Math.sin(a) * l];
      ctx.quadraticCurveTo(256 + Math.cos(a) * l * 0.4, 512 - l * 0.6, x, y);
      ctx.stroke();
      for (let k = 0; k < 16; k++)
        leaf(
          256 + (x - 256) * (0.45 + random() * 0.6) + (random() - 0.5) * 30,
          512 + (y - 512) * (0.45 + random() * 0.6) + (random() - 0.5) * 30,
          random() * 6.3,
          10,
          3.4,
          green(120 + random() * 90),
          0,
        );
    }
  });
  inside(2, 2, 1, () =>
    blades(230, 430, 430, 5, () => green(130 + random() * 110)),
  );
  inside(3, 2, 1, () =>
    blades(150, 170, 490, 3.2, () => {
      const tone = 140 + random() * 90;
      return `rgb(${tone},${tone * 0.88},${tone * 0.6})`;
    }),
  );
}
