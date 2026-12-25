import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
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
const { decodeLines, unpack } = await import(`${game}/format.ts`);
const grid = await import(`${game}/grid.ts`);
const { fitout, occupied, PLOT, tileGround } = await import(
  `${game}/geometry.ts`
);
const { buildings } = await import(`${game}/buildings.ts`);
const { solids } = await import(`${game}/solids.ts`);
const { DECK, slopes } = await import(`${game}/homes/skeleton.ts`);
const { frameOf, Grid, squared } = await import(`${game}/homes/plan.ts`);
const { aroundOf, houseOf } = await import(`${game}/homes/tile.ts`);
const { spanRoof } = await import(`${game}/homes/halls.ts`);
const { Mesh } = await import(`${game}/mesh.ts`);
const { plotOf } = await import(`${game}/homes/plot.ts`);
const style = await import(`${game}/homes/style.ts`);

const read = (name) => {
  const data = gunzipSync(
    readFileSync(new URL(`../public/dubai/${name}`, import.meta.url)),
  );
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
};
const tileAt = (i, j) => {
  const packed = unpack(read(`tiles/${i}_${j}.bin`));
  const block = read(`ground/${i >> 2}_${j >> 2}.bin`);
  const ground = tileGround(
    grid.decodeHeights(block),
    i,
    j,
    grid.decodeRelief(block),
  );
  return { name: `${i}_${j}`, packed, ground };
};
/** The Springs, Jumeirah Park, and Al Barsha 2 with its private villas. */
const tiles = [tileAt(27, 18), tileAt(26, 19), tileAt(29, 16)];

/** Area of a loop of x, y pairs with the map's winding counted as positive. */
const areaOf = (p, step = 2) => {
  let sum = 0;
  const n = p.length / step;
  for (let i = 0, j = n - 1; i < n; j = i++)
    sum += p[i * step] * p[j * step + 1] - p[j * step] * p[i * step + 1];
  return sum / 2;
};

