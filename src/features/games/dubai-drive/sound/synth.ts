// Every sound of the city, made from noise and short rings when it is first
// needed: no recording, no download, no licence. Runs in the sound worker.
// Colours, wave periods and the unrest of each sound follow measurements of
// public recordings from Jumeirah Beach, Liwa, Sharjah and elsewhere, which are
// listed in SOUND.md.

import { CREAKS, WAVES } from "./names";
import { type Colour, clamp, db, ease, Strip, TAU, type Take } from "./strip";
import { works } from "./synth-works";

export type { Take } from "./strip";

/** Colour of a small breaker on Jumeirah Beach at its height, and between two. */
const BREAKER: Colour = [
  [63, -17],
  [125, -11],
  [350, -6],
  [700, -1.5],
  [1400, 0],
  [2800, -3],
  [5600, -8],
  [11000, -13],
];
const WASH: Colour = [
  [63, -15],
  [125, -9],
  [350, -5],
  [700, -1],
  [1400, 0],
  [2800, -4],
  [5600, -10],
  [11000, -16],
];

/** One wave: it stands up, falls over, runs up the sand and drains away. */
function wave(k: number): Take {
  const s = new Strip(4.6, 32000, 40 + k);
  const top = 1 + s.random() * 0.35;
  const long = s.between(0.24, 0.36);
  const drain = s.between(0.55, 0.85);
  const wide = s.between(0.7, 1.2);
  // The crest does not fall in one piece but runs along the beach.
  const second = s.between(0.3, 0.6);
  s.noise(BREAKER, 0, 0, (hz, t) => {
    const high = Math.log2(hz / 1000);
    const early = top - 0.04 * high;
    const rise = -((Math.max(early - t, 0) / (0.36 * wide)) ** 1.25) * 9.5;
    const fall = -(Math.max(t - early, 0) / long) * 4.6;
    const crash = rise + Math.max(fall, -11 - high * 0.6);
    const again =
      -5.5 -
      (Math.max(early + second - t, 0) / 0.12) ** 1.3 * 7 -
      (Math.max(t - early - second, 0) / long) * 4.2;
    // Thin water hisses on after the deep part has gone.
    const hiss =
      -10.5 +
      high * 0.9 -
      (Math.max(t - early - 0.5, 0) / drain) * 6.5 -
      (t < early ? 40 : 0);
    const all = db(crash) + db(again) + db(hiss) * 0.8;
    return 20 * Math.log10(all) - 34 * ease(3.3, 4.5, t) - 34 * ease(0.5, 0, t);
  });
  // Foam: thousands of bubbles, finer and fewer the longer it lies there.
  for (let i = 0; i < 1500; i++) {
    const t = top - 0.12 + s.rare(2.1) * 2.7;
    const age = Math.max(t - top, 0);
    const hz = 700 * 2 ** (s.random() * 3.2 + Math.min(age, 1.6) * 0.8);
    s.bubble(t, hz, 0.035 * (0.12 + s.rare(5) * 2) * Math.exp(-age * 0.9));
  }
  return { ...s.take(-23, true), peak: top };
}

/** The strip of small waves as a whole, as heard from further away. */
function surf(): Take {
  const s = new Strip(16, 32000, 3);
  const all = s.drift(0.15, 0.5);
  const parts = [s.drift(0.2, 0.9), s.drift(0.2, 0.9), s.drift(0.25, 1.2)];
  s.noise(WASH, 0, 0, (hz, t) => {
    const p = clamp(Math.log2(hz / 200) / 2, 0, 1.99);
    const i = Math.floor(p);
    const own = parts[i](t) * (i + 1 - p) + parts[i + 1](t) * (p - i);
    return all(t) * 2.6 + own * 2.2;
  });
  s.times(260, (t) => {
    const hz = 900 * 2 ** (s.random() * 3);
    s.bubble(t, hz, 0.018 * (0.12 + s.rare(5) * 2) * db(all(t) * 3));
  });
  return s.take(-23);
}

