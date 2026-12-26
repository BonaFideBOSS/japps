import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { afterEach, beforeEach, test } from "node:test";
import { gunzipSync } from "node:zlib";

registerHooks({
  resolve(specifier, context, next) {
    if (/^\.{1,2}\//.test(specifier) && !/\.\w+$/.test(specifier))
      return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});
const game = "../src/features/games/dubai-drive";
const hearing = await import(`${game}/sound/hearing.ts`);
const places = await import(`${game}/sound/places.ts`);
const { make, sounds } = await import(`${game}/sound/synth.ts`);
const { Mixer } = await import(`${game}/sound/mixer.ts`);
const { Ambience } = await import(`${game}/sound/ambience.ts`);
const { Reading } = await import(`${game}/sound/reading.ts`);
const { gainOf, savedVolume, saveVolume, USUAL } = await import(
  `${game}/sound/volume.ts`
);
const { unpack } = await import(`${game}/format.ts`);
const { BEAT, travel } = await import(`${game}/surf.ts`);
const { TILE } = await import(`${game}/grid.ts`);

const read = (name) =>
  readFileSync(new URL(`../public/dubai/${name}`, import.meta.url));
const index = JSON.parse(read("map.json"));
const packed = (name) => {
  const data = gunzipSync(read(name));
  return unpack(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
  );
};
const ear = (more) => ({
  x: 0,
  z: 0,
  y: 1.7,
  heading: 0,
  pitch: 0,
  night: 0,
  time: 100,
  ground: 3,
  dunes: 0,
  speed: 0,
  rain: 0,
  dust: 0,
  ...more,
});
const steady = () => 1;
const voice = (kind, dx, dz, loud, key = dx * 1000 + dz) => ({
  key,
  kind,
  dx,
  dy: 0,
  dz,
  far: Math.hypot(dx, dz),
  loud,
  rate: 1,
  x: dx,
  z: dz,
});

// ----- the sounds themselves -----

const takes = new Map();
const take = (name) => {
  if (!takes.has(name)) takes.set(name, make(name));
  return takes.get(name);
};

test("every sound is whole: no gaps, no clipping, about as loud as meant", () => {
  let bytes = 0;
  for (const name of sounds) {
    const { rate, channels } = take(name);
    for (const c of channels) {
      bytes += c.byteLength;
      assert.ok(c.length / rate >= 1, name);
      let [peak, sum, mean] = [0, 0, 0];
      for (const v of c) {
        assert.ok(Number.isFinite(v), name);
        peak = Math.max(peak, Math.abs(v));
        sum += v * v;
        mean += v;
      }
      const level = 10 * Math.log10(sum / c.length);
      assert.ok(peak <= 0.971, `${name} peaks at ${peak}`);
      assert.ok(level > -36 && level < -19, `${name} ${level} dB`);
      assert.ok(Math.abs(mean / c.length) < 1e-3, `${name} has an offset`);
    }
  }
  // Weather and building sites are only made where they are heard.
  assert.ok(bytes < 49e6, `${bytes} bytes`);
});

test("loops close without a click and single sounds begin and end in silence", () => {
  for (const name of sounds) {
    const { channels, rate } = take(name);
    if (name === "echo") continue;
    for (const c of channels) {
      const n = c.length;
      if (/^(wave|creak|shot|thunder)/.test(name)) {
        assert.ok(Math.abs(c[0]) < 0.002 && Math.abs(c[n - 1]) < 0.002, name);
        continue;
      }
      // The step over the seam, against all steps in the second around it.
      const steps = [];
      for (let i = n - rate / 2; i < n + rate / 2; i++)
        steps.push(Math.abs(c[(i + 1) % n] - c[i % n]));
      const seam = Math.abs(c[0] - c[n - 1]);
      steps.sort((a, b) => a - b);
      const usual = steps[Math.floor(steps.length * 0.999)];
      assert.ok(seam <= usual * 1.5, `${name}: ${seam} against ${usual}`);
      // Nor does the loudness jump there.
      const level = (from) => {
        let sum = 0;
        for (let i = from; i < from + rate / 20; i++)
          sum += c[(i + n) % n] ** 2;
        return 10 * Math.log10(sum + 1e-9);
      };
      if (!/halyard|lap|flag|scrub|hammer|net/.test(name))
        assert.ok(Math.abs(level(0) - level(-rate / 20)) < 7, name);
    }
  }
});

test("a sound is the same on every visit", () => {
  assert.deepEqual(make("creak1").channels[0], take("creak1").channels[0]);
});

// ----- distance, height and choice -----

test("sounds fade with distance, evenly and to nothing", () => {
  for (const [kind, { near, far }] of Object.entries(hearing.natures)) {
    assert.equal(Math.round(hearing.falloff(kind, near * 0.3)), 0, kind);
    let last = 0.01;
    for (let d = 0.5; d < far * 1.1; d += far / 200) {
      const now = hearing.falloff(kind, d);
      assert.ok(now <= last + 1e-6, `${kind} grows at ${d} m`);
      last = now;
    }
    assert.ok(hearing.falloff(kind, far) < -90, kind);
  }
  assert.ok(hearing.brightness(200, 0) < hearing.brightness(20, 0) / 2);
  assert.ok(hearing.brightness(200, 1) > hearing.brightness(200, 0));
});

test("wind grows with height and passes over the heads of people in streets", () => {
  let last = 0;
  for (const y of [1.7, 10, 50, 150, 300]) {
    const open = hearing.windAt(y, 0);
    assert.ok(open > last);
    last = open;
  }
  assert.ok(hearing.windAt(1.7, 60) < hearing.windAt(1.7, 0) * 0.6);
  // Above the roofs the houses no longer matter.
  assert.equal(hearing.windAt(250, 60), hearing.windAt(250, 0));
});

test("the loudest and nearest win, few of a kind, never too many", () => {
  const all = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    all.push(voice("palm", Math.cos(a) * 30, Math.sin(a) * 30, -20 - i / 10));
    all.push(voice("roof", Math.cos(a) * 40, Math.sin(a) * 40, -25 - i / 10));
  }
  all.push(voice("jets", 50, 0, -5), voice("flag", 9, 9, -80));
  const chosen = hearing.choose(all, 5, new Set());
  assert.equal(chosen[0].kind, "jets");
  assert.ok(chosen.length <= 5);
  for (const [kind, { most }] of Object.entries(hearing.natures))
    assert.ok(chosen.filter((v) => v.kind === kind).length <= most, kind);
  assert.ok(!chosen.some((v) => v.kind === "flag"), "too faint to be heard");
  // Two from one side speak as one, a little louder.
  const [one, two] = hearing.choose(
    [voice("palm", 20, 0, -20), voice("palm", 24, 2, -20, 7)],
    5,
    new Set(),
  );
  assert.equal(two, undefined);
  assert.ok(one.loud > -17.1 && one.loud < -16.9);
});

test("a voice that sounds is not swapped for one hardly louder", () => {
  const all = [voice("roof", 30, 0, -20, 1), voice("roof", 31, 6, -19, 2)];
  assert.equal(hearing.choose(all, 5, new Set())[0].key, 2);
  assert.equal(hearing.choose(all, 5, new Set([1]))[0].key, 1);
});

// ----- where things are -----

const tileOf = (x, z) => [
  Math.floor((x - index.x0) / TILE),
  Math.floor((z - index.z0) / TILE),
];
const load = (x, z) => {
  const around = new hearing.Surroundings(index);
  const [i, j] = tileOf(x, z);
  around.tiles.set(
    `${i}_${j}`,
    places.tileSounds(packed(`tiles/${i}_${j}.bin`), [
      index.x0 + (i + 0.5) * TILE,
      index.z0 + (j + 0.5) * TILE,
    ]),
  );
  return around;
};
const downtown = load(300, 300);
const kindsAt = (around, more) =>
  new Set(around.voices(ear(more), steady).map((v) => v.kind));

test("tiles tell of plants, roofs, towers, quays and bridges", () => {
  const [tile] = downtown.tiles.values();
  const { spots, from } = tile;
  const kinds = new Set();
  for (let c = 0; c < places.CELLS ** 2; c++)
    for (let k = from[c]; k < from[c + 1]; k++) {
      const [x, z, , kind, size] = spots.subarray(k * places.SPOT);
      kinds.add(kind);
      assert.ok(size > 0);
      // Sorted into the square it stands in.
      const u = Math.floor((x + TILE / 2) / places.CELL);
      const v = Math.floor((z + TILE / 2) / places.CELL);
      assert.ok(Math.abs(u - (c % places.CELLS)) <= 1);
      assert.ok(Math.abs(v - Math.floor(c / places.CELLS)) <= 1);
    }
  for (const kind of ["PALM", "LEAVES", "ROOF", "LOUVRE", "CORNER"])
    assert.ok(kinds.has(places[kind]), kind);
  assert.equal(from[places.CELLS ** 2] * places.SPOT, spots.length);
  assert.ok(tile.covers.length > 0);
  assert.ok(Math.max(...tile.built) > 40);
});

test("the Dubai Fountain is heard from its side of the lake, in step with its jets", () => {
  const loud = (x, z, time) =>
    Math.max(
      ...downtown
        .voices(ear({ x, z, time }), steady)
        .filter((v) => v.kind === "jets")
        .map((v) => v.loud),
    );
  const code = readFileSync(
    new URL(`${game}/landmarks/fountain.ts`, import.meta.url),
    "utf8",
  );
  assert.ok(
    code.includes(
      `beat = uTime * ${String(hearing.FIGURES).slice(1)} + aJet.z * 1.7`,
    ),
    "the fountain one sees keeps another beat",
  );
  // Its middle ring stands at a quarter of a turn and rests at three.
  const [up, down] = [0.25, 0.75].map(
    (q) => (q * 2 * Math.PI) / hearing.FIGURES,
  );
  assert.ok(hearing.playing(0, up) > 0.99 && hearing.playing(0, down) < 0.01);
  assert.ok(loud(178, 240, up) > loud(178, 700, up) + 10);
  assert.ok(Number.isFinite(loud(178, 240, down)));
});

test("under a bridge the wind drops and there is an echo", () => {
  const [[key, tile]] = downtown.tiles;
  const [i, j] = key.split("_").map(Number);
  const { covers } = tile;
  let spot = null;
  for (let k = 0; k < covers.length && !spot; k += places.COVER)
    if (!covers[k + 7] && covers[k + 4] > 6)
      spot = {
        x: index.x0 + (i + 0.5) * TILE + (covers[k] + covers[k + 2]) / 2,
        z: index.z0 + (j + 0.5) * TILE + (covers[k + 1] + covers[k + 3]) / 2,
        top: covers[k + 6],
      };
  assert.ok(spot, "no bridge in this tile");
  const below = downtown.air(ear(spot), 1);
  const above = downtown.air(ear({ ...spot, y: spot.top + 4 }), 1);
  assert.ok(below.echo > 0.15 && above.echo === 0);
  assert.ok(below.wind < above.wind);
  // A car below street level is inside, whatever the map says.
  assert.ok(downtown.air(ear({ y: -5 }), 1).echo > 0.4);
});

test("waves break on sand, water slaps at walls, and sheltered bays are calm", () => {
  // A round bay of 300 m in one corner and the open sea in the east.
  const size = 400;
  const at = (u, v) => {
    const bay = 7.5 - Math.hypot(u - 100, v - 100);
    return Math.min(Math.max(128 + Math.max(bay, u - 300) * 20 * 3.17, 0), 255);
  };
  const shore = places.shoreOf(at, size);
  let [bay, sea] = [0, 0];
  for (let k = 0; k < shore.length; k += places.SHORE) {
    const [x, , ox, oz, open] = shore.subarray(k);
    assert.ok(Math.abs(Math.hypot(ox, oz) - 1) < 1e-3);
    if (x < 4000) {
      bay++;
      assert.ok(open < 500, `${open} m in the bay`);
    } else {
      sea++;
      assert.ok(ox > 0.9, "the way out to sea");
      assert.ok(open > 1500, `${open} m at the sea`);
      assert.ok(Math.abs(x - 6000) < 25, `${x}`);
    }
  }
  assert.ok(bay > 6 && sea > 150);
  // The same shore, once with sand and once without.
  const tile = { ...downtown.tiles.values().next().value };
  tile.spots = new Float32Array(0);
  tile.from = new Uint16Array(places.CELLS ** 2 + 1);
  for (const [sand, kind, other] of [
    [1, "breaker", "wall"],
    [0, "wall", "breaker"],
  ]) {
    tile.sand = new Uint8Array((TILE / places.SAND) ** 2).fill(sand);
    const around = new hearing.Surroundings({ x0: 0, z0: 0 });
    around.shores.set("0_0", shore.slice());
    for (const key of ["2_1", "3_1"]) around.tiles.set(key, tile);
    const heard = kindsAt(around, { x: 5990, z: 3000 });
    assert.ok(heard.has(kind) && !heard.has(other), [...heard].join());
  }
});

test("each wave is heard when it is seen", () => {
  const noise = [0.5, 0.5, 0.4, 0.3];
  let last = 0;
  for (let time = 0; time < 200; time += 0.7) {
    const wave = hearing.waveOf(hearing.waveAfter(time, noise), noise);
    assert.ok(wave.time > time - 1e-6 && wave.time <= time + BEAT + 1e-6);
    // surf.ts: a wave reaches the sand when t / BEAT + lag is whole.
    const beat = wave.time / BEAT + noise[3] * 1.25 + 0.11;
    assert.ok(Math.abs(beat - Math.round(beat)) < 1e-6);
    assert.ok(wave.size > 0.1 && wave.size < 1.5);
    assert.ok(
      Math.abs(wave.time - wave.breaks - travel(2 + 6 * wave.size)) < 1e-9,
    );
    assert.ok(wave.number >= last);
    last = wave.number;
  }
});

test("files of places hold numbers inside the emirate and nothing else gets in", () => {
  const extras = hearing.readExtras(
    JSON.parse(read("sounds.json")),
    existsSync(new URL("../public/dubai/flags.json", import.meta.url))
      ? JSON.parse(read("flags.json"))
      : [],
  );
  for (const kind of ["spray", "transformer", "escalator", "shaft", "pontoon"])
    assert.ok(extras.places[kind]?.length > 30, kind);
  for (const list of Object.values(extras.places))
    for (let k = 0; k < list.length; k += 3) {
      assert.ok(list[k] > index.x0 && list[k + 1] > index.z0);
      assert.ok(list[k + 2] >= 0 && list[k + 2] < 400);
    }
  assert.ok(read("sounds.json").length < 40e3);
  for (const bad of [
    null,
    7,
    [1, 2],
    { fountain: [1, 2] },
    { other: [1, 2, 3] },
  ])
    assert.deepEqual(hearing.readExtras(bad, "x"), { places: {}, flags: [] });
  assert.deepEqual(
    hearing.readExtras({ fountain: [1, 2, "3"] }, [[1, 2, 3, 0], [1, 2], null])
      .flags,
    [[1, 2, 3, 0]],
  );
});

test("nothing that lives or drives is among the sounds", () => {
  const banned =
    /bird|dog|insect|cricket|voice|prayer|engine|horn|train|boat|^car/;
  for (const name of [...sounds, ...Object.keys(hearing.natures)])
    assert.ok(!banned.test(name), name);
});

// ----- the player's volume -----

const store = new Map();
beforeEach(() => {
  store.clear();
  globalThis.localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, String(value)),
  };
});
afterEach(() => {
  for (const name of ["localStorage", "document", "window", "location"])
    delete globalThis[name];
});

