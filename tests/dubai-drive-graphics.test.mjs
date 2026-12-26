import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({
  resolve(specifier, context, next) {
    if (/^\.{1,2}\//.test(specifier) && !/\.\w+$/.test(specifier))
      return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});
const game = "../src/features/games/dubai-drive";
const { compress, compressSpread, halve, spread } = await import(
  `${game}/compress.ts`
);
const { Governor, LADDER } = await import(`${game}/governor.ts`);
const { guessShare, qualityOf, savedChoice, saveChoice } = await import(
  `${game}/quality.ts`
);
const { floats } = await import(`${game}/search.ts`);
const { heap, outline } = await import(`${game}/rubble.ts`);
const { ballAround, measure, split, weld } = await import(`${game}/mesh.ts`);

const device = { card: "", touch: false, cores: 8, memory: 8, texture: 16384 };

test("devices start with a quality they can hold", () => {
  const guess = (more) => guessShare({ ...device, ...more });
  const strong = [
    "NVIDIA GeForce RTX 3060",
    "ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)",
    "ANGLE (Apple, ANGLE Metal Renderer: Apple M1 Pro, Unspecified Version)",
  ];
  for (const card of strong) assert.equal(guess({ card }), 0.8, card);
  assert.equal(guess({ card: "ANGLE (Apple, Apple M1, OpenGL 4.1)" }), 0.7);
  assert.equal(guess({ card: "ANGLE (Intel, Iris(R) Xe Graphics)" }), 0.35);
  assert.equal(guess({ card: "Google SwiftShader" }), 0);
  const phone = { touch: true, cores: 8 };
  assert.equal(guess({ ...phone, card: "Apple GPU", cores: 6 }), 0.35);
  assert.equal(guess({ ...phone, card: "Adreno (TM) 740" }), 0.35);
  assert.equal(guess({ ...phone, card: "Mali-G57" }), 0.05);
  assert.equal(guess({ texture: 4096 }), 0);
});

test("moving the slider up never takes anything away", () => {
  const all = Array.from({ length: 21 }, (_, i) => qualityOf(i / 20));
  for (let i = 1; i < all.length; i++)
    for (const [key, value] of Object.entries(all[i]))
      if (typeof value === "number")
        assert.ok(value >= all[i - 1][key], `${key} at ${all[i].share}`);
  const [low, high] = [all[0], all.at(-1)];
  for (const key of ["leaves", "streets", "fit", "reach", "pixels"])
    assert.ok(high[key] > low[key] * 3, key);
  assert.deepEqual({ ...qualityOf(-1), share: 0 }, low);
  assert.deepEqual({ ...qualityOf(7), share: 1 }, high);
});

test("only known graphics settings are read back", () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
  };
  try {
    assert.equal(savedChoice(), "auto");
    saveChoice(0.85);
    assert.equal(savedChoice(), 0.85);
    saveChoice("auto");
    assert.equal(savedChoice(), "auto");
    const [key] = store.keys();
    // Names saved before there was a slider.
    store.set(key, "high");
    assert.equal(savedChoice(), 0.7);
    for (const broken of ["{broken", "7", "-1", "NaN", "toString"]) {
      store.set(key, broken);
      assert.equal(savedChoice(), "auto", broken);
    }
    globalThis.localStorage.getItem = () => {
      throw new Error("blocked");
    };
    assert.equal(savedChoice(), "auto");
  } finally {
    delete globalThis.localStorage;
  }
});

test("a quality the player chose only ever costs resolution", () => {
  const g = new Governor();
  g.reset(true);
  for (let i = 0; i < 2000; i++) g.feed(80, 70);
  assert.ok(g.rung > 0);
  assert.ok(g.effort.scale >= 0.75);
  assert.deepEqual({ ...g.effort, scale: 1 }, LADDER[0]);
});

