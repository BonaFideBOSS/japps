import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";

// The feature uses bundler-style imports without file extensions.
registerHooks({
  resolve(specifier, context, next) {
    if (/^\.{1,2}\//.test(specifier) && !/\.\w+$/.test(specifier))
      return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});
const game = "../src/features/games/dubai-drive";
const THREE = await import("three");
const grid = await import(`${game}/grid.ts`);
const { cornersOf, depthBelow, Openings, openingSkin } = await import(
  `${game}/openings.ts`
);
const { nearestInland } = await import(`${game}/still-water.ts`);
const { basin } = await import(`${game}/landmarks/marina-walk-water.ts`);

const read = (name) =>
  readFileSync(new URL(`../public/dubai/${name}`, import.meta.url));
const map = JSON.parse(read("map.json"));

/** How still the map says the water is at a place, 0 to 1. */
function stillAt(lat, lon) {
  const { x, z } = grid.toWorld(lat, lon, map.origin);
  const [u, v] = [x - map.x0, z - map.z0];
  const [i, j] = [Math.floor(u / grid.BLOCK), Math.floor(v / grid.BLOCK)];
  const { buffer, byteOffset, byteLength } = gunzipSync(
    read(`ground/${i}_${j}.bin`),
  );
  const still = grid.decodeStill(
    buffer.slice(byteOffset, byteOffset + byteLength),
  );
  if (!still) return 0;
  const col = Math.round((u - i * grid.BLOCK) / grid.STEP);
  const row = Math.round((v - j * grid.BLOCK) / grid.STEP);
  return still[row * grid.NODES + col] / 200;
}

test("ponds, lakes and canals lie still, the beaches have their surf", () => {
  for (const [name, lat, lon] of [
    ["basin of the Mall of the Emirates", 25.1204, 55.2025],
    ["Jumeirah Lakes Towers", 25.071, 55.144],
    ["Dubai Marina", 25.0775, 55.1385],
    ["Business Bay", 25.185, 55.27],
    ["Creek at Al Seef", 25.259, 55.304],
    ["The Springs", 25.064, 55.187],
  ])
    assert.ok(stillAt(lat, lon) > 0.95, name);
  for (const [name, lat, lon] of [
    ["Jumeirah Beach Residence", 25.08, 55.133],
    ["Kite Beach", 25.162, 55.1965],
    ["La Mer", 25.229, 55.256],
    ["Jebel Ali", 24.985, 55.02],
    ["crescent of the Palm", 25.133, 55.113],
  ])
    assert.ok(stillAt(lat, lon) < 0.05, name);
});

test("terrain and dunes read the same with and without the numbers of the water", () => {
  const n = grid.NODES ** 2;
  const whole = new Uint8Array(n * 4);
  whole[n * 2 + 5] = 7;
  whole[n * 3 + 9] = 200;
  assert.equal(grid.decodeRelief(whole.buffer).length, n);
  assert.equal(grid.decodeRelief(whole.buffer)[5], 7);
  assert.equal(grid.decodeStill(whole.buffer)[9], 200);
  whole[n * 2 + 5] = 0;
  assert.equal(grid.decodeRelief(whole.buffer), null);
  assert.equal(grid.decodeStill(whole.buffer.slice(0, n * 3)), null);
  assert.equal(grid.decodeRelief(whole.buffer.slice(0, n * 2)), null);
});

test("low over a basin the ground of the map stays out of the picture", () => {
  // A harbour of 100 by 40 m whose quays stand 2 m above the map.
  const banks = [
    [-50, -20],
    [50, -20],
    [50, 20],
    [-50, 20],
  ];
  const model = new THREE.Group();
  model.add(basin(banks, banks, 2));
  model.position.set(1000, 0, -500);
  model.updateMatrixWorld(true);
  const lids = [];
  model.traverse((o) => o.material === openingSkin() && lids.push(o));
  assert.equal(lids.length, 1);
  assert.ok(lids[0].renderOrder < 0, "marked before the ground is drawn");
  assert.match(lids[0].material.vertexShader, /gl_Position\.z = 0\./);
  assert.equal(lids[0].material.depthTest, false);

  const corners = cornersOf(lids[0].geometry);
  assert.ok(Math.abs(depthBelow(corners, 0, 0.5, 0) - 1.5) < 1e-6);
  assert.ok(depthBelow(corners, 0, 3, 0) < 0);
  assert.equal(depthBelow(corners, 60, 0.5, 0), null);

  const openings = new Openings();
  const [inside, out] = openings.group.children;
  const look = (x, y, z) => {
    openings.look(new THREE.Vector3(1000 + x, y, z - 500));
    return inside.visible && out.visible;
  };
  assert.equal(look(0, 1, 0), false, "no basin has arrived yet");
  openings.add(model);
  assert.equal(look(0, 1, 0), true, "between the quays");
  assert.equal(look(0, 2.1, 0), false, "just above the lid");
  assert.equal(look(0, 1, 30), false, "beside the basin");
  model.visible = false;
  assert.equal(look(0, 1, 0), false, "a model that is not shown yet");
  model.visible = true;
  openings.remove(model);
  assert.equal(look(0, 1, 0), false, "gone again");
});

test("the pond before the mall mirrors at the height of its own water", () => {
  const { x, z } = grid.toWorld(25.1204, 55.2025, map.origin);
  const { d, own } = nearestInland(x, z);
  assert.equal(d, 0);
  assert.equal(own, -1.4);
  assert.equal(nearestInland(0, 170).own, undefined);
});
