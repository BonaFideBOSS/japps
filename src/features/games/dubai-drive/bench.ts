// A fixed test drive that measures how well this device copes. It opens with
// `#bench` at the end of the address, or `#bench=short` for two routes only:
// the camera drives along real streets as a car would, and the result appears
// as text to copy.
// biome-ignore-all lint/complexity/useLiteralKeys: only this way may the drive look at what the game keeps to itself, checked by TypeScript
import { LADDER } from "./governor";
import type { MapIndex } from "./grid";
import { toWorld } from "./grid";
import type { Pose } from "./places";
import type { Quality } from "./quality";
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
  /** Name of the graphics card, if the browser tells. */
  readonly card: string;

  constructor(gl: WebGL2RenderingContext) {
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    this.card = String(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "",
    );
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

// ----- where it goes -----

interface Stretch {
  name: string;
  /** Kilometres an hour. */
  speed: number;
  /** The part that is driven, metres along the line. */
  from: number;
  length: number;
  /**
   * Latitudes and longitudes in driving direction, moved from the middle of
   * the carriageway into a lane where that is a lane line.
   */
  line: readonly number[];
}

/** From OpenStreetMap, read on 2026-12-23; the ways are named by number. */
export const ROUTES = {
  // 207697331, 207696969, 133729721, 207696981, southbound. The part that is
  // driven ends 300 m after the joint where six lanes become seven.
  motorway: {
    name: "Sheikh Zayed Road, Marina and JLT",
    speed: 100,
    from: 1960,
    length: 800,
    line: [
      25.089685, 55.15813, 25.087593, 55.155682, 25.086379, 55.15428, 25.084327,
      55.151861, 25.081245, 55.148154, 25.079065, 55.14556, 25.077452,
      55.143835, 25.075992, 55.142408, 25.074039, 55.140663, 25.070635,
      55.137665, 25.069414, 55.13663, 25.067713, 55.135154, 25.064134,
      55.131944, 25.061774, 55.129841,
    ],
  },
  // 10550037, 496810776, southbound: from four to five lanes.
  centre: {
    name: "Sheikh Zayed Road, Trade Centre and DIFC",
    speed: 100,
    from: 120,
    length: 340,
    line: [
      25.223788, 55.283551, 25.222343, 55.282566, 25.221356, 55.281914,
      25.217647, 55.279373,
    ],
  },
  // 500229248, westbound along the south side.
  downtown: {
    name: "Downtown, the boulevard",
    speed: 50,
    from: 60,
    length: 125,
    line: [
      25.193534, 55.279934, 25.193492, 55.279855, 25.193379, 55.279644,
      25.193268, 55.279426, 25.19317, 55.279202, 25.193073, 55.27898, 25.192991,
      55.278817, 25.192902, 55.278659, 25.192805, 55.278505, 25.192701,
      55.278358, 25.192639, 55.278274, 25.192572, 55.278193, 25.192501,
      55.278117, 25.192427, 55.278046, 25.192248, 55.277867, 25.192075,
      55.277688, 25.19194, 55.277537, 25.191893, 55.277477,
    ],
  },
  // 498596439, 493778276: part of the ring road, from Al Sarayat Street into Al
  // Sahel Street by cluster F.
  jlt: {
    name: "Jumeirah Lakes Towers, the ring road",
    speed: 50,
    from: 35,
    length: 195,
    line: [
      25.072904, 55.141302, 25.072965, 55.141384, 25.0733, 55.141842, 25.073467,
      55.142076, 25.073529, 55.142176, 25.073578, 55.142288, 25.073612,
      55.142406, 25.073632, 55.142525, 25.073617, 55.142598, 25.073579,
      55.142701, 25.073527, 55.142796, 25.073458, 55.142878, 25.073141,
      55.143275, 25.072922, 55.143535, 25.072415, 55.144067,
    ],
  },
  // 648344035, north-eastbound.
  marina: {
    name: "Dubai Marina, Al Marsa Street",
    speed: 50,
    from: 40,
    length: 125,
    line: [
      25.075354, 55.140915, 25.07595, 55.141439, 25.07642, 55.141864, 25.077488,
      55.142902,
    ],
  },
  // 499351069, south-eastbound.
  deira: {
    name: "Deira, Al Rigga Street",
    speed: 50,
    from: 40,
    length: 125,
    line: [
      25.266122, 55.318179, 25.265958, 55.318503, 25.265619, 55.319194,
      25.265462, 55.319519, 25.265118, 55.320242, 25.264794, 55.320887,
    ],
  },
} satisfies Record<string, Stretch>;

export type Place = keyof typeof ROUTES;

/** Camera height above the road, metres. */
const EYE = 1.5;

/** The points of a line at every metre along it: all x, then all z. */
function everyMetre(x: ArrayLike<number>, z: ArrayLike<number>) {
  const [outX, outZ] = [[x[0]], [z[0]]];
  // Metres still to go to the next point.
  let left = 1;
  for (let k = 1; k < x.length; k++) {
    const [dx, dz] = [x[k] - x[k - 1], z[k] - z[k - 1]];
    const long = Math.hypot(dx, dz);
    let at = left;
    for (; at <= long; at++) {
      outX.push(x[k - 1] + (dx * at) / long);
      outZ.push(z[k - 1] + (dz * at) / long);
    }
    left = at - long;
  }
  return [outX, outZ];
}

/** Each value becomes the mean of up to `reach` neighbours on both sides. */
function soften(list: number[], reach: number) {
  return list.map((_, i) => {
    const n = Math.min(reach, i, list.length - 1 - i);
    let sum = 0;
    for (let k = i - n; k <= i + n; k++) sum += list[k];
    return sum / (2 * n + 1);
  });
}

/** A street as a car follows it: even speed, corners rounded. */
export class Route {
  readonly length: number;
  private x: Float64Array;
  private z: Float64Array;
  /** Degrees, running on past 360 so that no step is ever large. */
  private turn: Float64Array;

  constructor(
    { line, from, length }: Stretch,
    origin: [number, number],
    corner = 6,
  ) {
    const points: { x: number; z: number }[] = [];
    for (let k = 0; k < line.length; k += 2)
      points.push(toWorld(line[k], line[k + 1], origin));
    let [x, z] = everyMetre(
      points.map((p) => p.x),
      points.map((p) => p.z),
    );
    for (let round = 0; round < 2; round++)
      [x, z] = [soften(x, corner), soften(z, corner)];
    // Rounded corners are shorter, so the metres are counted anew.
    [x, z] = everyMetre(x, z);
    const most = x.length - 1;
    const turn: number[] = [];
    for (let i = 0; i <= most; i++) {
      const [a, b] = [Math.max(i - 3, 0), Math.min(i + 3, most)];
      const to = (Math.atan2(x[b] - x[a], z[a] - z[b]) * 180) / Math.PI;
      const was = turn[i - 1] ?? to;
      turn.push(was + ((((to - was) % 360) + 540) % 360) - 180);
    }
    const part = (list: number[]) =>
      Float64Array.from(list.slice(from, from + length + 1));
    this.x = part(x);
    this.z = part(z);
    this.turn = part(soften(turn, corner));
    this.length = this.x.length - 1;
  }

  /** Puts a camera so many metres along the way, without making anything new. */
  place(gone: number, pose: Pose) {
    const at = Math.min(Math.max(gone, 0), this.length);
    const i = Math.min(Math.floor(at), this.length - 1);
    const t = at - i;
    const { x, z, turn } = this;
    pose.x = x[i] + (x[i + 1] - x[i]) * t;
    pose.z = z[i] + (z[i + 1] - z[i]) * t;
    const heading = turn[i] + (turn[i + 1] - turn[i]) * t;
    pose.heading = ((heading % 360) + 360) % 360;
    pose.altitude = EYE;
    pose.pitch = 0;
  }
}

// ----- the runs -----

export interface Run {
  place: Place;
  /** Sets off with nothing around it loaded, instead of everything. */
  cold?: boolean;
  night?: boolean;
  /** The game may lower resolution and detail, as it does while playing. */
  adaptive?: boolean;
  /** Counts the rounds that show whether memory grows. */
  round?: number;
}

/** Every run in order; one after another they take about six minutes. */
export function runs(short: boolean): Run[] {
  const both = (place: Place): Run[] => [{ place, cold: true }, { place }];
  const start = [...both("motorway"), ...both("jlt")];
  const adaptive: Run[] = [
    { place: "jlt", adaptive: true },
    { place: "motorway", adaptive: true },
  ];
  if (short) return [...start, ...adaptive];
  return [
    ...start,
    ...both("marina"),
    ...both("deira"),
    ...both("centre"),
    ...both("downtown"),
    { place: "downtown", night: true },
    { place: "centre", night: true },
    // So far apart that each empties and loads the other's surroundings.
    ...[1, 2, 3].flatMap((round): Run[] => [
      { place: "centre", round },
      { place: "jlt", round },
    ]),
    ...adaptive,
  ];
}

const titleOf = ({ place, cold, night, adaptive, round }: Run) =>
  [
    ROUTES[place].name,
    cold ? "cold" : "warm",
    night ? "night" : "day",
    adaptive ? "adaptive" : "fixed",
    ...(round ? [`round ${round}`] : []),
  ].join(", ");

// ----- figures -----

/** The value that a share of a sorted list stays below. */
export const part = (sorted: ArrayLike<number>, share: number) =>
  sorted[Math.min(Math.floor(sorted.length * share), sorted.length - 1)] ?? 0;

/** Milliseconds between frames that count as a stall. */
export const STALL = 50;

export function stalls(gaps: ArrayLike<number>) {
  let [count, longest] = [0, 0];
  for (let k = 0; k < gaps.length; k++) {
    if (gaps[k] <= STALL) continue;
    count++;
    longest = Math.max(longest, gaps[k]);
  }
  return { count, longest };
}

/** Percent of a frame's time that work leaves free at so many frames a second. */
export const spare = (work: number, rate: number) => 100 - (work * rate) / 10;

/**
 * Milliseconds of work that decide the pace: of the processor or the graphics
 * card, whichever takes longer. Where the browser hides the card's share, late
 * frames count in full, as something must have held them up.
 */
export const workOf = (
  gap: number,
  code: number,
  card: number | null,
  rate: number,
) => {
  if (card !== null) return Math.max(code, card);
  return gap > 1100 / rate ? gap : code;
};

/** Most frames kept of one run. */
const MOST = 1 << 16;

/** What a run leaves behind. Made once, so that driving allocates nothing. */
class Log {
  gaps = new Float32Array(MOST);
  codes = new Float32Array(MOST);
  cards = new Float32Array(MOST);
  draws = new Uint32Array(MOST);
  triangles = new Uint32Array(MOST);
  /** How many of each are filled. */
  frames = 0;
  timed = 0;
  measured = 0;
  /** Milliseconds: in all, unfinished, unfinished at a stretch. */
  time = 0;
  behind = 0;
  longest = 0;
  /** The same for the road itself, see World.lacks. */
  nearBehind = 0;
  /** The asphalt alone. */
  bare = 0;
  nearLongest = 0;
  nearWhole = 0;
  /** Milliseconds until everything around was in place for the first time. */
  whole = 0;
  scale = 1;
  rung = 0;
  broken = false;

  clear() {
    this.frames = this.timed = this.measured = 0;
    this.time = this.behind = this.longest = this.whole = 0;
    this.nearBehind = this.nearLongest = this.nearWhole = this.bare = 0;
    this.scale = 1;
    this.rung = 0;
    this.broken = false;
  }
}

interface Memory extends Usage {
  /** Megabytes of the page's own data; null where browsers hide it. */
  page: number | null;
}

/** Middle, 95th and 99th of a hundred. */
type Spread = [number, number, number];

export interface RunResult {
  title: string;
  run: Run;
  /** Milliseconds between frames. */
  frame: Spread;
  stalls: { count: number; longest: number };
  /** Milliseconds of work per frame; null where browsers hide it. */
  code: Spread;
  card: Spread | null;
  /** Middle and most. */
  draws: [number, number];
  triangles: [number, number];
  /** Percent of the time that what lies ahead was unfinished. */
  behind: number;
  /** Longest such time, and how long a cold start took, in seconds. */
  longest: number;
  whole: number | null;
  /** The same for road, kerbs and models up to 150 m ahead, and nothing else. */
  near: { behind: number; longest: number; whole: number | null };
  /** Seconds without asphalt somewhere on these 150 m. */
  bare: number;
  before: Memory;
  after: Memory;
  /** Lowest share of the full resolution, and furthest step of savings. */
  scale: number;
  rung: number;
  /** The game was out of sight for a while. */
  broken: boolean;
  /** Loading took too long, so a warm run set off with parts missing. */
  early: boolean;
}

const spread = (list: ArrayLike<number>): Spread => [
  part(list, 0.5),
  part(list, 0.95),
  part(list, 0.99),
];

function memory(world: World): Memory {
  const usage = world.meter?.usage ?? { textures: 0, buffers: 0, targets: 0 };
  const { memory } = performance as { memory?: { usedJSHeapSize: number } };
  return { ...usage, page: memory ? memory.usedJSHeapSize / 1e6 : null };
}

/** Whether everything around the camera is loaded and put up. */
const allIn = (world: World) =>
  world.figures.ready && !world["busy"] && !world["arrived"].length;

/** Frames after a jump that do not belong to the drive. */
const JUMP = 4;
/** Metres ahead at which the road is looked at. */
const NEAR = [0, 40, 80, 115, 150];

/**
 * Drives once along a route. The camera moves inside the game's own frame, just
 * as with a hand on the keys, so the game knows the speed and loads ahead.
 */
function drive(
  world: World,
  route: Route,
  /** Metres per second. */
  speed: number,
  cold: boolean,
  log: Log,
  onPause: (paused: boolean) => void,
) {
  log.clear();
  const { controls } = world;
  const start: Pose = { x: 0, z: 0, altitude: EYE, heading: 0, pitch: 0 };
  route.place(0, start);
  controls.goTo(start, true);
  return new Promise<void>((done) => {
    let [gone, last, begun, since, skip] = [0, 0, 0, 0, JUMP];
    /** Road ahead: how long it has been incomplete, and whether it is. */
    let [open, lacking, bare, turn] = [0, cold, cold, 0];
    const spot = { ...controls.pose };
    const spots = NEAR.map(() => ({ x: 0, y: 0, z: 0 }));
    /** The figures still speak of the place before the jump. */
    let stale = cold;
    let paused = false;
    const leave = () => {
      last = 0;
      since = 0;
      skip = JUMP;
      log.broken = true;
    };
    const ended = () => {
      if (skip <= 0 && log.timed < MOST)
        log.codes[log.timed++] = performance.now() - begun;
    };
    const move = () => {
      route.place(gone, controls.pose);
      // Runs as soon as the game has finished its frame.
      queueMicrotask(ended);
    };
    /** Comes just before the game's own frame, see below. */
    const frame = (now: number) => {
      if (world.closed || gone >= route.length) {
        Reflect.deleteProperty(controls, "update");
        document.removeEventListener("visibilitychange", leave);
        done();
        return;
      }
      requestAnimationFrame(frame);
      begun = performance.now();
      if (paused === world.showing) {
        paused = !paused;
        onPause(paused);
      }
      if (paused) {
        leave();
        return;
      }
      const gap = last ? Math.max(now - last, 0) : 0;
      last = now;
      gone += (speed * Math.min(gap, 250)) / 1000;
      const f = world.figures;
      if (!f.ready) stale = false;
      const waiting = stale || !f.ready;
      log.time += gap;
      if (waiting) log.behind += gap;
      since = waiting ? since + gap : 0;
      log.longest = Math.max(log.longest, since);
      if (!stale && !log.whole && allIn(world)) log.whole = log.time;
      // Looked at every few frames only, so that it does not weigh on the figures.
      if (turn++ % 6 === 0) {
        NEAR.forEach((on, k) => {
          route.place(Math.min(gone + on, route.length), spot);
          Object.assign(spots[k], { x: spot.x, z: spot.z });
          spots[k].y = world.eye.y;
        });
        const { road, all } = world.lacks(spots);
        [bare, lacking] = [road > 0, all > 0];
      }
      if (bare) log.bare += gap;
      if (lacking) log.nearBehind += gap;
      open = lacking ? open + gap : 0;
      log.nearLongest = Math.max(log.nearLongest, open);
      if (!lacking && !log.nearWhole) log.nearWhole = log.time;
      log.scale = Math.min(log.scale, f.scale);
      log.rung = Math.max(log.rung, world["governor"].rung);
      if (skip > 0) skip--;
      else if (log.frames < MOST) {
        log.gaps[log.frames] = gap;
        log.draws[log.frames] = f.draws;
        log.triangles[log.frames++] = f.triangles;
        if (f.card !== null) log.cards[log.measured++] = f.card;
      }
    };
    document.addEventListener("visibilitychange", leave);
    // Whoever asks first for the next frame comes first in it. The game asks at
    // the end of its frame, so asking from within puts the clock before it.
    controls.update = () => {
      controls.update = move;
      requestAnimationFrame(frame);
    };
  });
}

/** Sums up a log. */
function resultOf(
  run: Run,
  log: Log,
  early: boolean,
  before: Memory,
  after: Memory,
): RunResult {
  const sorted = (list: Float32Array | Uint32Array, n: number) =>
    list.slice(0, n).sort();
  const gaps = sorted(log.gaps, log.frames);
  const most = (list: Uint32Array): [number, number] => {
    const all = sorted(list, log.frames);
    return [part(all, 0.5), part(all, 1)];
  };
  return {
    title: titleOf(run),
    run,
    frame: spread(gaps),
    stalls: stalls(gaps),
    code: spread(sorted(log.codes, log.timed)),
    card: log.measured ? spread(sorted(log.cards, log.measured)) : null,
    draws: most(log.draws),
    triangles: most(log.triangles),
    behind: log.time ? (log.behind / log.time) * 100 : 0,
    longest: log.longest / 1000,
    whole: log.whole ? log.whole / 1000 : null,
    bare: log.bare / 1000,
    near: {
      behind: log.time ? (log.nearBehind / log.time) * 100 : 0,
      longest: log.nearLongest / 1000,
      whole: log.nearWhole ? log.nearWhole / 1000 : null,
    },
    before,
    after,
    scale: log.scale,
    rung: log.rung,
    broken: log.broken,
    early,
  };
}

const pause = (time: number) => new Promise((done) => setTimeout(done, time));

/** Far out at sea, where there is no map. */
const NOWHERE: Pose = {
  x: -250_000,
  z: -250_000,
  altitude: EYE,
  heading: 0,
  pitch: 0,
};

/** Lets go of the whole city, so that the next run starts with nothing. */
async function empty(world: World) {
  world.controls.goTo(NOWHERE, true);
  const end = performance.now() + 5000;
  while (performance.now() < end && !world.closed) {
    await pause(100);
    const { size } = world["blocks"];
    if (!size && !world["tiles"].size && !world["busy"]) return;
  }
}

/** Runs the whole drive and returns the report; `onStep` hears how far it is. */
export async function runBench(
  world: World,
  index: MapIndex,
  short: boolean,
  onStep: (text: string) => void,
) {
  const list = runs(short);
  const results: RunResult[] = [];
  const log = new Log();
  const governor = world["governor"];
  const { share } = world.quality;
  const { strict } = governor;
  const hold = () => {
    world.setQuality(share, false);
    governor.feed = () => false;
  };
  hold();
  let night = false;
  for (const [k, run] of list.entries()) {
    const text = `${k + 1} of ${list.length}: ${titleOf(run)}`;
    const onPause = (paused: boolean) =>
      onStep(paused ? "scroll the game into view to go on" : text);
    onStep(text);
    // The game draws nothing while out of view: nothing to measure.
    while (!world.closed && (!world.showing || document.hidden)) {
      onPause(true);
      await pause(200);
      onPause(false);
    }
    if (world.closed) break;
    if (night !== !!run.night) {
      night = !night;
      world.setTime(night ? "night" : "day");
    }
    const stretch = ROUTES[run.place];
    const route = new Route(stretch, index.origin);
    if (run.cold) await empty(world);
    else {
      const start = { ...NOWHERE };
      route.place(0, start);
      world.controls.goTo(start, true);
      await world.settled(20000);
    }
    const early = !run.cold && !allIn(world);
    const before = memory(world);
    if (run.adaptive) Reflect.deleteProperty(governor, "feed");
    await drive(world, route, stretch.speed / 3.6, !!run.cold, log, onPause);
    results.push(resultOf(run, log, early, before, memory(world)));
    if (run.adaptive) hold();
  }
  Reflect.deleteProperty(governor, "feed");
  if (world.closed) return "";
  world.setQuality(share, strict);
  if (night) world.setTime("day");
  return benchReport(results, await headOf(world, index, strict));
}

// ----- the report -----

/** Pixels really drawn at full resolution, as in World.resize. */
export function drawn(
  { ratio: most, pixels }: Pick<Quality, "ratio" | "pixels">,
  width: number,
  height: number,
  screen: number,
) {
  const ratio = Math.min(screen, most);
  const full = width * height * ratio ** 2;
  const scale = ratio * Math.min(Math.sqrt(pixels / full), 1);
  return [Math.round(width * scale), Math.round(height * scale)];
}

/** A short name for a text that changes whenever the text does. */
export function fingerprint(text: string) {
  let hash = 0x811c9dc5;
  for (let k = 0; k < text.length; k++)
    hash = Math.imul(hash ^ text.charCodeAt(k), 0x01000193);
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/** The device, the picture and the map, as the first lines of the report. */
async function headOf(world: World, index: MapIndex, strict: boolean) {
  const { width, height } = world.controls.size;
  const [w, h] = drawn(world.quality, width, height, devicePixelRatio);
  let version = fingerprint(JSON.stringify(index));
  try {
    const file = await fetch("/dubai/map.json", { method: "HEAD" });
    const date = Date.parse(file.headers.get("last-modified") ?? "");
    if (date) version += ` of ${new Date(date).toISOString().slice(0, 10)}`;
  } catch {
    // The date is only a help.
  }
  const files = performance.getEntriesByType(
    "resource",
  ) as PerformanceResourceTiming[];
  const kept = files.some(
    (f) =>
      f.name.includes("/dubai/city.bin") && f.transferSize < f.encodedBodySize,
  );
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return [
    `Dubai Drive test, ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`,
    navigator.userAgent,
    `Graphics card: ${world.meter?.card || "hidden by the browser"}; ${navigator.hardwareConcurrency ?? "?"} processor cores`,
    `Screen ${screen.width} x ${screen.height}, pixel ratio ${devicePixelRatio}; picture ${width} x ${height}, drawn at ${w} x ${h}`,
    `Quality ${Math.round(world.quality.share * 100)} % (${strict ? "chosen by hand" : "automatic"}); map ${version}`,
    ...(still ? ["Reduced motion is on: plants stand still."] : []),
    "Fixed: quality and resolution are held. Adaptive: the game may lower them.",
    "Times of processor and graphics card include waiting for each other and for the screen.",
    `Cold: sets off with nothing loaded${kept ? ", but the browser has kept map files from an earlier visit" : ""}. Warm: all is in place.`,
  ].join("\n");
}

const whole = (v: number) => v.toFixed(0);
const ms = (v: number) => v.toFixed(1);
const total = (m: Usage) => m.textures + m.buffers + m.targets;

/** How long something was incomplete. */
const missing = (
  { behind, longest, whole: after }: RunResult["near"],
  cold: boolean,
) =>
  `incomplete ${whole(behind)} % of the time, longest ${longest.toFixed(1)} s${cold ? `; first complete ${after === null ? "not before the end" : `after ${after.toFixed(1)} s`}` : ""}`;

function linesOf(r: RunResult, number: number) {
  const { frame, code, card, before, after } = r;
  const free = (rate: number) =>
    [0, 1]
      .map((k) =>
        workOf(frame[k], code[k], card === null ? null : card[k], rate),
      )
      .map((work) => spare(work, rate))
      .map((v) => `${whole(Math.abs(v))} % ${v < -0.5 ? "short" : "free"}`);
  const [fast, easy] = [free(60), free(30)];
  const page =
    before.page === null || after.page === null
      ? "not told"
      : `about ${whole(before.page)} to ${whole(after.page)} MB`;
  return [
    `${number}. ${r.title}${r.broken ? " (interrupted)" : ""}${r.early ? " (not all loaded at the start)" : ""}`,
    `  frame ${ms(frame[0])} ms, 95% ${ms(frame[1])}, 99% ${ms(frame[2])}; stalls ${r.stalls.count}, longest ${whole(r.stalls.longest)} ms`,
    `  processor ${ms(code[0])} ms, 95% ${ms(code[1])}; graphics ${card ? `${ms(card[0])} ms, 95% ${ms(card[1])}` : "not told"}`,
    `  time in a frame at 60/s: ${fast[0]}, in the slowest 5% ${fast[1]}; at 30/s: ${easy[0]}, ${easy[1]}${card ? "" : " (processor only)"}`,
    `  road ahead, 150 m: asphalt missing for ${r.bare.toFixed(1)} s in all; with kerbs and fronts ${missing(r.near, r.run.cold === true)}`,
    `  whole city as far as it shows, ${missing(r, r.run.cold === true)}`,
    `  draw calls ${whole(r.draws[0])}, most ${whole(r.draws[1])}; triangles ${(r.triangles[0] / 1e6).toFixed(2)} M, most ${(r.triangles[1] / 1e6).toFixed(2)} M`,
    `  graphics memory ${whole(total(before))} to ${whole(total(after))} MB (textures ${whole(after.textures)}, shapes ${whole(after.buffers)}, pictures ${whole(after.targets)}); page ${page}`,
    `  lowest resolution ${whole(r.scale * 100)} %, savings ${r.rung} of ${LADDER.length - 1}`,
  ];
}

/** Memory at the start of every round of a route, all taken at one place. */
function growth(results: RunResult[]) {
  const places = new Set(
    results.flatMap((r) => (r.run.round ? r.run.place : [])),
  );
  return [...places].map((place) => {
    const rounds = results.filter((r) => r.run.place === place && r.run.round);
    const page = rounds.map((r) => r.before.page);
    return `  ${ROUTES[place].name}: graphics ${rounds.map((r) => whole(total(r.before))).join(", ")} MB; page ${page.includes(null) ? "not told" : `about ${page.map((v) => whole(v ?? 0)).join(", ")} MB`}`;
  });
}

/** The outcome as plain text, easy to copy into a message. */
export function benchReport(results: RunResult[], head: string) {
  const rounds = growth(results);
  return [
    head,
    ...results.flatMap((r, k) => linesOf(r, k + 1)),
    ...(rounds.length ? ["Memory at the start of each round", ...rounds] : []),
  ].join("\n");
}
