// Lets the city be heard: starts and stops with the page, asks the sound worker
// for what is needed next and tells the mixer where the listener is. Loaded only
// once the player has clicked or pressed a key with the sound turned on.
import { stamped } from "../format";
import { BLOCK, type MapIndex, TILE } from "../grid";
import { heard } from "../living/heard";
import type { Pose } from "../places";
import { shared } from "../shaders";
import { gustAt } from "../wind";
import { type Ear, readExtras, Surroundings } from "./hearing";
import { type Clip, Mixer, STEPS } from "./mixer";
import { CREAKS, type TileSounds, WAVES } from "./names";
import type { Sound, Take } from "./synth";
import { gainOf } from "./volume";
import type { Answer, Order } from "./worker";

/** What the sound has to know about the city, see world.ts. */
export interface City {
  controls: { pose: Pose };
  camera: { position: { y: number } };
  /** Seconds on the clock that wind, waves and fountains keep. */
  clock: number;
  /** 1 at night. */
  dark: number;
  /** Whether the picture is on the screen at all. */
  showing: boolean;
  terrain(x: number, z: number): number | null;
  /** Strength of dunes, below 0 for rock. */
  dunes(x: number, z: number): number;
  /** Strength of the rain, light of a flash and strength of a dust storm, 0 to 1. */
  raining?: number;
  flash?: number;
  dusty?: number;
}

type Job = Order extends infer O
  ? O extends Order
    ? Omit<O, "id">
    : never
  : never;

/** Seconds between two looks around. */
const PLAN = 0.15;
/** Seconds of fading in and out as a whole. */
const FADE = 0.12;

export class Ambience {
  /** The city that is seen now; a change of quality may bring a new one. */
  city: City | null = null;
  private around: Surroundings;
  private mixer: Mixer;
  private master: GainNode;
  private worker: Worker | null = null;
  private clips = new Map<Sound, Clip | "asked">();
  private asked = new Set<string>();
  private queue: { job: Job; done: (result: Answer["result"]) => void }[] = [];
  private waiting: ((result: Answer["result"]) => void) | null = null;
  private tiles: Set<string>;
  private mixed: Set<string>;
  private share = 0;
  private on = false;
  private frame = 0;
  private timer = 0;
  private lastPlan = -1e9;
  private before: { x: number; z: number; now: number } | null = null;
  private speed = 0;
  private stop = new AbortController();

  private context: AudioContext;
  private index: MapIndex;

  /** Phones get fewer voices and simple panning. */
  constructor(context: AudioContext, index: MapIndex, phone: boolean) {
    this.context = context;
    this.index = index;
    this.around = new Surroundings(index);
    this.tiles = new Set(index.tiles.map(([i, j]) => `${i}_${j}`));
    this.mixed = new Set(
      index.blocks.flatMap(([i, j, kind]) =>
        kind === "mixed" ? [`${i}_${j}`] : [],
      ),
    );
    this.master = context.createGain();
    this.master.gain.value = 0;
    this.master.connect(context.destination);
    this.mixer = new Mixer(context, this.around, (sound) => this.clip(sound), {
      spatial: !phone,
      most: phone ? 5 : 8,
      noise: () => {
        const image = shared.uNoise.value?.image as
          | { data: Uint8Array }
          | undefined;
        return image?.data ?? null;
      },
      gustAt,
    });
    this.mixer.output.connect(this.master);
    const { signal } = this.stop;
    document.addEventListener("visibilitychange", this.settle, { signal });
    void this.loadExtras(signal);
  }

  /** From 0, which stops all work, to 1. */
  setVolume(share: number) {
    this.share = share;
    if (this.on) this.fade(gainOf(share));
    this.settle();
  }

  /** Voices that sound now, for measurements. */
  get voices() {
    return this.on ? this.mixer.voices : [];
  }

  private fade(gain: number) {
    const { currentTime } = this.context;
    this.master.gain.cancelScheduledValues(currentTime);
    this.master.gain.setTargetAtTime(gain, currentTime, FADE);
  }

