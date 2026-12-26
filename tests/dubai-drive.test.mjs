import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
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
const { decodeLines, unpack } = await import(
  "../src/features/games/dubai-drive/format.ts"
);
const grid = await import("../src/features/games/dubai-drive/grid.ts");
const { buildLanes, buildTile, fitout, occupied, PLOT, tileGround } =
  await import("../src/features/games/dubai-drive/geometry.ts");
const { BOULDER } = await import("../src/features/games/dubai-drive/rubble.ts");
const { greensAt, readGreens, SPOTS } = await import(
  "../src/features/games/dubai-drive/greens.ts"
);
const { buildStreet } = await import(
  "../src/features/games/dubai-drive/street.ts"
);
const {
  DECK,
  deckHeight,
  decks,
  GATE,
  gatesAt,
  hallAt,
  hasLanes,
  LANE,
  laneAt,
  lanesAt,
  onDeck,
  PIT_DEPTH,
  rampAt,
  takenByDeck,
  WAY,
} = await import("../src/features/games/dubai-drive/decks.ts");
const { deckBays, streetBays } = await import(
  "../src/features/games/dubai-drive/parking.ts"
);
const { isQuay, quay } = await import(
  "../src/features/games/dubai-drive/quays.ts"
);
const { Solid, SLABS, RAIL_BARS } = await import(
  "../src/features/games/dubai-drive/solid.ts"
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
/** Puts the pieces of a mesh together again. */
function whole(pieces) {
  const all = { position: [], index: [], extra: {} };
  for (const { position, index, extra } of pieces) {
    const from = all.position.length / 3;
    for (const v of index) all.index.push(v + from);
    for (const v of position) all.position.push(v);
    for (const [name, [data, size]] of Object.entries(extra)) {
      all.extra[name] ??= [[], size];
      for (const v of data) all.extra[name][0].push(v);
    }
  }
  return all;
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

test("no building is taller than the Burj Khalifa or floats above it", () => {
  for (const name of readdirSync(
    new URL("../public/dubai/tiles", import.meta.url),
  )) {
    const { b_z } = unpack(file(`tiles/${name}`)).arrays;
    if (!b_z) continue;
    const peak = b_z.reduce((a, b) => Math.max(a, b), 0) / 10;
    assert.ok(peak <= 830, `${name} reaches ${peak} m`);
  }
});

test("the Burj Khalifa stands at the origin and is 828 m tall", () => {
  const [i, j] = cell(-22, -6);
  const { built, ground } = tile(i, j);
  const cx = map.x0 + (i + 0.5) * grid.TILE;
  const cz = map.z0 + (j + 0.5) * grid.TILE;
  const p = whole(built.buildings).position;
  const base = ground(-cx, -cz);
  // It is a model of its own: the map must not draw a second one inside it.
  let mapped = 0;
  for (let k = 0; k < p.length; k += 3)
    if (Math.hypot(p[k] + cx, p[k + 2] + cz) < 90)
      mapped = Math.max(mapped, p[k + 1] - base);
  assert.ok(mapped < 30, `${mapped} m in the map`);
  const { models } = JSON.parse(
    readFileSync(new URL("../public/dubai/bodies.json", import.meta.url)),
  );
  const [, x, z, , , , , , ...prisms] = models.find(
    ([name]) => name === "Burj Khalifa",
  );
  assert.ok(Math.hypot(x, z) < 30, `${x}, ${z}`);
  const top = Math.max(...prisms.map((prism) => prism[1] / 10));
  assert.ok(Math.abs(top - 828) < 8, `${top} m`);
});

test("building walls face outwards and roofs face up", () => {
  const { position: p, index, extra } = whole(downtown.built.buildings);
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
  const { position: p, index } = whole(downtown.built.roads);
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

test("tracks and crossings lie above the asphalt they share, rails above all", () => {
  // The tram beside Al Marsa Street crosses roads and has switches there.
  const { built, ground } = tile(...cell(-14000, 14050));
  const { position: p, extra } = whole(built.roads);
  const [code] = extra.aCode;
  const low = { bed: 9, rail: 9, crossing: 9 };
  // Asphalt lies 5 cm above the ground.
  for (let k = 0; k < p.length / 3; k++) {
    const h = p[k * 3 + 1] - ground(p[k * 3], p[k * 3 + 2]);
    if (h < -0.1 || h > 0.12) continue;
    // Bits above the kind may tell which of two roads lies on top.
    const [kind, flag] = [code[k * 4] % 32, code[k * 4 + 1]];
    if (kind === 21)
      low[flag & 1 ? "bed" : "rail"] = Math.min(
        low[flag & 1 ? "bed" : "rail"],
        h,
      );
    else if (kind <= 8 && flag & 8) low.crossing = Math.min(low.crossing, h);
  }
  assert.ok(low.crossing > 0.058, `crossing ${low.crossing}`);
  assert.ok(low.bed > 0.058, `bed ${low.bed}`);
  assert.ok(low.rail > 0.065, `rail ${low.rail}`);
});

test("barriers stand on the edge of their own road deck", () => {
  const at = grid.toWorld(25.0695, 55.1268, map.origin);
  const { arrays } = tile(...cell(at.x, at.z)).packed;
  const { r_n, r_a, r_z, e_n, e_z } = arrays;
  const road = decodeLines(arrays.r_xy, r_n, 0.1);
  const edge = decodeLines(arrays.e_xy, e_n, 0.04);
  const decks = [];
  let i = 0;
  r_n.forEach((n, k) => {
    for (let j = i + 1; j < i + n; j++)
      decks.push([j, r_a[k * 6 + 2] / 16 + 2.5]);
    i += n;
  });
  let lost = 0;
  for (let k = 0; k < e_z.length; k++) {
    const [x, z] = [edge[k * 2], edge[k * 2 + 1]];
    const fits = decks.some(([j, reach]) => {
      const [ax, az] = [road[j * 2 - 2], road[j * 2 - 1]];
      const [dx, dz] = [road[j * 2] - ax, road[j * 2 + 1] - az];
      const along = (x - ax) * dx + (z - az) * dz;
      const t = Math.max(0, Math.min(1, along / (dx * dx + dz * dz || 1)));
      if (Math.hypot(x - ax - dx * t, z - az - dz * t) > reach) return false;
      const y = (r_z[j - 1] + (r_z[j] - r_z[j - 1]) * t) / 10;
      return Math.abs(e_z[k] / 100 - y) < 1.2;
    });
    if (!fits) lost++;
  }
  assert.ok(e_z.length > 1000);
  assert.ok(lost < e_z.length / 100, `${lost} barrier points are off the deck`);
});

test("roads that come before their houses are the very same roads", () => {
  for (const [i, j] of [
    [25, 18],
    [31, 10],
  ]) {
    const { packed, ground, built } = tile(i, j);
    const { roads, structures } = buildLanes(packed, ground);
    assert.equal(roads.length, built.roads.length);
    roads.forEach((piece, k) => {
      for (const [name, numbers] of Object.entries(piece))
        if (ArrayBuffer.isView(numbers))
          assert.deepEqual(numbers, built.roads[k][name], name);
    });
    // Bridges are there, garden walls and railings come with the whole tile.
    assert.ok(structures.length <= built.structures.length);
  }
});

/** Asphalt of several tiles as triangles, found by squares of 4 m. */
function asphalt() {
  const cells = new Map();
  return {
    /** Of a tile, whose middle is at `ox`, `oz`, everything that is `near`. */
    add({ built }, ox, oz, near = () => true) {
      const { position: p, index } = whole(built.roads);
      for (let k = 0; k < index.length; k += 3) {
        const t = [0, 1, 2].map((q) => index[k + q] * 3);
        if (!t.some((v) => near(p[v], p[v + 2]))) continue;
        const xs = t.map((v) => p[v] + ox);
        const zs = t.map((v) => p[v + 2] + oz);
        for (
          let x = Math.floor(Math.min(...xs) / 4);
          x <= Math.max(...xs) / 4;
          x++
        )
          for (
            let z = Math.floor(Math.min(...zs) / 4);
            z <= Math.max(...zs) / 4;
            z++
          ) {
            const cell = `${x},${z}`;
            if (!cells.has(cell)) cells.set(cell, []);
            cells.get(cell).push([xs, zs]);
          }
      }
    },
    at: (x, z) =>
      (cells.get(`${Math.floor(x / 4)},${Math.floor(z / 4)}`) ?? []).some(
        ([xs, zs]) => {
          const side = [0, 1, 2].map((q) => {
            const r = (q + 1) % 3;
            return (
              (xs[r] - xs[q]) * (z - zs[q]) - (zs[r] - zs[q]) * (x - xs[q])
            );
          });
          return side.every((v) => v >= -1e-3) || side.every((v) => v <= 1e-3);
        },
      ),
  };
}
/** Both ends of all streets of a tile: place, half width, the way out. */
function streetEnds({ packed: { arrays } }, ox, oz) {
  const xy = decodeLines(arrays.r_xy, arrays.r_n, 0.1);
  const at = (i) => [
    xy[i * 2] + arrays.r_xr[i * 3] / 100,
    xy[i * 2 + 1] + arrays.r_xr[i * 3 + 1] / 100,
  ];
  const ends = [];
  for (let k = 0, i = 0; k < arrays.r_n.length; i += arrays.r_n[k++]) {
    const last = i + arrays.r_n[k] - 1;
    if (arrays.r_a[k * 6] > 8 || arrays.r_a[k * 6 + 1] & 8 || last <= i)
      continue;
    for (const [end, next, w] of [
      [i, i + 1, arrays.r_a[k * 6 + 2] / 16],
      [last, last - 1, arrays.r_a[k * 6 + 3] / 16],
    ]) {
      const [p, b] = [at(end), at(next)];
      const long = Math.hypot(p[0] - b[0], p[1] - b[1]) || 1;
      const out = [(p[0] - b[0]) / long, (p[1] - b[1]) / long];
      const border = Math.max(Math.abs(p[0]), Math.abs(p[1])) > 999.98;
      ends.push({ k, x: p[0] + ox, z: p[1] + oz, w, out, border });
    }
  }
  return ends;
}
/** How many points right behind the end of a street are bare. */
function bare(e, on, paved, ways) {
  const w = Math.min(e.w, on.w) * 0.94;
  let open = 0;
  for (let u = -w; u <= w; u += w / 8)
    for (const s of [
      ...ways,
      0.05 + Math.abs(u) * (ways.length > 2 ? 0.12 : 0),
    ])
      if (
        !paved.at(
          e.x - e.out[1] * u + e.out[0] * s,
          e.z + e.out[0] * u + e.out[1] * s,
        )
      )
        open++;
  return open;
}

test("roads close where two tiles meet, in bends as well", () => {
  // Al Marsa Street and the streets of Dubai Marina cross these borders.
  const paved = asphalt();
  const ends = [];
  for (const [i, j] of [
    [24, 18],
    [25, 18],
    [25, 17],
  ]) {
    const one = tile(i, j);
    const [ox, oz] = [i * 2000 - 63000, j * 2000 - 21000];
    paved.add(one, ox, oz, (x, z) => Math.max(Math.abs(x), Math.abs(z)) > 985);
    for (const e of streetEnds(one, ox, oz))
      if (e.border) ends.push({ ...e, own: `${i}_${j}` });
  }
  let [pairs, open] = [0, 0];
  for (const e of ends) {
    const on = ends.find(
      (o) =>
        o.own !== e.own &&
        Math.hypot(o.x - e.x, o.z - e.z) < 0.3 &&
        o.out[0] * e.out[0] + o.out[1] * e.out[1] < -0.97,
    );
    if (!on) continue;
    pairs++;
    open += bare(e, on, paved, [0.005, 0.02, 0.06]);
  }
  assert.ok(pairs > 40, `${pairs} roads cross these borders`);
  assert.equal(open, 0, `${open} points without asphalt at ${pairs} joints`);
});

test("no hair of sand shows where one piece of a street follows another", () => {
  const one = tile(24, 17);
  const paved = asphalt();
  paved.add(one, 0, 0);
  const places = new Map();
  for (const e of streetEnds(one, 0, 0)) {
    const place = `${e.x.toFixed(2)},${e.z.toFixed(2)}`;
    places.set(place, [...(places.get(place) ?? []), e]);
  }
  let [joints, gaps] = [0, 0];
  for (const [e, on, ...more] of places.values()) {
    if (!on || more.length || on.k === e.k) continue;
    if (e.out[0] * on.out[0] + e.out[1] * on.out[1] > -0.64) continue;
    joints++;
    if (bare(e, on, paved, [0.004, 0.012])) gaps++;
  }
  assert.ok(joints > 300, `${joints} joints`);
  assert.ok(gaps < 5, `${gaps} of ${joints} joints are open`);
});

test("boulders of a breakwater lie beside the road on it", () => {
  // The show village on Palm Jebel Ali and the breakwater of Dubai Marina.
  for (const [i, j] of [
    [19, 22],
    [24, 17],
  ]) {
    const { packed, built } = tile(i, j);
    const busy = occupied(packed);
    const stones = built.points[BOULDER];
    assert.ok(stones.length > 100000, `${stones.length / 5} boulders`);
    let on = 0;
    for (let k = 0; k < stones.length; k += 5) {
      const [x, z] = [stones[k], stones[k + 2]];
      if (Math.max(Math.abs(x), Math.abs(z)) < 999 && busy(x, z) & 2) on++;
    }
    assert.equal(on, 0, `${on} boulders on asphalt in ${i}_${j}`);
  }
});

test("every fifth tile decodes into finite geometry", () => {
  for (let k = 0; k < map.tiles.length; k += 5) {
    const { packed, built } = tile(...map.tiles[k]);
    for (const mesh of [
      ...built.buildings,
      ...built.roads,
      ...built.structures,
      ...built.rails,
      ...built.trims,
    ])
      if (mesh) {
        const count = mesh.position.length / 3;
        assert.ok(mesh.position.every(Number.isFinite));
        assert.ok(mesh.index.every((v) => v < count));
      }
    assert.equal(built.names.length * 5, built.labels.length);
    assert.equal((packed.arrays.r_n?.length ?? 0) > 0, built.roads.length > 0);
  }
});

test("kerbs, signs and furniture are lit as their faces lie", () => {
  for (const key of map.streets)
    assert.ok(
      existsSync(new URL(`../public/dubai/street/${key}.bin`, import.meta.url)),
    );
  const [i, j] = cell(566, -2199);
  const heights = grid.decodeHeights(file(`ground/${i >> 2}_${j >> 2}.bin`));
  const ground = tileGround(heights, i, j);
  const packed = unpack(file(`street/${i}_${j}.bin`));
  let faces = 0;
  let wrong = 0;
  let signs = 0;
  for (let square = 0; square < 64; square += 5) {
    const { mesh, text } = buildStreet(packed, square, ground);
    signs += text?.plates.length ?? 0;
    if (!mesh) continue;
    const { position: p, index } = mesh;
    const [normal] = mesh.extra.normal;
    assert.ok(p.every(Number.isFinite));
    assert.ok(index.length / 3 < 40000, "light enough to build while driving");
    for (let t = 0; t < index.length; t += 3) {
      const [a, b, c] = index.subarray(t, t + 3);
      const e = (q, k) => p[q * 3 + k] - p[a * 3 + k];
      const face = [
        e(b, 1) * e(c, 2) - e(b, 2) * e(c, 1),
        e(b, 2) * e(c, 0) - e(b, 0) * e(c, 2),
        e(b, 0) * e(c, 1) - e(b, 1) * e(c, 0),
      ];
      const lit = (q) =>
        face.reduce((sum, f, k) => sum + f * normal[q * 4 + k], 0);
      faces++;
      if (lit(a) + lit(b) + lit(c) < -1e-3) wrong++;
    }
  }
  assert.ok(faces > 20000 && signs > 5, `${faces} faces, ${signs} signs`);
  assert.ok(wrong / faces < 0.003, `${wrong} of ${faces}`);
});

test("promenades lie flat on the land side with a railing at the water", () => {
  for (let kind = 7; kind <= 17; kind++) {
    assert.ok(isQuay(kind));
    const solid = new Solid();
    // Walking east, the water lies to the left, which is north: z < 0.
    quay(
      solid,
      [
        [0, 0, 0, 0],
        [30, 0, 0, 0],
        [60, 0, 0, 0],
      ],
      kind,
      () => 2,
    );
    const { position: p, normal: n, mat, index } = solid;
    let paved = 0;
    let bars = 0;
    for (let v = 0; v < p.length / 3; v++) {
      const [x, y, z] = p.slice(v * 3, v * 3 + 3);
      assert.ok([x, y, z].every(Number.isFinite));
      if (mat[v * 4 + 3] === SLABS && n[v * 4 + 1] > 120) {
        paved++;
        assert.ok(z > -0.01 && z < 12 && Math.abs(y - 2.09) < 0.01);
      }
      if (mat[v * 4 + 3] === RAIL_BARS) {
        bars++;
        assert.ok(z > -0.1 && z < 0.6, `rail at ${z}`);
      }
    }
    assert.ok(paved > 3 && bars > 3, `kind ${kind}: ${paved}, ${bars}`);
    let wrong = 0;
    for (let t = 0; t < index.length; t += 3) {
      const [a, b, c] = index.slice(t, t + 3);
      const e = (q, k) => p[q * 3 + k] - p[a * 3 + k];
      const lit =
        (e(b, 1) * e(c, 2) - e(b, 2) * e(c, 1)) * n[a * 4] +
        (e(b, 2) * e(c, 0) - e(b, 0) * e(c, 2)) * n[a * 4 + 1] +
        (e(b, 0) * e(c, 1) - e(b, 1) * e(c, 0)) * n[a * 4 + 2];
      if (lit < -1e-3) wrong++;
    }
    assert.equal(wrong, 0, `kind ${kind}: ${wrong} faces lit from behind`);
    assert.ok(index.length / 3 < 6000, "light enough for a long shore");
  }
  assert.ok(!isQuay(6) && !isQuay(18));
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
  const models = ["index", "coast"]
    .map((file) =>
      readFileSync(
        new URL(
          `../src/features/games/dubai-drive/landmarks/${file}.ts`,
          import.meta.url,
        ),
        "utf8",
      ),
    )
    .join();
  // Placed by surveyed position instead of by footprint.
  const placed = {
    80107933: "addressDowntown()",
    "33aef9c5": "dubaiFrame(own)",
    aac5be58: "burjAlArab,",
    f3414b26: "burjAlArab,", // its Skyview Bar
    ac3089e7: "museumOfTheFuture(own)",
    f81e9382: "alWaslDome()",
    f88658ed: "museumOfTheFuture(own)", // its auditorium lies inside
    "48d8a053": "atlantisRoyal,",
    "5cbb3096": "atlantisRoyal,", // its other tower
    "26362a5e": "atlantisRoyal,",
    "38f7b6b3": "atlantisRoyal,", // the sky bridge
    "5a859542": "meydanGrandstand,",
    "90f7d55b": "meydanGrandstand,", // its lower tiers
    d78f2b6d: "mcDonalds,", // where the photos have it, 9 m from the map
  };
  for (const [model, ids] of Object.entries({
    "arena(own)": "21bf12b4",
    "bluewatersFunnels)":
      "6b777b0c 064a7e82 38b06745 e7d0e205 e74f46f2 657483df b54acf2a 2232cc3d 2d0ca389 446dbde2 eb8094a0 b989e529 a687e389 ff837a5d 9b270b92",
    "alFattan,": "759b2734",
    "sofitelPortal,": "f46cd3e9",
    "movenpickBridge,": "e35bab26",
    "theBridge,": "635e88c5",
    "screenBridge,": "76b5a222",
    "pierSeven,": "e82cff37",
    "marinaMall,": "7e2278bc",
    "jwMarriott,": "5ae7731f 1b311487",
    "karamaBlocks(row)":
      "04ae3fe8 07f22c2a bba22ab0 24e95a05 d742bf7c 4ff3ab9d 8d7699f1 249d232a 93848c57 798a9767 9f4ce0bf 7123a981 2654eae8 dadeb511 06b487ac 8b424167 aab9a21c 97a9f003",
    "naifMarket,": "e4afaf84",
    "squareTower,": "463ded3d",
    "roundTower,": "92b07fcf",
    difcGateDistrict: "caef1c98",
    // Built from outlines of their own, see marina-north.ts.
    marinaNorth:
      "78c98e6d 00a17979 b91768c1 dcff1f35 3a897338 a13b5a2e 3717d805 4674530c 84090dac",
  }))
    for (const id of ids.split(" ")) placed[id] = model;
  for (const id of Object.keys(map.footprints))
    assert.ok(models.includes(placed[id] ?? `"${id}"`), `${id} is missing`);
});

test("walls face outwards and plants keep off roads and buildings", () => {
  const { points } = downtown.built;
  const { position, index, extra } = whole(downtown.built.buildings);
  const [normal] = extra.normal;
  let agree = 0;
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.slice(i, i + 3);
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

test("trees close up where the satellite sees them, and lawns stay open", () => {
  const size = SPOTS * 4;
  const photo = new Uint8Array(size * size * 4);
  const kinds = { grove: 0, lawn: 1, sand: 2, sea: 3 };
  const colors = [
    [74, 86, 58],
    [118, 134, 92],
    [189, 180, 169],
    [43, 88, 89],
  ];
  // Four stripes across every tile.
  const kind = (k) => Math.floor(((k % size) % SPOTS) / (SPOTS / 4));
  for (let k = 0; k < size * size; k++) photo.set(colors[kind(k)], k * 4);
  const [i, j] = cell(300, 300);
  const greens = greensAt(readGreens(photo, size), i, j);
  const seen = (k) => greens(-1000 + (k + 0.5) * 500, 40);
  assert.ok(seen(kinds.grove) > 0.8);
  assert.ok(seen(kinds.lawn) < -0.3);
  assert.equal(seen(kinds.sand), 0);
  assert.equal(seen(kinds.sea), 0);
  assert.equal(greens(1200, 0), 0);

  const { packed, ground, built } = downtown;
  const busy = occupied(packed);
  const count = (tile, k) => {
    let sum = 0;
    for (const plant of [0, 1, 40, 41]) {
      const p = tile.points[plant] ?? [];
      for (let q = 0; q < p.length; q += 5)
        if (Math.floor((p[q] + 1000) / 500) === k) sum++;
    }
    return sum;
  };
  const dense = buildTile(packed, ground, greens);
  const [before, after] = [built, dense].map((t) => count(t, kinds.grove));
  assert.ok(after > before * 1.2, `${before} trees became ${after}`);
  assert.ok(count(dense, kinds.sand) <= count(built, kinds.sand) * 1.02);
  const inside = (tile) =>
    [0, 1, 40].reduce((sum, kind) => {
      const p = tile.points[kind];
      for (let q = 0; q < p.length; q += 5) sum += busy(p[q], p[q + 2]) & 1;
      return sum;
    }, 0);
  assert.ok(inside(dense) <= inside(built), "a tree grows out of a house");
});

test("no two faces share the same place, which would flicker", () => {
  const { built } = tile(...cell(-14849, 14066));
  for (const [name, { position, index }] of [
    ...built.structures,
    ...built.rails,
    ...built.trims,
    ...downtown.built.structures,
    ...downtown.built.rails,
  ].entries()) {
    const seen = new Set();
    let twice = 0;
    for (let i = 0; i < index.length; i += 3) {
      const corners = [0, 1, 2].map((k) =>
        [0, 1, 2].map((c) => position[index[i + k] * 3 + c].toFixed(2)).join(),
      );
      if (new Set(corners).size < 3) continue;
      const key = corners.sort().join("|");
      if (seen.has(key)) twice++;
      seen.add(key);
    }
    assert.ok(twice < 6, `${twice} doubled faces in piece ${name}`);
  }
});

test("the decks of Jumeirah Lakes Towers rise from their ramps", () => {
  // Every cluster but Z, which has been a building site for years.
  assert.equal(decks.map((d) => d.name).join(""), "ABCDEFGHIJKLMNOPQRSTUVWXY");
  for (const d of decks) {
    const [c, s] = [Math.cos(d.turn), Math.sin(d.turn)];
    const at = (u, v) =>
      deckHeight(decks, d.x + u * c + v * s, d.z - u * s + v * c, () => 2);
    assert.ok(Math.abs(at(0, d.foot - 0.1) - 2) < 0.05, `${d.name} ramp foot`);
    const head = rampAt(d);
    assert.ok(
      Math.abs(at(3, head + 0.1) - 2 - DECK) < 0.05,
      `${d.name} ramp top`,
    );
    let last = at(3, d.foot - 0.1);
    for (let v = d.foot - 1; v > 24; v--) {
      assert.ok(at(3, v) - last < 0.2, `${d.name} has a step at ${v}`);
      last = at(3, v);
    }
    assert.equal(at(d.ring, 0), 2 + DECK);
    assert.ok(at(0, d.ring - 6) < 2 + DECK - PIT_DEPTH * 0.8);
    assert.equal(at(0, d.end + 45), 2);
    // Each tower stands on the deck.
    for (const { box, name } of d.towers)
      assert.equal(
        at((box[0] + box[2]) / 2, (box[1] + box[3]) / 2),
        2 + DECK,
        `${name} beside the deck`,
      );
  }
});

test("lanes at street level run beside every ramp into the storey below", () => {
  for (const d of decks) {
    const [c, s] = [Math.cos(d.turn), Math.sin(d.turn)];
    const at = (u, v) =>
      deckHeight(decks, d.x + u * c + v * s, d.z - u * s + v * c, () => 2);
    if (!hasLanes(d)) {
      // Cluster I: the lanes lead through the front wall, under the deck.
      const front = Math.max(...d.halls.map((q) => q[3]));
      const [left, , , right] = lanesAt(d);
      assert.deepEqual([Math.sign(left), Math.sign(right)], [-1, 1]);
      for (const u of [left, right]) {
        assert.ok(Math.abs(u) - 2.5 > hallAt(d, u) - 0.1, `${d.name}: wall`);
        for (let v = front + 0.5; v < d.end + 8; v += 0.5)
          assert.equal(at(u, v), 2, `${d.name}: lane is level at ${v}`);
        for (let v = 30; v < front - 0.5; v += 1)
          assert.equal(at(u, v), 2 + DECK, `${d.name}: deck at ${v}`);
        // No car is parked where they come in.
        for (const { x, z } of deckBays(d, true))
          assert.ok(
            Math.abs(x - u) > 3.5 || z < front - 12,
            `${d.name}: a car in the way at ${x}, ${z}`,
          );
      }
      continue;
    }
    for (const side of [-1, 1]) {
      const middle = laneAt(d, side);
      assert.equal(at(middle, LANE + 1), 2, `${d.name}: lane is level`);
      assert.equal(at(middle, d.foot - 1), 2);
      assert.equal(at(middle, LANE - 1), 2 + DECK, `${d.name}: deck`);
      const wide = hallAt(d, side) - WAY;
      assert.ok(wide > 5.5 && wide < 8, `${d.name}: lane of ${wide} m`);
    }
    // Cars turn from the lane into the hall between the parked ones.
    for (const { x, z } of deckBays(d, true))
      if (Math.abs(x) < hallAt(d, x) + 5)
        assert.ok(
          gatesAt(d, x).every((gate) => Math.abs(z - gate) > GATE + 1.2),
        );
  }
});

test("the parking halls stand right beside the lanes or the ramp", () => {
  for (const d of decks)
    for (const side of [-1, 1]) {
      const wall = side * hallAt(d, side);
      const hall = d.halls.find((q) => (q[0] + q[2]) * side > 0);
      assert.equal(side > 0 ? hall[0] : hall[2], wall, `${d.name}: a gap`);
      // The side of the hall is one straight wall from the deck to its front.
      let front = 0;
      for (let i = 0; i < d.edge.length; i += 2) {
        const j = (i + 2) % d.edge.length;
        if (Math.abs(d.edge[i] - wall) < 0.15)
          if (Math.abs(d.edge[j] - wall) < 0.15)
            front = Math.max(front, d.edge[i + 1], d.edge[j + 1]);
      }
      const from = hasLanes(d) ? LANE : rampAt(d) + 1;
      const last = hasLanes(d) ? Math.max(...gatesAt(d, side)) + GATE : from;
      assert.ok(front > last + 0.6, `${d.name}: no wall beyond the last gate`);
      assert.ok(hall[3] - front < 4, `${d.name}: wall ends at ${front}`);
      for (let v = from; v < front - 0.3; v += 1) {
        assert.ok(onDeck(d, wall + side * 0.3, v), `${d.name}: pocket at ${v}`);
        assert.ok(!onDeck(d, wall - side * 0.3, v), `${d.name}: hall in lane`);
      }
    }
});

/** Walks over the lines of a packed array: number and both ends of each step. */
function* steps(xy, counts) {
  let at = 0;
  for (let k = 0; k < counts.length; k++) {
    for (let i = at + 1; i < at + counts[k]; i++)
      yield [k, xy[i * 2 - 2], xy[i * 2 - 1], xy[i * 2], xy[i * 2 + 1]];
    at += counts[k];
  }
}

/** The tiles around a deck, each with a function into the deck's own axes. */
function around(d) {
  const [c, s] = [Math.cos(d.turn), Math.sin(d.turn)];
  const names = [-90, 90].flatMap((a) =>
    [-90, 90].map(
      (b) =>
        `${Math.floor((d.x + a) / grid.TILE)}_${Math.floor((d.z + b) / grid.TILE)}`,
    ),
  );
  return [...new Set(names)].map((name) => {
    const [i, j] = name.split("_").map(Number);
    const own = (x, z) => {
      const ex = x + (i + 0.5) * grid.TILE - d.x;
      const ez = z + (j + 0.5) * grid.TILE - d.z;
      return [ex * c - ez * s, ex * s + ez * c];
    };
    return [name, own];
  });
}

test("every ramp and lane of the decks runs on into a painted street", () => {
  for (const d of decks) {
    const lanes = lanesAt(d);
    const paved = lanes.map(() => false);
    const v = d.end + 0.7;
    for (const [name, own] of around(d)) {
      const { r_xy, r_n, r_a } = unpack(file(`tiles/${name}.bin`)).arrays;
      const roads = decodeLines(r_xy, r_n, 0.1);
      for (const [k, ax, az, bx, bz] of steps(roads, r_n)) {
        if (r_a[k * 6] > 8) continue;
        const [[u0, v0], [u1, v1]] = [own(ax, az), own(bx, bz)];
        const [du, dv] = [u1 - u0, v1 - v0];
        lanes.forEach((u, n) => {
          const t = ((u - u0) * du + (v - v0) * dv) / (du * du + dv * dv || 1);
          const at = Math.max(0, Math.min(1, t));
          const off = Math.hypot(u - u0 - du * at, v - v0 - dv * at);
          if (off < r_a[k * 6 + 2] / 16 + 0.1) paved[n] = true;
        });
      }
      // No kerb runs across them, and no barrier of the map bars the way.
      const { k_xy, k_n, p_k, p_xz } = unpack(
        file(`street/${name}.bin`),
      ).arrays;
      const kerbs = decodeLines(k_xy, k_n, 0.04);
      for (const [, ax, az, bx, bz] of steps(kerbs, k_n)) {
        const [[u0, v0], [u1, v1]] = [own(ax, az), own(bx, bz)];
        for (const lane of lanes) {
          if (u0 > lane === u1 > lane) continue;
          const z = v0 + ((v1 - v0) * (lane - u0)) / (u1 - u0);
          assert.ok(
            z < LANE - 5 || z > d.end + 1,
            `${d.name}: a kerb across the lane at ${lane}, ${z}`,
          );
        }
      }
      p_k.forEach((k, n) => {
        if (k !== 34 && k !== 35) return;
        const [u, z] = own(p_xz[n * 2] / 25, p_xz[n * 2 + 1] / 25);
        assert.ok(
          Math.abs(u) > 16 || z < 0 || z > d.end + 12,
          `${d.name}: a second barrier at ${u}, ${z}`,
        );
      });
    }
    assert.ok(
      paved.every(Boolean),
      `${d.name}: lanes that end at a kerb: ${paved}`,
    );
  }
});

test("no building of the map stands in the lanes or halls of a deck", () => {
  for (const d of decks)
    for (const [name, own] of around(d)) {
      const { b_xy, b_n } = unpack(file(`tiles/${name}.bin`)).arrays;
      for (const [, ax, az] of steps(decodeLines(b_xy, b_n, 0.1), b_n)) {
        const [u, v] = own(ax, az);
        const lane = Math.abs(u) < hallAt(d, u) && v > 28 && v < d.end;
        assert.ok(!lane, `${d.name}: a building in the way at ${u}, ${v}`);
        if (v > 34) assert.ok(!onDeck(d, u, v), `${d.name}: ${u}, ${v}`);
      }
    }
});

test("no street or planting is left beneath a raised deck", () => {
  const near = new Set(
    decks.map(
      (d) => `${Math.floor(d.x / grid.TILE)}_${Math.floor(d.z / grid.TILE)}`,
    ),
  );
  for (const name of near) {
    const [i, j] = name.split("_").map(Number);
    const packed = unpack(file(`tiles/${name}.bin`));
    const lift = (x, z) =>
      deckHeight(
        decks,
        x + (i + 0.5) * grid.TILE,
        z + (j + 0.5) * grid.TILE,
        () => 0,
      );
    const { p } = packed.arrays;
    let trees = 0;
    for (let k = 0; k < p.length; k += 3) {
      trees++;
      assert.ok(lift(p[k] / 10, p[k + 1] / 10) < 0.1, `plant in ${name}`);
    }
    assert.ok(trees > 100);
  }
});

test("mosques without a surveyed height stay low", () => {
  let tall = 0;
  for (const name of readdirSync(
    new URL("../public/dubai/tiles", import.meta.url),
  )) {
    const { m } = unpack(file(`tiles/${name}`)).arrays;
    if (m) for (let k = 3; k < m.length; k += 4) if (m[k] > 200) tall++;
  }
  assert.ok(tall < 6, `${tall} prayer halls above 20 m`);
});

test("balconies and shop fronts belong to the square they are built for", () => {
  const { packed, ground } = downtown;
  const busy = occupied(packed);
  let faces = 0;
  for (const [x0, z0] of [
    [0, 0],
    [-500, 250],
    [250, -750],
    [-1000, 500],
  ]) {
    const { solid, glass } = fitout(packed, ground, busy, x0, z0);
    for (const mesh of [solid, glass]) {
      if (!mesh) continue;
      faces += mesh.index.length / 3;
      assert.ok(mesh.position.every(Number.isFinite));
      // Long buildings may reach over the edge, never far beyond it.
      for (let i = 0; i < mesh.position.length; i += 3) {
        assert.ok(Math.abs(mesh.position[i] - x0 - PLOT / 2) < PLOT * 1.6);
        assert.ok(Math.abs(mesh.position[i + 2] - z0 - PLOT / 2) < PLOT * 1.6);
      }
    }
  }
  assert.ok(faces > 1000, `${faces} faces`);
});

/** The four corners of a car standing on a bay. */
const parked = ({ x, z, turn }, long = 4.4, wide = 1.8) => {
  const [s, c] = [Math.sin(turn), Math.cos(turn)];
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b]) => [
    x + ((a * wide) / 2) * c + ((b * long) / 2) * s,
    z - ((a * wide) / 2) * s + ((b * long) / 2) * c,
  ]);
};
const inside = ([x, z], ring) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[a, b], [c, d]] = [ring[i], ring[j]];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) odd = !odd;
  }
  return odd;
};
/** Pairs of cars that would touch, compared only with their neighbours. */
function touching(bays) {
  const cells = new Map();
  const cars = bays.map((b) => parked(b));
  let hits = 0;
  bays.forEach((b, i) => {
    const [u, v] = [Math.floor(b.x / 8), Math.floor(b.z / 8)];
    for (let p = u - 1; p <= u + 1; p++)
      for (let q = v - 1; q <= v + 1; q++)
        for (const j of cells.get(`${p},${q}`) ?? [])
          if (
            cars[i].some((c) => inside(c, cars[j])) ||
            cars[j].some((c) => inside(c, cars[i]))
          )
            hits++;
    const key = `${u},${v}`;
    cells.set(key, [...(cells.get(key) ?? []), i]);
  });
  return hits;
}