/** A roof covers its outline once, without holes, spikes or bent slopes. */
function checkRoof(outline, faces, name) {
  assert.ok(faces, `${name}: no roof`);
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < outline.length; i += 2) {
    x0 = Math.min(x0, outline[i]);
    x1 = Math.max(x1, outline[i]);
    y0 = Math.min(y0, outline[i + 1]);
    y1 = Math.max(y1, outline[i + 1]);
  }
  const highest = Math.hypot(x1 - x0, y1 - y0) / 2 + 0.05;
  let covered = 0;
  const sides = new Map();
  const key = (p, i) =>
    `${Math.round(p[i * 3] * 25)},${Math.round(p[i * 3 + 1] * 25)}`;
  for (const { p } of faces) {
    assert.ok(p.every(Number.isFinite), `${name}: NaN`);
    const n = p.length / 3;
    const area = areaOf(p, 3);
    assert.ok(area > 0, `${name}: a slope faces down`);
    covered += area;
    const [ax, ay, bx, by] = [p[0], p[1], p[3], p[4]];
    const l = Math.hypot(bx - ax, by - ay);
    for (let i = 0; i < n; i++) {
      const [x, y, h] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
      assert.ok(h >= 0 && h <= highest, `${name}: spike of ${h} m`);
      // Height equals the distance from the eaves, so every slope is flat.
      const off = ((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / l;
      assert.ok(Math.abs(off - h) < 0.08, `${name}: bent slope ${off} ${h}`);
      const [a, b] = [key(p, i), key(p, (i + 1) % n)];
      if (a !== b) {
        const k = a < b ? `${a} ${b}` : `${b} ${a}`;
        sides.set(k, (sides.get(k) ?? 0) + 1);
      }
    }
  }
  const whole = areaOf(outline);
  assert.ok(
    Math.abs(covered / whole - 1) < 0.013,
    `${name}: covers ${covered} of ${whole}`,
  );
  for (const [k, count] of sides)
    assert.ok(count < 3, `${name}: ${count} slopes share ${k}`);
}

/** Always the same numbers below 1 that look like chance. */
function dice(seed) {
  let now = seed;
  return () => {
    now = (Math.imul(now, 1664525) + 1013904223) >>> 0;
    return now / 2 ** 32;
  };
}
/** Outlines of up to five rooms that touch or overlap, with square corners. */
function* outlinesOf(count, random) {
  let made = 0;
  while (made < count) {
    const round = random() < 0.4 ? Math.round : (v) => v;
    const parts = Array.from({ length: 1 + Math.floor(random() * 5) }, () => {
      const [u0, v0] = [round(random() * 12), round(random() * 12)];
      return {
        u0,
        v0,
        u1: round(u0 + 3 + random() * 14),
        v1: round(v0 + 3 + random() * 14),
      };
    });
    const plan = new Grid(
      parts.flatMap((r) => [r.u0, r.u1]),
      parts.flatMap((r) => [r.v0, r.v1]),
    );
    const on = new Uint8Array(plan.size);
    for (const r of parts)
      plan.rect(r).forEach((v, k) => {
        on[k] |= v;
      });
    const loops = plan.trace(plan.groups(on)[0]);
    // Roofs around a courtyard stay flat.
    if (loops.length > 1) continue;
    made++;
    yield loops[0];
  }
}

test("roofs close over 5,000 random outlines with square corners", () => {
  let k = 0;
  for (const outline of outlinesOf(5000, dice(5)))
    checkRoof(outline, slopes(outline), `outline ${k++}`);
});

// Beside a higher neighbour a wall stays upright up to the roof. Slopes ran on past the
// end of such walls and left holes of up to 16 m2.
test("roofs close when some of their walls stay upright", () => {
  const random = dice(5);
  let [k, none] = [0, 0];
  for (const outline of outlinesOf(5000, random)) {
    const name = `outline ${k++}`;
    const upright = Array.from(
      { length: outline.length / 2 },
      () => random() < 0.25,
    );
    if (upright.every(Boolean)) upright[0] = false;
    const faces = slopes(outline, (edge) => upright[edge]);
    if (!faces) {
      none++;
      continue;
    }
    let covered = 0;
    // The areas of a closed body, each with its direction, add up to nothing.
    const sum = [0, 0];
    for (const { edge, p, way } of faces) {
      assert.ok(p.every(Number.isFinite), `${name}: NaN`);
      const flat = edge === DECK || (edge >= 0 && !upright[edge]);
      if (flat) covered += areaOf(p, 3);
      const side = [0, 0];
      const n = p.length / 3;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [a, b, c] = p.slice(j * 3, j * 3 + 3);
        const [x, y, z] = p.slice(i * 3, i * 3 + 3);
        side[0] += (b * z - c * y) / 2;
        side[1] += (c * x - a * z) / 2;
      }
      // An upright face may be walked either way.
      const turn = flat ? 1 : Math.sign(side[0] * way[1] - side[1] * way[0]);
      for (const e of [0, 1]) sum[e] += side[e] * turn;
    }
    const whole = areaOf(outline);
    const share = `${covered.toFixed(1)} of ${whole.toFixed(1)} m2`;
    assert.ok(
      Math.abs(covered / whole - 1) < 0.013,
      `${name}: covers ${share}`,
    );
    const hole = Math.hypot(...sum);
    assert.ok(hole < 0.1, `${name}: a hole of ${hole.toFixed(1)} m2`);
  }
  assert.ok(none < 50, `${none} of ${k} outlines without a roof`);
});

test("roofs close over every real house of three tiles", () => {
  let count = 0;
  for (const { name, packed, ground } of tiles)
    for (const s of solids(packed, ground)) {
      if (!s.home) continue;
      const p = squared(s.outline, frameOf(s.outline, s.street)) ?? s.outline;
      checkRoof(p, slopes(p), `${name}/${s.index}`);
      count++;
    }
  assert.ok(count > 9000, `${count} houses`);
});