/** Water against a wall: slaps, gurgles and what trickles back. */
function lap(): Take {
  const s = new Strip(16, 32000, 5);
  const swell = s.drift(0.25, 0.8);
  const slaps: [number, number, number][] = [];
  s.times(
    0.8,
    (t) => slaps.push([t, 0.2 + s.rare(2) * 0.8, s.between(0.1, 0.26)]),
    0.25,
  );
  s.noise(
    [
      [125, -14],
      [250, -6],
      [500, -1],
      [1000, -2.5],
      [2000, -6],
      [4000, -11],
      [8000, -18],
    ],
    -6,
    0,
    (hz, t) => {
      // Water is never quite still between two slaps.
      let sum = db(-13 + swell(t) * 3);
      for (const [at, loud, long] of slaps) {
        let d = t - at;
        if (d < -s.seconds / 2) d += s.seconds;
        else if (d > s.seconds / 2) d -= s.seconds;
        if (d < -0.3 || d > 1.8) continue;
        // It swells up the wall, high notes last, and drops back.
        const late = d - 0.05 * Math.log2(hz / 500);
        sum +=
          loud * (late < 0 ? db((late / 0.2) * 20) : Math.exp(-late / long));
      }
      return 20 * Math.log10(sum);
    },
  );
  // Air is caught and let go again: most of what makes water sound like water.
  for (const [t, loud, long] of slaps) {
    const n = Math.round(24 + loud * 80);
    for (let i = 0; i < n; i++) {
      const after = s.rare(1.5) * (0.3 + long * 4.5) - 0.08;
      const hz = 420 * 2 ** (s.random() * 2.5);
      s.bubble(t + after, hz, 0.21 * loud * (0.12 + s.rare(3)));
    }
    // A pocket under the edge gurgles.
    if (loud > 0.45)
      for (let i = 0; i < 5; i++)
        s.bubble(
          t + 0.12 + i * s.between(0.05, 0.09),
          s.between(300, 460),
          0.16 * loud * s.random(),
        );
  }
  s.times(46, (t) =>
    s.bubble(t, 620 * 2 ** (s.random() * 2.3), 0.06 * (0.2 + s.rare(3) * 1.6)),
  );
  return s.take(-25);
}

/** Moored pontoons: rubber and wet wood that slip a little at a time. */
function creak(k: number): Take {
  const s = new Strip(2.2, 16000, 60 + k);
  // Two floats bump: dull, with water between them.
  const bump = (t: number, loud: number) => {
    s.brush(t, s.between(120, 190), 0.045, loud, 2.4);
    s.brush(t, s.between(420, 760), 0.014, loud * 0.45, 3);
    for (let i = 0; i < 9; i++)
      s.bubble(
        t + s.rare(1.4) * 0.7,
        380 * 2 ** (s.random() * 1.9),
        loud * 0.1 * s.random(),
      );
  };
  bump(0.1, 0.8);
  if (s.random() < 0.7) bump(s.between(0.45, 0.8), 0.45);
  // Rubber drags over wet wood in short, uneven pulls.
  const from = s.between(0.3, 0.5);
  const long = s.between(0.35, 0.8);
  const body = [
    s.between(520, 700),
    s.between(1150, 1500),
    s.between(2300, 2900),
  ];
  for (let t = 0; t < long; t += s.between(0.006, 0.034)) {
    const loud = Math.sin((Math.PI * t) / long) ** 1.5 * s.between(0.2, 1);
    for (const [i, hz] of body.entries())
      s.brush(
        from + t,
        hz * (1 + (0.12 * t) / long),
        0.007,
        (loud * 0.2) / (i + 1),
        6,
      );
  }
  return s.take(-27, true);
}

/** Thin jets and a basin: bright and even, with single drops in it. */
function spray(): Take {
  const s = new Strip(9, 32000, 8);
  const calm = s.drift(0.3, 2);
  s.noise(
    [
      [250, -17],
      [500, -11],
      [1000, -5],
      [2000, -1.5],
      [4000, -2],
      [8000, -1],
      [15000, -5],
    ],
    0,
    1.5,
    (_, t) => calm(t) * 0.7,
  );
  s.times(170, (t) => {
    const hz = 620 * 2 ** (s.random() * 2.7);
    s.bubble(t, hz, 0.12 * (0.12 + s.rare(4) * 1.8));
  });
  return s.take(-24);
}

/** Tall jets that fall back from a height: a roar with a heavy patter. */
function jets(): Take {
  const s = new Strip(12, 32000, 9);
  const pulse = s.drift(0.3, 1.6);
  const patter = s.drift(2, 9);
  s.noise(
    [
      [63, -12],
      [125, -7],
      [250, -4],
      [500, -2],
      [1000, 0],
      [2000, 0],
      [4000, -2.5],
      [8000, -4.5],
      [15000, -8],
    ],
    0,
    2.6,
    (hz, t) => pulse(t) * 1.3 + (hz > 700 ? patter(t) * 1.1 : 0),
  );
  s.times(420, (t) => {
    const hz = 380 * 2 ** (s.random() * 3);
    s.bubble(t, hz, 0.14 * (0.12 + s.rare(4) * 1.7));
  });
  return s.take(-23);
}

