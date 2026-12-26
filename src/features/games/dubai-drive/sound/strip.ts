// A strip of sound that is painted with noise, rings and strokes; what synth.ts and
// synth-works.ts make their sounds with.

export interface Take {
  rate: number;
  /** One channel for sounds with a place, two for what is all around. */
  channels: Float32Array<ArrayBuffer>[];
  /** Seconds until the loudest moment of a sound that is played once. */
  peak?: number;
}

/** Octave levels in decibels, as [middle frequency, level] from low to high. */
export type Colour = readonly (readonly [number, number])[];

export const TAU = Math.PI * 2;
export const db = (v: number) => 10 ** (v / 20);
export const clamp = (v: number, low: number, high: number) =>
  Math.min(Math.max(v, low), high);
/** From 0 to 1 while `v` goes from a to b, without corners. */
export const ease = (a: number, b: number, v: number) => {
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
export type Drift = (t: number) => number;

/**
 * A strip of sound that is painted with noise and rings. Whatever runs over the
 * end goes on at the start, so a loop has no seam.
 */
export class Strip {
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

  /**
   * Rounds off what stands more than so many decibels above the whole. The air and the
   * walls in between do that to a blow as well, and the rest may be louder for it.
   */
  soften(crest: number) {
    const top = effective(this.channels) * db(crest);
    for (const c of this.channels)
      for (let i = 0; i < c.length; i++) c[i] = top * Math.tanh(c[i] / top);
    return this;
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
