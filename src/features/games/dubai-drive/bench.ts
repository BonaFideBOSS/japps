// A fixed test drive that measures how well this device copes. It opens with
// `#bench` at the end of the address: the camera races along real streets at
// motorway speed and the result appears as text to copy.
import * as THREE from "three";
import type { MapIndex } from "./grid";
import { toWorld } from "./grid";
import type { World } from "./world";

/** Bytes per pixel of the formats the game uses, by WebGL number. */
const BYTES: Record<number, number> = {
  33321: 1, // R8
  33325: 2, // R16F
  34842: 8, // RGBA16F
  33189: 2, // DEPTH16
  33776: 0.5, // BC1
  33777: 0.5,
  33779: 1, // BC3
  35916: 0.5, // BC1 for colours
  35919: 1, // BC3 for colours
  37492: 0.5, // ETC2
  37493: 0.5, // ETC2 for colours
  6403: 1, // RED
};

export interface Usage {
  /** Megabytes on the graphics card. */
  textures: number;
  buffers: number;
  targets: number;
}

/** Follows every allocation of a WebGL context from its start. */
export class MemoryMeter {
  private sizes = new Map<object, { kind: keyof Usage; bytes: number }>();
  private bound = new Map<number, object | null>();
  private unit = 0;
  uploaded = 0;

  constructor(gl: WebGL2RenderingContext) {
    const wrap = <K extends keyof WebGL2RenderingContext>(
      name: K,
      after: (args: number[]) => void,
    ) => {
      const own = gl[name] as unknown as (...args: unknown[]) => unknown;
      Object.assign(gl, {
        [name]: (...args: unknown[]) => {
          const result = own.apply(gl, args);
          after(args as number[]);
          return result;
        },
      });
    };
    const flat = (target: number) =>
      target >= gl.TEXTURE_CUBE_MAP_POSITIVE_X &&
      target <= gl.TEXTURE_CUBE_MAP_NEGATIVE_Z
        ? gl.TEXTURE_CUBE_MAP
        : target;
    const key = (target: number) => this.unit * 65536 + flat(target);
    const set = (
      what: object | null | undefined,
      kind: keyof Usage,
      b: number,
    ) => {
      if (what) this.sizes.set(what, { kind, bytes: b });
    };
    const levels = (w: number, h: number, n: number) => {
      let sum = 0;
      for (let i = 0; i < n; i++)
        sum += Math.max(w >> i, 1) * Math.max(h >> i, 1);
      return sum;
    };
    wrap("activeTexture", ([unit]) => {
      this.unit = unit;
    });
    wrap("bindTexture", (a) => {
      this.bound.set(key(a[0]), a[1] as unknown as object);
    });
    wrap("bindBuffer", (a) => {
      this.bound.set(a[0], a[1] as unknown as object);
    });
    wrap("bindRenderbuffer", (a) => {
      this.bound.set(-1, a[1] as unknown as object);
    });
    wrap("texStorage2D", ([target, n, format, w, h]) =>
      set(
        this.bound.get(key(target)),
        "textures",
        levels(w, h, n) *
          (BYTES[format] ?? 4) *
          (target === gl.TEXTURE_CUBE_MAP ? 6 : 1),
      ),
    );
    wrap("texStorage3D", ([target, n, format, w, h, d]) =>
      set(
        this.bound.get(key(target)),
        "textures",
        levels(w, h, n) * d * (BYTES[format] ?? 4),
      ),
    );
    wrap("renderbufferStorageMultisample", ([, samples, format, w, h]) =>
      set(
        this.bound.get(-1),
        "targets",
        w * h * Math.max(samples, 1) * (BYTES[format] ?? 4),
      ),
    );
    wrap("renderbufferStorage", ([, format, w, h]) =>
      set(this.bound.get(-1), "targets", w * h * (BYTES[format] ?? 4)),
    );
    wrap("bufferData", (a) => {
      const data = a[1] as number | ArrayBufferView | null;
      const bytes = typeof data === "number" ? data : (data?.byteLength ?? 0);
      this.uploaded += bytes;
      set(this.bound.get(a[0]), "buffers", bytes);
    });
    for (const name of [
      "deleteTexture",
      "deleteBuffer",
      "deleteRenderbuffer",
    ] as const)
      wrap(name, (a) => {
        this.sizes.delete(a[0] as unknown as object);
      });
  }

  get usage(): Usage {
    const sum = { textures: 0, buffers: 0, targets: 0 };
    for (const { kind, bytes } of this.sizes.values()) sum[kind] += bytes / 1e6;
    return sum;
  }
}