/** Compressed air throws a column of water up; seconds later it rains down. */
function shot(): Take {
  const s = new Strip(5, 32000, 10);
  s.noise(
    [
      [63, 0],
      [125, 1],
      [250, -1],
      [500, -3],
      [1000, -5],
      [2000, -8],
      [4000, -12],
      [8000, -17],
    ],
    0,
    2.5,
    (hz, t) => {
      const blast =
        t < 0.1 ? (t - 0.1) * 900 : -(t - 0.1) * (hz < 300 ? 20 : 30);
      const rain =
        -15 + Math.log2(hz / 500) * 1.6 - ((t - 2.6) / 0.95) ** 2 * 6;
      return 20 * Math.log10(db(blast) + db(rain)) - 40 * ease(4, 4.9, t);
    },
  );
  s.ring(0.09, 62, 0.16, 0.9, -0.3, 0.006);
  s.ring(0.09, 97, 0.09, 0.5, -0.2, 0.004);
  return { ...s.take(-22, true), peak: 0.1 };
}

/** Stiff leaflets of a date palm that rattle against each other. */
function palm(): Take {
  const s = new Strip(13, 32000, 12);
  const sway = s.drift(0.2, 0.9);
  const shake = s.drift(2.5, 9);
  s.noise(
    [
      [250, -17],
      [500, -10],
      [1000, -4],
      [2000, -1],
      [4000, 0],
      [8000, -1],
      [15000, -4],
    ],
    -3,
    2.2,
    (_, t) => sway(t) * 2 + shake(t) * 1.2,
  );
  // Leaflets slide over each other, a few at a time.
  s.times(90, (t) =>
    s.brush(
      t,
      900 * 2 ** (s.random() * 3.4),
      s.between(0.004, 0.02),
      0.1 * (0.25 + s.rare(3) * 1.6) * db(sway(t) * 4),
    ),
  );
  const rattle = (t: number, size: number) => {
    const n = 2 + Math.floor(s.rare(1.6) * 9);
    let at = t;
    for (let i = 0; i < n; i++) {
      at += s.between(0.006, 0.045);
      const hz = 1100 * 2 ** (s.random() * 2.9);
      s.brush(at, hz, s.between(0.0008, 0.0028), size * (0.3 + s.rare(2)), 2);
    }
  };
  s.times(9, (t) => rattle(t, 0.3 * db(sway(t) * 5)));
  // A whole frond knocks against the trunk or its neighbour.
  s.times(1.3, (t) => {
    s.brush(t, s.between(380, 800), 0.009, 0.25 * (0.4 + s.random()), 4);
    rattle(t, 0.42);
  });
  return s.take(-25);
}

/** Soft small leaves of shade trees. */
function leaves(): Take {
  const s = new Strip(14, 32000, 13);
  const sway = s.drift(0.15, 0.8);
  const flutter = s.drift(1.5, 6);
  s.noise(
    [
      [250, -20],
      [500, -13],
      [1000, -6],
      [2000, -0.5],
      [4000, 0],
      [8000, -4],
      [15000, -11],
    ],
    -4,
    2,
    (hz, t) => sway(t) * 2.6 + flutter(t) * (hz > 1500 ? 1.3 : 0.5),
  );
  s.times(210, (t) =>
    s.brush(
      t,
      1200 * 2 ** (s.random() * 2.4),
      s.between(0.005, 0.03),
      0.1 * (0.2 + s.rare(3) * 1.5) * db(sway(t) * 5),
    ),
  );
  return s.take(-25);
}

/** Dry bushes and grass: thin, high and full of small ticks. */
function scrub(): Take {
  const s = new Strip(11, 32000, 14);
  const sway = s.drift(0.25, 1.2);
  const thin = s.drift(1.5, 8);
  s.noise(
    [
      [500, -17],
      [1000, -11],
      [2000, -6],
      [4000, -2],
      [8000, 0],
      [15000, -3],
    ],
    -4,
    2.6,
    (_, t) => sway(t) * 2.8 + thin(t) * 1.6,
  );
  s.times(70, (t) =>
    s.brush(
      t,
      1800 * 2 ** (s.random() * 2.4),
      s.between(0.003, 0.016),
      0.13 * (0.2 + s.rare(3) * 1.6) * db(sway(t) * 5),
    ),
  );
  // Dry twigs tick against each other.
  s.times(7, (t) =>
    s.brush(
      t,
      2600 * 2 ** (s.random() * 1.9),
      s.between(0.0005, 0.0012),
      1.5 * (0.15 + s.rare(3)) * db(sway(t) * 4),
      3,
    ),
  );
  return s.take(-26);
}

