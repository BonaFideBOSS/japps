import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const game = new URL("../src/features/games/dubai-drive", import.meta.url);
const { pieces } = await import(`${game}/metro/data.ts`);
const map = JSON.parse(
  readFileSync(new URL("../public/dubai/metro.json", import.meta.url)),
);

/** Points of a line as [x, z, rail, ground]. */
const points = ({ p }) =>
  Array.from({ length: p.length / 4 }, (_, i) => p.slice(i * 4, i * 4 + 4));
const twins = map.lines.filter((l) => l.twin === 1);
const doubles = map.lines.filter((l) => l.twin);

test("the metro has every open station of both lines once", () => {
  const codes = (line) =>
    map.stations.filter((s) => s.line === line).map((s) => s.code);
  assert.deepEqual(
    codes("red"),
    [
      11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 29, 31,
      32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42,
    ],
  );
  assert.deepEqual(codes("expo"), [38, 70, 71, 72, 73, 74, 76]);
  assert.deepEqual(
    codes("green"),
    Array.from({ length: 20 }, (_, i) => 11 + i),
  );
  assert.deepEqual(codes("palm"), [1, 2, 3, 4, 5]);
});

test("viaducts are unbroken and gentle", () => {
  for (const line of doubles) {
    const p = points(line);
    for (let i = 1; i < p.length; i++) {
      const run = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      assert.ok(run < 90, `${line.line}: ${run} m without a point`);
      const slope = Math.abs(p[i][2] - p[i - 1][2]) / Math.max(run, 1);
      assert.ok(slope < 0.062, `${line.line}: slope ${slope}`);
    }
  }
});

test("a line only ends in a tunnel, at a terminus or where it goes on", () => {
  const tips = (l) => {
    const p = points(l);
    return [p[0], p.at(-1)];
  };
  const near = (a, b, d) => Math.hypot(a[0] - b[0], a[1] - b[1]) < d;
  const sides = map.lines.filter((l) => l.twin === 0).flatMap(tips);
  // Centrepoint, Life Pharmacy, National Paints, Expo City, e& and Creek.
  const last = map.stations.filter(
    (s) =>
      (s.line === "red" && [11, 38, 42].includes(s.code)) ||
      (s.line === "expo" && s.code === 76) ||
      (s.line === "green" && [11, 30].includes(s.code)),
  );
  for (const l of twins)
    for (const q of tips(l))
      assert.ok(
        map.portals.some((p) => near(p, q, 60)) ||
          sides.some((p) => near(p, q, 14)) ||
          last.some((s) => near(s.at, q, 1200)),
        `${l.line} ends at ${q}`,
      );
  assert.equal(map.portals.length, 6);
});

test("elevated stations stand on their line, level with it", () => {
  for (const s of map.stations) {
    if (s.kind === "under") continue;
    const [x, z, rail, ground, turn] = s.at;
    // At Expo City each track has a viaduct of its own.
    const expo = s.kind === "expo";
    const near = (expo ? map.lines : doubles)
      .filter((l) => expo || l.line === s.line)
      .flatMap((l) => points(l).map((p, i, all) => [p, all[i + 1]]))
      .filter(([, b]) => b);
    let best = { away: 1e9 };
    for (const [a, b] of near) {
      const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
      const l = dx * dx + dz * dz || 1;
      const t = Math.min(
        Math.max(((x - a[0]) * dx + (z - a[1]) * dz) / l, 0),
        1,
      );
      const away = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
      if (away < best.away)
        best = {
          away,
          rail: a[2] + (b[2] - a[2]) * t,
          turn: Math.atan2(-dz, dx),
        };
    }
    assert.ok(
      best.away < (expo ? 20 : 1.5),
      `${s.name} is ${best.away} m off its line`,
    );
    assert.ok(Math.abs(best.rail - rail) < 0.3, `${s.name} is not level`);
    assert.ok(
      Math.abs(Math.sin(best.turn - turn)) < 0.08,
      `${s.name} is askew`,
    );
    assert.ok(rail - ground > 8 && rail - ground < 21, `${s.name}: height`);
  }
});

test("piers reach from the street to the underside of the viaduct", () => {
  assert.ok(map.piers.length > 1500);
  for (const [, , top, foot] of map.piers) assert.ok(top - foot > 3.8);
});

test("pieces of a line share their end points", () => {
  const p = Array.from({ length: 40 }, (_, i) => [i * 10, 0, 11, 0]).flat();
  const parts = pieces(p, 100);
  assert.equal(parts.length, 4);
  for (let i = 1; i < parts.length; i++) {
    assert.deepEqual(parts[i].points[0], parts[i - 1].points.at(-1));
    assert.deepEqual(parts[i].before, parts[i - 1].points.at(-2));
    assert.deepEqual(parts[i - 1].after, parts[i].points[1]);
  }
  const all = parts.flatMap(({ points }) => points);
  assert.equal(all.length, 40 + parts.length - 1);
});