/** The drive: name, start, end and metres per second. */
const LEGS = [
  ["Sheikh Zayed Road", [25.2121, 55.2751], [25.1998, 55.2652], 40],
  ["Downtown", [25.1935, 55.2682], [25.1957, 55.2811], 22],
  ["Dubai Marina", [25.0742, 55.1335], [25.0868, 55.1458], 22],
  ["Jumeirah Lakes Towers", [25.0655, 55.1385], [25.0768, 55.1498], 22],
  ["Deira", [25.2668, 55.3055], [25.2752, 55.3118], 18],
] as const;

export interface LegResult {
  name: string;
  /** Milliseconds between frames: middle, 95th and 99th of a hundred. */
  frame: [number, number, number];
  /** Of these, on the graphics card; null where browsers hide it. */
  card: number | null;
  /** Of these, on the processor. */
  code: number;
  draws: number;
  triangles: number;
  memory: Usage;
  /** Longest time in seconds a place in front was not finished. */
  late: number;
  /** Lowest share of the full resolution that was used. */
  scale: number;
}

const part = (sorted: number[], share: number) =>
  sorted[Math.min(Math.floor(sorted.length * share), sorted.length - 1)] ?? 0;

/** Runs the whole drive; `onLeg` hears about every finished stretch. */
export async function runBench(
  world: World,
  index: MapIndex,
  onLeg: (text: string) => void,
) {
  const meter = world.meter;
  const results: LegResult[] = [];
  /** The game draws nothing while out of view, and there is nothing to measure. */
  const shown = async (name: string) => {
    if (world.showing) return;
    onLeg("scroll the game into view to go on");
    while (!world.showing && !world.closed)
      await new Promise((done) => setTimeout(done, 200));
    onLeg(name);
  };
  for (const [name, from, to, speed] of LEGS) {
    onLeg(name);
    await shown(name);
    const a = toWorld(from[0], from[1], index.origin);
    const b = toWorld(to[0], to[1], index.origin);
    const heading =
      (THREE.MathUtils.radToDeg(Math.atan2(b.x - a.x, a.z - b.z)) + 360) % 360;
    const pose = { altitude: 1.8, heading, pitch: 0 };
    world.controls.goTo({ ...a, ...pose }, true);
    await world.settled(20000);
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const gaps: number[] = [];
    const cards: number[] = [];
    const codes: number[] = [];
    let [draws, triangles, late, since, scale] = [0, 0, 0, 0, 1];
    let [last, gone, frames] = [performance.now(), 0, 0];
    while (gone < length && !world.closed) {
      if (!world.showing) {
        await shown(name);
        last = performance.now();
        frames = 0;
      }
      const now = await new Promise<number>(requestAnimationFrame);
      const gap = Math.max(now - last, 0);
      last = now;
      gone += (speed * Math.min(gap, 250)) / 1000;
      const t = Math.min(gone / length, 1);
      world.controls.pose = {
        x: a.x + (b.x - a.x) * t,
        z: a.z + (b.z - a.z) * t,
        ...pose,
      };
      // The jump to the start does not belong to the drive.
      if (++frames < 4) continue;
      const f = world.figures;
      gaps.push(gap);
      codes.push(f.code);
      if (f.card !== null) cards.push(f.card);
      draws = Math.max(draws, f.draws);
      triangles = Math.max(triangles, f.triangles);
      scale = Math.min(scale, f.scale);
      since = f.ready ? 0 : since + gap / 1000;
      late = Math.max(late, since);
    }
    for (const list of [gaps, cards, codes]) list.sort((p, q) => p - q);
    results.push({
      name,
      frame: [part(gaps, 0.5), part(gaps, 0.95), part(gaps, 0.99)],
      card: cards.length ? part(cards, 0.5) : null,
      code: part(codes, 0.5),
      draws,
      triangles,
      memory: meter?.usage ?? { textures: 0, buffers: 0, targets: 0 },
      late,
      scale,
    });
  }
  return results;
}

const whole = (v: number) => v.toFixed(0);

/** The outcome as plain text, easy to copy into a message. */
export function benchReport(results: LegResult[], head: string) {
  const lines = results.map((r) => {
    const [mid, high, worst] = r.frame.map((v) => v.toFixed(1));
    const { textures, buffers, targets } = r.memory;
    return [
      `${r.name}: ${whole(1000 / Math.max(r.frame[0], 1))} frames/s`,
      `  frame ${mid} ms, 95% ${high} ms, 99% ${worst} ms`,
      `  graphics card ${r.card === null ? "not measurable" : `${r.card.toFixed(1)} ms`}, code ${r.code.toFixed(1)} ms`,
      `  ${whole(r.draws)} draw calls, ${(r.triangles / 1e6).toFixed(2)} M triangles at most`,
      `  memory ${whole(textures + buffers + targets)} MB (textures ${whole(textures)}, shapes ${whole(buffers)}, pictures ${whole(targets)})`,
      `  streaming behind for ${r.late.toFixed(1)} s, resolution ${whole(r.scale * 100)} %`,
    ].join("\n");
  });
  return [head, ...lines].join("\n");
}