/** Sand that a gust drags over sand. */
function sand(): Take {
  const s = new Strip(10, 32000, 15);
  const pour = s.drift(0.3, 1.6);
  const fine = s.drift(3, 12);
  s.noise(
    [
      [1000, -26],
      [2000, -15],
      [4000, -5],
      [8000, 0],
      [15000, -1],
    ],
    0,
    3,
    (_, t) => pour(t) * 3 + fine(t) * 1.1,
  );
  s.times(420, (t) =>
    s.ring(
      t,
      s.between(4500, 13000),
      0.0002,
      0.12 * s.rare(3) * db(pour(t) * 4),
    ),
  );
  return s.take(-27);
}

/** Cloth of a flag: it swells, folds over and cracks. */
function flag(): Take {
  const s = new Strip(12, 32000, 16);
  const folds: [number, number, number][] = [];
  s.times(
    3.4,
    (t) => folds.push([t, 0.15 + s.rare(2.3), s.between(0.03, 0.09)]),
    0.35,
  );
  const wind = s.drift(0.2, 1);
  s.noise(
    [
      [63, -5],
      [125, -1],
      [250, 0],
      [500, -0.5],
      [1000, -2],
      [2000, -5],
      [4000, -8],
      [8000, -14],
    ],
    0,
    3,
    (hz, t) => {
      let sum = db(-17 + wind(t) * 3 - (hz > 1000 ? 4 : 0));
      for (const [at, loud, long] of folds) {
        let d = t - at;
        if (d < -s.seconds / 2) d += s.seconds;
        else if (d > s.seconds / 2) d -= s.seconds;
        if (d < -0.1 || d > 0.6) continue;
        const slow = hz > 1000 ? long * 0.55 : long * 1.2;
        sum += loud * (d < 0 ? db((d / 0.05) * 14) : Math.exp(-d / slow));
      }
      return 20 * Math.log10(sum);
    },
  );
  for (const [t, loud] of folds)
    if (loud > 0.5)
      for (let i = 0; i < 9; i++)
        s.ring(
          t + s.random() * 0.02,
          900 * 2 ** (s.random() * 2.4),
          0.0009,
          loud * 0.24 * s.random(),
        );
  return s.take(-25);
}

/** The rope of a flag pole taps against the hollow tube. */
function halyard(): Take {
  const s = new Strip(12, 32000, 17);
  const wind = s.drift(0.12, 0.5);
  const tones = [612, 1868, 2064, 2634, 3733, 4417, 7142];
  const loud = [0.5, 1, 0.85, 0.5, 0.5, 0.35, 0.2];
  s.times(
    2.1,
    (t) => {
      const hit = clamp(0.45 + wind(t) * 0.5, 0, 1) * s.between(0.4, 1);
      if (hit < 0.12) return;
      for (const [i, hz] of tones.entries())
        s.ring(
          t,
          hz * s.between(0.997, 1.003),
          0.07 / (1 + i * 0.35),
          hit * loud[i] * 0.3 * s.between(0.5, 1),
        );
      s.ring(t, s.between(2500, 5200), 0.0009, hit * 0.7);
    },
    0.62,
  );
  return s.take(-31);
}

/**
 * Tones of a machine on a 50 Hz supply, each with a slow beat of its own;
 * levels are against noise with a gain of 0.
 */
