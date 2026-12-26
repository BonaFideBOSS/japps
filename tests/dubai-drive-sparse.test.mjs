import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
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
const { unpack } = await import(`${game}/format.ts`);
const { decodeHeights } = await import(`${game}/grid.ts`);
const { tileGround } = await import(`${game}/mesh.ts`);

const base = process.env.DUBAI_PUBLIC ?? "../public/dubai/";
const load = (name) => {
  const data = gunzipSync(readFileSync(new URL(base + name, import.meta.url)));
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
};

const street = (t) =>
  existsSync(new URL(`${base}street/${t}.bin`, import.meta.url))
    ? unpack(load(`street/${t}.bin`))
    : null;
const ground = (t) => {
  const [i, j] = t.split("_").map(Number);
  const heights = decodeHeights(load(`ground/${i >> 2}_${j >> 2}.bin`));
  return tileGround(heights, i, j);
};
const { buildStreet } = await import(`${game}/street.ts`);
const { readdirSync } = await import("node:fs");
const list = readdirSync(new URL(`${base}street/`, import.meta.url));
test("Sparse street tiles still render without furniture", () => {
  for (const file of list) {
    if (!file.endsWith(".bin")) continue;
    const key = file.slice(0, -4);
    const pack = street(key);
    assert.ok(pack);
    if (pack.arrays.p_k) continue;

    const land = ground(key);
    const surfaces = new Set(pack.arrays.q_c ?? []);
    for (let j = 0; j < 64; j++) {
      const view = buildStreet(pack, j, land);
      assert.equal(view.text, null);
      if (surfaces.has(j)) assert.ok(view.mesh, key);
    }
  }
});
