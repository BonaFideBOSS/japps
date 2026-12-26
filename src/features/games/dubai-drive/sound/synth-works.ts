// Sounds of building sites and of the weather, made as those in synth.ts are. What
// they follow: hammers fall two to three times a second in groups, steel rings near
// 1, 2.6 and 4.9 kHz and plywood knocks near 200 Hz; a grinder of 125 mm turns 11,000
// times a minute, 183 Hz with many overtones; motors of cranes hum at 100 Hz under the
// whine of their drives; reversing beepers give 1 kHz in even halves of a second.
import { type Colour, clamp, db, ease, Strip, type Take } from "./strip";

/** Hammers on forms, wedges and scaffold tubes somewhere on the floors. */
function hammer(): Take {
  const s = new Strip(19, 24000, 71);
  const blow = (t: number, loud: number, wood: boolean, tone: number) => {
    // The stroke itself, then what it hit.
    s.brush(t, 2600 * tone, 0.003, loud * 0.9, 1.1);
    if (wood) {
      s.ring(t, 205 * tone, 0.035, loud * 0.8, -0.05);
      s.ring(t, 430 * tone, 0.018, loud * 0.42);
      s.brush(t, 900 * tone, 0.012, loud * 0.5, 2);
    } else {
      s.ring(t, 1040 * tone, 0.09, loud * 0.34);
      s.ring(t, 2630 * tone, 0.06, loud * 0.4);
      s.ring(t, 4870 * tone, 0.035, loud * 0.24);
      s.ring(t, 330 * tone, 0.03, loud * 0.3);
    }
    // The next wall answers.
    s.brush(t + 0.11 + 0.05 * tone, 1300 * tone, 0.02, loud * 0.13, 1.2);
    s.brush(t + 0.21 + 0.04 * tone, 900 * tone, 0.03, loud * 0.07, 1.2);
  };
  let t = 0.6;
  while (t < s.seconds - 3) {
    const wood = s.random() < 0.55;
    const tone = s.between(0.82, 1.22);
    const loud = s.between(0.35, 1);
    const pace = s.between(0.33, 0.52);
    const n = 3 + Math.floor(s.random() * 7);
    for (let k = 0; k < n; k++) {
      // The first is only aimed.
      const firm = k === 0 ? 0.4 : s.between(0.75, 1);
      blow(t, loud * firm, wood, tone * s.between(0.985, 1.015));
      t += pace * s.between(0.9, 1.12);
    }
    t += s.between(0.7, 3.4);
  }
  // Something is put down now and then: planks, a tube that rolls out its ring.
  for (const at of [7.4, 14.2]) {
    for (let k = 0; k < 5; k++)
      s.ring(at + k * 0.07, 620 * (1 + 0.31 * k), 0.16, 0.16 / (1 + k), 0);
    s.brush(at, 240, 0.05, 0.5, 2);
  }
  return s.soften(19).take(-31);
}

/** A cutter that bites into steel, lets go and bites again. */
function grinder(): Take {
  const s = new Strip(20.5, 24000, 72);
  const cuts: [from: number, to: number][] = [
    [1.2, 5.6],
    [7.1, 9],
    [11.6, 16.6],
  ];
  const wobble = s.drift(0.6, 3);
  const on = (t: number) => {
    let most = 0;
    for (const [a, b] of cuts)
      most = Math.max(
        most,
        Math.min(ease(a - 0.5, a + 0.25, t), ease(b + 0.7, b, t)),
      );
    return most;
  };
  s.noise(
    [
      [500, -20],
      [1000, -13],
      [2000, -7],
      [4000, -1],
      [8000, 0],
    ],
    -3,
    1.4,
    (_, t) => -52 * (1 - on(t)) + wobble(t) * 2.5,
  );
  // The motor sinks under load; its overtones carry the tune.
  const out = s.channels[0];
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / s.rate;
    const loud = on(t);
    const hz =
      183 * (0.62 + 0.38 * loud - 0.07 * loud * (0.5 + 0.5 * wobble(t)));
    phase += (Math.PI * 2 * hz) / s.rate;
    if (loud < 0.01) continue;
    let v = 0;
    for (const [k, g] of [
      [1, 0.4],
      [2, 0.5],
      [4, 0.62],
      [7, 0.4],
      [11, 0.26],
      [15, 0.14],
    ])
      v += Math.sin(phase * k) * g;
    out[i] += v * 0.05 * loud;
  }
  return s.take(-30);
}