function tones(s: Strip, list: readonly (readonly [number, number])[]) {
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
function aircon(): Take {
  const s = new Strip(9, 16000, 18);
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
function vent(): Take {
  const s = new Strip(10, 16000, 19);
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
function transformer(): Take {
  const s = new Strip(8, 16000, 20);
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
function escalator(): Take {
  const s = new Strip(8, 16000, 21);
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

/** The city itself: thousands of machines, too far away to tell apart. */
function hum(): Take {
  const s = new Strip(16, 8000, 22, 2);
  const slow = [s.drift(0.07, 0.4), s.drift(0.07, 0.4)];
  s.noise(
    [
      [63, -4],
      [125, -1],
      [250, 0],
      [500, -4],
      [1000, -10],
      [2000, -16],
    ],
    0,
    1,
    (_, t, side) => slow[side](t) * 1,
  );
  tones(s, [
    [100, -12],
    [148, -15],
    [200, -17],
    [297, -20],
  ]);
  return s.take(-26);
}

/** Wind in the ears, all around. Its gusts come from the city's own wind. */
function wind(): Take {
  const s = new Strip(17, 16000, 23, 2);
  const deep = [s.drift(0.3, 1.8), s.drift(0.3, 1.8)];
  const wide = s.drift(0.12, 0.6);
  const air = [s.drift(0.3, 2.4), s.drift(0.3, 2.4)];
  s.noise(
    [
      [40, -16],
      [80, -8],
      [160, -2],
      [320, 0],
      [640, -3],
      [1250, -7],
      [2500, -12],
      [5000, -19],
    ],
    0,
    1.6,
    (hz, t, side) =>
      wide(t) * 1.6 + (hz < 400 ? deep[side](t) * 2.6 : air[side](t) * 1.5),
  );
  return s.take(-25);
}

/** Air drawn round an edge: a wandering note that is mostly breath. */
function whistle(): Take {
  const s = new Strip(15, 16000, 24);
  const wander = s.drift(0.08, 0.5);
  const waver = s.drift(1.2, 4);
  const swell = s.drift(0.15, 0.7);
  // Breath around a note that never stands still, and its fainter octave.
  s.times(260, (t) => {
    const over = s.random() < 0.3 ? 2.1 : 1;
    s.brush(
      t,
      520 * over * 2 ** (wander(t) * 0.3 + waver(t) * 0.04),
      s.between(0.03, 0.07),
      (0.16 * db(swell(t) * 6) * s.between(0.3, 1)) / over,
      9,
    );
  });
  s.noise(
    [
      [125, -8],
      [250, -3],
      [500, 0],
      [1000, -3],
      [2000, -9],
      [4000, -16],
    ],
    -1,
    1.5,
    (_, t) => swell(t) * 4,
  );
  return s.take(-28);
}

/** A draught through a tunnel, which answers on its own low notes. */
function draught(): Take {
  const s = new Strip(16, 8000, 25, 2);
  const pull = [s.drift(0.08, 0.5), s.drift(0.08, 0.5)];
  const peak = (hz: number, at: number, db: number) =>
    db * Math.exp(-((Math.log2(hz / at) / 0.3) ** 2));
  s.noise(
    [
      [63, -9],
      [125, -3],
      [250, 0],
      [500, -4],
      [1000, -9],
      [2000, -16],
    ],
    0,
    1.2,
    (hz, t, side) =>
      pull[side](t) * 2.4 +
      peak(hz, 88, 5) +
      peak(hz, 210, 4) +
      peak(hz, 520, 3),
  );
  return s.take(-26);
}

/**
 * How a covered place answers: a slab close overhead, walls to both sides and a
 * tail that loses its brightness first.
 */
function echo(): Take {
  const s = new Strip(1.5, 24000, 26, 2);
  s.noise(
    [
      [63, -9],
      [125, -4],
      [250, 0],
      [500, 0],
      [1000, 1],
      [2000, 1],
      [4000, -1],
      [8000, -6],
    ],
    0,
    1.5,
    (hz, t) => {
      const long = hz < 300 ? 1.05 : hz < 1200 ? 0.95 : hz < 3500 ? 0.7 : 0.4;
      return t < 0.012 ? -60 : (-60 * (t - 0.012)) / long;
    },
  );
  for (const [side, out] of s.channels.entries()) {
    // The strip closes on itself; an answer may not come before the call.
    const n = Math.round(s.rate * 0.2);
    for (let i = 0; i < n; i++) out[s.size - 1 - i] *= (i / n) ** 2;
    for (let i = 0; i < 0.006 * s.rate; i++) out[i] = 0;
    for (let k = 0; k < 7; k++) {
      const at = Math.round(s.rate * (0.009 + k * 0.0075 + s.random() * 0.006));
      out[at] += (side === k % 2 ? 1 : 0.7) * 0.8 ** k * 0.9;
    }
  }
  return s.take(-30);
}

const plain = {
  surf,
  lap,
  spray,
  jets,
  shot,
  palm,
  leaves,
  scrub,
  sand,
  flag,
  halyard,
  aircon,
  vent,
  transformer,
  escalator,
  hum,
  wind,
  whistle,
  draught,
  echo,
  ...works,
};
export type Sound = keyof typeof plain | `wave${number}` | `creak${number}`;
export const sounds: readonly Sound[] = [
  ...(Object.keys(plain) as (keyof typeof plain)[]),
  ...Array.from({ length: WAVES }, (_, i) => `wave${i}` as const),
  ...Array.from({ length: CREAKS }, (_, i) => `creak${i}` as const),
];

export function make(sound: Sound): Take {
  if (sound in plain) return plain[sound as keyof typeof plain]();
  const k = Number(sound.slice(-1));
  return sound.startsWith("wave") ? wave(k) : creak(k);
}
