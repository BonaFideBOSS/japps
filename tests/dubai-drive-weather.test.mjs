// Weather and lamps: what a clear sky costs nothing, what fog and rain change, and
// the file with the lamps of all hand-made places.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { file, game, leave } from "../scripts/dubai-map/workbench.mjs";

const { under, weatherUniforms, Rain } = await import(`${game}/weather.ts`);
const { weathers } = await import(`${game}/weathers.ts`);
const { packLamps, readLamps } = await import(`${game}/landmarks/lights.ts`);
leave();

const noon = {
  ...{ elevation: 41, azimuth: 222, sun: "#ffefdf", power: 6.3 },
  ...{ sky: "#4a88cc", horizon: "#d6d3ce", seaward: "#acc4d6" },
  ...{ ambient: 0.74, shade: "#eef2f8", bounce: "#a08e76" },
  ...{ night: 0, exposure: 0.9, haze: 1.4e-4 },
};
const night = {
  ...{ ...noon, power: 0.07, sky: "#17213f", horizon: "#28242c" },
  ...{ ambient: 0.46, night: 1, exposure: 2.35, haze: 9e-5 },
};

test("a clear sky leaves the light of every hour as it is", () => {
  assert.equal(under(noon, noon, "clear"), noon);
  assert.equal(under(night, noon, "clear"), night);
  const { uFog, uRain } = weatherUniforms;
  assert.equal(uFog.value.w, 0);
  assert.deepEqual(uRain.value.toArray(), [0, 0, 0, 0]);
});

test("every other weather changes day and night, and clears up again", () => {
  for (const { id } of weathers.slice(1))
    for (const hour of [noon, night]) {
      const made = under(hour, noon, id);
      assert.notEqual(made, hour, id);
      assert.equal(made.night, hour.night);
      assert.ok(made.haze >= hour.haze, id);
      assert.match(made.horizon, /^#[0-9a-f]{6}$/);
      assert.equal(weatherUniforms.uFog.value.w, id === "fog" ? 1 : 0);
      assert.equal(weatherUniforms.uRain.value.x, id === "rain" ? 1 : 0);
    }
  under(noon, noon, "clear");
  assert.equal(weatherUniforms.uRain.value.x, 0);
});

test("a night stays dark under any weather", () => {
  const level = (hex) => Number.parseInt(hex.slice(1, 3), 16);
  for (const { id } of weathers) {
    const made = under(night, noon, id);
    assert.ok(level(made.horizon) < 90, `${id} ${made.horizon}`);
    assert.ok(made.power < 0.12, `${id} ${made.power}`);
  }
  under(noon, noon, "clear");
});

test("rain rests for people who prefer little motion", () => {
  const rain = new Rain(10);
  rain.set(true, 1);
  assert.equal(rain.update(5, 1, 0.001, true), 0);
  assert.equal(rain.mesh.material.uniforms.uTime.value, 0);
  let flashes = 0;
  for (let k = 0; k < 600; k++)
    flashes += rain.update(k / 10, 0.1, 0.001, false) > 0;
  assert.ok(flashes > 0 && flashes < 60, `${flashes}`);
  rain.set(false, 1);
  assert.equal(rain.update(9, 1, 0.001, false), 0);
  rain.dispose();
});

test("lamps come out of their file as they went in", () => {
  const list = [
    new Float32Array([1.5, 4.2, -300.4, 1, 0.5, 0.1, 0.4, 1]),
    new Float32Array(0),
    new Float32Array([0, 12, 9, 0.2, 0.6, 1, 0.01, 0, -7, 1, 2, 1, 1, 1, 6, 0]),
  ];
  const { buffer } = packLamps(list);
  const back = readLamps(buffer);
  assert.deepEqual(
    back.map((l) => l.length),
    [8, 0, 16],
  );
  back.forEach((l, i) => {
    l.forEach((v, k) => {
      const near = k % 8 === 6 ? list[i][k] * 0.07 : 0.06;
      assert.ok(Math.abs(v - list[i][k]) <= near, `${i} ${k}: ${v}`);
    });
  });
});

test("the map has lamps for every model it knows", {
  skip: !existsSync(new URL("../public/dubai/lamps.bin", import.meta.url)),
}, () => {
  const { buffer, byteOffset, byteLength } = file("lamps.bin");
  const lamps = readLamps(buffer.slice(byteOffset, byteOffset + byteLength));
  const { models } = JSON.parse(file("bodies.json"));
  assert.equal(lamps.length, models.length);
  const count = lamps.reduce((s, l) => s + l.length / 8, 0);
  assert.ok(count > 25000 && count < 90000, `${count}`);
  for (const [i, list] of lamps.entries())
    for (let k = 0; k < list.length; k += 8)
      assert.ok(
        Math.hypot(list[k], list[k + 2]) < models[i][3] / 10 + 60,
        `${models[i][0]}: a lamp ${Math.hypot(list[k], list[k + 2]) | 0} m off`,
      );
});
