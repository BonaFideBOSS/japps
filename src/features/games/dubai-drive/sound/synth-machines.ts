// Sounds of machines that hold a tone: coolers on roofs, louvres, transformers and
// escalators, made as those in synth.ts are.
import { db, Strip, TAU, type Take } from "./strip";

/**
 * Tones of a machine on a 50 Hz supply, each with a slow beat of its own;
 * levels are against noise with a gain of 0.
 */
export function tones(s: Strip, list: readonly (readonly [number, number])[]) {
  for (const [hz, level] of list)
    for (const [side, out] of s.channels.entries()) {
      // Whole turns per loop, so the tone closes on itself.
      const w = (TAU * Math.round(hz * s.seconds)) / s.seconds / s.rate;
      const near = (TAU * Math.round(s.between(1, 4))) / s.size;
      const [p, q] = [s.random() * TAU + side, s.random() * TAU];
      const loud = db(level) * 0.14;
      for (let i = 0; i < s.size; i++)
        out[i] +=
          Math.sin(w * i + p) * loud * (1 + 0.22 * Math.sin(near * i + q));
    }
}

/** Condensers on a roof: compressor, fan blades and moving air. */
export function aircon(): Take {
  const s = new Strip(22, 16000, 18);
  const stir = s.drift(0.3, 3);
  s.noise(
    [
      [63, -7],
      [125, -3],
      [250, 0],
      [500, -1],
      [1000, -4],
      [2000, -9],
      [4000, -15],
      [8000, -24],
    ],
    0,
    1,
    (_, t) => stir(t) * 0.7,
  );
  tones(s, [
    [49.5, -13],
    [100, -10],
    [148.5, -16],
    [200, -17],
    [247.6, -14],
    [300, -22],
    [495, -22],
    [743, -23],
    [990, -31],
    [1981, -36],
  ]);
  return s.take(-26);
}

/** Air through louvres and long ducts. */
export function vent(): Take {
  const s = new Strip(21, 16000, 19);
  const stir = s.drift(0.2, 2);
  const peak = (hz: number, at: number, db: number) =>
    db * Math.exp(-((Math.log2(hz / at) / 0.35) ** 2));
  s.noise(
    [
      [63, -5],
      [125, -1],
      [250, 0],
      [500, -2],
      [1000, -6],
      [2000, -9],
      [4000, -13],
      [8000, -20],
    ],
    0,
    1.2,
    (hz, t) =>
      stir(t) * 0.8 + peak(hz, 92, 4) + peak(hz, 178, 3) + peak(hz, 445, 3),
  );
  tones(s, [
    [73.5, -12],
    [147, -13],
    [443, -20],
  ]);
  return s.take(-26);
}

/** The core of a transformer sings at twice the 50 Hz of the grid. */
export function transformer(): Take {
  const s = new Strip(21, 8000, 20);
  tones(s, [
    [100, -8],
    [200, -12],
    [300, -7],
    [400, -11],
    [500, -8],
    [600, -16],
    [700, -11],
    [800, -23],
    [1000, -25],
    [1100, -21],
    [1200, -22],
    [1600, -27],
    [2000, -28],
  ]);
  s.noise(
    [
      [125, -3],
      [250, 0],
      [500, -4],
      [1000, -9],
      [2000, -14],
      [4000, -20],
    ],
    -20,
    0.5,
  );
  return s.take(-26);
}

/** Steps of an escalator run over their rollers, 1.5 of them a second. */
export function escalator(): Take {
  const s = new Strip(21, 16000, 21);
  const steps = Math.round(s.seconds * 1.5);
  const beat = (t: number) =>
    Math.cos((TAU * steps * t) / s.seconds) ** 2 * 2 - 1;
  const stir = s.drift(0.5, 3);
  s.noise(
    [
      [63, -5],
      [125, 0],
      [250, -1],
      [500, -1],
      [1000, -4],
      [2000, -9],
      [4000, -14],
    ],
    0,
    1.6,
    (hz, t) => (hz > 400 ? beat(t) * 1.1 : beat(t) * 0.5) + stir(t) * 0.8,
  );
  tones(s, [
    [100, -8],
    [200, -13],
    [296, -14],
  ]);
  for (let i = 0; i < steps * 2; i++) {
    const t = ((i / 2 + s.between(-0.01, 0.01)) / steps) * s.seconds;
    for (const hz of [620, 1480, 2900])
      s.ring(Math.max(t, 0), hz * s.between(0.97, 1.03), 0.006, 0.03);
  }
  return s.take(-27);
}