/** Motors of a tower crane: a hum, the whine of its drive, steps of the gears. */
function crane(): Take {
  const s = new Strip(24, 12000, 73);
  const load = s.drift(0.2, 0.8);
  s.noise(
    [
      [63, -8],
      [125, -2],
      [250, 0],
      [500, -4],
      [1000, -8],
      [2000, -13],
      [4000, -20],
    ],
    -6,
    1,
    (_, t) => load(t) * 2,
  );
  const turns = (hz: number) => Math.round(hz * s.seconds) / s.seconds;
  const out = s.channels[0];
  for (const [hz, g] of [
    [100, 0.07],
    [200, 0.05],
    [300, 0.03],
    [412, 0.022],
    [824, 0.018],
    [1236, 0.01],
  ]) {
    const w = Math.PI * 2 * turns(hz);
    for (let i = 0; i < out.length; i++) {
      const t = i / s.rate;
      out[i] += Math.sin(w * t) * g * (1 + 0.2 * load(t + hz));
    }
  }
  // Rope drums and the ring of teeth tick.
  s.times(9, (t) => s.brush(t, s.between(900, 1500), 0.004, 0.05), 0.9);
  return s.take(-29);
}

/** The beeper of a machine that backs up, far away between walls. */
function beeper(): Take {
  const s = new Strip(30, 8000, 74);
  const out = s.channels[0];
  for (const [from, n] of [
    [1, 9],
    [19, 5],
  ])
    for (let k = 0; k < n; k++)
      for (const [late, g] of [
        [0, 1],
        [0.17, 0.3],
        [0.33, 0.16],
      ]) {
        const at = Math.round((from + k * 1.02 + late) * s.rate);
        const size = Math.round(0.5 * s.rate);
        for (let i = 0; i < size && at + i < out.length; i++) {
          const edge = Math.min(i, size - i) / (0.012 * s.rate);
          const w = (Math.PI * 2 * i) / s.rate;
          out[at + i] +=
            (Math.sin(w * 1010) + 0.25 * Math.sin(w * 3030)) *
            0.3 *
            g *
            Math.min(edge, 1);
        }
      }
  return s.take(-33);
}

/** An electric arc: frying fat over a rough hum of the mains. */
function arc(): Take {
  const s = new Strip(6, 32000, 75);
  const spit = s.drift(2, 9);
  s.noise(
    [
      [250, -16],
      [500, -9],
      [1000, -4],
      [2000, 0],
      [4000, -1],
      [8000, -4],
      [12000, -9],
    ],
    -2,
    4,
    (_, t) =>
      spit(t) * 4 +
      // Fifty waves a second light the arc a hundred times.
      6 * Math.abs(Math.sin(Math.PI * 100 * t)),
  );
  s.times(70, (t) => s.brush(t, s.between(1800, 7000), 0.002, 0.5 * s.rare(4)));
  return s.soften(14).take(-28);
}

/** A diesel generator behind its silencer: 25 beats a second. */
function generator(): Take {
  const s = new Strip(22, 8000, 76);
  const slow = s.drift(0.3, 1.2);
  s.noise(
    [
      [50, -3],
      [125, 0],
      [250, -4],
      [500, -8],
      [1000, -13],
      [2000, -19],
    ],
    -3,
    1,
    (_, t) => slow(t) * 1.2 + 3.2 * Math.abs(Math.sin(Math.PI * 25 * t)) ** 0.7,
  );
  const out = s.channels[0];
  // Whole turns in the strip, so that its end meets its start.
  const turns = (hz: number) => Math.round(hz * s.seconds) / s.seconds;
  for (const [hz, g] of [
    [25, 0.05],
    [50, 0.09],
    [75, 0.045],
    [100, 0.06],
    [150, 0.03],
    [200, 0.02],
  ])
    for (let i = 0; i < out.length; i++)
      out[i] += Math.sin((Math.PI * 2 * turns(hz) * i) / s.rate + hz) * g;
  return s.take(-27);
}

