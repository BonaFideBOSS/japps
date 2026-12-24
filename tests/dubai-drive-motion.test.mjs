import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
const wind = await import(`${game}/wind.ts`);
const { around, blow, breeze, gustAt, PACE, rest, TRAINS, windUniforms } = wind;
const { BEAT, travel } = await import(`${game}/surf.ts`);
const { FLAG, readPoles } = await import(`${game}/flags.ts`);
const { cornersOf } = await import(`${game}/beacons.ts`);
const { qualityOf } = await import(`${game}/quality.ts`);
const { shared, recipes } = await import(`${game}/shaders.ts`);
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the wind blows from the sea, gently, and never jumps", () => {
  const south = [Math.SQRT1_2, Math.SQRT1_2];
  let before = breeze(0, 0);
  for (let t = 0.5; t < 7200; t += 0.5) {
    const now = breeze(t, 0);
    assert.ok(Math.abs(Math.hypot(now.x, now.z) - 1) < 1e-9);
    assert.ok(now.x * south[0] + now.z * south[1] > Math.cos(0.45), `${t}`);
    assert.ok(now.strength > 0.6 && now.strength < 1.4, `${now.strength}`);
    assert.ok(Math.abs(now.strength - before.strength) < 0.01);
    assert.ok(Math.hypot(now.x - before.x, now.z - before.z) < 0.01);
    before = now;
  }
  assert.ok(breeze(100, 1).strength < breeze(100, 0).strength * 0.6);
  assert.deepEqual(breeze(77, 0), breeze(77, 0));
});

test("gusts travel with the wind, however long the game has run", () => {
  for (const t of [0, 40, 1234.5, 86400]) {
    const [a, b] = [breeze(t, 0), breeze(t + 0.01, 0)];
    for (const [axis, k] of [
      ["x", 0],
      ["z", 1],
    ])
      assert.ok(
        Math.abs((b.gone[k] - a.gone[k]) / 0.01 - PACE * a.strength * a[axis]) <
          0.01,
      );
  }
  // A front that passes one place arrives further downwind a little later.
  blow(500, 0);
  const [from, strength] = [breeze(500, 0), windUniforms.uWind.value.z];
  const here = [3, 40, 90].map((x) => gustAt(x, 7) / strength);
  blow(506, 0);
  const to = breeze(506, 0);
  const [dx, dz] = [0, 1].map((k) => to.gone[k] - from.gone[k]);
  [3, 40, 90].forEach((x, i) => {
    const there = gustAt(x + dx, 7 + dz) / windUniforms.uWind.value.z;
    assert.ok(Math.abs(there - here[i]) < 1e-6);
  });
  assert.ok(Math.hypot(dx, dz) > 25);
});

test("gusts differ from place to place but keep within bounds", () => {
  blow(60, 0);
  const all = [];
  for (let x = 0; x < 600; x += 7)
    for (let z = 0; z < 600; z += 7) all.push(gustAt(x, z));
  const [low, high] = [Math.min(...all), Math.max(...all)];
  assert.ok(low > 0.2 && high < 1.8 && high > low * 2.5, `${low} ${high}`);
  // The shaders work with the same three trains of gusts.
  for (const train of TRAINS)
    for (const k of train) assert.ok(wind.windShader.includes(k.toFixed(7)));
});

test("streets are calmer than the shore, and only the desert is dusty", () => {
  const settle = (built, inland, altitude = 2) => {
    Object.assign(around, { built, inland });
    for (let t = 0; t < 60; t += 0.1) blow(9000 + t, 0, altitude);
    const { uWind, uDust } = windUniforms;
    return [uWind.value.z / breeze(9059.9, 0).strength, uDust.value];
  };
  const [shore] = settle(0.6, 0);
  const [street, clean] = settle(12, 4000);
  const [above] = settle(12, 4000, 400);
  const [, dusty] = settle(0, 40000);
  assert.ok(street < 0.72 && shore > 1.1 && above > 0.95);
  assert.ok(clean < 0.02 && dusty > 0.98);
});

test("clouds and their shadows fade before the viewer reaches them", () => {
  const { value } = windUniforms.uCloud;
  windUniforms.uMotion.value = 2;
  blow(10, 0, 100);
  assert.deepEqual([value.z, value.w], [1, 1]);
  blow(10, 0, 1400);
  assert.deepEqual([value.z, value.w], [0, 0]);
  blow(10, 1, 0);
  assert.equal(value.w, 0, "the moon throws no shadows of clouds");
});