test("a car fits on every parking bay without touching the next one", () => {
  for (const name of ["25_17", "25_18", "34_7", "34_8"]) {
    const bays = streetBays(unpack(file(`street/${name}.bin`)));
    assert.ok(bays.length > 200, `${name} has ${bays.length} bays`);
    assert.equal(touching(bays), 0, name);
  }
});

test("parking on the decks stays clear of ramps, edges and roundabouts", () => {
  for (const deck of decks)
    for (const under of [false, true]) {
      const bays = deckBays(deck, under);
      assert.ok(bays.length > 60, `${deck.name}: ${bays.length} bays`);
      assert.equal(touching(bays), 0, deck.name);
      for (const bay of bays)
        for (const [x, z] of parked(bay)) {
          assert.ok(onDeck(deck, x, z), `${deck.name}: over the edge`);
          assert.ok(Math.hypot(x, z) > deck.ring + 4, `${deck.name}: on ring`);
        }
    }
});

test("no plant or post placed by rule stands on a raised deck", () => {
  for (const [i, j] of [
    [25, 17],
    [25, 18],
  ]) {
    const { built, ground } = tile(i, j);
    let count = 0;
    for (const list of Object.values(built.points))
      for (let k = 0; k < list.length; k += 5) {
        const [x, z] = [list[k], list[k + 2]];
        assert.ok(Math.abs(ground(x, z) - ground.bare(x, z)) < 0.05);
        const [wx, wz] = [x + ground.origin[0], z + ground.origin[1]];
        assert.ok(!takenByDeck(decks, wx, wz), `in a lane at ${wx}, ${wz}`);
        count++;
      }
    assert.ok(count > 1000, `${count} plants in ${i}_${j}`);
  }
});

