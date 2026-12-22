import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";

// The feature uses bundler-style imports without file extensions.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("./") && !/\.\w+$/.test(specifier))
      return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});
const { decodeLines, unpack } = await import(
  "../src/features/games/dubai-drive/format.ts"
);
const grid = await import("../src/features/games/dubai-drive/grid.ts");
const { buildTile, tileGround } = await import(
  "../src/features/games/dubai-drive/geometry.ts"
);
const { landmarks, parseView, viewOf } = await import(
  "../src/features/games/dubai-drive/places.ts"
);
const { fold, searchPlaces } = await import(
  "../src/features/games/dubai-drive/search.ts"
);

const file = (name) => {
  const data = gunzipSync(
    readFileSync(new URL(`../public/dubai/${name}`, import.meta.url)),
  );
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
};
const map = JSON.parse(
  readFileSync(new URL("../public/dubai/map.json", import.meta.url)),
);
const cell = (x, z) => [
  Math.floor((x - map.x0) / grid.TILE),
  Math.floor((z - map.z0) / grid.TILE),
];
function tile(i, j) {
  const heights = grid.decodeHeights(file(`ground/${i >> 2}_${j >> 2}.bin`));
  const ground = tileGround(heights, i, j);
  const packed = unpack(file(`tiles/${i}_${j}.bin`));
  return { packed, ground, built: buildTile(packed, ground) };
}
const downtown = tile(...cell(0, 0));

test("coordinates match surveyed positions and survive a round trip", () => {
  const at = grid.toWorld(25.19715, 55.27438, map.origin);
  assert.ok(Math.hypot(at.x, at.z) < 0.01);
  for (const [lat, lon] of [
    [25.1412, 55.1853],
    [24.797, 56.117],
    [24.75, 55.36],
  ]) {
    const w = grid.toWorld(lat, lon, map.origin);
    const back = grid.toLatLon(w.x, w.z, map.origin);
    assert.ok(Math.abs(back.lat - lat) < 1e-7);
    assert.ok(Math.abs(back.lon - lon) < 1e-7);
  }
});

test("every file named in the map index exists", () => {
  const has = (name) =>
    existsSync(new URL(`../public/dubai/${name}`, import.meta.url));
  for (const [i, j, kind] of map.blocks) {
    assert.ok(has(`ground/${i}_${j}.bin`) && has(`ground/${i}_${j}.webp`));
    if (kind === "mixed") assert.ok(has(`ground/${i}_${j}w.webp`));
  }
  const blocks = new Set(map.blocks.map(([i, j]) => `${i}_${j}`));
  for (const [i, j] of map.tiles) {
    assert.ok(has(`tiles/${i}_${j}.bin`), `tile ${i}_${j}`);
    assert.ok(blocks.has(`${i >> 2}_${j >> 2}`), `ground under ${i}_${j}`);
  }
});

test("the full building stock is packed", () => {
  const { meta, arrays } = unpack(file("city.bin"));
  const count = meta.tiles.reduce((n, t) => n + t[2], 0);
  assert.equal(count, arrays.r.length);
  assert.ok(count > 370000, `${count} buildings`);
  assert.ok(map.counts.roads > 220000);
  assert.ok(map.counts.places > 100000);
});

test("the Burj Khalifa stands at the origin and is 828 m tall", () => {
  const [i, j] = cell(-22, -6);
  const { built, ground } = tile(i, j);
  const cx = map.x0 + (i + 0.5) * grid.TILE;
  const cz = map.z0 + (j + 0.5) * grid.TILE;
  const p = built.buildings.position;
  let top = 0;
  for (let k = 0; k < p.length; k += 3)
    if (Math.hypot(p[k] + cx, p[k + 2] + cz) < 90)
      top = Math.max(top, p[k + 1]);
  const base = ground(-cx, -cz);
  assert.ok(Math.abs(top - base - 828) < 8, `${top - base} m`);
});

