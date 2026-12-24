// Every sound of the city, made from noise and short rings when it is first
// needed: no recording, no download, no licence. Runs in the sound worker.
// Colours, wave periods and the unrest of each sound follow measurements of
// public recordings from Jumeirah Beach, Liwa, Sharjah and elsewhere, which are
// listed in SOUND.md.

import { CREAKS, WAVES } from "./names";

export interface Take {
  rate: number;
  /** One channel for sounds with a place, two for what is all around. */
  channels: Float32Array<ArrayBuffer>[];
  /** Seconds until the loudest moment of a sound that is played once. */
  peak?: number;
}

/** Octave levels in decibels, as [middle frequency, level] from low to high. */
type Colour = readonly (readonly [number, number])[];

const TAU = Math.PI * 2;
const db = (v: number) => 10 ** (v / 20);
const clamp = (v: number, low: number, high: number) =>
  Math.min(Math.max(v, low), high);
/** From 0 to 1 while `v` goes from a to b, without corners. */
const ease = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Turns spectra into sound. */
const N = 512;
const twiddle = Float64Array.from({ length: N }, (_, i) =>
  i % 2 ? Math.sin((TAU * (i - 1)) / 2 / N) : Math.cos((TAU * i) / 2 / N),
);
const flipped = Uint16Array.from({ length: N }, (_, i) => {
  let r = 0;
  for (let b = 1; b < N; b <<= 1) r = (r << 1) | (i & b ? 1 : 0);
  return r;
});
/** Fast Fourier transform of N complex numbers in place. */
function transform(re: Float64Array, im: Float64Array) {
  for (let i = 0; i < N; i++) {
    const j = flipped[i];
    if (j <= i) continue;
    [re[i], re[j]] = [re[j], re[i]];
    [im[i], im[j]] = [im[j], im[i]];
  }
  for (let half = 1; half < N; half *= 2) {
    const step = N / half / 2;
    for (let from = 0; from < N; from += half * 2)
      for (let k = 0; k < half; k++) {
        const c = twiddle[k * step * 2];
        const s = twiddle[k * step * 2 + 1];
        const a = from + k;
        const b = a + half;
        const x = re[b] * c - im[b] * s;
        const y = re[b] * s + im[b] * c;
        re[b] = re[a] - x;
        im[b] = im[a] - y;
        re[a] += x;
        im[a] += y;
      }
  }
}

const effective = (channels: Float32Array[]) => {
  let sum = 0;
  for (const c of channels) for (const v of c) sum += v * v;
  return Math.sqrt(sum / channels[0].length / channels.length);
};

/** Slow, smooth chance between -1 and 1 that repeats with the strip. */
type Drift = (t: number) => number;

/**
 * A strip of sound that is painted with noise and rings. Whatever runs over the
 * end goes on at the start, so a loop has no seam.
 */
class Strip {
  readonly size: number;
  readonly seconds: number;
  readonly rate: number;
  readonly channels: Float32Array<ArrayBuffer>[];
  private seed: number;
  constructor(seconds: number, rate: number, seed: number, sides = 1) {
    this.rate = rate;
    // Whole windows, so that the noise also closes without a seam.
    this.size = Math.round((seconds * rate) / N) * N;
    this.seconds = this.size / rate;
    this.channels = Array.from(
      { length: sides },
      () => new Float32Array(this.size),
    );
    this.seed = seed * 7919 + 17;
  }