  /** Runs or rests, as the player, the page and the picture ask for. */
  private settle = () => {
    if (this.stop.signal.aborted) return;
    window.clearTimeout(this.timer);
    const willing = this.share > 0 && !document.hidden;
    const wanted = willing && this.city?.showing === true;
    if (wanted && !this.on) {
      this.on = true;
      // These two are heard wherever the city is entered.
      this.clip("wind");
      this.clip("hum");
      void this.context.resume().catch(() => undefined);
      this.fade(gainOf(this.share));
      this.lastPlan = -1e9;
      this.step = STEPS;
      this.before = null;
      this.frame = requestAnimationFrame(this.run);
    } else if (!wanted && this.on) {
      this.on = false;
      cancelAnimationFrame(this.frame);
      this.fade(0);
      this.timer = window.setTimeout(() => {
        if (!this.on) void this.context.suspend().catch(() => undefined);
        this.settle();
      }, FADE * 6000);
    } else if (willing && !this.on)
      // The picture may scroll back into view.
      this.timer = window.setTimeout(this.settle, 400);
  };

  private run = (time: number) => {
    if (!this.on) return;
    this.frame = requestAnimationFrame(this.run);
    const { city, context } = this;
    if (!city?.showing) {
      this.settle();
      return;
    }
    const now = context.currentTime;
    this.strike(city);
    if (this.step === STEPS && Math.abs(now - this.lastPlan) >= PLAN) {
      this.lastPlan = now;
      this.step = 0;
      this.fetch(this.listen(city, now));
    }
    // A step per frame; slow pictures take several, to keep up with the wind.
    const late = Math.min(Math.ceil((time - this.lastFrame) / 34), STEPS);
    this.lastFrame = time;
    for (let k = 0; k < late && this.step < STEPS; k++)
      this.mixer.step(this.step++, this.ear);
    const { heading, pitch } = city.controls.pose;
    if (heading === this.ear.heading && pitch === this.ear.pitch) return;
    // Ears do not notice 40 steps a second.
    if (time - this.lastTurn < 24) return;
    this.lastTurn = time;
    this.ear.heading = heading;
    this.ear.pitch = pitch;
    this.mixer.turn(this.ear);
  };
  /** Where one is in the present look around. */
  private step = STEPS;
  private lastFrame = 0;
  private lastTurn = 0;
  private ear: Ear = {
    x: 0,
    z: 0,
    y: 0,
    heading: 0,
    pitch: 0,
    night: 0,
    time: 0,
    ground: null,
    dunes: 0,
    speed: 0,
    rain: 0,
    dust: 0,
  };
  private lit = false;

  /** Every flash is followed by its thunder, two to six kilometres away. */
  private strike(city: City) {
    const lit = (city.flash ?? 0) > 0.12;
    if (lit && !this.lit)
      this.mixer.thunder(2 + 4 * Math.random(), Math.random() * 2 - 1);
    this.lit = lit;
    // Ready before the first flash is seen.
    if (city.raining)
      for (const k of [0, 1, 2]) this.clip(`thunder${k}` as Sound);
  }

  private listen(city: City, now: number): Ear {
    const { pose } = city.controls;
    const { x, z, heading, pitch } = pose;
    const ground = city.terrain(x, z);
    if (this.before) {
      const time = Math.max(now - this.before.now, 0.05);
      const fast = Math.hypot(x - this.before.x, z - this.before.z) / time;
      // A jump across town is not a speed.
      if (fast < 12000) this.speed += (fast - this.speed) * 0.4;
    }
    this.before = { x, z, now };
    const y = ground === null ? pose.altitude : city.camera.position.y - ground;
    const dunes = Math.max(city.dunes(x, z), 0);
    return Object.assign(this.ear, {
      x,
      z,
      y,
      heading,
      pitch,
      night: city.dark,
      time: city.clock,
      ground,
      dunes,
      speed: this.speed,
      rain: city.raining ?? 0,
      dust: city.dusty ?? 0,
    });
  }

  // ----- what the worker brings -----

  private clip(sound: Sound): Clip | null {
    const known = this.clips.get(sound);
    if (known) return known === "asked" ? null : known;
    // Of waves and creaks there are several, which take turns.
    const family = sound.startsWith("wave")
      ? Array.from({ length: WAVES }, (_, i) => `wave${i}` as Sound)
      : sound.startsWith("creak")
        ? Array.from({ length: CREAKS }, (_, i) => `creak${i}` as Sound)
        : [sound];
    for (const one of family) {
      this.clips.set(one, "asked");
      this.ask({ type: "make", sound: one }, (result) => {
        const take = result as Take | null;
        if (!take) return;
        const { channels, rate, peak = 0 } = take;
        const buffer = this.context.createBuffer(
          channels.length,
          channels[0].length,
          rate,
        );
        channels.forEach((c, i) => {
          buffer.copyToChannel(c, i);
        });
        this.clips.set(one, { buffer, peak });
      });
    }
    return null;
  }

