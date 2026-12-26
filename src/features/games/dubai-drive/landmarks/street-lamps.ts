// The street lamps of Dubai by district, each with its light on the ground.
import {
  type Finish,
  lamp,
  type Model,
  metal,
  paint,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { pool, shade } from "./street-core";
import { lantern } from "./street-lights";
import { block, curve, faces, lathe, near, post, rod } from "./street-shapes";

export interface LampLook {
  high?: number;
  /** Post, and what shines. */
  color?: string;
  light?: string;
  /** Heads, where a kind can have more or less of them. */
  heads?: number;
  /** Radians by which a disc leans to +z. */
  tilt?: number;
  /** Colour of the light on the ground if it is not that of the lamp. */
  pool?: string;
}

/** Shaft with a foot; the post of most street lamps. */
const mast = (m: Model, high: number, r: number, f: Finish, r1 = r * 0.6) => {
  lathe(
    m,
    [0, 0, 0],
    [
      [r * 2, 0],
      [r * 2, 0.03],
      [r * 1.35, 0.05],
      [r * 1.3, 0.85],
      [r, 0.9],
    ],
    f,
    8,
  );
  rod(m, [0, 0.88, 0, 0, high, 0], r, f, 8, r1);
};

/** Flat head of light diodes on its arm, `out` metres along the arm. */
const plateHead = (
  m: Model,
  x: number,
  y: number,
  z: number,
  tilt: number,
  f: Finish,
  light: string,
  [w, d]: Point = [0.3, 0.62],
) => {
  m.box([x, y, z], [w, 0.055, d], f, 0, tilt);
  m.box([x, y - 0.012, z], [w * 0.74, 0.014, d * 0.7], lamp(light, 1), 0, tilt);
};

const LAMPS = {
  /** Beach of JBR and the north of Marina Walk: light thrown up at a white disc. */
  disc(m, { high = 4.3, color = "#4b382f", light = "#ffdcae", tilt = 0.42 }) {
    const f = paint(color, 0.1);
    const pale = metal("#b4b7b8", 0.06);
    lathe(m, [0, 0, 0], [0.095, 0, 0.095, 1.02], pale, 9);
    lathe(m, [0, 0, 0], [0.075, 1.02, 0.07, high - 0.62], f, 9);
    lathe(
      m,
      [0, 0, 0],
      [0.1, high - 0.62, 0.115, high - 0.44, 0.07, high - 0.4],
      paint("#3a3c3e"),
      9,
    );
    lathe(m, [0, high - 0.42, 0], [0.07, 0.02, 0, 0.03], lamp(light, 1), 9);
    const r = 0.62;
    const [c, s] = [Math.cos(tilt), Math.sin(tilt)];
    const disc = (y: number, up: boolean, finish: Finish) => {
      const p = Array.from({ length: 18 }, (_, i): Vec => {
        const a = (i / 18) * Math.PI * 2 * (up ? 1 : -1);
        const [u, v] = [Math.sin(a) * r, Math.cos(a) * r];
        return [u, high + y - v * s, v * c];
      });
      const list: Vec[] = [];
      for (let i = 1; i + 2 < p.length; i += 2)
        list.push(p[0], p[i], p[i + 1], p[i + 2]);
      faces(m, list, finish);
    };
    disc(0.03, true, paint("#e9e7e1", 0.1));
    disc(0, false, lamp(light, 0.75));
    for (const e of [-1, 1])
      rod(
        m,
        [
          [e * 0.075, high - 0.5, 0],
          [e * 0.3, high - 0.18, 0.02],
          [e * 0.42, high + 0.005, 0],
        ],
        0.013,
        f,
        4,
      );
  },
  /** The Walk: a square rust-brown post with a flat head on one side. */
  walk(m, { high = 7, color = "#4a2e2a", light = "#fff0da" }) {
    post(m, [0, 0, 0], 0.2, 1.2, paint("#b9babb", 0.08));
    post(m, [0, 1.2, 0], 0.17, high - 1.2, paint(color, 0.08));
    plateHead(
      m,
      0,
      high - 0.02,
      0.46,
      0,
      paint("#1d1e20"),
      light,
      [0.26, 1.02],
    );
  },
  /** Cast iron with a turned foot and lanterns on scrolls: 1 to 4 heads. */
  iron(m, { high = 4.9, color = "#17181a", light = "#ffcf7d", heads = 2 }) {
    const f = paint(color, 0.05);
    lathe(
      m,
      [0, 0, 0],
      [0.24, 0, 0.23, 0.12, 0.15, 0.2, 0.17, 0.5, 0.085, 0.64, 0.065, 1.24],
      f,
      8,
      true,
    );
    rod(m, [0, 1.2, 0, 0, high - 0.4, 0], 0.062, f, 8, 0.045);
    near(m, () => {
      for (const y of [1.12, 2.1, high - 0.62])
        lathe(m, [0, y, 0], [0.055, 0, 0.095, 0.05, 0.05, 0.1], f, 8, true);
    });
    const ring = heads > 2 ? heads - 1 : heads;
    for (let i = 0; i < (heads === 1 ? 0 : ring); i++) {
      const a = (i / ring) * Math.PI * 2 + Math.PI / 2;
      const [c, s] = [Math.sin(a), Math.cos(a)];
      const p = (u: number, y: number): Vec => [c * u, high - 0.95 + y, s * u];
      rod(
        m,
        curve([p(0.04, 0), p(0.24, -0.1), p(0.46, 0.14), p(0.42, 0.4)], 2),
        0.017,
        f,
        4,
      );
      near(m, () =>
        rod(
          m,
          curve([p(0.05, 0.3), p(0.18, 0.35), p(0.2, 0.18), p(0.1, 0.2)], 2),
          0.012,
          f,
          3,
        ),
      );
      lantern(m, p(0.42, 0.42), { r: 0.15, high: 0.46, glass: light, color });
    }
    if (heads !== 2)
      lantern(m, [0, high - 0.4, 0], {
        r: 0.17,
        high: 0.5,
        glass: light,
        color,
      });
    else
      lathe(m, [0, high - 0.42, 0], [0.05, 0, 0.07, 0.06, 0, 0.26], f, 6, true);
  },
  /** Old Town: a bell of yellow glass under a black cap, always lit. */
  bell(m, { high = 4, color = "#17181a", light = "#ffc457" }) {
    const f = paint(color, 0.05);
    lathe(
      m,
      [0, 0, 0],
      [0.17, 0, 0.16, 0.12, 0.09, 0.2, 0.085, 0.9, 0.055, 1.02],
      f,
      8,
    );
    rod(m, [0, 1, 0, 0, high - 0.58, 0], 0.05, f, 7, 0.04);
    lathe(
      m,
      [0, high - 0.95, 0],
      [0.045, 0, 0.085, 0.04, 0.045, 0.08],
      f,
      8,
      true,
    );
    lathe(
      m,
      [0, high - 0.6, 0],
      [0.05, 0, 0.11, 0.05, 0.24, 0.28, 0.255, 0.34],
      lamp(light, 1),
      10,
      true,
    );
    lathe(
      m,
      [0, high - 0.26, 0],
      [0.285, 0, 0.24, 0.07, 0.07, 0.17, 0, 0.34],
      f,
      10,
    );
    near(m, () => {
      for (let i = 0; i < 4; i++)
        m.at(0, high - 0.6, 0, (i * Math.PI) / 2, () =>
          rod(m, [0, 0, 0.06, 0, 0.07, 0.13, 0, 0.34, 0.27], 0.009, f, 3),
        );
    });
  },
  /** Quays of the souk: a large lantern on a scroll, a loudspeaker, a lit pedestal. */
  souk(m, { high = 5.5, color = "#17181a", light = "#ffe3b0" }) {
    const f = paint(color, 0.05);
    block(m, [0, 0, 0], [0.82, 0.14, 0.82], f, { r: 0.03 });
    block(
      m,
      [0, 0.14, 0],
      [0.66, 0.92, 0.66],
      weave(color, "#c98f45", 0.13, 0.9),
    );
    block(m, [0, 1.06, 0], [0.8, 0.14, 0.8], f, { r: 0.05 });
    lathe(m, [0, 1.2, 0], [0.16, 0, 0.09, 0.14, 0.055, 0.64], f, 8, true);
    rod(m, [0, 1.8, 0, 0, high, 0], 0.052, f, 8, 0.042);
    near(m, () => {
      for (const y of [1.7, 3.1, high - 1])
        lathe(m, [0, y, 0], [0.05, 0, 0.095, 0.06, 0.05, 0.12], f, 8, true);
    });
    rod(
      m,
      [
        [0, high - 0.75, 0],
        [0.1, high - 0.48, 0],
        [0.28, high - 0.28, 0],
        [0.5, high - 0.2, 0],
        [0.67, high - 0.26, 0],
        [0.74, high - 0.4, 0],
        [0.74, high - 0.52, 0],
      ],
      0.02,
      f,
      4,
    );
    lantern(m, [0.74, high - 1.44, 0], {
      r: 0.23,
      high: 0.86,
      glass: light,
      color,
    });
    rod(m, [0, high - 0.4, 0, -0.36, high - 0.4, 0], 0.022, f, 4);
    block(m, [-0.46, high - 0.62, 0], [0.26, 0.36, 0.24], f);
    lathe(m, [0, high, 0], [0.045, 0, 0.07, 0.06, 0, 0.22], f, 6, true);
  },
  /** Lake of the Burj Khalifa: two tubes, pierced boxes and a golden cube. */
  lake(m, { high = 7.5, color = "#a9adae", light = "#ffc566" }) {
    const f = metal(color, 0.08);
    const lace = weave("#85735d", "#3a2c1d", 0.16, 0.5);
    for (const s of [-1, 1])
      lathe(m, [s * 0.42, 0, 0], [0.07, 0, 0.07, high], f, 8);
    block(m, [0, 0.1, 0], [0.68, 1.1, 0.68], lace);
    block(m, [0, 1.2, 0], [0.72, 0.03, 0.72], paint("#75644f"));
    block(m, [0, high - 3.9, 0], [0.65, 2.7, 0.65], lace);
    m.box([0, high - 3.93, 0], [0.35, 0.03, 0.35], lamp("#fff0cf", 1));
    block(m, [0, high - 0.78, 0], [0.74, 0.74, 0.74], lamp(light, 0.9));
    near(m, () => {
      const net = paint("#1c1814");
      for (let k = 0; k < 4; k++)
        m.at(0, high - 0.78, 0, (k * Math.PI) / 2, () => {
          for (const [a, b, c, d] of [
            [-0.37, 0.1, 0.12, 0.74],
            [-0.2, 0, 0.37, 0.52],
            [-0.37, 0.5, 0.05, 0],
            [0.37, 0.12, -0.12, 0.74],
          ])
            rod(m, [a, b, 0.375, c, d, 0.375], 0.012, net, 3);
        });
    });
    block(m, [0, high, 0], [0.82, 0.05, 0.82], f);
    block(m, [0, high - 0.83, 0], [0.8, 0.05, 0.8], f);
  },
  /** The same family with a white cube on two square posts, 5 m. */
  cube(m, { high = 5, color = "#a9adae", light = "#fff3dc" }) {
    const f = metal(color, 0.08);
    for (const s of [-1, 1]) post(m, [s * 0.32, 0, 0], 0.09, high - 0.62, f);
    block(
      m,
      [0, 0.55, 0],
      [0.54, 2.75, 0.05],
      weave("#9b907c", "#4c3f2d", 0.15, 0.7),
    );
    block(m, [0, high - 0.62, 0], [0.62, 0.62, 0.62], lamp(light, 0.95));
    block(m, [0, high, 0], [0.76, 0.05, 0.76], f);
    block(m, [0, high - 0.67, 0], [0.76, 0.05, 0.76], f);
  },
  /** Boulevard: a square mast that ends in a needle, one long arm askew. */
  needle(m, { high = 12, color = "#9ea2a4", light = "#f4f6ff" }) {
    const f = metal(color, 0.08);
    post(m, [-0.08, 0, 0], 0.16, high, f, 0.3);
    post(m, [0.1, 0, 0], 0.18, high, weave(color, "#2d3032", 0.12, 0.2), 0.24);
    rod(m, [0, high, 0, 0, high + 3, 0], 0.045, f, 5, 0.008);
    block(m, [0, 0, 0], [0.62, 0.04, 0.5], f);
    rod(m, [0, high - 3.3, -1.3, 0, high - 2.1, 3.7], 0.05, f, 5, 0.035);
    m.box([0, high - 2.32, 3], [0.24, 0.05, 1.5], f, 0, -0.235);
    m.box([0, high - 2.345, 3], [0.18, 0.012, 1.3], lamp(light, 1), 0, -0.235);
    m.box([0, high - 3.4, -1.05], [0.2, 0.012, 0.6], lamp(light, 1), 0, -0.235);
  },
  /** Thick steel column with one flood of orange light near its top. */
  column(m, { high = 9, color = "#a4a8a9", light = "#ffa24a" }) {
    const f = metal(color, 0.08);
    lathe(m, [0, 0, 0], [0.175, 0, 0.175, high - 0.02, 0, high], f, 12);
    m.box([0, high - 0.72, 0.36], [0.34, 0.24, 0.3], paint("#3a3d3f"), 0, 0.5);
    m.box([0, high - 0.7, 0.44], [0.28, 0.02, 0.2], lamp(light, 1), 0, 0.9);
    rod(m, [0, high - 0.5, 0.15, 0, high - 0.5, 0.36], 0.03, f, 4);
  },
  /** Jumeirah Lakes Towers: a dark cone with a round disc over it, 2 or 3 of them. */
  crown(m, { high = 6.4, color = "#6e7173", light = "#ffdc9a", heads = 2 }) {
    const f = metal(color, 0.08);
    mast(m, high, 0.075, f, 0.05);
    lathe(m, [0, high, 0], [0.07, 0, 0.07, 0.03, 0, 0.07], f, 8);
    const y = high - 1.35;
    for (let i = 0; i < heads; i++) {
      const a =
        heads === 2 ? Math.PI / 2 + i * Math.PI : (i / heads) * Math.PI * 2;
      const [x, z] = [Math.sin(a) * 0.62, Math.cos(a) * 0.62];
      rod(m, [0, y - 0.02, 0, x, y - 0.02, z], 0.026, f, 5);
      lathe(m, [x, y, z], [0.05, 0, 0.17, 0.36], paint("#3b3e40"), 10);
      lathe(m, [x, y, z], [0.16, 0.36, 0, 0.35], lamp(light, 1), 10);
      lathe(m, [x, y, z], [0.32, 0.76, 0, 0.82], f, 12);
      lathe(
        m,
        [x, y, z],
        [
          [0, 0.765],
          [0.32, 0.76],
        ].reverse() as Point[],
        lamp(light, 0.45),
        12,
      );
      for (let k = 0; k < 3; k++) {
        const b = (k / 3) * Math.PI * 2;
        const [u, w] = [Math.sin(b), Math.cos(b)];
        rod(
          m,
          [
            [x + u * 0.15, y + 0.34, z + w * 0.15],
            [x + u * 0.24, y + 0.77, z + w * 0.24],
          ],
          0.009,
          f,
          3,
        );
      }
    }
  },
  /** Two round domes one above the other, both to the same side. */
  dome(m, { high = 5.6, color = "#7b7e80", light = "#ffe2ae", heads = 2 }) {
    const f = metal(color, 0.08);
    mast(m, high, 0.075, f, 0.05);
    for (let i = 0; i < heads; i++) {
      const y = high - 0.2 - i * 0.95;
      rod(m, [0, y - 0.1, 0, 0, y + 0.1, 0.3, 0, y + 0.08, 0.58], 0.024, f, 5);
      lathe(
        m,
        [0, y - 0.16, 0.62],
        [0.3, 0, 0.29, 0.08, 0.17, 0.2, 0, 0.25],
        f,
        12,
        true,
      );
      lathe(m, [0, y - 0.16, 0.62], [0.27, 0.01, 0, 0.012], lamp(light, 1), 12);
    }
  },
  /** Car parks: a tapering column with two flat heads like wings. */
  wings(m, { high = 8.5, color = "#e6dfcd", light = "#fff1d6", heads = 2 }) {
    const f = paint(color, 0.08);
    lathe(m, [0, 0, 0], [0.24, 0, 0.22, 0.4, 0.09, high - 0.1, 0, high], f, 10);
    for (let i = 0; i < heads; i++)
      m.at(0, 0, 0, i * Math.PI, () => {
        const y = high - 0.28;
        rod(m, [0, y - 0.3, 0, 0, y, 0.34], 0.04, f, 5);
        const oval = Array.from({ length: 11 }, (_, k): Vec => {
          const a = (k / 10) * Math.PI * 2;
          const z = 0.7 - Math.cos(a) * 0.48;
          return [
            Math.sin(a) * 0.2 * (1 + 0.3 * Math.cos(a)),
            y + (z - 0.22) * 0.16,
            z,
          ];
        });
        const fan = (up: number, k: number, back: boolean) => {
          const p = oval.map(
            ([x, v, z]): Vec => [x * k, v + up, 0.7 + (z - 0.7) * k],
          );
          const list: Vec[] = [];
          for (let j = 1; j + 2 < p.length; j += 2)
            list.push(
              ...(back
                ? [p[0], p[j], p[j + 1], p[j + 2]]
                : [p[0], p[j + 2], p[j + 1], p[j]]),
            );
          return list;
        };
        faces(
          m,
          [...fan(0.06, 1, true), ...fan(0.06, 1, false)],
          paint("#3d4144", 0.06),
        );
        faces(m, fan(0.045, 0.72, false), lamp(light, 1));
      });
  },
  /** Plain street light with 1 or 2 flat heads on short arms. */
  street(
    m,
    { high = 9, color = "#8e9294", light = "#ffe0b0", heads = 1, tilt = 0.09 },
  ) {
    const f = metal(color, 0.08);
    mast(m, high, 0.085, f, 0.05);
    for (let i = 0; i < heads; i++)
      m.at(0, 0, 0, i * Math.PI, () => {
        rod(
          m,
          [
            [0, high - 0.12, 0],
            [0, high + 0.12, 0.5],
            [0, high + 0.16, 1.05],
          ],
          0.034,
          f,
          5,
        );
        plateHead(m, 0, high + 0.12 + tilt * 0.4, 1.4, -tilt, f, light);
      });
  },
  /** Square pole with a short bent head and warm light, along drives. */
  stem(m, { high = 5.5, color = "#7d8082", light = "#ffbf74" }) {
    const f = metal(color, 0.08);
    post(m, [0, 0, 0], 0.14, high - 0.16, f);
    block(m, [0, 0, 0], [0.3, 0.025, 0.3], f);
    m.box([0, high - 0.2, 0.2], [0.17, 0.13, 0.62], f, 0, -0.2);
    m.box([0, high - 0.19, 0.34], [0.11, 0.012, 0.3], lamp(light, 1), 0, -0.2);
  },
  /** Beach walks: a black post with three yellow globes. */
  globes(m, { high = 2.8, color = "#17181a", light = "#ffcb52", heads = 3 }) {
    const f = paint(color, 0.05);
    lathe(m, [0, 0, 0], [0.12, 0, 0.11, 0.1, 0.05, 0.16], f, 8);
    rod(m, [0, 0.1, 0, 0, high - 0.45, 0], 0.045, f, 6);
    for (let i = 0; i < heads; i++) {
      const mid = i === 0;
      const x = mid ? 0 : (i % 2 ? -1 : 1) * 0.4;
      const y = mid ? high - 0.2 : high - 0.55;
      if (!mid)
        rod(
          m,
          [0, high - 0.95, 0, x, high - 0.9, 0, x, y - 0.18, 0],
          0.02,
          f,
          4,
        );
      lathe(m, [x, y - 0.2, 0], [0.07, -0.05, 0.09, 0.02], f, 8);
      lathe(
        m,
        [x, y - 0.2, 0],
        [0.08, 0, 0.175, 0.09, 0.2, 0.2, 0.15, 0.33, 0, 0.4],
        lamp(light, 1),
        10,
        true,
      );
    }
  },
  /** Low square post whose cap shines down on the path. */
  low(m, { high = 0.95, color = "#4b2f27", light = "#ffd8a0" }) {
    post(m, [0, 0, 0], 0.11, high - 0.14, paint(color, 0.1));
    block(m, [0, high - 0.14, 0], [0.09, 0.08, 0.09], lamp(light, 1));
    block(m, [0, high - 0.06, 0], [0.13, 0.06, 0.13], metal("#a4a8a9", 0.1));
  },
} satisfies Record<string, (m: Model, look: LampLook) => void>;

export type LampKind = keyof typeof LAMPS;

/** Width of the pool of light, its strength and its colour for each kind. */
const POOLS: Record<LampKind, [number, number, string]> = {
  disc: [13, 0.55, "#ffcf98"],
  walk: [17, 0.6, "#ffe6c4"],
  iron: [12, 0.5, "#ffbc62"],
  bell: [11, 0.5, "#ffb24a"],
  souk: [12, 0.5, "#ffc67a"],
  lake: [15, 0.55, "#ffbd66"],
  cube: [13, 0.5, "#ffe9c8"],
  needle: [26, 0.7, "#e6ecff"],
  column: [22, 0.75, "#ff9a44"],
  crown: [14, 0.55, "#ffce85"],
  dome: [14, 0.55, "#ffd596"],
  wings: [22, 0.65, "#ffe4bd"],
  street: [24, 0.65, "#ffd08c"],
  stem: [13, 0.55, "#ffb469"],
  globes: [8, 0.4, "#ffc14e"],
  low: [5, 0.35, "#ffc98a"],
};

/** A street lamp with its light on the ground; its arm or lean goes to +z. */
export function lampPost(
  m: Model,
  at: Vec,
  turn = 0,
  kind: LampKind = "street",
  look: LampLook = {},
) {
  const [wide, strong, hex] = POOLS[kind];
  m.at(...at, turn, () => {
    LAMPS[kind](m, look);
    const out =
      { street: 1, walk: 0.5, needle: 2.4, column: 1 }[kind as string] ?? 0;
    pool(
      m,
      [0, 0, (look.heads ?? 1) > 1 ? 0 : out],
      wide,
      look.pool ?? hex,
      strong,
    );
    const foot = kind === "souk" ? 0.8 : kind === "lake" ? 0.9 : 0.3;
    shade(m, [0, 0, 0], foot, kind === "lake" ? 0.7 : foot, 0, { rim: 0.16 });
  });
}