/** Nets and sheets on raw floors: light cloth that snaps in a gust. */
function net(): Take {
  const s = new Strip(10, 24000, 77);
  const gust = s.drift(0.15, 0.7);
  s.noise(
    [
      [250, -10],
      [500, -3],
      [1000, 0],
      [2000, -3],
      [4000, -8],
      [8000, -15],
    ],
    -7,
    2,
    (_, t) => gust(t) * 6,
  );
  s.times(6.5, (t) => {
    const loud = clamp(0.4 + 0.5 * gust(t), 0.05, 1) * (0.3 + s.rare(2));
    // Cloth cracks from low to high as the fold runs out of it.
    s.brush(t, s.between(240, 420), 0.018, loud * 0.9, 1.4);
    s.brush(t + 0.012, s.between(1300, 2600), 0.006, loud * 0.55, 1.1);
  });
  return s.soften(16).take(-30);
}

const RAIN: Colour = [
  [125, -22],
  [250, -17],
  [500, -11],
  [1000, -6],
  [2000, -2],
  [4000, 0],
  [8000, -1],
  [12000, -4],
];
/** Rain on paving and asphalt all around: a hiss of drops too many to count. */
function rain(): Take {
  const s = new Strip(10, 32000, 81, 2);
  const swell = [s.drift(0.05, 0.3), s.drift(0.05, 0.3)];
  s.noise(RAIN, 0, 1.4, (hz, t, side) => {
    const high = Math.log2(hz / 2000);
    return swell[side](t) * (1.4 + 0.5 * high);
  });
  // Single drops near by: a tick, and in puddles a small bubble.
  s.times(150, (t) => {
    const loud = 0.09 * (0.1 + s.rare(5) * 2.4);
    s.ring(t, s.between(2600, 7200), 0.0016, loud);
    if (s.random() < 0.3) s.bubble(t + 0.004, s.between(900, 2600), loud * 0.9);
  });
  return s.take(-24);
}

/** Drops that fall on large leaves and drip from one to the next. */
function patter(): Take {
  const s = new Strip(9, 32000, 82);
  const swell = s.drift(0.1, 0.5);
  s.noise(
    [
      [500, -12],
      [1000, -5],
      [2000, 0],
      [4000, -1],
      [8000, -6],
    ],
    -8,
    2.5,
    (_, t) => swell(t) * 2,
  );
  s.times(210, (t) => {
    const loud = (0.06 + 0.5 * s.rare(5)) * db(swell(t) * 2);
    s.brush(t, s.between(500, 1700), 0.004, loud, 1.5);
    s.brush(t, s.between(2200, 5200), 0.0015, loud * 0.7, 1);
  });
  return s.soften(13).take(-27);
}

/** Rain that drums on awnings and on the metal of louvres and ducts. */
function drum(): Take {
  const s = new Strip(8, 24000, 83);
  s.noise(
    [
      [125, -12],
      [250, -4],
      [500, 0],
      [1000, -3],
      [2000, -7],
      [4000, -11],
      [8000, -16],
    ],
    -7,
    2,
  );
  s.times(170, (t) => {
    const loud = 0.05 + 0.42 * s.rare(4);
    s.ring(t, s.between(230, 520), 0.011, loud * 0.5);
    s.ring(t, s.between(900, 2100), 0.005, loud * 0.34);
    s.brush(t, 3400, 0.0015, loud * 0.4);
  });
  return s.soften(14).take(-28);
}

