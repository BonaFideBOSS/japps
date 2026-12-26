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
const { decodeLines, unpack } = await import(`${game}/format.ts`);
const { lanesOf } = await import(`${game}/roads.ts`);
const { buildStreet, lampHeads, lampPools } = await import(`${game}/street.ts`);
const { boardWidth, lampOf } = await import(`${game}/verges.ts`);

const elsewhere = process.env.DUBAI_PUBLIC;
const base = elsewhere ?? "../public/dubai/";
const read = (name) => readFileSync(new URL(base + name, import.meta.url));
const table = JSON.parse(
  readFileSync(
    new URL("../scripts/dubai-map/roadsides.json", import.meta.url),
    "utf8",
  ),
);
const load = (name) => {
  const data = gunzipSync(read(name));
  return unpack(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
  );
};
/**
 * Sheikh Zayed Road at Al Safa and past the Marina, Sheikh Mohammed bin Zayed Road,
 * Al Khail Road, Emirates Road, Umm Suqeim Street, Jumeirah Street and Baniyas Road.
 */
const WANTED = [
  "30_12",
  "25_17",
  "25_22",
  "29_17",
  "33_19",
  "29_16",
  "29_12",
  "33_7",
];
// Another folder may hold a few tiles only.
const TILES = WANTED.filter((t) =>
  existsSync(new URL(`${base}tiles/${t}.bin`, import.meta.url)),
);

/** Level carriageways of a tile: points, half width, lanes, class and flags. */
function roads({ arrays }) {
  const { r_n, r_a, r_z, r_xr, r_w } = arrays;
  const xy = decodeLines(arrays.r_xy, r_n, 0.1);
  const out = [];
  let at = 0;
  for (let k = 0; k < r_n.length; k++) {
    const line = [];
    let level = true;
    for (let p = at; p < at + r_n[k]; p++) {
      if (r_z[p] || r_xr[p * 3 + 2]) level = false;
      line.push([
        xy[p * 2] + r_xr[p * 3] / 100,
        xy[p * 2 + 1] + r_xr[p * 3 + 1] / 100,
      ]);
    }
    at += r_n[k];
    const kind = r_a[k * 6];
    if (kind > 8) continue;
    out.push({
      line,
      level,
      kind,
      link: !!(r_a[k * 6 + 1] & 2),
      works: !!(r_a[k * 6 + 1] & 4),
      oneway: !!(r_a[k * 6 + 1] & 1),
      extra: r_a[k * 6 + 5] >> 4,
      half: Math.min(r_a[k * 6 + 2], r_a[k * 6 + 3]) / 16,
      ends: [r_a[k * 6 + 2] / 16, r_a[k * 6 + 3] / 16],
      lanes: lanesOf(arrays, k),
      grown: r_w && [...r_w.subarray(k * 3, k * 3 + 3)],
    });
  }
  return out;
}

/** Squares of 20 m that list the level roads crossing them. */
function index(list, lanesOnly = false) {
  const cells = new Map();
  const key = (x, z) => `${Math.floor(x / 20)},${Math.floor(z / 20)}`;
  for (const r of list)
    for (let i = 1; i < r.line.length; i++) {
      const [a, b] = [r.line[i - 1], r.line[i]];
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10) + 1;
      const near = new Set();
      for (let s = 0; s <= n; s++)
        for (const [u, v] of [
          [0, 0],
          [18, 0],
          [-18, 0],
          [0, 18],
          [0, -18],
        ])
          near.add(
            key(
              a[0] + ((b[0] - a[0]) * s) / n + u,
              a[1] + ((b[1] - a[1]) * s) / n + v,
            ),
          );
      for (const k of near) {
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push([a, b, r]);
      }
    }
  /** How deep a point lies inside of a road, or of its lanes; below zero outside. */
  return (x_, z, test = () => true) => {
    let deep = Number.NEGATIVE_INFINITY;
    for (const [a, b, r] of cells.get(key(x_, z)) ?? []) {
      if (!test(r)) continue;
      const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
      const l = dx * dx + dz * dz || 1;
      const t = ((x_ - a[0]) * dx + (z - a[1]) * dz) / l;
      if (t < -0.001 || t > 1.001) continue;
      const off = Math.hypot(x_ - a[0] - dx * t, z - a[1] - dz * t);
      if (!lanesOnly) {
        deep = Math.max(deep, r.half - off);
        continue;
      }
      if (off > r.half) continue;
      // Shoulders do not count: a wall may stand there where a ramp keeps beside its road.
      const x = (dx * (z - a[1]) - dz * (x_ - a[0])) / Math.sqrt(l);
      const right = Math.max(0, ...r.lanes.right);
      const count = r.lanes.forward + r.lanes.backward;
      const left = Math.max(
        ...[0, 1].map(
          (e) => 2 * r.ends[e] - r.lanes.right[e] - r.lanes.width[e] * count,
        ),
      );
      deep = Math.max(
        deep,
        Math.min(r.half - right - x, x + r.half - Math.max(left, 0)),
      );
    }
    return deep;
  };
}

