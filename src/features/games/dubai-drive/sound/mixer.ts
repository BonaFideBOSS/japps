// Plays what hearing.ts picks: a few voices that turn with the listener's head,
// beds that are all around, and one echo for covered places. Works in any audio
// context, so that tests and previews can render it without a loudspeaker.
import {
  type Air,
  brightness,
  choose,
  type Ear,
  type Kind,
  natures,
  noiseAt,
  PARTS,
  type Surroundings,
  shooting,
  type Voice,
  waveAfter,
  waveOf,
} from "./hearing";
import { CREAKS, WAVES } from "./names";
import { Reading } from "./reading";
import type { Sound } from "./synth";

export interface Clip {
  buffer: AudioBuffer;
  peak: number;
}

/** Costly to make, so it goes from one voice to the next. */
interface Chain {
  panner: PannerNode;
  filter: BiquadFilterNode;
  gain: GainNode;
  /** Whether it is heard through the walls of a tunnel. */
  inside: boolean;
}

interface Playing extends Voice, Chain {
  /** What goes on and on; waves and the like have none. */
  loop: Reading | null;
  /** Waves and the like that are playing or on the calendar. */
  singles: Set<AudioBufferSourceNode>;
  /** Noise of the city at a beach, which sets the pace of its waves. */
  noise: number[] | null;
  /** Number of the last wave, or the time of the next creak. */
  last: number;
  /** When it may be taken down. */
  ends: number;
}

type BedName = "wind" | "hum" | "draught" | "rain" | "storm" | "grit";
interface Bed {
  gain: GainNode;
  filter: BiquadFilterNode;
  reading: Reading;
}

const db = (v: number) => 10 ** (v / 20);
/** Sounds that are not one loop but come one at a time. */
const single = (kind: Kind) => kind === "breaker" || kind === "pontoon";
/** Machines that hold a tone. */
const STEADY: ReadonlySet<Kind> = new Set<Kind>([
  "roof",
  "louvre",
  "transformer",
  "cooling",
  "escalator",
  "shaft",
  "crane",
  "beeper",
  "generator",
]);
/** Steps of one look around: the places, the air, and the choice. */
export const STEPS = PARTS + 2;
/** Seconds that waves are put on the calendar ahead. */
const AHEAD = 1.6;
/** Everything together, before the player's own volume. */
const LEVEL = db(6);

/** A room only accepts sound at the pace of the device, unlike all others. */
function atRateOf(context: BaseAudioContext, buffer: AudioBuffer) {
  const { sampleRate: from, numberOfChannels: sides, length } = buffer;
  const to = context.sampleRate;
  if (from === to) return buffer;
  const size = Math.floor((length * to) / from);
  const out = context.createBuffer(sides, size, to);
  for (let side = 0; side < sides; side++) {
    const read = buffer.getChannelData(side);
    const write = out.getChannelData(side);
    for (let i = 0; i < size; i++) {
      const at = (i * from) / to;
      const k = Math.floor(at);
      write[i] = read[k] + ((read[k + 1] ?? 0) - read[k]) * (at - k);
    }
  }
  return out;
}

export interface Options {
  /** Full spatial hearing costs more, so phones pan between two sides. */
  spatial: boolean;
  /** Most voices with a place. */
  most: number;
  /** The noise that also shapes the waves one sees, see shaders.ts. */
  noise: () => ArrayLike<number> | null;
  gustAt: (x: number, z: number) => number;
  random?: () => number;
}

export class Mixer {
  readonly output: GainNode;
  private near: GainNode;
  /** What comes from outside is muffled in a tunnel. */
  private outside: BiquadFilterNode;
  private echo: { send: GainNode; room: ConvolverNode } | null = null;
  private playing = new Map<number, Playing>();
  private leaving = new Set<Playing>();
  private spare: Chain[] = [];
  private beds = new Map<BedName, Bed>();
  private clock = -1;
  private seen = { ear: 0, now: 0, pace: 1 };
  private shot = false;
  private heard: Voice[] = [];
  private random: () => number;

  private context: BaseAudioContext;
  private around: Surroundings;
  /** Gives a sound, or null for as long as it is still being made. */
  private clip: (sound: Sound) => Clip | null;
  private options: Options;

