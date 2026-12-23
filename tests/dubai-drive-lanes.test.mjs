import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";

registerHooks({
  resolve(specifier, context, next) {
    if (/^\.{1,2}\//.test(specifier) && !/\.\w+$/.test(specifier))
      return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});
const game = "../src/features/games/dubai-drive";
const { decodeLines, unpack } = await import(`${game}/format.ts`);
const { TILE } = await import(`${game}/grid.ts`);
const { lanesOf } = await import(`${game}/roads.ts`);

const base = process.env.DUBAI_PUBLIC ?? "../public/dubai/";
const read = (name) => readFileSync(new URL(base + name, import.meta.url));
const map = JSON.parse(read("map.json"));

/** Painted carriageways of a tile with their lanes, in world metres. */
function carriageways(i, j) {
  const data = gunzipSync(read(`tiles/${i}_${j}.bin`));
  const { arrays, meta } = unpack(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
  );
  const { r_n, r_a, r_z, r_xr, r_name } = arrays;
  const xy = decodeLines(arrays.r_xy, r_n, 0.1);
  const [cx, cz] = [map.x0 + (i + 0.5) * TILE, map.z0 + (j + 0.5) * TILE];
  const out = [];
  let at = 0;
  for (let k = 0; k < r_n.length; k++) {
    const line = [];
    for (let p = at; p < at + r_n[k]; p++)
      line.push([
        cx + xy[p * 2] + r_xr[p * 3] / 100,
        cz + xy[p * 2 + 1] + r_xr[p * 3 + 1] / 100,
        r_z[p] / 10,
      ]);
    at += r_n[k];
    if (r_a[k * 6] > 8 || (r_a[k * 6 + 5] >> 4) & 1) continue;
    out.push({
      line,
      kind: r_a[k * 6],
      flag: r_a[k * 6 + 1],
      half: [r_a[k * 6 + 2] / 16, r_a[k * 6 + 3] / 16],
      name: meta.streets[r_name[k]],
      lanes: lanesOf(arrays, k),
    });
  }
  return out;
}

/** World metres near JLT; the anchor comes from the projection of the pipeline. */
const world = (lat, lon) => [
  -13_489.2 + (lon - 55.140677) * 100_890,
  13_632 - (lat - 25.074029) * 110_774,
];

test("tiles of older builds still give sensible lanes", () => {
  const r_a = Uint8Array.from([0, 1, 160, 160, 0, 5, 5, 0, 60, 60, 0, 0]);
  const motorway = lanesOf({ r_a }, 0);
  assert.deepEqual([motorway.forward, motorway.backward], [5, 0]);
  assert.ok(Math.abs(motorway.width[0] - 3.5) < 0.01);
  const street = lanesOf({ r_a }, 1);
  assert.deepEqual([street.forward, street.backward], [1, 1]);
});

test("direction, counts and trust are kept apart in the tiles", () => {
  const roads = carriageways(25, 17);
  assert.ok(roads.length > 500);
  let mapped = 0;
  for (const { lanes, flag, kind, half } of roads) {
    const count = lanes.forward + lanes.backward;
    assert.ok(count >= 1 && count <= 15, `${count} lanes`);
    if (flag & 1) assert.equal(lanes.backward, 0, "one way, one direction");
    if (kind <= 3 && lanes.trust === 3) mapped++;
    for (const e of [0, 1]) {
      assert.ok(
        lanes.width[e] > 1.9 && lanes.width[e] < 6.6,
        `lane of ${lanes.width[e]} m on a road of ${half[e] * 2} m`,
      );
      // A lane that opens may still lie outside the asphalt, never the others.
      assert.ok(lanes.right[e] > -4 * 3.8 && lanes.right[e] < 6);
    }
  }
  assert.ok(mapped / roads.filter((r) => r.kind <= 3).length > 0.7);
});

test("lane lines run on where painted pieces of a road meet", () => {
  const roads = carriageways(25, 17).filter(
    (r) => r.kind <= 3 && r.flag & 1 && !(r.flag & 2),
  );
  const starts = new Map();
  const key = ([x, z]) => `${Math.round(x * 2)},${Math.round(z * 2)}`;
  for (const r of roads) starts.set(key(r.line[0]), r);
  let joints = 0;
  let good = 0;
  for (const a of roads) {
    const b = starts.get(key(a.line.at(-1)));
    if (!b || b.name !== a.name) continue;
    joints++;
    // Lane lines from the middle of the road, at the end of one and the start of the other.
    const lines = (r, e) =>
      Array.from(
        { length: r.lanes.forward + 1 },
        (_, k) => r.lanes.right[e] + r.lanes.width[e] * k - r.half[e],
      );
    const [p, q] = [lines(a, 1), lines(b, 0)];
    const [few, many] = p.length < q.length ? [p, q] : [q, p];
    if (few.slice(1, -1).every((v) => many.some((w) => Math.abs(v - w) < 0.25)))
      good++;
  }
  assert.ok(joints > 60, `${joints} joints`);
  assert.ok(good / joints > 0.95, `${good} of ${joints} joints run on`);
});

test("Sheikh Zayed Road beside JLT has its mapped lanes", () => {
  // OpenStreetMap ways 207696969, 133729721, 207696981 (southbound) and
  // 133729719, 207696979 (northbound), read on 2026-12-23.
  const roads = [
    ...carriageways(25, 17),
    ...carriageways(25, 18),
    ...carriageways(24, 18),
  ].filter((r) => r.kind === 0 && !(r.flag & 2));
  const views = [
    ["southbound before the joint", 25.075, 55.14154, 6, -1],
    ["southbound after it", 25.0725, 55.139345, 7, -1],
    ["southbound further on", 25.0695, 55.136695, 6, -1],
    ["northbound", 25.0745, 55.14152, 6, 1],
    ["northbound after the next joint", 25.0775, 55.144365, 7, 1],
  ];
  for (const [name, lat, lon, count, north] of views) {
    const [x, z] = world(lat, lon);
    let best = [30];
    for (const r of roads)
      for (let i = 1; i < r.line.length; i++) {
        const [[ax, az], [bx, bz]] = [r.line[i - 1], r.line[i]];
        if (Math.sign(az - bz) !== north) continue;
        const l = (bx - ax) ** 2 + (bz - az) ** 2 || 1;
        const t = Math.min(
          Math.max(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l, 0),
          1,
        );
        const d = Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z);
        if (d < best[0]) best = [d, r];
      }
    assert.ok(best[1], `${name}: no carriageway there`);
    assert.equal(best[1].lanes.forward, count, name);
    assert.equal(best[1].lanes.trust, 3, name);
  }
});