const each = (visit) => {
  for (const t of TILES) {
    const packed = load(`tiles/${t}.bin`);
    visit(t, packed, roads(packed), load(`street/${t}.bin`));
  }
};

test("the tiles that these tests look at are there", () => {
  if (elsewhere) assert.ok(TILES.length > 0, `no tile in ${elsewhere}`);
  else assert.deepEqual(TILES, WANTED);
});

test("the table of road sides is complete and only refers to what it holds", () => {
  assert.ok(table.sources.length > 2 && table.about.length > 2);
  const names = table.roads.flatMap((r) => r.map);
  assert.equal(new Set(names).size, names.length, "a name of two roads");
  for (const { name, parts } of table.roads) {
    assert.ok(parts.length > 0, name);
    for (const [k, { at, kit, evidence, photos }] of parts.entries()) {
      const part = `${name}, section ${k + 1}`;
      assert.ok(table.kits[kit], `${part}: kit ${kit}`);
      assert.ok(["seen", "similar", "typical"].includes(evidence), part);
      if (evidence === "seen")
        assert.ok(photos.length > 0, `${part}: no picture`);
      // Both ends lie in the Emirates, a hundred metres to thirty kilometres apart.
      const [[a, b], [c, d]] = at;
      assert.ok(a > 24 && a < 26 && b > 54 && b < 57, `${part} at ${a}, ${b}`);
      const long = Math.hypot((c - a) * 110.8, (d - b) * 100.8);
      assert.ok(long > 0.1 && long < 30, `${part}: ${long.toFixed(1)} km`);
    }
  }
  for (const { kit, evidence } of table.usual) {
    assert.ok(table.kits[kit], `kit ${kit}`);
    assert.ok(["seen", "similar", "typical"].includes(evidence));
  }
  for (const c of ["motorway", "motorway_link", "trunk", "primary"])
    assert.ok(table.usual.some((u) => u.classes.includes(c)));
  for (const k of table.kits)
    for (const l of k.lamps) assert.ok(l.height >= 6 && l.spacing >= 16);
});

test("every main road has the paint and the planting of a section or its class", () => {
  let seen = 0;
  each((t, _, list) => {
    for (const r of list) {
      if (r.kind > 1 || r.extra & 1 || r.works) continue;
      seen++;
      // 8 stands for the paint of main roads: yellow lines at both edges.
      assert.ok(r.extra & 8, `${t}: a main road without its paint`);
      assert.ok(r.grown, `${t}: no planting`);
      if (!r.link) assert.ok(r.grown[0] & 7, `${t}: no median given`);
    }
  });
  assert.ok(seen > 250, `${seen} pieces`);
});

test("main roads have real shoulders outside of yellow lines", () => {
  let [wide, all] = [0, 0];
  each((_, __, list) => {
    for (const r of list) {
      if (r.kind || r.link || !r.level || r.extra & 1) continue;
      all++;
      if (r.lanes.right[0] > 1.9) wide++;
      assert.ok(r.lanes.width[0] > 2.7 && r.lanes.width[0] < 3.9);
    }
  });
  assert.ok(wide > all * 0.8, `${wide} of ${all}`);
});

test("barriers stand off the lanes, off crossings and off exits", () => {
  let metres = 0;
  each((t, { arrays }, list, street) => {
    const deep = index(
      list.filter((r) => r.level && !(r.extra & 1)),
      true,
    );
    const { e_n, e_k, e_z } = arrays;
    const xy = decodeLines(arrays.e_xy, e_n, 0.04);
    const kerb = street.arrays;
    const ramps = [];
    for (let i = 0; i < kerb.p_k.length; i++)
      if (kerb.p_k[i] === 56)
        ramps.push([kerb.p_xz[i * 2] * 0.04, kerb.p_xz[i * 2 + 1] * 0.04]);
    let at = 0;
    for (let k = 0; k < e_n.length; at += e_n[k++]) {
      if (![1, 2, 6, 7, 8].includes(e_k[k]) || e_z[at]) continue;
      for (let i = at + 1; i < at + e_n[k]; i++) {
        const [ax, az, bx, bz] = xy.subarray(i * 2 - 2, i * 2 + 2);
        const l = Math.hypot(bx - ax, bz - az);
        metres += l;
        for (let s = 0.5; s < l; s += 2) {
          const [x, z] = [ax + ((bx - ax) * s) / l, az + ((bz - az) * s) / l];
          if (Math.abs(x) > 990 || Math.abs(z) > 990) continue;
          assert.ok(deep(x, z) < 0.05, `${t}: in a lane at ${x}, ${z}`);
          for (const [u, v] of ramps)
            assert.ok(
              Math.hypot(u - x, v - z) > 0.6,
              `${t}: across a crossing at ${x}, ${z}`,
            );
        }
      }
    }
  });
  assert.ok(metres > 20_000, `${metres} m`);
});