  constructor(
    context: BaseAudioContext,
    around: Surroundings,
    clip: (sound: Sound) => Clip | null,
    options: Options,
  ) {
    this.context = context;
    this.around = around;
    this.clip = clip;
    this.options = options;
    this.random = options.random ?? Math.random;
    this.output = context.createGain();
    this.output.gain.value = LEVEL;
    this.near = context.createGain();
    this.near.connect(this.output);
    this.outside = context.createBiquadFilter();
    this.outside.type = "lowpass";
    this.outside.frequency.value = 20000;
    this.outside.connect(this.near);
  }

  /** Voices that sound right now, for tests and measurements. */
  get voices(): readonly Voice[] {
    return [...this.playing.values()];
  }
  get count() {
    return this.playing.size + this.leaving.size + this.beds.size;
  }

  /** Looks around anew; called a few times a second. */
  plan(ear: Ear) {
    for (let step = 0; step < STEPS; step++) this.step(step, ear);
  }

  /** Thunder some seconds after a flash, from where it stood and far off. */
  thunder(away: number, side: number) {
    const clip = this.clip(`thunder${Math.floor(this.random() * 3)}` as Sound);
    if (!clip) return;
    const { context } = this;
    const source = context.createBufferSource();
    source.buffer = clip.buffer;
    // From further off it is deeper and longer, and only its low notes arrive.
    source.playbackRate.value = 1.12 - 0.045 * away;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = Math.max(1300 / away, 220);
    const gain = context.createGain();
    gain.gain.value = db(2 - 2.1 * away);
    const pan = context.createStereoPanner();
    pan.pan.value = side * 0.6;
    source.connect(filter).connect(gain).connect(pan).connect(this.outside);
    source.start(context.currentTime + away * 2.9);
    source.onended = () => {
      pan.disconnect();
      gain.disconnect();
      filter.disconnect();
    };
  }

  /** One of the STEPS of a look around, so that none takes long. */
  step(step: number, ear: Ear) {
    const { gustAt, most } = this.options;
    const now = this.context.currentTime;
    if (step === 0) this.heard = [];
    if (step < PARTS) {
      this.around.collect(step, ear, gustAt, this.heard);
      return;
    }
    if (step === PARTS) {
      this.keepTime(ear, now);
      this.settleAir(this.around.air(ear, gustAt(ear.x, ear.z)), now);
      return;
    }
    const chosen = choose(this.heard, most, new Set(this.playing.keys()));
    const wanted = new Set<number>();
    // The rest follows with the next look.
    let begun = 0;
    for (const voice of chosen) {
      wanted.add(voice.key);
      const old = this.playing.get(voice.key);
      if (old) Object.assign(old, voice);
      else if (begun < 2 && this.begin(voice)) begun++;
    }
    for (const [key, voice] of this.playing) {
      if (wanted.has(key)) {
        this.settle(voice, ear, now);
        continue;
      }
      this.playing.delete(key);
      voice.gain.gain.setTargetAtTime(0, now, 0.8);
      voice.ends = now + 4;
      this.leaving.add(voice);
    }
    // In a fast flight the first to leave go more quickly.
    let spare = this.leaving.size - this.options.most;
    for (const voice of this.leaving)
      if (spare-- > 0 && voice.ends > now + 0.6) {
        voice.gain.gain.setTargetAtTime(0, now, 0.1);
        voice.ends = now + 0.6;
      } else if (now > voice.ends) {
        this.leaving.delete(voice);
        this.end(voice);
      }
    this.schedule(now);
    this.turn(ear);
  }

  /** Follows the listener's head; cheap enough for every frame. */
  turn(ear: Ear) {
    const h = (ear.heading * Math.PI) / 180;
    const p = (ear.pitch * Math.PI) / 180;
    const [sh, ch, sp, cp] = [
      Math.sin(h),
      Math.cos(h),
      Math.sin(p),
      Math.cos(p),
    ];
    const place = (v: Playing) => {
      const right = v.dx * ch + v.dz * sh;
      const ahead = v.dx * sh - v.dz * ch;
      // What is close is wide: it never sits in one ear alone.
      const wide = Math.max(7 - v.far, 0) * 0.5;
      const { positionX, positionY, positionZ } = v.panner;
      positionX.value = right;
      positionY.value = v.dy * cp - ahead * sp;
      positionZ.value = -(ahead * cp + v.dy * sp) - wide;
    };
    for (const v of this.playing.values()) place(v);
    for (const v of this.leaving) place(v);
  }

