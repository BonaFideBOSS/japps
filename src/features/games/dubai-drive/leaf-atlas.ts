// Draws every leaf, frond, flower and bark the plants are made of.
import * as THREE from "three";

// Drawn at this size; weak devices scale the whole sheet down.
const CELL = 512;
const COLS = 4;
const ROWS = 4;

/** A region of the atlas in texture units: u, v, width, height. */
const cell = (x: number, y: number, w = 1, h = 1) =>
  [x / COLS, y / ROWS, w / COLS, h / ROWS] as const;
export const ART = {
  broad: cell(0, 0),
  broad2: cell(1, 0),
  fine: cell(2, 0),
  fine2: cell(3, 0),
  feather: cell(0, 1),
  bougainvillea: cell(1, 1),
  fan: cell(2, 1),
  hedge: cell(3, 1),
  frond: cell(0, 2, 0.5),
  plume: cell(0.5, 2, 0.5),
  boots: cell(1, 2, 0.25),
  ringed: cell(1.25, 2, 0.25),
  bark: cell(1.5, 2, 0.25),
  thatch: cell(1.75, 2, 0.25),
  flowers: cell(2, 2),
  tuft: cell(3, 2),
  grass: cell(0, 3),
  dry: cell(1, 3),
  flower: cell(2, 3),
};
export type Art = readonly [number, number, number, number];

export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