test("building walls face outwards and roofs face up", () => {
  const { position: p, index, extra } = downtown.built.buildings;
  const color = extra.aColor[0];
  // Signed volume is positive only when faces point away from the inside.
  let volume = 0;
  let down = 0;
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t] * 3, index[t + 1] * 3, index[t + 2] * 3];
    const ux = p[b] - p[a];
    const uy = p[b + 1] - p[a + 1];
    const uz = p[b + 2] - p[a + 2];
    const vx = p[c] - p[a];
    const vy = p[c + 1] - p[a + 1];
    const vz = p[c + 2] - p[a + 2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    if (color[index[t] * 4 + 3] < 128) volume += p[a] * nx + p[a + 2] * nz;
    else if (ny < -0.01 && Math.abs(nx) + Math.abs(nz) < 1e-3) down++;
  }
  assert.ok(volume > 0);
  // Only overhangs and canopies have a visible underside.
  assert.ok(down < index.length / 3 / 50, `${down} roof triangles face down`);
});

test("roads face up, follow the ground and bridges rise above it", () => {
  const { position: p, index } = downtown.built.roads;
  let up = 0;
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t] * 3, index[t + 1] * 3, index[t + 2] * 3];
    const ny =
      (p[b + 2] - p[a + 2]) * (p[c] - p[a]) -
      (p[b] - p[a]) * (p[c + 2] - p[a + 2]);
    if (ny >= -1e-6) up++;
  }
  assert.ok(up / (index.length / 3) > 0.97, `${up} of ${index.length / 3}`);
  let level = 0;
  let raised = 0;
  for (let k = 0; k < p.length; k += 3) {
    const h = p[k + 1] - downtown.ground(p[k], p[k + 2]);
    if (h > -0.1 && h < 0.6) level++;
    else if (h > 4) raised++;
  }
  assert.ok(level / (p.length / 3) > 0.7);
  assert.ok(raised > 100);
});

test("every fifth tile decodes into finite geometry", () => {
  for (let k = 0; k < map.tiles.length; k += 5) {
    const { packed, built } = tile(...map.tiles[k]);
    for (const mesh of [built.buildings, built.roads, built.structures])
      if (mesh) {
        const count = mesh.position.length / 3;
        assert.ok(mesh.position.every(Number.isFinite));
        assert.ok(mesh.index.every((v) => v < count));
      }
    assert.equal(built.names.length * 5, built.labels.length);
    assert.equal((packed.arrays.r_n?.length ?? 0) > 0, built.roads !== null);
  }
});

test("shared views are validated", () => {
  assert.deepEqual(parseView("#at=25.2,55.3,120,350,-10"), {
    lat: 25.2,
    lon: 55.3,
    altitude: 120,
    heading: 350,
    pitch: -10,
  });
  for (const bad of ["", "#at=", "#at=1,2,3,4,5", "#at=25,55,NaN,0,0", "#x"])
    assert.equal(parseView(bad), null);
  for (const l of landmarks)
    assert.ok(Object.values(viewOf(l)).every(Number.isFinite), l.id);
});

test("search finds landmarks, streets and districts where they are", () => {
  const { arrays } = unpack(file("search.bin"));
  const names = new TextDecoder().decode(arrays.t).split("\n");
  const index = {
    names,
    lower: names.map(fold),
    xy: arrays.xy,
    kinds: arrays.k,
  };
  assert.equal(names.length, arrays.k.length);
  // Positions checked against published coordinates.
  for (const [query, lat, lon, within] of [
    ["Museum of the Future", 25.2191, 55.2819, 300],
    ["Mall of the Emirates", 25.1181, 55.2006, 600],
    ["Zaabeel Park", 25.23, 55.3, 1500],
    ["Dubai Miracle Garden", 25.0598, 55.2447, 700],
    ["Hatta Dam", 24.7842, 56.1107, 2500],
  ]) {
    const w = grid.toWorld(lat, lon, map.origin);
    const near = searchPlaces(index, query, 40).some(
      (p) => Math.hypot(p.x - w.x, p.z - w.z) < within,
    );
    assert.ok(near, query);
  }
});