test("the volume is saved, and anything odd counts as the usual one", () => {
  assert.equal(savedVolume(), USUAL);
  saveVolume(0.35);
  assert.equal(savedVolume(), 0.35);
  for (const bad of ["", " ", "loud", "-1", "1.2", "NaN", "Infinity", "null"]) {
    store.set("japps:dubai-drive:volume", bad);
    assert.equal(savedVolume(), USUAL, bad);
  }
  globalThis.localStorage.getItem = () => {
    throw new Error("private");
  };
  assert.equal(savedVolume(), USUAL);
  assert.equal(gainOf(0), 0);
  assert.equal(gainOf(1), 1);
});

// ----- the engine, against a stand-in for the browser's audio -----

class Param {
  value = 0;
  setTargetAtTime(value) {
    this.value = value;
  }
  setValueAtTime(value) {
    this.value = value;
  }
  linearRampToValueAtTime(value) {
    this.value = value;
  }
  setValueCurveAtTime(values) {
    this.value = values.at(-1);
  }
  cancelScheduledValues() {}
}
class Node {
  gain = new Param();
  frequency = new Param();
  Q = new Param();
  playbackRate = new Param();
  positionX = new Param();
  positionY = new Param();
  positionZ = new Param();
  constructor(context) {
    this.context = context;
  }
  connect(to) {
    return to;
  }
  disconnect() {}
  start(at, from) {
    this.ends = Math.max(at, this.context.currentTime) + 9;
    this.context.started.push({ node: this, at, from });
    this.context.sounding.add(this);
  }
  stop() {
    this.context.sounding.delete(this);
  }
}
class Context {
  currentTime = 0;
  state = "running";
  started = [];
  sounding = new Set();
  destination = {};
  calls = [];
  createGain = () => new Node(this);
  createBiquadFilter = () => new Node(this);
  createPanner = () => new Node(this);
  createConvolver = () => new Node(this);
  createBufferSource = () => new Node(this);
  createBuffer = () => ({ duration: 9, copyToChannel() {} });
  async resume() {
    this.calls.push("resume");
    this.state = "running";
  }
  async suspend() {
    this.calls.push("suspend");
    this.state = "suspended";
  }
  async close() {
    this.calls.push("close");
    this.state = "closed";
  }
}
const clip = () => ({ buffer: { duration: 9 }, peak: 1 });
const options = {
  spatial: false,
  most: 5,
  noise: () => new Uint8Array(256 * 256 * 4).fill(99),
  gustAt: steady,
  random: () => 0.5,
};