export function leafAtlas(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (ctx) {
    ctx.scale(size / (CELL * COLS), size / (CELL * ROWS));
    paint(ctx);
  }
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
  const green = (tone: number, warm = 0) =>
    `rgb(${tone * (0.9 + warm)},${tone},${tone * 0.7})`;
  /** One leaf: two halves lit differently, a pale rib and its own shadow. */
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
    if (rib && w > 3) {
      ctx.fillStyle = "rgba(14,18,6,.42)";
      ctx.beginPath();
      ctx.ellipse(l * 0.55, w * 0.55, l * 0.5, w * 0.8, 0, 0, Math.PI * 2);
      ctx.globalCompositeOperation = "source-atop";
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(l * 0.42, -w, l, 0);
    ctx.quadraticCurveTo(l * 0.42, w, 0, 0);
    ctx.fill();
    if (rib) {
      ctx.fillStyle = "rgba(16,24,4,.24)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(l * 0.42, w, l, 0);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,255,214,${rib})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(l * 0.92, 0);
      ctx.stroke();
    }
    ctx.restore();
  };

  /**
   * A bough from the bottom centre: a bent stem, twigs on both sides and
   * smaller ones on those. `dress` puts leaves on every step of a twig.
   */
  const bough = (
    twigs: number,
    reach: number,
    sag: number,
    dress: (x: number, y: number, a: number, t: number, layer: number) => void,
  ) => {
    const lean = (random() - 0.5) * 60;
    const stem = (t: number): [number, number] => [
      256 + Math.sin(t * 2.6) * lean,
      508 - t * 420,
    ];
    const grow = (
      x: number,
      y: number,
      a: number,
      length: number,
      layer: number,
      thick: number,
      fork: boolean,
    ) => {
      const steps = Math.max(Math.round(length / 11), 2);
      const side = Math.cos(a) > 0 ? 1 : -1;
      const drop = sag * (0.4 + random() * 1.1);
      ctx.strokeStyle = layer ? "#6b5b45" : "#40362a";
      ctx.lineWidth = thick;
      let [u, v, b] = [x, y, a];
      const stops: number[][] = [];
      ctx.beginPath();
      ctx.moveTo(u, v);
      for (let s = 0; s < steps; s++) {
        u += Math.cos(b) * 11;
        v += Math.sin(b) * 11;
        b += side * drop + (random() - 0.5) * 0.3;
        ctx.lineTo(u, v);
        stops.push([u, v, b, (s + 1) / steps]);
      }
      ctx.stroke();
      if (fork)
        for (let k = 0; k < 2; k++) {
          const [p, q, c, t] = stops[Math.floor(random() * steps * 0.7)];
          const turn = (k ? 1 : -1) * (0.5 + random() * 0.5);
          grow(p, q, c + turn, length * (0.55 - t * 0.2), layer, 1.4, false);
        }
      for (const [p, q, c, t] of stops) dress(p, q, c, t, layer);
    };
    // Twigs at the back are drawn first and darker.
    for (let layer = 0; layer < 3; layer++)
      for (let i = 0; i < twigs; i++) {
        const t = 0.05 + ((i + random() * 0.9) / twigs) * 0.95;
        const side = (i + layer) % 2 ? 1 : -1;
        const [x, y] = stem(t);
        const a = -Math.PI / 2 + side * (0.25 + 0.95 * (1 - t * 0.75));
        const swell = Math.sin(Math.min(0.5 + t * 2.3, 2.75));
        grow(x, y, a, reach * (0.35 + 0.65 * swell), layer, 2.4, true);
      }
  };

  /** Dense foliage of ficus and neem, in two different pictures. */
  for (const col of [0, 1])
    inside(col, 0, 1, () =>
      bough(5, 205, 0.02, (x, y, a, t, layer) => {
        if (random() < 0.1) return;
        for (const side of [-1, 1])
          leaf(
            x + (random() - 0.5) * 9,
            y + (random() - 0.5) * 9,
            a + side * (0.45 + random() * 0.75),
            (25 + random() * 15) * (1 - t * 0.2),
            6.5 + random() * 3,
            green(84 + layer * 40 + random() * 62, random() * 0.12),
          );
      }),
    );
  /** Ghaf: thin hanging twigs with rows of tiny leaflets. */
  for (const col of [2, 3])
    inside(col, 0, 1, () =>
      bough(7, 225, 0.055, (x, y, a, _, layer) => {
        if (random() < 0.24) return;
        const b = a + (random() < 0.5 ? 1 : -1) * (0.5 + random() * 0.7);
        const color = green(96 + layer * 36 + random() * 58, 0.05);
        for (let k = 0; k < 6; k++)
          for (const side of [-1, 1])
            leaf(
              x + Math.cos(b) * k * 5.4,
              y + Math.sin(b) * k * 5.4,
              b + side * (0.9 + random() * 0.4),
              8.5 + random() * 3,
              2.1,
              color,
              0,
            );
      }),
    );
  inside(0, 1, 1, () =>
    bough(6, 235, 0.03, (x, y, a, t, layer) => {
      if (random() < 0.3) return;
      // Flame tree: each leaf is itself a feather.
      const b = a + (random() < 0.5 ? 1 : -1) * (0.4 + random() * 0.7);
      const color = green(100 + layer * 40 + random() * 50, 0.08);
      for (let k = 0; k < 9; k++)
        for (const side of [-1, 1])
          leaf(
            x + Math.cos(b) * k * 5,
            y + Math.sin(b) * k * 5,
            b + side * 1.1,
            10 - k * 0.6,
            1.9,
            color,
            0,
          );
      if (layer === 2 && t > 0.75 && random() < 0.2)
        for (let k = 0; k < 6; k++)
          leaf(
            x,
            y,
            random() * 6.3,
            13,
            5.5,
            `rgb(${215 + random() * 40},${58 + random() * 40},30)`,
          );
    }),
  );
  inside(1, 1, 1, () =>
    bough(6, 215, 0.05, (x, y, a, s, layer) => {
      if (s < 0.4 || random() < 0.16)
        for (const side of [-1, 1])
          leaf(
            x,
            y,
            a + side * (0.5 + random() * 0.6),
            19,
            6.4,
            green(70 + layer * 26 + random() * 40),
          );
      if (s > 0.2)
        for (let k = 0; k < 3; k++) {
          // Three papery petals to a flower.
          const tone = 0.55 + layer * 0.17 + random() * 0.26;
          leaf(
            x + (random() - 0.5) * 18,
            y + (random() - 0.5) * 18,
            random() * 6.3,
            13 + random() * 5,
            7.5,
            `rgb(${222 * tone},${46 * tone},${158 * tone})`,
            0.14,
          );
        }
    }),
  );

  // Fronds, base at the bottom. Date palms are stiff and grey-green with
  // narrow leaflets in a V, royal palms long and soft with gaps between.
  const frond = (soft: boolean) => {
    const n = soft ? 60 : 58;
    for (let pass = 0; pass < 2; pass++)
      for (let i = 0; i < n; i++) {
        const t = (i + pass * 0.5) / n;
        const y = 486 - t * (soft ? 470 : 440);
        const swell = Math.min(Math.sin(Math.min(t * 3.4 + 0.2, 1.57)), 1);
        const l =
          121 * swell * (1 - t ** (soft ? 2.6 : 1.9) * (soft ? 0.55 : 0.88));
        for (const side of [-1, 1]) {
          if (random() < 0.05) continue;
          const tone = 92 + pass * 44 + random() * 66;
          const up = (soft ? 0.42 : 0.78) + (random() - 0.5) * 0.3 + t * 0.35;
          leaf(
            128,
            y,
            side > 0 ? -up : Math.PI + up,
            Math.min(l / Math.cos(up), 150) * (0.86 + random() * 0.18),
            soft ? 4.6 : 2.5,
            green(tone, 0.04),
            0.12,
          );
        }
      }
    const g = ctx.createLinearGradient(0, 512, 0, 10);
    g.addColorStop(0, "rgb(186,168,112)");
    g.addColorStop(1, "rgb(150,160,92)");
    ctx.strokeStyle = g;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(128, 512);
    ctx.lineTo(128, soft ? 12 : 34);
    ctx.stroke();
  };
  inside(0, 2, 0.5, () => frond(false));
  inside(0.5, 2, 0.5, () => frond(true));
  inside(2, 1, 1, () => {
    // Washingtonia: a pleated fan that splits into ribbons, on a long stalk.
    ctx.strokeStyle = "rgb(150,136,82)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(256, 512);
    ctx.lineTo(256, 250);
    ctx.stroke();
    const rays = 38;
    for (let pass = 0; pass < 2; pass++)
      for (let i = pass; i < rays; i += 1) {
        const q = i / (rays - 1) - 0.5;
        const a = -Math.PI / 2 + q * 4.3;
        const l = (238 - Math.abs(q) * 62) * (0.86 + random() * 0.14);
        const tone = (i + pass) % 2 ? 158 : 104;
        const w = pass ? 5.5 : 9.5;
        // The last third hangs loose.
        const bend = (random() - 0.5) * 0.3 + q * 0.25;
        const [cx, cy] = [
          256 + Math.cos(a) * l * 0.62,
          250 + Math.sin(a) * l * 0.62,
        ];
        const [tx, ty] = [
          cx + Math.cos(a + bend) * l * 0.38,
          cy + Math.sin(a + bend) * l * 0.38,
        ];
        ctx.fillStyle = green(tone + random() * 34, 0.06);
        const [nx, ny] = [-Math.sin(a) * w, Math.cos(a) * w];
        ctx.beginPath();
        ctx.moveTo(256, 250);
        ctx.lineTo(cx + nx, cy + ny);
        ctx.lineTo(tx, ty);
        ctx.lineTo(cx - nx, cy - ny);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,250,206,.2)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(256, 250);
        ctx.lineTo(cx, cy);
        ctx.stroke();
      }
  });
  inside(3, 1, 1, () => {
    // A clipped hedge seen face on: dense, with dark gaps.
    ctx.fillStyle = "rgb(56,70,40)";
    ctx.fillRect(0, 0, CELL, CELL);
    for (let i = 0; i < 500; i++) {
      ctx.fillStyle = `rgba(${110 + random() * 50},${92 + random() * 36},70,.6)`;
      ctx.fillRect(random() * CELL, random() * CELL, 2, 8 + random() * 22);
    }
    for (let i = 0; i < 11000; i++) {
      const tone = 84 + (i / 11000) * 62 + random() * 34;
      leaf(
        random() * 530 - 10,
        random() * 530 - 10,
        random() * 6.3,
        7 + random() * 6,
        5.4,
        green(tone),
        0.1,
      );
    }
  });
  const strip = (x: number, draw: () => void) =>
    inside(1 + x / 4, 2, 0.25, draw);
  strip(0, () => {
    // Date palm: cut leaf bases, overlapping like roof tiles, grey with age.
    ctx.fillStyle = "#4a4338";
    ctx.fillRect(0, 0, 128, 512);
    for (let j = 27; j > -2; j--)
      for (let i = -1; i < 6; i++) {
        const x = i * 25.6 + (j % 2 ? 12.8 : 0) + (random() - 0.5) * 5;
        const y = 512 - j * 19 + (random() - 0.5) * 6;
        const tone = 112 + random() * 52;
        const g = ctx.createLinearGradient(0, y - 22, 0, y + 8);
        g.addColorStop(0, `rgb(${tone * 1.12},${tone * 1.04},${tone * 0.92})`);
        g.addColorStop(1, `rgb(${tone * 0.55},${tone * 0.48},${tone * 0.4})`);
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
  inside(2, 2, 1, () => {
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
  inside(3, 2, 1, () => {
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
  inside(0, 3, 1, () =>
    blades(230, 430, 430, 5, () => green(130 + random() * 110)),
  );
  inside(1, 3, 1, () =>
    blades(150, 170, 490, 3.2, () => {
      const tone = 140 + random() * 90;
      return `rgb(${tone},${tone * 0.88},${tone * 0.6})`;
    }),
  );
}