test("distant boxes line up with the detailed footprints", () => {
  // Same rotation as the skyline shader: local x points along (cos, sin).
  const shader = readFileSync(
    new URL("../src/features/games/dubai-drive/facade.ts", import.meta.url),
    "utf8",
  );
  assert.match(
    shader,
    /aBox\.x \+ q\.x \* ca - q\.y \* sa, y, aBox\.y \+ q\.x \* sa \+ q\.y \* ca/,
  );
  const { meta, arrays } = unpack(file("city.bin"));
  const at = grid.toWorld(25.2475, 55.3625, map.origin); // airport concourses
  const [i, j] = cell(at.x, at.z);
  let from = 0;
  for (const t of meta.tiles) {
    if (t[0] === i && t[1] === j) break;
    from += t[2];
  }
  const count = meta.tiles.find((t) => t[0] === i && t[1] === j)[2];
  const n = arrays.r.length;
  const { b_xy, b_n } = unpack(file(`tiles/${i}_${j}.bin`)).arrays;
  const xy = decodeLines(b_xy, b_n, 0.1);
  const points = [];
  for (let k = 0; k < xy.length; k += 2) points.push([xy[k], xy[k + 1]]);
  // Long, thin boxes reveal a wrong angle: their ends must meet the walls far
  // better than the mirrored angle does.
  const miss = (q, mirror) => {
    const w = arrays.wd[q] / 10;
    const d = arrays.wd[n + q] / 10;
    const a = (mirror * arrays.r[q] * Math.PI) / 255;
    const [ex, ez] =
      w > d
        ? [w * Math.cos(a), w * Math.sin(a)]
        : [-d * Math.sin(a), d * Math.cos(a)];
    const x = arrays.xy[q] / 10 + ex;
    const z = arrays.xy[n + q] / 10 + ez;
    return Math.min(...points.map((p) => Math.hypot(p[0] - x, p[1] - z)));
  };
  let checked = 0;
  let right = 0;
  let mirrored = 0;
  for (let q = from; q < from + count; q++) {
    const w = arrays.wd[q] / 10;
    const d = arrays.wd[n + q] / 10;
    if (Math.max(w, d) < 40 || Math.max(w, d) < 3 * Math.min(w, d)) continue;
    right += miss(q, 1);
    mirrored += miss(q, -1);
    checked++;
  }
  assert.ok(checked >= 5, `${checked} long buildings`);
  assert.ok(right * 2 < mirrored, `${right} m against ${mirrored} m`);
});

test("every building left out of the tiles has a hand-made model", () => {
  const models = readFileSync(
    new URL("../src/features/games/dubai-drive/models.ts", import.meta.url),
    "utf8",
  );
  // Placed by surveyed position instead of by footprint.
  const placed = {
    aac5be58: "burjAlArab()",
    f3414b26: "burjAlArab()", // its Skyview Bar
    ac3089e7: "museumOfTheFuture()",
    f81e9382: "alWaslDome()",
  };
  for (const id of Object.keys(map.footprints))
    assert.ok(models.includes(placed[id] ?? `"${id}"`), `${id} is missing`);
});

test("walls face outwards and plants keep off roads and buildings", () => {
  const { buildings, points } = downtown.built;
  const [normal] = buildings.extra.normal;
  const { position, index } = buildings;
  let agree = 0;
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.subarray(i, i + 3);
    const e = (p, q) =>
      [0, 1, 2].map((k) => position[q * 3 + k] - position[p * 3 + k]);
    const [u, v] = [e(a, b), e(a, c)];
    const face = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    const dot = face.reduce((s, f, k) => s + f * normal[a * 4 + k], 0);
    if (dot >= -1e-3) agree++;
  }
  assert.ok(agree / (index.length / 3) > 0.999, "lighting matches the faces");

  const { arrays } = downtown.packed;
  const xy = decodeLines(arrays.r_xy, arrays.r_n, 0.1);
  const lines = [];
  let at = 0;
  arrays.r_n.forEach((n, k) => {
    // Driveable streets on the ground.
    if (arrays.r_a[k * 6] <= 5 && !arrays.r_z[at])
      for (let i = at + 1; i < at + n; i++)
        lines.push([
          ...xy.subarray(i * 2 - 2, i * 2 + 2),
          arrays.r_a[k * 6 + 2] / 16,
        ]);
    at += n;
  });
  const palms = points[1];
  let onRoad = 0;
  let checked = 0;
  for (let p = 0; p < palms.length; p += 5 * 7) {
    const [x, z] = [palms[p], palms[p + 2]];
    checked++;
    if (
      lines.some(([ax, az, bx, bz, half]) => {
        const l = (bx - ax) ** 2 + (bz - az) ** 2 || 1;
        const t = Math.min(
          Math.max(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l, 0),
          1,
        );
        return (
          Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z) <
          half - 0.5
        );
      })
    )
      onRoad++;
  }
  assert.ok(checked > 50, `${checked} palms`);
  assert.ok(onRoad / checked < 0.01, `${onRoad} of ${checked} on a road`);
});
