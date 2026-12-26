// Lamps on the median of Al Marsa Street: grey posts with two arms, some with a lit
// box for posters, one with an arm of signals. After photographs from the street,
// December 2026.
import { lamp, metal, paint } from "./coat";
import { signalHead } from "./marsa-things";
import { near as close, pool, type Street, shade } from "./street-kit";
import { letters, picture } from "./street-signs";

/** Arms point across the street: x runs to the houses, z against the traffic. */
const ACROSS = Math.atan2(0.6361, -0.7716);
const post = metal("#6d6a62", 0.04);
const dark = paint("#3a383a", 0.04);

interface Fittings {
  /** A box with posters on both sides. */
  poster?: boolean;
  /** Metres of an arm towards the houses with signals on it. */
  arm?: number;
}

export function medianLamp(
  m: Street,
  [x, y, z]: [number, number, number],
  { poster = false, arm = 0 }: Fittings = {},
) {
  m.at(x, y, z, ACROSS, () => {
    m.box([0, 0, 0], [0.46, 0.05, 0.46], dark);
    m.bar(
      [
        [0, 0, 0],
        [0, 3.95, 0],
      ],
      0.14,
      post,
      12,
      0.13,
    );
    m.bar(
      [
        [0, 3.95, 0],
        [0, 9.1, 0],
      ],
      0.095,
      post,
      10,
      0.075,
    );
    m.box([0, 9.05, 0], [0.2, 0.26, 0.2], dark);
    for (const s of [-1, 1]) {
      m.bar(
        [
          [0, 9.1, 0],
          [s * 1.5, 9.32, 0],
        ],
        0.045,
        dark,
        6,
        0.035,
      );
      // A flat drop, its light on the underside.
      m.bar(
        [
          [s * 1.35, 9.3, 0],
          [s * 1.75, 9.36, 0],
          [s * 2.2, 9.42, 0],
        ],
        0.07,
        dark,
        8,
        0.13,
      );
      m.box([s * 1.95, 9.24, 0], [0.42, 0.03, 0.2], lamp("#ffe2b0", 1), 0, 0);
    }
    shade(m, [0, 0, 0], 0.3, 0.3, 0, { round: true });
    if (poster) box(m);
    if (arm) {
      m.bar(
        [
          [0, 5.55, 0],
          [arm, 5.62, 0],
        ],
        0.06,
        post,
        8,
        0.045,
      );
      m.bar(
        [
          [0, 7.1, 0],
          [arm * 0.72, 5.65, 0],
        ],
        0.012,
        dark,
        4,
      );
      for (const at of [arm * 0.56, arm - 0.15])
        signalHead(m, [at, 5.05, 0.1], 0, 0);
    }
  });
  const [c, s] = [Math.cos(ACROSS), Math.sin(ACROSS)];
  for (const k of [-1.95, 1.95])
    pool(m, [x + c * k, y + 0.03, z - s * k], 9, "#ffdca8");
}

/** Black cabinet in a pale frame: a picture, three lines, a card, two names. */
function box(m: Street) {
  const [y0, w, h, d] = [4, 0.95, 2.12, 0.36];
  m.box([0, y0, 0], [w - 0.02, h, d], paint("#1d1d20", 0.03));
  const frame = metal("#c9cbca", 0.08);
  for (const side of [0, Math.PI])
    m.at(0, y0, 0, side, () => {
      const z = d / 2 + 0.02;
      for (const s of [-1, 1])
        m.box([s * (w / 2 - 0.03), 0, z], [0.06, h, 0.05], frame);
      for (const y of [0, h - 0.07]) m.box([0, y, z], [w, 0.07, 0.05], frame);
      m.box(
        [0, 0.06, z - 0.01],
        [w - 0.1, h - 0.12, 0.02],
        paint("#3c2b2d", 0.5),
      );
      picture(m, [0, 1.52, z + 0.005], 0, {
        w: 0.58,
        h: 0.66,
        seed: 9,
        colors: ["#7fa3a0", "#c98d6a"],
        glow: 0.6,
        layer: 1,
      });
      close(m, () => {
        for (const [words, y, wide] of [
          ["استمتع بأسعار حصرية", 1.1, 0.68],
          ["في فنادق جميرا", 0.99, 0.5],
          ["مع ماستركارد", 0.88, 0.42],
        ] as const)
          letters(m, words, [0, y, z + 0.006], 0, {
            color: "#efe7e2",
            high: 0.062,
            wide,
            light: "front",
          });
        m.box([0, 0.56, z], [0.31, 0.21, 0.012], paint("#dfe8e3", 0.5));
        letters(m, "جميرا", [-0.2, 0.36, z + 0.006], 0, {
          color: "#efe7e2",
          high: 0.06,
          wide: 0.26,
          light: "front",
        });
        for (const [cx, hue, k] of [
          [0.13, "#d8322a", 0],
          [0.21, "#eda62f", 0.004],
        ] as const)
          m.bar(
            [
              [cx, 0.36, z + k],
              [cx, 0.36, z + k + 0.008],
            ],
            0.075,
            paint(hue, 0.6),
            16,
          );
      });
    });
}
