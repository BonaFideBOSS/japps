// Lets Node run the code of the hand-made models, which expects a browser: a
// canvas that draws nothing, and files from the disk. For tests and scripts.
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";

// The feature uses bundler-style imports without file extensions. What the
// worker loads is marked, so that it shares no variables with the page.
registerHooks({
  resolve(specifier, context, next) {
    if (!/^\.{1,2}\//.test(specifier)) return next(specifier, context);
    const named = /\.\w+(\?\w+)?$/.test(specifier);
    const found = next(named ? specifier : `${specifier}.ts`, context);
    if (context.parentURL?.endsWith("?worker")) found.url += "?worker";
    return found;
  },
});

/** Remembers its size; whatever is drawn on it is lost. */
class Canvas {
  width = 300;
  height = 150;
  getContext() {
    this.pen ??= new Proxy(
      { canvas: this },
      {
        set: () => true,
        get: (own, key) => {
          if (key in own) return own[key];
          if (key === "measureText") return () => ({ width: 10 });
          if (/Gradient|Pattern/.test(String(key)))
            return () => ({ addColorStop() {} });
          if (key === "getImageData")
            return (_x, _y, width, height) => ({
              data: new Uint8ClampedArray(width * height * 4).fill(9),
            });
          return () => {};
        },
      },
    );
    return this.pen;
  }
}
const quiet = () => {};
/** A file of the map. */
export const file = (name) =>
  readFileSync(new URL(`../../public/dubai/${name}`, import.meta.url));

const world = {
  OffscreenCanvas: Canvas,
  Path2D: class {
    moveTo = quiet;
    lineTo = quiet;
    closePath = quiet;
    arc = quiet;
    rect = quiet;
    roundRect = quiet;
    addPath = quiet;
  },
  document: { createElement: () => new Canvas() },
  window: { matchMedia: () => ({ matches: false }) },
  fetch: async (url) => ({
    ok: true,
    json: async () => JSON.parse(file(String(url).split("/").at(-1))),
    blob: async () => null,
  }),
  createImageBitmap: async () => ({ width: 64, height: 48, close: quiet }),
  self: { location: { origin: "http://localhost" } },
};
const before = Object.fromEntries(
  Object.keys(world).map((key) => [
    key,
    Object.getOwnPropertyDescriptor(globalThis, key),
  ]),
);
for (const [key, value] of Object.entries(world))
  Object.defineProperty(globalThis, key, {
    value,
    configurable: true,
    writable: true,
  });
/** Puts everything back as Node has it. */
export function leave() {
  for (const [key, old] of Object.entries(before))
    if (old) Object.defineProperty(globalThis, key, old);
    else delete globalThis[key];
}

export const game = new URL(
  "../../src/features/games/dubai-drive",
  import.meta.url,
).href;

/** All models of the city, ready to be built. */
export async function workbench() {
  const { MeshStandardMaterial } = await import("three");
  const { Yard } = await import(`${game}/landmarks/yard.ts`);
  const { extent } = await import(`${game}/layers.ts`);
  const { recipes } = await import(`${game}/shaders.ts`);
  const { standIns } = await import(`${game}/foliage.ts`);
  standIns(1);
  const map = JSON.parse(file("map.json"));
  const { footprints, x0, z0 } = map;
  const yard = new Yard(
    { footprints, corner: [x0, z0], base: "" },
    new MeshStandardMaterial(),
  );
  await yard.addMetro("");
  return { yard, extent, recipes, map };
}