test("people who prefer little motion get still plants and slow water", () => {
  assert.equal(rest(true), 0.3);
  assert.equal(windUniforms.uWind.value.w, 0);
  // Whatever sways asks for this first.
  for (const file of ["foliage", "near-ground", "props", "landmarks/coat"])
    assert.match(read(`${game}/${file}.ts`), /uWind\.w > 0\./, file);
  assert.match(read(`${game}/flags.ts`), /uWind\.w\)/);
  assert.equal(rest(false), 1);
  assert.equal(windUniforms.uWind.value.w, 1);
});

test("the slider moves more things step by step", () => {
  const steps = [0, 0.33, 0.67, 1].map((share) => qualityOf(share).motion);
  assert.deepEqual(steps, [0, 1, 2, 3]);
});

test("waves slow down and draw together on their way to the beach", () => {
  assert.ok(BEAT >= 3 && BEAT <= 6);
  assert.ok(Math.abs(travel(0)) < 0.01);
  // Metres between one crest and the next, at a distance from the shore.
  const apart = (d) => {
    let e = d;
    while (travel(e) - travel(d) < BEAT) e += 0.01;
    return e - d;
  };
  assert.ok(apart(1) < apart(8) && apart(8) < apart(25));
  assert.ok(apart(8) > 5 && apart(8) < 14);
});

test("every flag flies from a mapped pole inside the map", () => {
  const poles = readPoles(JSON.parse(read("../public/dubai/flags.json")));
  const map = JSON.parse(read("../public/dubai/map.json"));
  assert.ok(poles.length > 40);
  for (const [x, z, height, flag] of poles) {
    assert.ok(x > map.x0 && x < map.x0 + map.nx * 8000);
    assert.ok(z > map.z0 && z < map.z0 + map.ny * 8000);
    assert.ok(height >= 5 && height <= 125);
    assert.ok(Object.values(FLAG).includes(flag));
  }
  assert.deepEqual(readPoles({}), []);
  assert.deepEqual(
    readPoles([[1, 2, 3], "x", null, [1, 2, Number.NaN, 0]]),
    [],
  );
  assert.deepEqual(readPoles([[1, 2, -3, 0]]), []);
});

test("warning lights stand on the corners of a roof", () => {
  const turn = 0.6;
  const [a, b] = cornersOf(100, 50, 20, 12, turn);
  assert.ok(Math.abs((a[0] + b[0]) / 2 - 100) < 1e-9);
  assert.ok(Math.abs((a[1] + b[1]) / 2 - 50) < 1e-9);
  const [dx, dz] = [a[0] - 100, a[1] - 50];
  const u = dx * Math.cos(turn) + dz * Math.sin(turn);
  const v = dz * Math.cos(turn) - dx * Math.sin(turn);
  assert.ok(u > 15 && u < 20 && v > 9 && v < 12);
  assert.equal(cornersOf(0, 0, 4, 4, 0).length, 1);
});

test("one set of uniforms moves everything; no object has its own", async () => {
  for (const [name, uniform] of Object.entries(windUniforms))
    assert.equal(shared[name], uniform);
  const { boulderMaterial } = await import(`${game}/rock.ts`);
  const { propMaterial } = await import(`${game}/props.ts`);
  const { coat, onWheel } = await import(`${game}/landmarks/coat.ts`);
  const wheels = [1, 2].map(() => onWheel({ hub: 130, rate: 0.003 }));
  const all = [boulderMaterial(), propMaterial(), coat(), ...wheels];
  for (const material of all) {
    const shader = { uniforms: {}, vertexShader: "", fragmentShader: "" };
    material.onBeforeCompile(shader);
    for (const [name, uniform] of Object.entries(windUniforms))
      assert.equal(shader.uniforms[name], uniform);
  }
  // Both wheels are one program, whatever their settings.
  const key = (m) => m.customProgramCacheKey();
  assert.equal(key(wheels[0]), key(wheels[1]));
  assert.notEqual(key(wheels[0]), key(coat()));
  // Settings are plain numbers, so models still travel from the worker.
  const { uniforms } = recipes.get(wheels[0]).edits;
  assert.ok(Object.values(uniforms).every((u) => typeof u.value === "number"));
});
