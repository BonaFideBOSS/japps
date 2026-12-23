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
const { compress, halve } = await import(`${game}/compress.ts`);
const { Governor, LADDER } = await import(`${game}/governor.ts`);
const { guessLevel, LEVELS, qualityOf, savedChoice, saveChoice } = await import(
  `${game}/quality.ts`
);
const { heap } = await import(`${game}/rubble.ts`);

const device = { card: "", touch: false, cores: 8, memory: 8, texture: 16384 };

test("devices start at a level they can hold", () => {
  const guess = (more) => guessLevel({ ...device, ...more });
  assert.equal(guess({ card: "NVIDIA GeForce RTX 3060" }), "high");
  assert.equal(guess({ card: "ANGLE (Apple, Apple M2, OpenGL 4.1)" }), "high");
  assert.equal(guess({ card: "ANGLE (Intel, Iris(R) Xe Graphics)" }), "medium");
  assert.equal(guess({ card: "Google SwiftShader" }), "low");
  assert.equal(guess({ card: "Apple GPU", touch: true, cores: 6 }), "medium");
  assert.equal(
    guess({ card: "Adreno (TM) 740", touch: true, cores: 8 }),
    "medium",
  );
  assert.equal(guess({ card: "Mali-G57", touch: true, cores: 8 }), "low");
  assert.equal(guess({ texture: 4096 }), "low");
});

test("each level asks for at least as much as the one below", () => {
  const all = LEVELS.map(qualityOf);
  for (const key of ["tileRadius", "shadow", "pixels", "mirror", "leaves"])
    for (let i = 1; i < all.length; i++)
      assert.ok(all[i][key] >= all[i - 1][key], `${all[i].level} ${key}`);
});

test("only known graphics settings are read back", () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
  };
  try {
    assert.equal(savedChoice(), "auto");
    saveChoice("ultra");
    assert.equal(savedChoice(), "ultra");
    for (const key of store.keys()) store.set(key, "{broken");
    assert.equal(savedChoice(), "auto");
    globalThis.localStorage.getItem = () => {
      throw new Error("blocked");
    };
    assert.equal(savedChoice(), "auto");
  } finally {
    delete globalThis.localStorage;
  }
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
  // Smooth on the screen, but the card has no time left for driving.
  const full = new Governor();
  for (let i = 0; i < 1200; i++) full.feed(16.7, 16.2);
  assert.ok(full.rung > 0);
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

test("boulders fill a breakwater and slope down to the water", () => {
  const outline = [0, 0, 60, 0, 60, 14, 0, 14];
  const stones = [];
  heap(outline, 0.4, 1.8, stones);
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