/** Water in a downpipe and out of its foot onto the pavement. */
function gutter(): Take {
  const s = new Strip(8, 24000, 84);
  const run = s.drift(0.5, 2.5);
  s.noise(
    [
      [250, -11],
      [500, -3],
      [1000, 0],
      [2000, -2],
      [4000, -7],
      [8000, -14],
    ],
    -7,
    2,
    (hz, t) => run(t) * 3 + (hz > 380 && hz < 620 ? 3 : 0),
  );
  s.times(130, (t) => {
    const loud = 0.16 * (0.15 + s.rare(3)) * db(run(t) * 3);
    s.bubble(t, 380 * 2 ** (s.random() * 2.4), loud);
  });
  return s.take(-27);
}

/** Thunder of a flash some kilometres away: a crack that rolls between the clouds. */
function thunder(k: number): Take {
  const s = new Strip(9.5, 8000, 90 + k);
  const claps = Array.from({ length: 7 }, (_, i) => ({
    at: 0.5 + i * s.between(0.28, 0.8) + (i > 3 ? 0.7 : 0),
    loud: (i ? s.between(0.25, 0.8) : 1) * 0.86 ** i,
    long: s.between(0.35, 0.9) * (1 + i * 0.16),
  }));
  s.noise(
    [
      [31, -4],
      [63, 0],
      [125, -1],
      [250, -6],
      [500, -13],
      [1000, -22],
      [2000, -33],
    ],
    0,
    2.4,
    (hz, t) => {
      let sum = 1e-4;
      for (const { at, loud, long } of claps) {
        const d = t - at;
        if (d < -0.05) continue;
        // High notes are gone first and never come from far.
        const last = long * (hz < 90 ? 1.5 : hz < 260 ? 1 : 0.45);
        sum += loud * Math.min((d + 0.05) / 0.07, 1) * Math.exp(-d / last);
      }
      return 20 * Math.log10(sum) - 46 * ease(7.6, 9.3, t);
    },
  );
  return { ...s.take(-24, true), peak: 0.6 };
}

/** Storm out of the desert: a deep roar round every corner. */
function storm(): Take {
  const s = new Strip(14, 12000, 86, 2);
  const pull = [s.drift(0.07, 0.6), s.drift(0.07, 0.6)];
  const howl = [s.drift(0.05, 0.25), s.drift(0.05, 0.25)];
  s.noise(
    [
      [50, -3],
      [100, 0],
      [200, -1],
      [400, -4],
      [800, -9],
      [1600, -15],
      [3200, -21],
    ],
    0,
    1.4,
    (hz, t, side) => {
      // Edges of roofs sing: a hump that wanders between 300 and 600 Hz.
      const at = 420 * 2 ** (howl[side](t) * 0.5);
      const hump = 7 * Math.exp(-((Math.log2(hz / at) / 0.22) ** 2));
      return pull[side](t) * 3.4 + hump * clamp(0.5 + pull[side](t), 0, 1.3);
    },
  );
  return s.take(-23);
}

/** Dust and grains that sweep over walls, glass and asphalt. */
function grit(): Take {
  const s = new Strip(8, 32000, 87, 2);
  const sweep = [s.drift(0.12, 0.9), s.drift(0.12, 0.9)];
  s.noise(
    [
      [1000, -24],
      [2000, -13],
      [4000, -4],
      [8000, 0],
      [12000, -2],
    ],
    0,
    2.2,
    (_, t, side) => sweep[side](t) * 6,
  );
  s.times(240, (t) =>
    s.ring(t, s.between(3500, 9000), 0.0009, 0.05 * s.rare(3)),
  );
  return s.take(-29);
}

export const works = {
  hammer,
  grinder,
  crane,
  beeper,
  arc,
  generator,
  net,
  rain,
  patter,
  drum,
  gutter,
  storm,
  grit,
  thunder0: () => thunder(0),
  thunder1: () => thunder(1),
  thunder2: () => thunder(2),
};