  /** The clock of the picture, or one of its own if that runs too slowly. */
  private keepTime(ear: Ear, now: number) {
    const { seen } = this;
    const passed = now - seen.now;
    if (this.clock < 0 || passed > 2) this.jump(ear.time);
    else if (passed > 0) {
      const pace = (ear.time - seen.ear) / passed;
      seen.pace += (Math.min(Math.max(pace, 0), 2) - seen.pace) * 0.1;
      this.clock += passed;
      const off = ear.time - this.clock;
      if (seen.pace > 0.75 && Math.abs(off) > 1.5) this.jump(ear.time);
      else if (seen.pace > 0.75) this.clock += off * 0.25;
    }
    seen.ear = ear.time;
    seen.now = now;
  }

  /** Sets the clock anew; waves are counted from there. */
  private jump(time: number) {
    this.clock = time;
    for (const v of this.playing.values())
      if (v.kind === "breaker") v.last = -1;
  }

  private begin(voice: Voice): boolean {
    const { context } = this;
    const { sound } = natures[voice.kind];
    const clip = this.clip(sound);
    if (!clip) return false;
    const chain = this.chain(voice.kind === "shaft");
    const loop = single(voice.kind)
      ? null
      : new Reading(context, {
          buffer: clip.buffer,
          to: chain.filter,
          random: this.random,
          steady: STEADY.has(voice.kind),
          rate: voice.rate,
        });
    const data = voice.kind === "breaker" ? this.options.noise() : null;
    this.playing.set(voice.key, {
      ...voice,
      ...chain,
      loop,
      singles: new Set(),
      noise: data && noiseAt(data, voice.x, voice.z),
      last: -1,
      ends: 0,
    });
    return true;
  }

  /** Filter, volume and direction of one voice; fans of a tunnel are in it. */
  private chain(inside: boolean): Chain {
    const { context, spare } = this;
    const used = spare.findIndex((c) => c.inside === inside);
    if (used >= 0) return spare.splice(used, 1)[0];
    const panner = context.createPanner();
    panner.panningModel = this.options.spatial ? "HRTF" : "equalpower";
    // Distance is worked out in hearing.ts.
    panner.rolloffFactor = 0;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.3;
    filter.frequency.value = 2000;
    const gain = context.createGain();
    gain.gain.value = 0;
    filter.connect(gain).connect(panner);
    panner.connect(inside ? this.near : this.outside);
    return { panner, filter, gain, inside };
  }

  private settle(v: Playing, ear: Ear, now: number) {
    v.gain.gain.setTargetAtTime(db(v.loud), now, 0.4);
    // Behind the head sounds are a little duller.
    const h = (ear.heading * Math.PI) / 180;
    const ahead = (v.dx * Math.sin(h) - v.dz * Math.cos(h)) / v.far;
    const dull = 1 - Math.max(-ahead, 0) * 0.35;
    v.filter.frequency.setTargetAtTime(
      brightness(v.far, ear.night) * dull,
      now,
      0.25,
    );
    v.loop?.keep(v.rate);
  }

  private end({ loop, singles, ...chain }: Playing) {
    loop?.stop();
    for (const source of singles) source.stop();
    const { panner, filter, gain, inside } = chain;
    const { currentTime } = this.context;
    gain.gain.cancelScheduledValues(currentTime);
    gain.gain.setValueAtTime(0, currentTime);
    this.spare.push({ panner, filter, gain, inside });
  }

  /** Plays a sound once through a voice. */
  private once(sound: Sound, v: Playing, at: number, gain: number, rate = 1) {
    const clip = this.clip(sound);
    if (!clip) return;
    const start = at - clip.peak / rate;
    const now = this.context.currentTime;
    const late = Math.max(now - start, 0);
    if (late * rate > clip.buffer.duration * 0.6) return;
    const source = this.context.createBufferSource();
    source.buffer = clip.buffer;
    source.playbackRate.value = rate;
    const level = this.context.createGain();
    // A sound that begins in the middle still begins softly.
    level.gain.setValueAtTime(late ? 0 : gain, Math.max(start, now));
    if (late) level.gain.linearRampToValueAtTime(gain, now + 0.3);
    source.connect(level).connect(v.filter);
    source.start(Math.max(start, now), late * rate);
    v.singles.add(source);
    source.onended = () => {
      v.singles.delete(source);
      level.disconnect();
    };
  }

