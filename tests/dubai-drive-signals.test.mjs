import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { game } from "./dubai-drive-tiles.mjs";

const { unpack } = await import(`${game}/format.ts`);
const { DRIVE, LENS, WALK, lit, roundOf, turnsOf } = await import(
  `${game}/signal-turns.ts`
);
const folder = new URL("../public/dubai/street/", import.meta.url);
const [MAST, _POST, FOOT] = [10, 11, 12];

/** All signals of a square, with their codes and places in metres. */
function signals(name) {
  const file = gunzipSync(readFileSync(new URL(name, folder)));
  const { arrays } = unpack(new Uint8Array(file).buffer);
  if (!arrays.p_k?.length) return [];
  const codes = turnsOf(arrays);
  return Array.from(arrays.p_k, (kind, i) => ({
    kind,
    code: codes[i],
    at: [arrays.p_xz[i * 2] * 0.04, arrays.p_xz[i * 2 + 1] * 0.04],
  })).filter(({ kind }) => kind >= MAST && kind <= FOOT);
}
const files = readdirSync(folder).filter((f) => f.endsWith(".bin"));
// The middle of the city, old and new, where most signals stand.
const squares = files.filter((f) => /^(2[4-9]|3[0-7])_/.test(f));

test("nobody walks while cars may drive, and one approach goes at a time", () => {
  let [heads, walkers, together] = [0, 0, 0];
  for (const name of squares) {
    const all = signals(name);
    for (const a of all) {
      assert.ok(a.code >= 0 && a.code < 2048 && a.code % 8 === 0, `${name}`);
      a.kind === FOOT ? walkers++ : heads++;
      for (const b of all) {
        if (a === b || a.kind === FOOT) continue;
        const far = Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]);
        if (far > 60) continue;
        together++;
        const round = roundOf((Math.floor(a.code / 32) % 4) + 1);
        assert.equal(
          b.code >> 5,
          a.code >> 5,
          `${name}: two rounds in one place`,
        );
        if (b.kind !== FOOT && b.code === a.code) continue;
        for (let t = 0; t < round; t += 0.5) {
          const drive = lit(a.code + LENS.red, t) === 0;
          if (!drive) continue;
          if (b.kind === FOOT)
            assert.equal(lit(b.code + LENS.stop, t), 1, `${name} at ${t} s`);
          else assert.equal(lit(b.code + LENS.red, t), 1, `${name} at ${t} s`);
        }
      }
    }
  }
  assert.ok(heads > 1500, `${heads} signals for cars`);
  assert.ok(walkers > 800, `${walkers} signals for people`);
  assert.ok(together > 5000, `${together} pairs`);
});

test("everybody gets green once in every round", () => {
  for (let count = 1; count <= 4; count++) {
    const round = roundOf(count);
    assert.equal(round, count * DRIVE.turn + WALK.turn);
    for (let turn = 0; turn < count; turn++) {
      const code = (count - 1) * 32 + turn * 8;
      const on = (lens) =>
        Array.from({ length: round * 4 }, (_, k) =>
          lit(code + lens, k / 4),
        ).reduce((sum, v) => sum + v / 4, 0);
      assert.ok(on(LENS.green) >= DRIVE.green, `green ${on(LENS.green)} s`);
      const about = (lens, seconds) =>
        assert.ok(Math.abs(on(lens) - seconds) < 0.6, `${on(lens)} ${seconds}`);
      about(LENS.amber, DRIVE.amber - DRIVE.flash);
      about(LENS.red, round - DRIVE.amber);
      about(LENS.stop, round - WALK.flash);
      assert.ok(on(LENS.walk) >= WALK.green);
    }
  }
});
