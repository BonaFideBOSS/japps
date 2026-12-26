// Reads a strip of sound from ever new places. A loop of ten seconds is found out
// within a minute: the same drops, the same gust once more. Here another place in the
// strip takes over every few seconds and the two run into each other for a moment, so
// that nothing comes round at a beat. Sounds with a steady tone are the exception, as
// two places in them would beat against each other: they run round, and are long.

/** Seconds in which one place in the strip gives way to the next. */
const CROSS = 1.2;
/** Two noises that cross like this stay as loud together as each one alone. */
const RISE = Float32Array.from({ length: 33 }, (_, i) =>
  Math.sin((i / 32) * (Math.PI / 2)),
);
const FALL = RISE.slice().reverse();

interface Part {
  source: AudioBufferSourceNode;
  gain: GainNode;
  /** Place in the strip where it began, and when that was. */
  from: number;
  since: number;
}

export interface Reader {
  buffer: AudioBuffer;
  /** Where the sound goes. */
  to: AudioNode;
  random: () => number;
  /** Whether it has a steady tone and simply runs round. */
  steady?: boolean;
  rate?: number;
}

export class Reading {
  private parts: Part[] = [];
  private next = Number.POSITIVE_INFINITY;
  private context: BaseAudioContext;
  private how: Reader;

  constructor(context: BaseAudioContext, how: Reader) {
    this.context = context;
    this.how = how;
    this.begin(how.rate ?? 1);
  }

  /** Follows the rate, and goes over to another place when it is time. */
  keep(rate = 1) {
    const now = this.context.currentTime;
    for (const { source } of this.parts)
      source.playbackRate.setTargetAtTime(rate, now, 0.5);
    if (now >= this.next) this.begin(rate);
  }

  stop() {
    for (const { source, gain } of this.parts) {
      source.stop();
      source.disconnect();
      gain.disconnect();
    }
    this.parts.length = 0;
  }

  private begin(rate: number) {
    const { context, how } = this;
    const { buffer, random } = how;
    const now = context.currentTime;
    const long = buffer.duration;
    const old = this.parts.at(-1);
    // Well away from where it is now, or the two would ring like a pipe.
    const from = old
      ? (old.from + (now - old.since) * rate + long * (0.3 + 0.4 * random())) %
        long
      : random() * long;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.playbackRate.value = rate;
    const gain = context.createGain();
    source.connect(gain).connect(how.to);
    source.start(now, from);
    this.parts.push({ source, gain, from, since: now });
    if (!how.steady)
      this.next = now + Math.max(long * (0.5 + 0.35 * random()), CROSS * 2.5);
    if (!old) return;
    gain.gain.setValueCurveAtTime(RISE, now, CROSS);
    old.gain.gain.setValueCurveAtTime(FALL, now, CROSS);
    old.source.stop(now + CROSS + 0.05);
    old.source.onended = () => {
      old.gain.disconnect();
      this.parts = this.parts.filter((p) => p !== old);
    };
  }
}