test("roofs with gables or a flat top stay closed", () => {
  const long = [0, 0, 0, 10, 20, 10, 20, 0];
  const gabled = slopes(long, (e) => e % 2 === 0);
  assert.equal(gabled.length, 4);
  const top = Math.max(...gabled[1].p.filter((_, i) => i % 3 === 2));
  assert.ok(Math.abs(top - 5) < 0.02, `${top}`);
  const cut = slopes(long, () => false, 2);
  const deck = cut.find((f) => f.edge < 0);
  assert.equal(Math.round(areaOf(deck.p, 3)), 16 * 6);
});

test("houses are whole: finite, on their outline, no wall inside out", () => {
  for (const { name, packed, ground } of tiles) {
    const { mesh, tops, homes } = buildings(packed, ground);
    for (const m of [mesh, ...tops]) {
      const data = m.build("aWall", 4, "aColor");
      // Nothing may be left for the near roofs of a square, never for a tile.
      if (!data && m !== mesh) continue;
      assert.ok(data.position.every(Number.isFinite), `${name}: NaN`);
      for (const k of data.index) assert.ok(k < data.position.length / 3);
    }
    for (const [s, house] of homes) {
      let bottom = 0;
      for (const w of house.pieces) {
        assert.ok(w.y1 > w.y0, `${name}/${s.index}: wall upside down`);
        if (!w.y0) bottom += (w.a[0] * w.b[1] - w.b[0] * w.a[1]) / 2;
      }
      const plan = areaOf(s.outline);
      const share = -bottom / plan;
      // Walls at ground level run once around the mapped outline.
      assert.ok(
        share < 1.08 && share > 0.92,
        `${name}/${s.index}: ${share} of the ground area`,
      );
      for (const w of house.pieces) {
        const g = w.ground;
        if (!g) continue;
        assert.ok(g.garage < 16 && g.door < 32 && g.kind < 4 && g.size < 4);
      }
    }
  }
});

test("the same house looks the same every time, twins in an estate match", () => {
  const { packed, ground } = tiles[0];
  const again = { meta: packed.meta, arrays: { ...packed.arrays } };
  const list = (data) =>
    [...solids(data, ground)]
      .filter((s) => s.home)
      .map((s) => [s, houseOf(data, s)]);
  const [first, second] = [list(packed), list(again)];
  const twins = new Map();
  first.forEach(([s, house], i) => {
    assert.equal(
      JSON.stringify(house.pieces),
      JSON.stringify(second[i][1].pieces),
    );
    if (!house.style.series) return;
    const k = `${s.home.row}/${s.area.toFixed(0)}/${s.outline.length}`;
    twins.set(k, [...(twins.get(k) ?? []), house.seed]);
  });
  let [same, all] = [0, 0];
  for (const seeds of twins.values())
    for (const v of seeds) {
      all++;
      if (v === seeds[0]) same++;
    }
  assert.ok(all > 1000 && same / all > 0.7, `${same} of ${all} match`);
});

/** Metres from a place to the edge of the nearest road or path. */
function roadsOf({ arrays }) {
  const { r_n, r_a } = arrays;
  const xy = decodeLines(arrays.r_xy, r_n, 0.1);
  const cells = new Map();
  let at = 0;
  r_n.forEach((n, k) => {
    for (let i = at + 1; i < at + n; i++) {
      const [ax, az] = [xy[i * 2 - 2], xy[i * 2 - 1]];
      const [dx, dz] = [xy[i * 2] - ax, xy[i * 2 + 1] - az];
      const l = Math.hypot(dx, dz) || 1;
      for (let u = 0; u <= l + 4.9; u += 5) {
        const t = Math.min(u / l, 1);
        const key = `${Math.floor((ax + dx * t) / 20)},${Math.floor((az + dz * t) / 20)}`;
        if (!cells.has(key)) cells.set(key, new Map());
        cells.get(key).set(i, [ax, az, dx, dz, r_a[k * 6 + 2] / 16]);
      }
    }
    at += n;
  });
  return (x, z) => {
    let least = Infinity;
    for (const i of [-1, 0, 1])
      for (const j of [-1, 0, 1])
        for (const [ax, az, dx, dz, half] of cells
          .get(`${Math.floor(x / 20) + i},${Math.floor(z / 20) + j}`)
          ?.values() ?? []) {
          const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1);
          const k = Math.min(Math.max(t, 0), 1);
          const d = Math.hypot(ax + dx * k - x, az + dz * k - z) - half;
          least = Math.min(least, d);
        }
    return least;
  };
}