test("the governor saves step by step and recovers when there is room", () => {
  const g = new Governor();
  const run = (gap, card, seconds) => {
    for (let t = 0; t < seconds * 1000; t += gap) g.feed(gap, card);
  };
  run(16.7, 6, 20);
  assert.equal(g.rung, 0, "a fast device keeps everything");
  run(34, 30, 12);
  assert.ok(g.rung > 0, "late frames cost detail");
  const low = g.rung;
  run(16.7, 5, 90);
  assert.ok(g.rung < low, "and it comes back");
  run(90, null, 60);
  assert.equal(g.rung, LADDER.length - 1);
  const before = g.rung;
  g.feed(5000, null);
  assert.equal(g.rung, before, "a hidden tab is no reason to change");
  // A card that keeps up slows its clock until its work fills the frame: with every
  // frame on time that is no reason to blur the picture.
  const even = new Governor();
  for (let i = 0; i < 3600; i++) even.feed(16.7, 16.2);
  assert.equal(even.rung, 0, "smooth and sharp stays as it is");
  // With frames slipping now and then the same figure means that it is full.
  const full = new Governor();
  for (let i = 0; i < 1200; i++) full.feed(i % 8 ? 16.7 : 33.4, 16.2);
  assert.ok(full.rung > 0);
  // Once lowered, the picture gets sharp again although the clock hides the room.
  const back = new Governor();
  for (let i = 0; i < 600; i++) back.feed(40, 38);
  for (let i = 0; i < 60 * 120; i++) back.feed(16.7, 15.5);
  assert.equal(back.rung, 0, "nothing stays blurred on a smooth screen");
});

test("every step of the ladder is cheaper than the one before", () => {
  for (let i = 1; i < LADDER.length; i++) {
    const [a, b] = [LADDER[i - 1], LADDER[i]];
    assert.ok(b.scale <= a.scale && b.range <= a.range);
    assert.ok(+b.corners <= +a.corners && +b.mirror <= +a.mirror);
  }
});

/** A soft picture with a few hard edges and three levels of alpha. */
function picture(n) {
  const p = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4;
      const v = 120 + 60 * Math.sin(x / 9) + 40 * Math.cos(y / 13);
      p[i] = v;
      p[i + 1] = v * 0.8;
      p[i + 2] = x > n / 2 ? 40 : v * 0.6;
      p[i + 3] = y < n / 3 ? 0 : x % 32 < 16 ? 255 : 230;
    }
  return p;
}

/** Colours of one block as the graphics card reads them. */
function readBC(data, at) {
  const [hi, lo] = [
    data[at] | (data[at + 1] << 8),
    data[at + 2] | (data[at + 3] << 8),
  ];
  const wide = (v) => [
    ((v >> 11) * 255) / 31,
    (((v >> 5) & 63) * 255) / 63,
    ((v & 31) * 255) / 31,
  ];
  const [a, b] = [wide(hi), wide(lo)];
  const mix = (t) => a.map((v, i) => v + (b[i] - v) * t);
  const steps = [a, b, mix(1 / 3), mix(2 / 3)];
  return (x, y) => steps[(data[at + 4 + y] >> (x * 2)) & 3];
}

test("packed pictures keep their colours, alpha and all smaller sizes", () => {
  const n = 64;
  const p = picture(n);
  const { levels, alpha } = compress(p, n, n, "bc", true);
  assert.equal(alpha, true);
  assert.deepEqual(
    levels.map((l) => l.width),
    [64, 32, 16, 8, 4, 2, 1],
  );
  assert.equal(levels[0].data.length, n * n);
  assert.equal(levels.at(-1).data.length, 16);
  let error = 0;
  let worst = 0;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const at = ((y >> 2) * (n / 4) + (x >> 2)) * 16;
      const color = readBC(levels[0].data, at + 8)(x & 3, y & 3);
      const i = (y * n + x) * 4;
      for (let c = 0; c < 3; c++) error += (color[c] - p[i + c]) ** 2;
      // Alpha: two ends, met exactly, and six steps between them.
      const [a0, a1] = [levels[0].data[at], levels[0].data[at + 1]];
      const bit = ((y & 3) * 4 + (x & 3)) * 3;
      const byte = at + 2 + (bit >> 3);
      const code =
        ((levels[0].data[byte] | ((levels[0].data[byte + 1] ?? 0) << 8)) >>
          (bit & 7)) &
        7;
      const a =
        code === 0 ? a0 : code === 1 ? a1 : a0 + ((a1 - a0) * (code - 1)) / 7;
      worst = Math.max(worst, Math.abs(a - p[i + 3]));
    }
  const noise = 10 * Math.log10(255 ** 2 / (error / (n * n * 3)));
  assert.ok(noise > 33, `${noise.toFixed(1)} dB`);
  assert.ok(worst <= 1, `alpha is off by ${worst}`);
});