test("lamps stand beside the carriageway, as tall and far apart as in pictures", () => {
  assert.equal(lampHeads.length, 17);
  assert.equal(lampPools.length, lampHeads.length);
  const tall = [];
  each((t, { arrays }, list) => {
    const deep = index(list.filter((r) => r.level));
    const { u } = arrays;
    for (let k = 0; k < u.length; k += 5) {
      const [kind, stretch] = lampOf(u[k + 4]);
      assert.ok(lampHeads[kind], `${t}: lamp ${kind}`);
      if (kind < 10 || u[k + 2]) continue;
      const [x, z] = [u[k] * 0.04, u[k + 1] * 0.04];
      assert.ok(deep(x, z) < 0, `${t}: a lamp in the road at ${x}, ${z}`);
      const high = lampHeads[kind][0][0] * stretch;
      assert.ok(high > 7 && high < 26, `${t}: ${high} m`);
      if (t === "30_12" && kind === 10) tall.push([x, z, high]);
    }
  });
  if (!TILES.includes("30_12")) return;
  // The masts of Sheikh Zayed Road: 25 m high, one every 115 m.
  const masts = tall.filter((q) => q[2] > 24);
  assert.ok(masts.length > 8, `${masts.length} masts`);
  const gaps = masts.map(([x, z]) =>
    Math.min(
      ...masts.map(
        ([u, v]) => Math.hypot(u - x, v - z) || Number.POSITIVE_INFINITY,
      ),
    ),
  );
  const usual = gaps.sort((a, b) => a - b)[gaps.length >> 1];
  assert.ok(Math.abs(usual - 115) < 6, `${usual} m apart`);
});