  private schedule(now: number) {
    const shooting_ = shooting(this.clock);
    const { random } = this;
    for (const v of this.playing.values()) {
      if (v.kind === "breaker" && v.noise) {
        const next = Math.max(v.last + 1, waveAfter(this.clock, v.noise));
        const wave = waveOf(next, v.noise);
        if (wave.time - this.clock > AHEAD) continue;
        v.last = next;
        const which = () => `wave${Math.floor(random() * WAVES)}` as Sound;
        const rate = 1.16 - 0.24 * wave.size + random() * 0.08;
        const begins = now + wave.time - this.clock;
        this.once(which(), v, begins, 0.25 + 0.75 * wave.size, rate);
        // From close by one also hears later ones fall over further out.
        const later = waveOf(next + 2, v.noise);
        const out = now + later.breaks - this.clock;
        if (v.far < 70 && out > now)
          this.once(which(), v, out, 0.4 * later.size, rate * 0.8);
      } else if (v.kind === "pontoon" && now > v.last) {
        if (v.last > 0) {
          const which = `creak${Math.floor(random() * CREAKS)}` as Sound;
          this.once(
            which,
            v,
            now + 0.1,
            0.4 + 0.6 * random(),
            0.8 + 0.4 * random(),
          );
        }
        v.last = now + 2 + random() * 9;
      } else if (v.kind === "jets" && shooting_ && !this.shot && v.rate > 0.9)
        this.once("shot", v, now + 0.25, 0.8, 0.95 + 0.1 * random());
    }
    this.shot = shooting_;
  }

  private settleAir(air: Air, now: number) {
    this.bed("wind", "wind", air.wind, now, air.bright);
    this.bed("hum", "hum", air.hum, now, 2500);
    this.bed("rain", "rain", air.rain, now, 14000);
    this.bed("storm", "storm", air.storm, now, 6000);
    this.bed("grit", "grit", air.grit, now, 14000);
    this.bed(
      "draught",
      "draught",
      air.inside > 0.02 ? -13 + 20 * Math.log10(air.inside) : -90,
      now,
      1800,
    );
    this.outside.frequency.setTargetAtTime(
      20000 * (900 / 20000) ** air.inside,
      now,
      0.3,
    );
    if (air.echo > 0.03 && !this.echo) {
      const clip = this.clip("echo");
      if (!clip) return;
      const send = this.context.createGain();
      send.gain.value = 0;
      const room = this.context.createConvolver();
      room.buffer = atRateOf(this.context, clip.buffer);
      this.near.connect(send).connect(room).connect(this.output);
      this.echo = { send, room };
    }
    if (!this.echo) return;
    const { send, room } = this.echo;
    send.gain.setTargetAtTime(air.echo * 0.9, now, 0.3);
    if (air.echo < 0.001 && send.gain.value < 0.002) {
      this.near.disconnect(send);
      send.disconnect();
      room.disconnect();
      this.echo = null;
    }
  }

  /** A sound from all around, taken away once nobody hears it. */
  private bed(
    name: BedName,
    sound: Sound,
    loud: number,
    now: number,
    bright: number,
  ) {
    let bed = this.beds.get(name);
    if (!bed) {
      if (loud < -52) return;
      const clip = this.clip(sound);
      if (!clip) return;
      const filter = this.context.createBiquadFilter();
      filter.type = "lowpass";
      filter.Q.value = 0.2;
      filter.frequency.value = bright;
      const gain = this.context.createGain();
      gain.gain.value = 0;
      filter.connect(gain).connect(this.near);
      const reading = new Reading(this.context, {
        buffer: clip.buffer,
        to: filter,
        random: this.random,
      });
      bed = { gain, filter, reading };
      this.beds.set(name, bed);
    }
    bed.reading.keep();
    bed.gain.gain.setTargetAtTime(loud < -55 ? 0 : db(loud), now, 0.5);
    bed.filter.frequency.setTargetAtTime(bright, now, 0.4);
    if (loud < -58 && bed.gain.gain.value < 0.0008) {
      bed.reading.stop();
      bed.filter.disconnect();
      bed.gain.disconnect();
      this.beds.delete(name);
    }
  }

  dispose() {
    for (const v of [...this.playing.values(), ...this.leaving]) this.end(v);
    this.playing.clear();
    this.leaving.clear();
    for (const { panner, filter, gain } of this.spare) {
      filter.disconnect();
      gain.disconnect();
      panner.disconnect();
    }
    this.spare.length = 0;
    for (const { reading, filter, gain } of this.beds.values()) {
      reading.stop();
      filter.disconnect();
      gain.disconnect();
    }
    this.beds.clear();
    this.echo?.send.disconnect();
    this.echo?.room.disconnect();
    this.outside.disconnect();
    this.near.disconnect();
    this.output.disconnect();
  }
}
