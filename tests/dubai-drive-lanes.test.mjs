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
      // A lane that opens may still lie outside the asphalt, never the others;
      // on the right there is room for a shoulder or for a road that joins.
      const free = half[e] * 2 - lanes.width[e] * count;
      assert.ok(lanes.right[e] > -4 * 3.8);
      assert.ok(lanes.right[e] < Math.max(6, free + 0.5));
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

/** Tile that holds a place, near enough for places well inside of it. */
const tileOf = (lat, lon) => {
  const [x, z] = world(lat, lon);
  return [Math.floor((x - map.x0) / TILE), Math.floor((z - map.z0) / TILE)];
};

/** Heights of both roads wherever two streets cross at different levels. */
function* passes(roads) {
  const pieces = [];
  const grid = new Map();
  const cell = 60;
  for (const { line, kind } of roads) {
    if (kind > 6) continue;
    for (let k = 1; k < line.length; k++) {
      const [a, b] = [line[k - 1], line[k]];
      const id = pieces.push([a, b]) - 1;
      const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 30) + 1;
      const seen = new Set();
      for (let s = 0; s <= steps; s++) {
        const x = Math.floor((a[0] + ((b[0] - a[0]) * s) / steps) / cell);
        const z = Math.floor((a[1] + ((b[1] - a[1]) * s) / steps) / cell);
        for (const key of [`${x},${z}`, `${x + 1},${z}`, `${x},${z + 1}`])
          if (!seen.has(key)) {
            seen.add(key);
            const list = grid.get(key) ?? [];
            for (const other of list) {
              const hit = cross(pieces[other], [a, b]);
              if (hit) yield hit;
            }
            list.push(id);
            grid.set(key, list);
          }
      }
    }
  }
}

function cross([a, b], [c, d]) {
  const [ux, uz, vx, vz] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]];
  const area = ux * vz - uz * vx;
  // Ramps that leave a road at a narrow angle are no crossings.
  if (Math.abs(area) <= 0.42 * Math.hypot(ux, uz) * Math.hypot(vx, vz)) return;
  const s = ((c[0] - a[0]) * vz - (c[1] - a[1]) * vx) / area;
  const t = ((c[0] - a[0]) * uz - (c[1] - a[1]) * ux) / area;
  if (s <= 0 || s >= 1 || t <= 0 || t >= 1) return;
  const [p, q] = [a[2] + (b[2] - a[2]) * s, c[2] + (d[2] - c[2]) * t];
  return { room: Math.abs(p - q), at: [a[0] + ux * s, a[1] + uz * s] };
}

test("bridges leave room for the streets below", () => {
  // Interchanges where decks once cut into the road under them.
  const places = [
    [25.1918, 55.293],
    [25.2122, 55.406],
    [25.0643, 55.1344],
    [25.0772, 55.2109],
    [25.2292, 55.2909],
    [25.0026, 55.4063],
  ];
  let found = 0;
  for (const [lat, lon] of places)
    for (const { room, at } of passes(carriageways(...tileOf(lat, lon)))) {
      if (room < 1) continue; // both at the same level: a junction
      found++;
      assert.ok(room > 5.3, `${room.toFixed(1)} m at ${at.map(Math.round)}`);
    }
  assert.ok(found > 60, `${found} crossings`);
});

test("garage ramps do not pull streets below ground", () => {
  // The ring road of Dubai Digital Park, with a dozen garages beside it.
  const [x, z] = world(25.1194, 55.3772);
  let length = 0;
  for (const { line, kind } of carriageways(...tileOf(25.1194, 55.3772))) {
    if (kind > 6) continue;
    for (const [px, pz, height] of line)
      if (Math.hypot(px - x, pz - z) < 260) {
        length++;
        assert.ok(height > -0.4, `${height} m at ${px | 0},${pz | 0}`);
      }
  }
  assert.ok(length > 20);
});
