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
globalThis.window ??= { matchMedia: () => ({ matches: false }) };
const game = "../src/features/games/dubai-drive";
const THREE = await import("three");
const { Dock } = await import(`${game}/landmarks/dock.ts`);
const { Watch } = await import(`${game}/landmarks/close-up.ts`);
const { toTexture } = await import(`${game}/pictures.ts`);

/** A packed picture as the workers send it: half a byte for each of its points. */
const packed = (size) => {
  const levels = [];
  for (let s = size; s >= 4; s /= 2)
    levels.push({ width: s, height: s, data: new Uint8Array((s * s) / 2) });
  return toTexture({ packing: "s3tc", alpha: false, levels }, true);
};
/** A card that notes what is sent to it. */
function card() {
  const sent = [];
  return {
    sent,
    renderer: {
      getRenderTarget: () => null,
      setRenderTarget() {},
      render() {},
      initTexture: (picture) => sent.push(picture),
      copyTextureToTexture: (_, picture) => sent.push(picture),
    },
  };
}

test("a picture that is taken down before its turn is not sent, and nobody waits for it", async () => {
  const { sent, renderer } = card();
  const dock = new Dock(renderer);
  const [gone, wanted] = [packed(64), packed(64)];
  const all = dock.bring([], gone, wanted);
  gone.dispose();
  for (let n = 0; n < 99 && dock.busy; n++) dock.send();
  await all;
  assert.ok(!sent.includes(gone));
  assert.ok(sent.includes(wanted));
  dock.dispose();
});

test("a picture that is taken down half way gets no more of its rows", async () => {
  const { sent, renderer } = card();
  const dock = new Dock(renderer);
  const large = packed(4096);
  const all = dock.bring([], large);
  dock.send();
  const some = sent.length;
  assert.ok(some > 1, "the first rows are there");
  large.dispose();
  for (let n = 0; n < 99 && dock.busy; n++) dock.send();
  await all;
  assert.equal(sent.length, some);
  dock.dispose();
});

test("one picture that cannot be sent does not keep the others waiting", async (t) => {
  const { sent, renderer } = card();
  const [broken, sound] = [packed(64), packed(64)];
  renderer.initTexture = (picture) => {
    if (picture === broken) throw new TypeError("no width");
    sent.push(picture);
  };
  const note = t.mock.method(console, "error", () => {});
  const dock = new Dock(renderer);
  const all = dock.bring([], broken, sound);
  for (let n = 0; n < 99 && dock.busy; n++) dock.send();
  await all;
  assert.ok(sent.includes(sound));
  assert.ok(note.mock.callCount() > 0, "it is reported");
  dock.dispose();
});

test("a picture without its pixels is never sent to the card again", () => {
  // three.js sends whatever has a version that it does not know. After a picture was
  // taken down, the material that all shadows share could still name it.
  const picture = packed(64);
  assert.ok(picture.version > 0);
  picture.onUpdate?.(picture);
  assert.equal(picture.mipmaps.length, 0);
  picture.dispose();
  assert.equal(picture.version, 0);
});

test("sharp drawings on the ground stay out of the shadows' shared material", () => {
  const plan = { spot: [0, 0, 0], near: 40, far: 60, sharp: [64, 32] };
  const watched = (look) => {
    const material = new THREE.MeshStandardMaterial(look);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(), material);
    new Watch(mesh, plan, async () => null);
    const depth = new THREE.MeshDepthMaterial();
    depth.map = material.map;
    mesh.onBeforeShadow(null, null, null, null, mesh.geometry, depth, null);
    return depth.map;
  };
  const map = new THREE.Texture();
  assert.equal(watched({ map }), null);
  // Holes that a picture cuts have to show in the shadow.
  assert.equal(watched({ map, alphaTest: 0.5 }), map);
});