test("garden walls stay off the streets and leave a way in", () => {
  let [walls, gates] = [0, 0];
  for (const { name, packed, ground } of tiles) {
    const road = roadsOf(packed);
    let [bad, all] = [0, 0];
    for (const s of solids(packed, ground)) {
      const house = houseOf(packed, s);
      const street = (x, z) => road(x, z) < 0;
      const plot = house && plotOf(s, house, aroundOf(packed, s, street));
      if (!plot) continue;
      gates += plot.gates.length;
      const front = plot.walls.filter((w) => w.front);
      if (front.length && plot.room[0]) {
        const l = front.reduce(
          (sum, w) => sum + Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]),
          0,
        );
        const wide = plot.half[1] * 2 + plot.room[1] + plot.room[3];
        assert.ok(l < wide - 0.8, `${name}/${s.index}: walled in`);
      }
      for (const w of plot.walls)
        for (const t of [0.1, 0.5, 0.9]) {
          all++;
          const x = w.a[0] + (w.b[0] - w.a[0]) * t;
          const z = w.a[1] + (w.b[1] - w.a[1]) * t;
          if (road(x, z) < 0) bad++;
        }
    }
    walls += all;
    assert.ok(bad < all * 0.002, `${name}: ${bad} of ${all} spots in a street`);
  }
  assert.ok(walls > 8000 && gates > 1500, `${walls} spots, ${gates} gates`);
});

test("houses cost no more than the plain boxes before them", () => {
  // Triangles per building before there were kinds of houses: in the shells of
  // each tile, and near the viewer on the roofs and everywhere else.
  const before = {
    "27_18": [28, 434],
    "26_19": [42, 638],
    "29_16": [16, 268],
  };
  // Deira, whose squares near the Creek are the heaviest of all.
  const deira = tileAt(34, 6);
  for (const { name, packed, ground } of [...tiles, deira]) {
    const count = packed.arrays.b_rings.length;
    const { mesh, tops } = buildings(packed, ground);
    const shell = mesh.index.length / 3 / count;
    const roofs = tops.reduce((n, m) => n + m.index.length / 3, 0) / count;
    const [plainShell, plainClose] = before[name] ?? [Infinity, Infinity];
    assert.ok(
      shell < plainShell * 1.25,
      `${name}: ${shell} triangles per shell`,
    );
    const busy = occupied(packed);
    let near = 0;
    for (let x = -1000; x < 1000; x += PLOT)
      for (let z = -1000; z < 1000; z += PLOT) {
        const { solid } = fitout(packed, ground, busy, x, z);
        const square = (solid?.index.length ?? 0) / 3;
        near += square;
        assert.ok(square < 55_000, `${name}: ${square} in ${x},${z}`);
      }
    // Roof edges and close-ups are both drawn only around the viewer.
    const close = near / count + roofs;
    assert.ok(
      close < plainClose * 1.25,
      `${name}: ${close} triangles close up`,
    );
  }
});

const pipeline = new URL("../scripts/dubai-map/", import.meta.url);
/** Lists of words in communities.py. */
const words = Object.fromEntries(
  [
    ...readFileSync(new URL("communities.py", pipeline), "utf8").matchAll(
      /^([A-Z_]+) = \[([^\]]*)\]/gm,
    ),
  ].map(([, name, list]) => [
    name,
    [...list.matchAll(/"([^"]*)"/g)].map((m) => m[1]),
  ]),
);