test("half see-through leaves stay as bright in every smaller size", () => {
  // Every other pixel is a leaf of one green, already dimmed by its alpha.
  const n = 32;
  const p = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++)
    if ((i + (i >> 5)) % 2) p.set([90, 140, 60, 255], i * 4);
  const [, , , , last] = compress(p, n, n, "bc", true, true).levels;
  const alpha = last.data[0] / 255;
  const [, green] = readBC(last.data, 8)(0, 0);
  const light = (green / 255) ** 2.2 / alpha;
  assert.ok(Math.abs(light / (140 / 255) ** 2.2 - 1) < 0.15, `${light}`);
});

test("pictures stay plain where the device cannot read blocks", () => {
  const p = picture(8);
  assert.equal(compress(p, 8, 8, null, false), null);
  assert.equal(compress(p, 8, 8, "etc", true), null);
  assert.equal(compress(p, 8, 8, "etc", false).levels[0].data.length, 32);
  assert.equal(halve(p, 8, 8).length, 4 * 4 * 4);
});

test("only buildings and stations have their names over the city", () => {
  assert.ok(floats(9, "Burj Khalifa"));
  assert.ok(floats(7, "Emirates Tower Metro Station"));
  assert.ok(floats(7, "Business Bay 2 Bus Station"));
  for (const name of [
    "View On Website",
    "Nepali Travel and Tourism L.L.C",
    "Creek - Metro Station Green Line, Subwat Stn",
  ])
    assert.ok(!floats(7, name), name);
  assert.ok(!floats(1, "Airport Road Cafe"));
});

test("boulders fill a breakwater and slope down to the water", () => {
  const stones = [];
  heap([0, 0, 60, 0, 60, 14, 0, 14], 0.4, 1.8, stones);
  assert.ok(stones.length / 5 > 250, `${stones.length / 5} boulders`);
  const [rim, core] = [[], []];
  for (let i = 0; i < stones.length; i += 5) {
    const [x, y, z, , size] = stones.slice(i, i + 5);
    assert.ok(x > -2.5 && x < 62.5 && z > -2.5 && z < 16.5, `${x}, ${z}`);
    assert.ok(size > 0.3 && size < 1.6);
    if (z > 5 && z < 9 && x > 5 && x < 55) core.push(y);
    else if (z < -0.8) rim.push(y);
  }
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  assert.ok(mean(core) > mean(rim) + 0.8);
});

test("a point only has to look at the edges of a breakwater near it", () => {
  // A star with a bay, a sliver and edges much longer than the squares.
  const star = [];
  for (let k = 0; k < 60; k++) {
    const r = 30 + 22 * Math.sin(k * 2.4) + (k % 7) * 3;
    star.push(Math.cos(k / 9.55) * r - 200, Math.sin(k / 9.55) * r + 90);
  }
  for (const flat of [star, [0, 0, 300, 4, 300, 5, 0, 1.2]]) {
    const n = flat.length / 2;
    const exact = (x, z) => {
      let [best, inside] = [Infinity, false];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [ax, az, bx, bz] = [
          ...flat.slice(j * 2, j * 2 + 2),
          ...flat.slice(i * 2, i * 2 + 2),
        ];
        const [dx, dz] = [bx - ax, bz - az];
        const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz);
        const s = Math.min(Math.max(t, 0), 1);
        best = Math.min(best, Math.hypot(ax + dx * s - x, az + dz * s - z));
        if (bz > z !== az > z && x < (dx * (z - az)) / dz + ax)
          inside = !inside;
      }
      return inside ? best : -best;
    };
    const reach = 3;
    const quick = outline(flat, reach);
    const [x0, z0] = flat === star ? [-290, 0] : [-10, -10];
    for (let k = 0; k < 9000; k++) {
      const x = x0 + ((k * 0.754877) % 1) * (flat === star ? 180 : 320);
      const z = z0 + ((k * 0.569841) % 1) * (flat === star ? 180 : 25);
      const [e, q] = [exact(x, z), quick(x, z)];
      if (Math.abs(e) <= reach) assert.ok(Math.abs(e - q) < 1e-9, `${e} ${q}`);
      else assert.ok(Math.sign(e) === Math.sign(q) && Math.abs(q) >= reach);
    }
  }
});

