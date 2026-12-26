import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url));
const picture = (name) => read(`public/dubai/${name}.webp`);

/** Width and height of a lossy WebP picture. */
function sizeOf(data) {
  assert.equal(data.toString("latin1", 0, 4), "RIFF");
  assert.equal(data.toString("latin1", 8, 16), "WEBPVP8 ");
  return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
}

test("the country round the map lies where its pictures were taken", () => {
  const script = read("scripts/dubai-map/around.py").toString();
  const [, ...metres] = script
    .match(
      /WEST, NORTH, WIDE, HIGH = (-?[\d_]+), (-?[\d_]+), ([\d_]+), ([\d_]+)/,
    )
    .map((v) => Number(v.replaceAll("_", "")));
  const code = read("src/features/games/dubai-drive/materials.ts").toString();
  const used = code
    .match(/AROUND = \{([^}]*)\}/)[1]
    .match(/-?[\d_]+/g)
    .map((v) => Number(v.replaceAll("_", "")));
  assert.deepEqual(used, metres);
  // Both pictures cover it without being stretched.
  for (const name of ["around", "around-night"]) {
    const [wide, high] = sizeOf(picture(name));
    assert.ok(Math.abs(wide / high - metres[2] / metres[3]) < 0.01, name);
  }
});

test("pictures of the far view stay small", () => {
  const all = ["overview", "around", "around-night", "lights"];
  const bytes = all.map((name) => picture(name).length);
  assert.ok(Math.max(...bytes) < 500_000, bytes.join());
  assert.ok(bytes.reduce((a, b) => a + b) < 900_000, bytes.join());
  // Streets that glow from the air are drawn on the map itself, 78 m to a point.
  assert.deepEqual(sizeOf(picture("lights")), [2048, 1024]);
});