test("halls keep out the rain whatever their outline and roof", () => {
  const outlines_ = [
    [0, 0, 0, 18, 42, 18, 42, 0],
    [0, 0, 0, 70, 96, 70, 96, 0],
    [0, 0, 0, 30, 20, 30, 20, 12, 47, 12, 47, 0],
    [0, 0, 3, 25, 38, 22, 41, 4],
  ];
  for (const roof of ["gable", "arched", "saw-tooth"])
    for (const loop of outlines_)
      for (const turn of [0, 0.7]) {
        const [c, s] = [Math.cos(turn), Math.sin(turn)];
        const p = [];
        for (let i = 0; i < loop.length; i += 2)
          p.push(loop[i] * c - loop[i + 1] * s, loop[i + 1] * c + loop[i] * s);
        const mesh = new Mesh();
        mesh.look = mesh.fit = [0, 0, 0, 0];
        const hall = { roof, pitch: Math.tan((7 * Math.PI) / 180) };
        const solid = {
          seed: 7,
          roof: [0, 0, 0, 131],
          wall: [0, 0, 0, 3],
          volumes: [{ to: 8 }],
        };
        const rise = spanRoof(mesh, hall, solid, p, 8, turn);
        const name = `${roof} ${loop} ${turn}`;
        assert.ok(rise > 0.5 && rise < 7, `${name}: ${rise} m high`);
        // Seen from above the slopes cover the outline once.
        const { position, index } = mesh.build("aWall", 4, "aColor");
        let covered = 0;
        for (let i = 0; i < index.length; i += 3) {
          const [a, b, d] = [0, 1, 2].map((k) => index.at(i + k) * 3);
          const at = (k) => position.at(k);
          for (const k of [a, b, d])
            assert.ok(at(k + 1) > 7.99 && at(k + 1) < 8.01 + rise, name);
          covered +=
            ((at(b + 2) - at(a + 2)) * (at(d) - at(a)) -
              (at(b) - at(a)) * (at(d + 2) - at(a + 2))) /
            2;
        }
        assert.ok(
          Math.abs(covered / Math.abs(areaOf(p)) - 1) < 0.005,
          `${name}: covers ${covered} of ${Math.abs(areaOf(p))}`,
        );
      }
});

test("the map build and the game use the same words for a house", () => {
  for (const name of [
    "ROOFS",
    "COVERS",
    "COPINGS",
    "SHAPES",
    "SURROUNDS",
    "SECONDS",
    "MATERIALS",
    "ENTRANCES",
    "BALCONIES",
    "GARAGES",
    "EXTRAS",
    "THINGS",
    "OPENINGS",
    "FRONT_ROOFS",
    "WALLS",
    "TOPS",
    "CAPS",
    "GATES",
    "SHADES",
    "FRONTS",
    "HUTS",
    "PATTERNS",
    "GROUNDS",
    "ENDS",
    "COOLING",
    "TOWERS",
    "ROUND",
    "HATS",
    "CLADDING",
    "SPANS",
    "DOORS",
    "BANDS",
    "PANES",
  ])
    assert.deepEqual(words[name], [...style[name]], name);
  const source = readFileSync(new URL("communities.py", pipeline), "utf8");
  assert.equal(Number(/^ROW = (\d+)/m.exec(source)[1]), style.ROW);
});

test("every community card can be read and has a home of its own", () => {
  const folder = new URL("communities/", pipeline);
  const cards = readdirSync(folder).flatMap((name) =>
    JSON.parse(readFileSync(new URL(name, folder), "utf8")),
  );
  assert.ok(cards.length > 5);
  const zones = cards.filter((c) => "zone" in c).map((c) => c.zone);
  // The guess for houses that no card covers must always be there.
  assert.ok(zones.includes(""));
  const known = (list, value, card) =>
    assert.ok(
      value === undefined || value === null || words[list].includes(value),
      `${card.id}: ${value}`,
    );
  for (const card of cards) {
    assert.ok(card.id && (card.areas || card.ring || "zone" in card), card.id);
    known("GATES", card.plot?.gate, card);
    known("SHADES", card.plot?.car_shade, card);
    known("WALLS", card.plot?.street_wall?.kind, card);
    for (const h of card.houses ?? []) {
      known("ROOFS", h.roof?.kind, card);
      known("COPINGS", h.roof?.coping, card);
      known("SHAPES", h.windows?.shape, card);
      known("ENTRANCES", h.entrance, card);
      known("GARAGES", h.garage, card);
      for (const e of h.extras ?? []) known("EXTRAS", e, card);
    }
  }
});