test("turning the head swaps left and right", () => {
  const context = new Context();
  const around = new hearing.Surroundings(index);
  around.extras = { places: { transformer: [20500, 9000, 2] }, flags: [] };
  const mixer = new Mixer(context, around, clip, options);
  const panners = [];
  context.createPanner = () => {
    const node = new Node(context);
    panners.push(node);
    return node;
  };
  // It stands 20 m east of somebody who looks north.
  const here = { x: 20480, z: 9000 };
  mixer.plan(ear(here));
  const { positionX, positionZ } = panners[0];
  assert.ok(positionX.value > 15 && Math.abs(positionZ.value) < 0.1);
  mixer.turn(ear({ ...here, heading: 180 }));
  assert.ok(positionX.value < -15);
  mixer.turn(ear({ ...here, heading: 90 }));
  assert.ok(Math.abs(positionX.value) < 0.1 && positionZ.value < -15, "ahead");
  mixer.dispose();
  assert.equal(context.sounding.size, 0);
});

test("waves keep coming when the picture stutters or its clock jumps", () => {
  const context = new Context();
  const around = new hearing.Surroundings({ x0: 0, z0: 0 });
  // A straight beach, 20 m to the east.
  around.collect = (part, _, __, out) => {
    if (part === 0) out.push(voice("breaker", 20, 0, -5));
  };
  const mixer = new Mixer(context, around, clip, options);
  const waves = (from, to, clock) => {
    const before = context.started.length;
    for (let t = from; t < to; t += 0.15) {
      context.currentTime = t;
      mixer.plan(ear({ time: clock(t) }));
    }
    return context.started.length - before;
  };
  const usual = 30 / BEAT;
  assert.ok(waves(0, 30, (t) => 500 + t) >= usual - 1);
  assert.ok(waves(30, 60, (t) => t - 30) >= usual - 2, "after a jump back");
  assert.ok(waves(60, 90, (t) => 30 + (t - 60) * 0.3) >= usual - 2, "slow");
  mixer.dispose();
});