test("every hand-made model can be built from the outlines of the map", async () => {
  const THREE = await import("three");
  // Signs are drawn on a canvas; a canvas that ignores its orders is enough.
  const pen = new Proxy(
    {},
    {
      get: (own, key) => {
        if (key in own) return own[key];
        if (key === "measureText") return () => ({ width: 10 });
        if (/Gradient|Pattern/.test(String(key)))
          return () => ({ addColorStop() {} });
        if (/ImageData$/.test(String(key)))
          return (width, height) => ({
            data: new Uint8ClampedArray(4 * 1024 * 1024),
            width,
            height,
          });
        return () => undefined;
      },
    },
  );
  const canvas = () => ({
    style: {},
    getContext: () => pen,
    addEventListener() {},
    removeEventListener() {},
  });
  globalThis.document = {
    createElement: canvas,
    createElementNS: canvas,
    fonts: { load: async () => [], ready: Promise.resolve() },
  };
  globalThis.window = { matchMedia: () => ({ matches: false }) };
  globalThis.Path2D = function Path2D() {
    return new Proxy({}, { get: () => () => {} });
  };
  try {
    const { buildLandmarks } = await import(
      "../src/features/games/dubai-drive/landmarks/index.ts"
    );
    const { extent } = await import(
      "../src/features/games/dubai-drive/layers.ts"
    );
    let many = 0;
    const skin = new THREE.MeshBasicMaterial();
    const groups = buildLandmarks(map.footprints, skin, [map.x0, map.z0]);
    assert.ok(groups.length > 130, `${groups.length} models`);
    for (const group of groups) {
      const where = group.name || group.position.toArray().map(Math.round);
      group.userData.raise?.();
      let points = 0;
      group.traverse(({ geometry }) => {
        const place = geometry?.attributes.position;
        if (!place) return;
        points += place.count;
        for (const v of place.array)
          if (!Number.isFinite(v)) assert.fail(`${where} has a broken corner`);
      });
      assert.ok(points > 0, `${where} is empty`);
      // Small parts vanish with distance. What is drawn many times over must
      // count as a whole, or a fountain would go when a single jet is small.
      group.traverse((o) => {
        if (!o.isMesh) return;
        const spots = o.isInstancedMesh
          ? Array.from({ length: o.count }, (_, k) =>
              Array.from(
                o.instanceMatrix.array.slice(k * 16 + 12, k * 16 + 15),
              ),
            )
          : Object.values(o.geometry.attributes)
              .filter((a) => a.isInstancedBufferAttribute)
              .flatMap((a) =>
                Array.from({ length: a.count }, (_, k) => [
                  a.getX(k),
                  0,
                  a.getY(k),
                ]),
              );
        const { center, radius } = extent(o);
        for (const [x, y, z] of spots)
          assert.ok(
            Math.hypot(x - center.x, y - center.y, z - center.z) <= radius + 20,
            `${where}: a part lies outside of its own size`,
          );
        if (spots.length) many++;
      });
    }
    assert.ok(
      many >= 2,
      "the fountain and the jets of City Walk were looked at",
    );
  } finally {
    delete globalThis.document;
    delete globalThis.window;
    delete globalThis.Path2D;
  }
});