test("plates hang high enough and say what the map says", () => {
  let plates = 0;
  each((t, { arrays }, list, street) => {
    const deep = index(list.filter((r) => r.level));
    const { gf = [], gp = [] } = arrays;
    for (let k = 0; k < gp.length; k += 12) {
      plates++;
      assert.ok(gp[k + 6] >= 550, `${t}: a plate ${gp[k + 6]} cm up`);
      assert.ok(gp[k + 5] > 150 && gp[k + 5] < 3200);
    }
    for (let k = 0; k < gf.length; k += 7) {
      if (gf[k + 2]) continue;
      const a = gf[k + 3] / 5000;
      for (const [n, x] of [
        [0, gf[k + 4] / 100],
        [1, gf[k + 5] / 100],
      ]) {
        // Type 1 has a post on the right only, type 2 on the left only.
        if (gf[k + 6] === 1 + (n ^ 1) || (gf[k + 6] === 2 && n)) continue;
        const [u, v] = [
          gf[k] * 0.04 + Math.cos(a) * x,
          gf[k + 1] * 0.04 - Math.sin(a) * x,
        ];
        if (gf[k + 6] === 1 && !n) continue;
        assert.ok(deep(u, v) < 0.05, `${t}: a post in the road at ${u}, ${v}`);
      }
    }
    const { p_k, p_t } = street.arrays;
    const { words } = street.meta;
    p_k.forEach((k, i) => {
      if (k !== 28) return;
      const text = words[p_t[i]];
      assert.match(text, /^#[012][0-3]\|/, text);
      if (text[1] === "2") assert.match(text, /\|\d{1,3}[A-Z]?$/);
      else assert.ok(text.split("|").slice(4).some(Boolean), text);
      assert.ok(boardWidth(text, 30) <= 30);
    });
  });
  assert.ok(plates > 40, `${plates} plates`);
});

test("hatching, yellow boxes and medians are drawn facing up", () => {
  const flat = Object.assign(() => 3, { bare: undefined });
  let [hatched, boxes] = [0, 0];
  each((_, __, ___, street) => {
    const kinds = street.arrays.h_k ?? [];
    for (const c of new Set(street.arrays.h_c ?? [])) {
      const { mesh } = buildStreet(street, c, flat);
      const mat = mesh.extra.aMat[0];
      const { position: p, index: f } = mesh;
      for (let i = 0; i < f.length; i += 3) {
        const code = mat[f[i] * 4 + 3];
        if (code < 50 || code > 52) continue;
        const [a, b, d] = [f[i] * 3, f[i + 1] * 3, f[i + 2] * 3];
        const up =
          (p[b + 2] - p[a + 2]) * (p[d] - p[a]) -
          (p[b] - p[a]) * (p[d + 2] - p[a + 2]);
        assert.ok(up > -1e-3, `code ${code} faces down`);
        if (code === 50) hatched++;
        if (code === 51) boxes++;
      }
    }
    assert.ok(kinds.length);
  });
  assert.ok(hatched > 100 && boxes > 10, `${hatched} ${boxes}`);
});

test("lanes of highways begin and end over a taper, never by a jump", () => {
  // Every tile of the city that was built with the looks of the roads.
  const { tiles, x0, z0 } = JSON.parse(read("map.json"));
  const pieces = [];
  let built = 0;
  for (const [i, j] of tiles) {
    const t = `${i}_${j}`;
    if (!existsSync(new URL(`${base}tiles/${t}.bin`, import.meta.url)))
      continue;
    const packed = load(`tiles/${t}.bin`);
    if (!packed.arrays.r_w) continue;
    built++;
    const [cx, cz] = [x0 + (i + 0.5) * 2000, z0 + (j + 0.5) * 2000];
    for (const r of roads(packed)) {
      if (r.kind > 1 || r.link || !r.oneway || r.works) continue;
      pieces.push({
        ...r,
        at: t,
        line: r.line.map(([x, z]) => [x + cx, z + cz]),
      });
    }
  }
  /** Where lane line q lies at end e of a piece, and the way of travel there. */
  const lines = (r, e) => {
    const n = r.line.length;
    const [a, b] = e ? [r.line[n - 2], r.line[n - 1]] : [r.line[0], r.line[1]];
    const p = e ? b : a;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const count = r.lanes.forward + r.lanes.backward;
    return {
      u,
      p,
      // To the right of travel is (-uz, ux) on a map with z to the south.
      at: Array.from({ length: count + 1 }, (_, q) => {
        const x = r.ends[e] - r.lanes.right[e] - r.lanes.width[e] * q;
        return [p[0] - u[1] * x, p[1] + u[0] * x];
      }),
    };
  };
  const starts = new Map();
  const key = (x, z) => `${Math.round(x / 8)},${Math.round(z / 8)}`;
  for (const r of pieces) {
    const s = lines(r, 0);
    const k = key(...s.p);
    if (!starts.has(k)) starts.set(k, []);
    starts.get(k).push([s, r]);
  }
  let [joints, jumps, steep] = [0, [], []];
  for (const r of pieces) {
    // Within a piece: no line drifts by more than 0.3 m in 5 m against the middle of the road.
    let long = 0;
    for (let i = 1; i < r.line.length; i++)
      long += Math.hypot(
        r.line[i][0] - r.line[i - 1][0],
        r.line[i][1] - r.line[i - 1][1],
      );
    const drift = Math.abs(
      r.ends[1] - r.lanes.right[1] - (r.ends[0] - r.lanes.right[0]),
    );
    if (long > 5 && (drift / long) * 5 > 0.3) steep.push([r.at, ...r.line[0]]);
    const a = lines(r, 1);
    let best = null;
    for (const dx of [-1, 0, 1])
      for (const dz of [-1, 0, 1])
        for (const [b] of starts.get(
          `${Math.round(a.p[0] / 8) + dx},${Math.round(a.p[1] / 8) + dz}`,
        ) ?? []) {
          const [vx, vz] = [b.p[0] - a.p[0], b.p[1] - a.p[1]];
          const ahead = vx * a.u[0] + vz * a.u[1];
          if (a.u[0] * b.u[0] + a.u[1] * b.u[1] < 0.98) continue;
          if (Math.abs(ahead) > 0.8 || Math.hypot(vx, vz) > 7) continue;
          const [few, many] =
            a.at.length < b.at.length ? [a.at, b.at] : [b.at, a.at];
          const off = Math.max(
            ...few.map(([x, z]) =>
              Math.min(
                ...many.map(([u, v]) =>
                  Math.abs((u - x) * -a.u[1] + (v - z) * a.u[0]),
                ),
              ),
            ),
          );
          best = best === null ? off : Math.min(best, off);
        }
    if (best === null) continue;
    joints++;
    if (best > 0.3) jumps.push([r.at, ...a.p.map(Math.round), best.toFixed(2)]);
  }
  assert.ok(built > 5 && joints > 100, `${built} tiles, ${joints} joints`);
  assert.ok(
    jumps.length <= joints * 0.002,
    `${jumps.length} of ${joints}: ${JSON.stringify(jumps.slice(0, 6))}`,
  );
  assert.ok(
    steep.length <= joints * 0.002,
    `${steep.length} steep tapers: ${JSON.stringify(steep.slice(0, 6))}`,
  );
});
