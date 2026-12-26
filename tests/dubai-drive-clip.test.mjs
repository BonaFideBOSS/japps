import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({
  resolve(specifier, context, next) {
    if (/^\.{1,2}\//.test(specifier) && !/\.\w+$/.test(specifier)) {
      return next(`${specifier}.ts`, context);
    }
    return next(specifier, context);
  },
});

const { crease } = await import("../src/features/games/dubai-drive/solid.ts");
const { offsets } = await import("../src/features/games/dubai-drive/mesh.ts");
const { STEP } = await import("../src/features/games/dubai-drive/grid.ts");

function signedArea(a, b, c) {
  return ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
}

function checkSurface(points) {
  const polygon = points.map(([x, z]) => [x, z, 2 * x + 5 * z]);
  let area = 0;
  crease(polygon, (piece) => {
    for (const [x, z, value] of piece)
      assert.ok(Math.abs(value - 2 * x - 5 * z) < 1e-8);
    for (const direction of [([x]) => x, ([, z]) => z, ([x, z]) => x - z]) {
      const values = piece.map(direction);
      assert.ok(
        Math.floor((Math.min(...values) + 1e-4) / STEP) >=
          Math.floor((Math.max(...values) - 1e-4) / STEP),
      );
    }
    for (let i = 2; i < piece.length; i++) {
      const triangle = signedArea(piece[0], piece[i - 1], piece[i]);
      assert.ok(triangle >= -1e-8);
      area += triangle;
    }
  });
  let expected = 0;
  for (let i = 2; i < polygon.length; i++)
    expected += signedArea(polygon[0], polygon[i - 1], polygon[i]);
  assert.ok(
    Math.abs(area - expected) < 0.001,
    `covered ${area} of ${expected} square metres`,
  );
}

test("37a Street in Al Quoz keeps both lanes across the terrain diagonal", () => {
  // Tile 30_12, packed road 2187. Decimetres are decoded to Float32
  // before the renderer applies signed centimetre corrections.
  const p = [
    [Math.fround(-21.1) + 0.04, 0, Math.fround(-16.4) + 0.02],
    [Math.fround(26.7) + 0.03, 0, Math.fround(24.3) - 0.01],
  ];
  const normal = offsets(p);
  function edge(i, sign) {
    const w = 3.75 * sign;
    return [p[i][0] + normal[i][0] * w, p[i][2] + normal[i][1] * w];
  }
  const strip = [edge(0, -1), edge(1, -1), edge(1, 1), edge(0, 1)];
  // roads.ts starts at the left edge, others elsewhere; how much was lost once
  // depended on that.
  for (let first = 0; first < strip.length; first++)
    checkSurface([...strip.slice(first), ...strip.slice(0, first)]);
});

test("terrain corners on either side of a grid seam keep coverage and interpolated attributes", () => {
  for (const bias of [0, 1e-6, -1e-6, 1e-5, -1e-5, 2e-5, -2e-5]) {
    for (const offset of [-STEP, 0, STEP]) {
      checkSurface(
        [
          [-32, -14],
          [bias, 0],
          [14, 17],
          [-1, 25],
          [-26, 22],
        ].map(([x, z]) => [x + offset, z + offset]),
      );
    }
  }
});