  /** The same chance every time, so a sound is the same on every visit. */
  random = () => {
    this.seed = (this.seed + 0x6d2b79f5) | 0;
    let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  between = (low: number, high: number) => low + (high - low) * this.random();
  /** Mostly small, now and then large: from 0 to 1. */
  rare = (power = 3) => this.random() ** power;

  /** Around 0, seldom beyond 2 on either side. */
  bell = () =>
    (this.random() + this.random() + this.random() + this.random() - 2) * 1.73;

  /** Unrest between two rates per second. */
  drift(slow: number, fast: number): Drift {
    const parts = Array.from({ length: 6 }, (_, i) => {
      const rate = slow * (fast / slow) ** ((i + this.random()) / 6);
      const turns = Math.max(Math.round(rate * this.seconds), 1);
      return [(TAU * turns) / this.seconds, this.random() * TAU];
    });
    return (t) =>
      parts.reduce((sum, [w, p]) => sum + Math.sin(w * t + p), 0) / 3.2;
  }

  /** Times at which something happens about `rate` times a second. */
  times(rate: number, put: (t: number) => void, tidy = 0) {
    const n = Math.round(this.seconds * rate);
    for (let i = 0; i < n; i++)
      put(
        tidy
          ? ((i + (this.random() - 0.5) * (1 - tidy)) * this.seconds) / n
          : this.random() * this.seconds,
      );
  }

  /**
   * Noise of a colour, which may change as time passes: `level` gives decibels
   * to add at a frequency and a moment. With a gain of 0 its effective value is
   * 0.1, against which the rings are weighed. `rough` decibels of chance from
   * moment to moment and band to band keep it from hissing like a radio.
   */
  noise(
    colour: Colour,
    gain: number,
    rough: number,
    level: (hz: number, t: number, side: number) => number = () => 0,
  ) {
    const { rate, size } = this;
    // Levels are worked out for a few bands and carried over to all others.
    const bands: { hz: number; at: number; base: number }[] = [];
    const [low, high] = [colour[0][0] / 2, rate / 2];
    for (let hz = low; hz < high * 1.2; hz *= 2 ** 0.5) {
      const k = colour.findIndex(([c]) => c >= hz);
      let v: number;
      if (k < 0) v = colour[colour.length - 1][1] - 6;
      else if (k === 0) v = colour[0][1] - 9 * Math.log2(colour[0][0] / hz);
      else {
        const [[a, x], [b, y]] = [colour[k - 1], colour[k]];
        v = x + ((y - x) * Math.log(hz / a)) / Math.log(b / a);
      }
      // An octave twice as high holds twice as many frequencies.
      bands.push({ hz, at: (hz / rate) * N, base: v - 10 * Math.log10(hz) });
    }
    const half = N / 2;
    const place = new Float32Array(half + 1);
    for (let i = 1, b = 0; i <= half; i++) {
      while (b < bands.length - 2 && bands[b + 1].at < i) b++;
      const { at } = bands[b];
      place[i] = clamp(
        b + Math.log(i / at) / Math.log(bands[b + 1].at / at),
        0,
        bands.length - 1.001,
      );
    }
    const re = new Float64Array(N);
    const im = new Float64Array(N);
    const loud = new Float32Array(bands.length + 1);
    const painted = this.channels.map(() => new Float32Array(size));
    for (const [side, out] of painted.entries())
      for (let at = 0; at < size; at += half) {
        const t = at / rate;
        bands.forEach(({ hz, base }, b) => {
          loud[b] = db(base + level(hz, t, side) + rough * this.bell());
        });
        re.fill(0);
        im.fill(0);
        for (let i = 1; i < half; i++) {
          const b = Math.floor(place[i]);
          const f = place[i] - b;
          const v = loud[b] + (loud[b + 1] - loud[b]) * f;
          re[i] = (this.random() * 2 - 1) * v;
          im[i] = (this.random() * 2 - 1) * v;
        }
        transform(re, im);
        const from = at - half + size;
        for (let i = 0; i < N; i++)
          out[(from + i) % size] += re[i] * Math.sin((Math.PI * (i + 0.5)) / N);
      }
    const scale = (0.1 * db(gain)) / effective(painted);
    painted.forEach((from, side) => {
      const to = this.channels[side];
      for (let i = 0; i < size; i++) to[i] += from[i] * scale;
    });
  }

  /** A ring that dies away, rising or falling by a share of its pitch. */
  ring(
    t: number,
    hz: number,
    /** Seconds until a third is left. */
    decay: number,
    gain: number,
    rise = 0,
    soft = 0.0004,
  ) {
    const { rate, size } = this;
    if (hz > rate * 0.46) return;
    const out =
      this.channels[
        this.channels.length > 1 ? Math.floor(this.random() * 2) : 0
      ];
    const from = Math.round(t * rate);
    const n = Math.min(Math.ceil(decay * rate * 6), size);
    const fade = Math.exp(-1 / (decay * rate));
    const begin = Math.max(soft * rate, 1);
    let loud = gain;
    let phase = this.random() < 0.5 ? 0 : Math.PI;
    let step = (TAU * hz) / rate;
    const bend = 1 + rise / (decay * rate);
    for (let i = 0; i < n; i++) {
      const at = (from + i) % size;
      out[at] += Math.sin(phase) * loud * (i < begin ? i / begin : 1);
      phase += step;
      if (rise) step = Math.min(step * bend, 2.9);
      loud *= fade;
    }
  }

  /** A bubble closing in water: round, with a rising pitch. */
  bubble(t: number, hz: number, gain: number) {
    this.ring(t, hz, 0.013 * (700 / hz) ** 0.9 + 0.0006, gain, 0.12, 0.0008);
  }

  /** A short dry stroke, as of leaf on leaf: noise around a pitch. */
  brush(t: number, hz: number, long: number, gain: number, narrow = 1.2) {
    const { rate, size } = this;
    if (hz > rate * 0.44) return;
    const out = this.channels[0];
    const from = Math.round(t * rate);
    const n = Math.min(Math.ceil(long * rate * 5), size);
    const begin = Math.max(long * rate * 0.35, 2);
    const fade = Math.exp(-1 / (long * rate));
    // A resonance of two poles, fed with chance.
    const w = (TAU * hz) / rate;
    const r = 1 - Math.min(w / narrow / 2, 0.6);
    const c = 2 * r * Math.cos(w);
    const q = r * r;
    let loud = gain * (1 - q) * 1.9;
    let [a, b] = [0, 0];
    for (let i = 0; i < n; i++) {
      const v =
        (this.random() * 2 - 1) * (i < begin ? i / begin : 1) * loud +
        c * a -
        q * b;
      out[(from + i) % size] += v - b;
      b = a;
      a = v;
      if (i > begin) loud *= fade;
    }
  }

  /** Brings the whole strip to a loudness and hands it over. */
  take(level: number, smoothEnds = false): Take {
    if (smoothEnds)
      for (const c of this.channels) {
        const n = Math.round(this.rate * 0.05);
        for (let i = 0; i < n; i++) {
          const v = ease(0, n, i);
          c[i] *= v;
          c[this.size - 1 - i] *= v;
        }
      }
    let peak = 0;
    for (const c of this.channels)
      for (const v of c) peak = Math.max(peak, Math.abs(v));
    // Rare peaks may not reach full scale, however quiet the rest is.
    const gain = Math.min(db(level) / effective(this.channels), 0.97 / peak);
    for (const c of this.channels)
      for (let i = 0; i < c.length; i++) c[i] *= gain;
    return { rate: this.rate, channels: this.channels };
  }
}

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