test("a flight across the city keeps few voices and leaves none behind", () => {
  const context = new Context();
  const mixer = new Mixer(context, downtown, clip, { ...options, most: 8 });
  let [most, panners] = [0, 0];
  context.createPanner = () => {
    panners++;
    return new Node(context);
  };
  for (let t = 0; t < 600; t += 0.15) {
    context.currentTime = t;
    const a = t / 20;
    mixer.plan(
      ear({
        x: 300 + Math.cos(a) * 600,
        z: 300 + Math.sin(a) * 500,
        y: 2 + 60 * (1 + Math.sin(t / 7)),
        time: t,
      }),
    );
    most = Math.max(most, mixer.voices.length);
    assert.ok(mixer.voices.length <= 8);
    // Fading ones and beds come on top for a moment.
    assert.ok(mixer.count <= 26, `${mixer.count} at ${t} s`);
    for (const node of context.sounding)
      if (node.onended && !node.loop && context.currentTime > node.ends) {
        context.sounding.delete(node);
        node.onended();
      }
    // Directions are costly to make, so they are used again.
    assert.ok(panners <= 24, `${panners} made`);
  }
  assert.ok(most > 4);
  mixer.dispose();
  assert.equal(context.sounding.size, 0);
});

test("muted, hidden or out of view nothing sounds and nothing is worked out", async () => {
  const page = new EventTarget();
  page.hidden = false;
  const frames = [];
  globalThis.document = page;
  globalThis.window = {
    setTimeout: (f) => setTimeout(f, 0),
    clearTimeout,
  };
  globalThis.location = { origin: "http://localhost" };
  globalThis.requestAnimationFrame = (f) => frames.push(f);
  globalThis.cancelAnimationFrame = () => {
    frames.length = 0;
  };
  const fetched = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: false });
  const workers = [];
  globalThis.Worker = class {
    constructor() {
      workers.push(this);
    }
    postMessage(order) {
      this.order = order;
    }
    terminate() {
      this.gone = true;
    }
  };
  const context = new Context();
  const ambience = new Ambience(context, index, false);
  let asked = 0;
  const city = {
    controls: {
      pose: { x: 0, z: 0, altitude: 2, heading: 0, pitch: 0 },
    },
    camera: { position: { y: 5 } },
    clock: 10,
    dark: 0,
    showing: true,
    terrain: () => {
      asked++;
      return 3;
    },
    dunes: () => 0,
  };
  const wait = () => new Promise((done) => setTimeout(done, 20));
  ambience.city = city;
  ambience.setVolume(0);
  await wait();
  assert.equal(frames.length, 0);
  assert.equal(asked, 0);
  assert.equal(workers.length, 0);
  ambience.setVolume(0.6);
  assert.ok(context.calls.includes("resume"));
  assert.equal(frames.length, 1);
  frames.shift()(16);
  assert.equal(asked, 1);
  assert.equal(workers.length, 1);
  // Away from the page.
  page.hidden = true;
  page.dispatchEvent(new Event("visibilitychange"));
  await wait();
  assert.equal(context.state, "suspended");
  assert.equal(frames.length, 0);
  page.hidden = false;
  page.dispatchEvent(new Event("visibilitychange"));
  await wait();
  assert.equal(context.state, "running");
  // Muted while playing.
  ambience.setVolume(0);
  await wait();
  assert.equal(context.state, "suspended");
  // The picture has scrolled out of view.
  city.showing = false;
  ambience.setVolume(0.6);
  await wait();
  assert.equal(frames.length, 0);
  city.showing = true;
  await wait();
  assert.equal(context.state, "running");
  ambience.dispose();
  await wait();
  assert.equal(context.state, "closed");
  assert.ok(workers.every((w) => w.gone));
  assert.equal(frames.length, 0);
  globalThis.fetch = fetched;
  for (const name of [
    "requestAnimationFrame",
    "cancelAnimationFrame",
    "Worker",
  ])
    delete globalThis[name];
});

test("a loop moves on through its strip, and only a steady tone runs round", () => {
  const context = new Context();
  const chances = [0.1, 0.9, 0.4, 0.7, 0.25];
  let k = 0;
  const read = (steady) =>
    new Reading(context, {
      buffer: { duration: 10 },
      to: {},
      random: () => chances[k++ % chances.length],
      steady,
    });
  const [moving, tone] = [read(false), read(true)];
  for (let t = 0; t < 120; t += 0.15) {
    context.currentTime = t;
    moving.keep();
    tone.keep();
  }
  const [first, still, ...later] = context.started;
  assert.equal(still.at, 0);
  const all = [first, ...later];
  assert.ok(all.length > 11, `${all.length} places in two minutes`);
  for (const [i, { at, from }] of later.entries()) {
    // Before the strip has come round once, and never where it stood.
    assert.ok(at - all[i].at < 10, `${at - all[i].at} s in one place`);
    const stood = (all[i].from + at - all[i].at) % 10;
    const off = Math.abs(stood - from);
    assert.ok(Math.min(off, 10 - off) > 2.9, `${off} s further`);
  }
  moving.stop();
  tone.stop();
  assert.equal(context.sounding.size, 0);
});