test("the longest breakwaters are ribbons of rock, and yards behind them level", () => {
  // Three kilometres long, slanted, 12 m wide: a rectangle of open water around it.
  const [along, across] = [
    [2400, 1800],
    [-7.2, 9.6],
  ];
  const ribbon = [
    0,
    0,
    ...along,
    along[0] + across[0],
    along[1] + across[1],
    ...across,
  ];
  const stones = [];
  heap(ribbon, 0, 1.8, stones);
  const count = stones.length / 5;
  // About one for every two square metres, and a second row along the edge.
  assert.ok(count > 25000 && count < 35000, `${count} boulders`);
  const far = outline(ribbon, 20);
  for (let i = 0; i < stones.length; i += 5)
    assert.ok(far(stones[i], stones[i + 2]) > -2.5);
  const yard = [];
  heap([0, 0, 200, 0, 200, 200, 0, 200], 0, 1.8, yard);
  for (let i = 0; i < yard.length; i += 5) {
    const [x, z] = [yard[i], yard[i + 2]];
    assert.ok(Math.min(x, z, 200 - x, 200 - z) < 15, `rock at ${x}, ${z}`);
  }
});

test("meshes come from the worker with a ball around them", () => {
  const mesh = (position) => ({
    position: new Float32Array(position),
    index: new Uint32Array([0, 1, 2]),
    extra: {},
  });
  const [a, b] = [mesh([0, 0, 0, 4, 0, 0, 0, 2, 0]), mesh([1, 1, 1, 1, 1, 9])];
  measure({ tile: { walls: a, parts: [{ data: b, x: 3 }], xz: [1, 2, 3] } });
  assert.deepEqual(a.ball, [2, 1, 0, Math.hypot(2, 1)]);
  assert.deepEqual(b.ball, [1, 1, 5, 4]);
  assert.deepEqual(ballAround(a.position), a.ball);
});

test("joining equal corners and cutting into pieces keeps every triangle", () => {
  // Four squares side by side, each with corners of its own, as strips come.
  const [position, code, index] = [[], [], []];
  for (let k = 0; k < 4; k++) {
    const x = k * 400 - 800;
    position.push(x, 0, 0, x + 400, 0, 0, x + 400, 0, 9, x, 0, 9);
    code.push(...[1, 2, 2, 1].flatMap((v) => [v, 0, 0, 7]));
    index.push(...[0, 1, 2, 0, 2, 3].map((v) => v + k * 4));
  }
  const mesh = {
    position: new Float32Array(position),
    index: new Uint32Array(index),
    extra: { aCode: [new Uint8Array(code), 4] },
  };
  const faces = (list) =>
    list
      .flatMap(({ position: p, index: q }) =>
        Array.from({ length: q.length / 3 }, (_, t) =>
          [0, 1, 2]
            .map((c) => [...p.slice(q[t * 3 + c] * 3, q[t * 3 + c] * 3 + 3)])
            .join("/"),
        ),
      )
      .sort();
  const joined = weld(mesh);
  // The second square starts with another code than the first one ends with.
  assert.equal(joined.position.length / 3, 16);
  const same = weld({ ...mesh, extra: { aCode: [new Uint8Array(64), 4] } });
  assert.equal(same.position.length / 3, 10);
  for (const list of [[joined], [same], split(same, 2), split(same, 99, true)])
    assert.deepEqual(faces(list), faces([mesh]));
  assert.equal(split(same, 99, true).length, 4);
  measure(same);
  assert.ok(same.index instanceof Uint16Array);
});

test("the faint edge of painted ground keeps the colour of the paint", () => {
  const n = 16;
  const p = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4;
      // Sand-coloured paint fades out towards the right.
      const a = Math.max(255 - x * 32, 0);
      if (a) p.set([190, 180, 162, a], i);
    }
  const levels = spread(p, n, n);
  assert.equal(levels.length, 5);
  for (const { p: q } of levels)
    for (let i = 0; i < q.length; i += 4) {
      assert.ok(Math.abs(q[i] - 190) < 4, `red ${q[i]}`);
      assert.ok(Math.abs(q[i + 2] - 162) < 4, `blue ${q[i + 2]}`);
    }
  assert.equal(levels[0].p[3], 255);
  assert.equal(levels[0].p[(n - 1) * 4 + 3], 0);
  assert.equal(compressSpread(levels, "bc").levels.length, 5);
  assert.equal(compressSpread(levels, "etc"), null);
});