  /** One thing at a time, sounds before places, and those in order. */
  private ask(job: Job, done: (result: Answer["result"]) => void) {
    const { queue } = this;
    const at = queue.findIndex((q) => q.job.type !== "make");
    if (job.type === "make" && at >= 0) queue.splice(at, 0, { job, done });
    else queue.push({ job, done });
    this.next();
  }
  private next() {
    if (this.waiting || this.stop.signal.aborted) return;
    const turn = this.queue.shift();
    if (!turn) return;
    if (!this.worker) {
      this.worker = new Worker(new URL("./worker.ts", import.meta.url), {
        type: "module",
      });
      this.worker.onmessage = ({ data }: MessageEvent<Answer>) =>
        this.answer(data.result);
      this.worker.onerror = () => this.answer(null);
    }
    this.waiting = turn.done;
    this.worker.postMessage({ ...turn.job, id: 0 } satisfies Order);
  }
  private answer(result: Answer["result"]) {
    const done = this.waiting;
    this.waiting = null;
    done?.(result);
    this.next();
  }

  /** Looks for tiles and shores that will be heard soon; forgets old ones. */
  private fetch({ x, y, z, speed }: Ear) {
    const { x0, z0 } = this.index;
    const base = `${location.origin}/dubai`;
    const { tiles, shores } = this.around;
    const off = (size: number, i: number, j: number) =>
      Math.hypot(
        Math.max(x0 + i * size - x, 0, x - x0 - (i + 1) * size),
        Math.max(z0 + j * size - z, 0, z - z0 - (j + 1) * size),
      );
    const drop = (store: Map<string, unknown>, size: number, far: number) => {
      for (const key of store.keys()) {
        const [i, j] = key.split("_").map(Number);
        if (off(size, i, j) > far) {
          store.delete(key);
          this.asked.delete(`${size}/${key}`);
        }
      }
    };
    drop(tiles, TILE, 2200);
    drop(shores, BLOCK, 5000);
    // Whoever rushes by hears the wind and little else.
    if (speed > 500 || y > 1500 || this.queue.length > 6) return;
    const around = (size: number, range: number, known: Set<string>) => {
      const found: [far: number, key: string, i: number, j: number][] = [];
      const [i, j] = [Math.floor((x - x0) / size), Math.floor((z - z0) / size)];
      for (let b = j - 1; b <= j + 1; b++)
        for (let a = i - 1; a <= i + 1; a++) {
          const key = `${a}_${b}`;
          const far = off(size, a, b);
          if (far > range || !known.has(key)) continue;
          if (this.asked.has(`${size}/${key}`)) continue;
          found.push([far, key, a, b]);
        }
      return found.sort((p, q) => p[0] - q[0]);
    };
    for (const [, key] of around(BLOCK, 1500, this.mixed)) {
      this.asked.add(`${BLOCK}/${key}`);
      this.ask({ type: "shore", url: `${base}/ground/${key}w.webp` }, (r) => {
        if (r) shores.set(key, r as Float32Array);
      });
    }
    if (y > 700) return;
    for (const [, key, i, j] of around(TILE, 700, this.tiles)) {
      this.asked.add(`${TILE}/${key}`);
      this.ask(
        {
          type: "tile",
          url: `${base}/tiles/${key}.bin`,
          origin: [x0 + (i + 0.5) * TILE, z0 + (j + 0.5) * TILE],
        },
        (r) => {
          if (r) tiles.set(key, r as TileSounds);
        },
      );
    }
  }

  private async loadExtras(signal: AbortSignal) {
    const read = (name: string) =>
      fetch(stamped(`/dubai/${name}.json`), { signal })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
    const [places, flags] = await Promise.all([read("sounds"), read("flags")]);
    this.around.extras = { ...readExtras(places, flags), sites: heard() };
  }

  dispose() {
    this.stop.abort();
    this.on = false;
    window.clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
    this.worker?.terminate();
    this.queue.length = 0;
    this.clips.clear();
    this.mixer.dispose();
    this.master.disconnect();
    void this.context.close().catch(() => undefined);
  }
}
