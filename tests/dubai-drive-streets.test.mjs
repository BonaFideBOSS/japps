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
const { decodeHeights } = await import(`${game}/grid.ts`);
const { tileGround, inside } = await import(`${game}/mesh.ts`);
const { lanesOf, piers, roads, ROAD_SIZE } = await import(`${game}/roads.ts`);
const { Solid } = await import(`${game}/solid.ts`);
const { drawLettering } = await import(`${game}/street.ts`);
const { occupied, plant } = await import(`${game}/planting.ts`);

const base = process.env.DUBAI_PUBLIC ?? "../public/dubai/";
const load = (name) => {
  const data = gunzipSync(readFileSync(new URL(base + name, import.meta.url)));
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
};
const tile = (t) => unpack(load(`tiles/${t}.bin`));
const street = (t) =>
  existsSync(new URL(`${base}street/${t}.bin`, import.meta.url))
    ? unpack(load(`street/${t}.bin`))
    : null;
const ground = (t) => {
  const [i, j] = t.split("_").map(Number);
  const heights = decodeHeights(load(`ground/${i >> 2}_${j >> 2}.bin`));
  return tileGround(heights, i, j);
};

/** Roads and tracks of a tile as [x, height, z] points, with what the tile says about each. */
function network({ arrays }) {
  const { r_n, r_a, r_z, r_xr } = arrays;
  const xy = decodeLines(arrays.r_xy, r_n, 0.1);
  let at = 0;
  return Array.from(r_n, (n, k) => {
    const line = [];
    for (let i = at; i < at + n; i++)
      line.push([
        xy[i * 2] + r_xr[i * 3] / 100,
        r_z[i] / 10 + r_xr[i * 3 + 2] / 100,
        xy[i * 2 + 1] + r_xr[i * 3 + 1] / 100,
      ]);
    at += n;
    return {
      line,
      level: line.every((p) => !p[1]),
      kind: r_a[k * 6],
      flag: r_a[k * 6 + 1],
      half: [r_a[k * 6 + 2] / 16, r_a[k * 6 + 3] / 16],
      extra: r_a[k * 6 + 5] >> 4,
      lanes: lanesOf(arrays, k),
    };
  });
}

/** Visits places every `gap` metres along a line: x, z, height, direction, share of the way. */
function walk(line, gap, visit) {
  const l = line.map((p, i) =>
    i ? Math.hypot(p[0] - line[i - 1][0], p[2] - line[i - 1][2]) : 0,
  );
  const total = l.reduce((a, b) => a + b, 0);
  let gone = 0;
  for (let i = 1; i < line.length; gone += l[i++])
    for (let s = gap / 2 - (gone % gap); s < l[i]; s += gap) {
      if (s < 0) continue;
      const [t, a, b] = [s / l[i], line[i - 1], line[i]];
      const mix = (k) => a[k] + (b[k] - a[k]) * t;
      const way = [(b[0] - a[0]) / l[i], (b[2] - a[2]) / l[i]];
      visit(mix(0), mix(2), mix(1), way, (gone + s) / total);
    }
}

/** Whether a mesh has a face above or below a point. */
function faces({ position: p, index }) {
  const cells = new Map();
  for (let t = 0; t < index.length; t += 3) {
    const v = [0, 1, 2].map((k) => index[t + k] * 3);
    const [xs, zs] = [0, 2].map((e) => v.map((q) => p[q + e]));
    const [x0, x1] = [Math.min(...xs), Math.max(...xs)].map((x) =>
      Math.floor(x / 20),
    );
    const [z0, z1] = [Math.min(...zs), Math.max(...zs)].map((z) =>
      Math.floor(z / 20),
    );
    for (let a = x0; a <= x1; a++)
      for (let b = z0; b <= z1; b++) {
        const key = a * 1000 + b;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push([xs, zs]);
      }
  }
  return (x, z) =>
    (cells.get(Math.floor(x / 20) * 1000 + Math.floor(z / 20)) ?? []).some(
      ([xs, zs]) => {
        const side = [0, 1, 2].map((k) => {
          const n = (k + 1) % 3;
          return (xs[n] - xs[k]) * (z - zs[k]) - (zs[n] - zs[k]) * (x - xs[k]);
        });
        return side.every((v) => v >= -1e-6) || side.every((v) => v <= 1e-6);
      },
    );
}

test("every street has asphalt, also without a line down its middle", () => {
  // Estates whose streets were once left out, and a mixed quarter.
  for (const t of ["31_19", "26_19", "40_21", "30_12"]) {
    const packed = tile(t);
    const made = roads(packed, ground(t), new Solid(), new Solid());
    const above = faces(made.surface.build("aRoad", ROAD_SIZE, "aCode"));
    let [all, bare] = [0, 0];
    for (const r of network(packed))
      if (r.kind === 5 && r.level)
        walk(r.line, 20, (x, z) => {
          all++;
          if (!above(x, z)) bare++;
        });
    assert.ok(all > 300, `${t}: ${all}`);
    assert.ok(bare < all * 0.01, `${t}: ${bare} of ${all} places are bare`);
  }
});

/** Heights of all faces of a mesh above and below a place. */
function heights({ position: p, index }) {
  const cells = new Map();
  for (let t = 0; t < index.length; t += 3) {
    const v = [0, 1, 2].map((k) => index[t + k] * 3);
    const face = [0, 1, 2].map((e) => v.map((q) => p[q + e]));
    const [x0, x1, z0, z1] = [face[0], face[2]].flatMap((c) =>
      [Math.min(...c), Math.max(...c)].map((c) => Math.floor(c / 20)),
    );
    for (let a = x0; a <= x1; a++)
      for (let b = z0; b <= z1; b++) {
        const key = a * 1000 + b;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(face);
      }
  }
  return (x, z) => {
    const found = [];
    const near = Math.floor(x / 20) * 1000 + Math.floor(z / 20);
    for (const [xs, ys, zs] of cells.get(near) ?? []) {
      const [[x0, x1, x2], [z0, z1, z2]] = [xs, zs];
      const d = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2);
      if (Math.abs(d) < 1e-9) continue;
      const a = ((z1 - z2) * (x - x2) + (x2 - x1) * (z - z2)) / d;
      const b = ((z2 - z0) * (x - x2) + (x0 - x2) * (z - z2)) / d;
      if (Math.min(a, b, 1 - a - b) < -1e-6) continue;
      found.push(a * ys[0] + b * ys[1] + (1 - a - b) * ys[2]);
    }
    return found;
  };
}

test("no lane has a hole where its road crosses a fold of the ground", () => {
  // 37a Street, Sheikh Mohammed bin Zayed Road and Sheikh Zayed Road at the Marina
  // once lost triangles of up to 550 square metres, with their lines floating on sand.
  for (const t of ["30_12", "38_9", "25_17", "24_31", "35_5"]) {
    const packed = tile(t);
    const made = roads(packed, ground(t), new Solid(), new Solid());
    const above = faces(made.surface.build("aRoad", ROAD_SIZE, "aCode"));
    let all = 0;
    const bare = [];
    for (const r of network(packed)) {
      if (r.kind > 6 || !r.level || r.extra & 1) continue;
      const half = Math.min(...r.half);
      walk(r.line, 4, (x, z, _, [dx, dz]) => {
        for (const u of [-0.7, -0.35, 0, 0.35, 0.7]) {
          all++;
          const [px, pz] = [x - dz * u * half, z + dx * u * half];
          if (!above(px, pz)) bare.push([Math.round(px), Math.round(pz)]);
        }
      });
    }
    assert.ok(all > 1000, `${t}: ${all}`);
    // At sharp bends the ribbon is a little narrower than its road.
    assert.ok(
      bare.length < all * 0.0005,
      `${t}: ${bare.length} of ${all} places are bare, at ${bare.slice(0, 5).join(" ")}`,
    );
  }
});

test("a road that begins to climb follows the ground up to there", () => {
  // The first metres of a ramp were once a stiff sheet: up to 60 cm away from the
  // level road before it, and with the ground above its asphalt.
  let [joints, places] = [0, 0];
  for (const t of ["37_17", "43_12", "36_15", "73_29"]) {
    const packed = tile(t);
    const land = ground(t);
    const made = roads(packed, land, new Solid(), new Solid());
    const at = heights(made.surface.build("aRoad", ROAD_SIZE, "aCode"));
    for (const { line, kind, half } of network(packed)) {
      if (kind > 8 || line.every((p) => !p[1])) continue;
      const wide = Math.min(...half) * 0.9;
      const way = (i) => {
        const [dx, dz] = [0, 2].map((k) => line[i][k] - line[i - 1][k]);
        const long = Math.hypot(dx, dz) || 1;
        return [dx / long, dz / long, long];
      };
      const level = (i) => !line[i - 1][1] && !line[i][1];
      for (let i = 1; i < line.length; i++) {
        const [x, y, z] = line[i];
        const [dx, dz, long] = way(i);
        if (i + 1 < line.length && level(i) !== level(i + 1)) {
          const [ex, ez] = way(i + 1);
          for (let u = -1; u <= 1; u += 0.2) {
            const before = [
              x - dz * u * wide - dx * 0.02,
              z + dx * u * wide - dz * 0.02,
            ];
            const after = [
              x - ez * u * wide + ex * 0.02,
              z + ex * u * wide + ez * 0.02,
            ];
            const [a, b] = [before, after].map((p) =>
              at(...p).filter((h) => Math.abs(h - land(...p)) < 1),
            );
            if (!a.length || !b.length) continue;
            joints++;
            const step = Math.max(
              ...a.map((h) => Math.min(...b.map((q) => Math.abs(q - h)))),
            );
            assert.ok(
              step < 0.06,
              `${t}: a step of ${step.toFixed(2)} m at ${before.map(Math.round)}`,
            );
          }
        }
        if (level(i) || Math.min(y, line[i - 1][1]) < 0) continue;
        if (Math.min(y, line[i - 1][1]) > 1.2) continue;
        for (let s = 0.5; s < long; s += 1)
          for (let u = -0.9; u <= 0.9; u += 0.2) {
            const [px, pz] = [
              line[i - 1][0] + dx * s - dz * u * wide,
              line[i - 1][2] + dz * s + dx * u * wide,
            ];
            const found = at(px, pz);
            if (!found.length) continue;
            places++;
            const over = land(px, pz) - Math.max(...found);
            assert.ok(
              over < 0.002,
              `${t}: the ground lies ${over.toFixed(2)} m above a road at ${[px, pz].map(Math.round)}`,
            );
          }
      }
    }
  }
  assert.ok(
    joints > 100 && places > 4000,
    `${joints} joints, ${places} places`,
  );
});

/** How many places on the main roads of a square lie in the opposite carriageway, and of how many. */
function crossed(t) {
  const list = network(tile(t)).filter(
    (r) => r.kind <= 2 && r.level && r.flag & 1 && !(r.flag & 14),
  );
  let [all, deep] = [0, 0];
  for (const r of list)
    walk(r.line, 25, (x, z, _, [dx, dz]) => {
      all++;
      const inside = list.some((o) => {
        for (let i = 1; o !== r && i < o.line.length; i++) {
          const [a, b] = [o.line[i - 1], o.line[i]];
          const [ex, ez] = [b[0] - a[0], b[2] - a[2]];
          const l = Math.hypot(ex, ez) || 1;
          if ((ex * dx + ez * dz) / l > -0.9) continue;
          const s = ((x - a[0]) * ex + (z - a[2]) * ez) / (l * l);
          if (s < 0 || s > 1) continue;
          const off = Math.hypot(x - a[0] - ex * s, z - a[2] - ez * s);
          if (off < Math.min(...o.half) + Math.min(...r.half) - 0.5)
            return true;
        }
        return false;
      });
      if (inside) deep++;
    });
  assert.ok(all > 20, `${t}: ${all}`);
  return [deep, all];
}

test("carriageways of one highway lie beside each other, not in each other", () => {
  // Al Qudra Street, Lahbab Road and Sheikh Zayed bin Hamdan Street.
  for (const t of ["35_28", "46_20", "40_13"]) {
    const [deep, all] = crossed(t);
    assert.ok(deep <= all * 0.02, `${t}: ${deep} of ${all} places`);
  }
});

test("carriageways of Sheikh Mohammed bin Zayed Road lie beside each other", {
  todo: "up to 2.7 m in each other for 650 m near -2610,15667",
}, () => {
  const [deep, all] = crossed("30_18");
  assert.ok(deep <= all * 0.02, `${deep} of ${all} places`);
});

test("a lane that leaves with a ramp has asphalt all the way", () => {
  let [joints, bites] = [0, 0];
  for (const t of ["31_9", "27_14", "31_10", "30_10", "33_7"]) {
    const packed = tile(t);
    const list = network(packed).filter((r) => r.kind <= 4 && r.flag & 1);
    const made = roads(packed, ground(t), new Solid(), new Solid());
    const above = faces(made.surface.build("aRoad", ROAD_SIZE, "aCode"));
    const starts = list.filter((r) => r.level);
    for (const r of starts) {
      if (r.kind > 2 || r.flag & 14) continue;
      const [a, b] = r.line.slice(-2);
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
      const [dx, dz] = [(b[0] - a[0]) / l, (b[2] - a[2]) / l];
      const near = (o) =>
        o !== r && Math.hypot(o.line[0][0] - b[0], o.line[0][2] - b[2]) < 16;
      const next = starts.filter(near);
      const on = next.find((o) => !(o.flag & 2));
      if (!on || !next.some((o) => o.flag & 2)) continue;
      if (on.lanes.forward >= r.lanes.forward) continue;
      if (Math.max(Math.abs(b[0]), Math.abs(b[2])) > 960) continue;
      joints++;
      // The middle of the outermost lane, up to 24 m behind the joint.
      const o = r.half[1] - r.lanes.right[1] - r.lanes.width[1] / 2;
      for (const s of [2, 6, 12, 24])
        if (!above(b[0] + dx * s - dz * o, b[2] + dz * s + dx * o)) {
          bites++;
          break;
        }
    }
  }
  assert.ok(joints > 20, `${joints} joints`);
  // 16 of 116 still end early, 52 of 532 in the whole city; none may be added.
  assert.ok(bites <= joints * 0.15, `${bites} of ${joints} lanes end in sand`);
});

test("no ramp stands in the lanes of a road beside it", () => {
  // Hessa Street, Al Khail Road, Al Nahda Street, Al Qudra Street and the Dubai - Al Ain Road.
  let [metres, blocked] = [0, 0];
  const places = [];
  for (const t of ["27_16", "28_17", "38_7", "32_20", "36_15"]) {
    const list = network(tile(t)).filter(
      (r) => r.kind <= 8 && r.lanes.forward + r.lanes.backward,
    );
    /** Height of road r at a place if its lanes reach there, seen with `half` metres to both sides. */
    const lanesAt = (r, x, z, half, [ux, uz]) => {
      for (let i = 1; i < r.line.length; i++) {
        const [a, b] = [r.line[i - 1], r.line[i]];
        const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
        const l = Math.hypot(dx, dz);
        const s = ((x - a[0]) * dx + (z - a[2]) * dz) / (l * l || 1);
        if (l < 0.05 || s < 0 || s > 1) continue;
        if (Math.abs(ux * dx + uz * dz) / l < 0.9) continue;
        const off = ((x - a[0]) * -dz + (z - a[2]) * dx) / l;
        const right = r.half[0] - r.lanes.right[0];
        const count = r.lanes.forward + r.lanes.backward;
        const left = count * r.lanes.width[0] - right;
        if (off - half < right - 0.5 && off + half > 0.5 - left)
          return a[1] + (b[1] - a[1]) * s;
      }
      return null;
    };
    for (const u of list)
      if (!u.level)
        walk(u.line, 3, (x, z, y, way) => {
          if (y < 0.35 || y > 5.6) return;
          metres += 3;
          for (const r of list) {
            if (r === u) continue;
            const low = lanesAt(r, x, z, Math.min(...u.half) + 0.42, way);
            if (low === null || y - low < 0.35 || y - low > 3.6) continue;
            blocked += 3;
            places.push(`${t} ${Math.round(x)},${Math.round(z)}`);
            return;
          }
        });
  }
  assert.ok(metres > 2000, `${metres} m of ramps`);
  assert.ok(
    blocked <= metres * 0.03,
    `${blocked} of ${metres} m: ${places.slice(0, 5).join(" | ")}`,
  );
});

test("long straight rails keep to their road", () => {
  // Highways through the desert: one step of a line may not outgrow 16 bits.
  for (const t of ["19_25", "24_31", "35_26", "44_21", "50_21"]) {
    const { e_xy, e_n } = tile(t).arrays;
    let at = 0;
    for (const n of e_n) {
      for (let i = at + 1; i < at + n; i++)
        assert.ok(
          Math.hypot(e_xy[i * 2], e_xy[i * 2 + 1]) * 0.04 < 1100,
          `${t}: a step of ${Math.hypot(e_xy[i * 2], e_xy[i * 2 + 1]) * 0.04} m`,
        );
      at += n;
    }
  }
});

test("no paving lies across a road that begins to climb or to sink", () => {
  // Underpasses of Sheikh Mohammed Bin Zayed Road, the Trade Centre, Shindagha and Al Ittihad Road.
  for (const t of ["38_8", "32_9", "33_6", "34_7", "35_7"]) {
    const { q_xy, q_n, q_r, q_s } = street(t).arrays;
    const xy = decodeLines(q_xy, q_n, 0.04);
    const cells = new Map();
    let [at, ring] = [0, 0];
    for (let k = 0; k < q_r.length; k++) {
      const n = q_n[ring];
      const outer = xy.subarray(at * 2, (at + n) * 2);
      const key = [0, 1].map((e) => {
        let sum = 0;
        for (let i = 0; i < n; i++) sum += outer[i * 2 + e];
        return Math.floor(sum / n / 50);
      });
      const name = key.join();
      if (!cells.has(name)) cells.set(name, []);
      // Ground level with the road, as gravel beside it, does no harm.
      if (q_s[k] < 30 || q_s[k] > 35) cells.get(name).push([outer, n]);
      for (let r = 0; r < q_r[k]; r++) at += q_n[ring++];
    }
    const paved = (x, z) =>
      (cells.get([x, z].map((v) => Math.floor(v / 50)).join()) ?? []).some(
        ([outer, n]) => inside(outer, n, x, z),
      );
    let long = 0;
    for (const r of network(tile(t))) {
      if (r.kind > 4 || r.level || r.flag & 4) continue;
      let run = 0;
      walk(r.line, 1, (x, z, y, [dx, dz]) => {
        const hidden =
          Math.abs(y) < 0.1 &&
          [-0.6, 0, 0.6].every((q) => {
            const o = q * r.half[0];
            return paved(x - dz * o, z + dx * o);
          });
        run = hidden ? run + 1 : 0;
        long = Math.max(long, run);
      });
    }
    assert.ok(long < 4, `${t}: ${long} m of a carriageway are paved over`);
  }
});

test("nothing stands on the tracks of the tram in the Marina", () => {
  for (const t of ["24_17", "25_17"]) {
    const packed = tile(t);
    const { e_n, e_z, u } = packed.arrays;
    const rails = decodeLines(packed.arrays.e_xy, e_n, 0.04);
    const things = [];
    let at = 0;
    for (const n of e_n) {
      for (let i = at + 1; i < at + n; i++) {
        const [ax, az, bx, bz] = rails.subarray(i * 2 - 2, i * 2 + 2);
        const l = Math.hypot(bx - ax, bz - az);
        if (!e_z[i])
          for (let s = 0; s < l; s++)
            things.push([ax + ((bx - ax) * s) / l, az + ((bz - az) * s) / l]);
      }
      at += n;
    }
    for (let i = 0; i < u.length; i += 5)
      if (!u[i + 2]) things.push([u[i] * 0.04, u[i + 1] * 0.04]);
    let [metres, taken] = [0, 0];
    for (const r of network(packed))
      if (r.kind === 21)
        walk(r.line, 2, (x, z, y) => {
          if (Math.abs(y) > 0.02) return;
          metres += 2;
          if (things.some(([a, b]) => Math.hypot(a - x, b - z) < 1.2)) taken++;
        });
    assert.ok(metres > 300, `${t}: ${metres} m of tram`);
    assert.equal(taken, 0, `${t}: something stands on the tracks`);
  }
});

test("red posts at the tips of gores stand clear of the lanes", () => {
  let sets = 0;
  for (const t of ["36_9", "27_19", "33_19", "30_12", "28_17"]) {
    const { p_k, p_xz, p_a, p_m } = street(t).arrays;
    const list = network(tile(t)).filter(
      (r) => r.kind <= 6 && r.level && !(r.flag & 4),
    );
    p_k.forEach((k, i) => {
      if (k !== 46) return;
      sets++;
      const [cx, cz] = [p_xz[i * 2] * 0.04, p_xz[i * 2 + 1] * 0.04];
      const [ca, sa] = [Math.cos(p_a[i] / 5000), Math.sin(p_a[i] / 5000)];
      const rows = p_m[i * 2 + 1];
      assert.ok(rows > 0 && rows < 8, `${t}: rows ${rows}`);
      for (const [row, back] of [0.5, 3.2, 5.9].entries()) {
        if (!(rows & (1 << row))) continue;
        const [x, z] = [cx + sa * back, cz + ca * back];
        for (const r of list)
          walk(r.line, 1, (a, b, _, [dx, dz], s) => {
            if (Math.abs((x - a) * dx + (z - b) * dz) > 0.6) return;
            const side = (z - b) * dx - (x - a) * dz; // to the right
            const mix = ([p, q]) => p + (q - p) * s;
            const right = mix(r.half) - mix(r.lanes.right);
            const count = r.lanes.forward + r.lanes.backward;
            const left = right - mix(r.lanes.width) * count;
            assert.ok(
              side > right - 0.15 || side < left + 0.15,
              `${t}: a post in a lane at ${x}, ${z}`,
            );
          });
      }
    });
  }
  assert.ok(sets > 20, `${sets} sets of posts`);
});

test("direction signs speak both languages and point where the road goes", () => {
  const arabic = /[\u0600-\u06ff]/;
  let [lines, lone, ahead, plates, letters] = [0, 0, 0, 0, 0];
  const { tiles } = JSON.parse(
    readFileSync(new URL(`${base}map.json`, import.meta.url), "utf8"),
  );
  for (const [i, j] of tiles.filter((_, k) => k % 3 === 0)) {
    const near = street(`${i}_${j}`);
    plates += (tile(`${i}_${j}`).arrays.gp?.length ?? 0) / 12;
    if (!near?.arrays.p_k) continue;
    const { p_k, p_t } = near.arrays;
    p_k.forEach((k, n) => {
      if (k !== 28) return;
      letters++;
      const text = near.meta.words[p_t[n]];
      if (text[1] === "2") return;
      const [, , , way, ...names] = text.split("|");
      if (text[1] === "1") assert.match(way, /^a?[lsr]$/, text);
      if (way.includes("s")) ahead++;
      for (let q = 0; q < names.length; q += 2) {
        assert.ok(!names[q] || arabic.test(names[q]), text);
        assert.ok(!arabic.test(names[q + 1]), text);
        assert.doesNotMatch(names[q + 1], /^(north|south|east|west)$/i);
        lines++;
        if (!names[q]) lone++;
      }
    });
  }
  assert.equal(letters, plates, "every plate has its letters");
  assert.ok(lone < lines * 0.01, `${lone} of ${lines} lines in English only`);
  assert.ok(ahead > 100, `${ahead} arrows point straight on`);
});

test("every board and name plate of the city can be drawn", () => {
  // One that fails takes the kerbs and signs of its whole square with it.
  const c = new Proxy(
    { measureText: () => ({ width: 90 }) },
    { get: (o, key) => o[key] ?? (() => {}), set: () => true },
  );
  globalThis.OffscreenCanvas = class {
    getContext = () => c;
    transferToImageBitmap = () => ({});
  };
  const { tiles } = JSON.parse(
    readFileSync(new URL(`${base}map.json`, import.meta.url), "utf8"),
  );
  let drawn = 0;
  for (const [i, j] of tiles) {
    const near = street(`${i}_${j}`);
    const plates = (near?.meta.words ?? []).filter(Boolean).map((text) => {
      const panel = text.startsWith("#");
      return { text, panel, x: 0, y: 0, w: 500, h: 250 };
    });
    assert.ok(drawLettering({ width: 1024, height: 2048, plates }));
    drawn += plates.filter((p) => p.panel).length;
  }
  assert.ok(drawn > 1000, `${drawn} boards`);
});

/** Medians of a square carry at least so many hedges, none of them in a road. */
function hedged(t, least) {
  const packed = tile(t);
  const list = network(packed).filter((r) => r.kind <= 6 || r.kind === 21);
  const { plants } = plant(packed, occupied(packed), [0, 0]);
  const hedge = plants[45] ?? [];
  assert.ok(hedge.length / 4 > least, `${t}: ${hedge.length / 4} hedges`);
  for (let i = 0; i < hedge.length; i += 4 * 9)
    for (const r of list)
      if (r.level)
        walk(r.line, 2, (x, z) => {
          const off = Math.hypot(hedge[i] - x, hedge[i + 1] - z);
          assert.ok(off > Math.min(...r.half) - 0.6, `${t}: in a road`);
        });
}

test("medians carry the hedges and palms that pictures show", () => {
  // Sheikh Rashid Road and Al Wasl Road.
  hedged("32_8", 400);
  hedged("31_9", 300);
});

test(
  "the median of Al Wasl Road in Al Safa carries hedges",
  {
    todo: "14 instead of more than 60",
  },
  () => hedged("29_11", 60),
);

test("raised and sunken roads turn as gently as real ones", () => {
  // Squares with most folds before slopes.py: how much the slope changes within 6 m.
  let [roads_, folds] = [0, []];
  for (const t of [
    "32_10",
    "32_11",
    "36_8",
    "28_18",
    "32_9",
    "28_17",
    "31_10",
    "35_9",
    "44_14",
    "25_17",
  ])
    for (const r of network(tile(t))) {
      if (r.kind > 8 || r.level) continue;
      const z = [];
      walk(r.line, 2, (x, z_, y) => z.push([y, x, z_]));
      if (z.length < 8) continue;
      roads_++;
      const g = z.slice(1).map((p, i) => (p[0] - z[i][0]) / 2);
      const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
      const turn = g.map((_, k) =>
        k < 3 || k + 3 > g.length
          ? 0
          : Math.abs(mean(g.slice(k, k + 3)) - mean(g.slice(k - 3, k))),
      );
      const most = Math.max(...turn);
      if (most > 0.16) {
        const [, x, z_] = z[turn.indexOf(most)];
        folds.push(`${t} kind ${r.kind} at ${x | 0}, ${z_ | 0}`);
      }
    }
  assert.ok(roads_ > 200, `${roads_} raised or sunken roads`);
  // Known: a garage ramp in Jumeirah Lakes Towers, a service ramp of the Dubai Mall
  // and a step of 0.8 m where a ramp joins Al Seyahi Street (-13327, 12307).
  assert.ok(folds.length <= 3, folds.join(" | "));
  assert.ok(!folds.some((f) => /kind [0-3]/.test(f)), folds.join(" | "));
});

/** Whether a short way in space runs into one of the faces of a solid. */
function obstacles(solid) {
  const p = solid.position;
  const cells = new Map();
  const key = (x, z) => Math.floor(x / 8) * 8192 + Math.floor(z / 8);
  for (let q = 0; q < solid.index.length; q += 3) {
    const v = [0, 1, 2].map((k) => solid.index[q + k] * 3);
    const f = v.map((k) => [p[k], p[k + 1], p[k + 2]]);
    const cell = (n, c) => Math.floor(Math[n](...f.map((e) => e[c])) / 8);
    for (let a = cell("min", 0); a <= cell("max", 0); a++)
      for (let b = cell("min", 2); b <= cell("max", 2); b++) {
        const k = a * 8192 + b;
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(f);
      }
  }
  const minus = (a, b) => a.map((v, k) => v - b[k]);
  const cross = (a, b) =>
    a.map((_, k) => {
      const [i, j] = [(k + 1) % 3, (k + 2) % 3];
      return a[i] * b[j] - a[j] * b[i];
    });
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return (a, b) =>
    (cells.get(key((a[0] + b[0]) / 2, (a[2] + b[2]) / 2)) ?? []).some((f) => {
      const [d, e1, e2] = [minus(b, a), minus(f[1], f[0]), minus(f[2], f[0])];
      const h = cross(d, e2);
      const det = dot(e1, h);
      if (Math.abs(det) < 1e-9) return false;
      const s = minus(a, f[0]);
      const u = dot(s, h) / det;
      const q = cross(s, e1);
      const v = dot(d, q) / det;
      const w = dot(e2, q) / det;
      return u >= 0 && v >= 0 && u + v <= 1 && w >= 0 && w <= 1;
    });
}

test("no wall stands in the lanes of a cutting", () => {
  // Trade Centre, Al Nahda Street and Hessa Street: both directions, all lanes, as wide as a car.
  let [places, hits] = [0, []];
  for (const t of ["32_9", "38_7", "27_16"]) {
    const packed = tile(t);
    const g = ground(t);
    const { solid } = roads(packed, g, new Solid(), new Solid());
    const wall = obstacles(solid);
    for (const r of network(packed)) {
      if (r.kind > 3 || r.flag & 4 || !r.line.some((p) => p[1] < -0.1))
        continue;
      const count = r.lanes.forward + r.lanes.backward;
      for (let k = 0; k < count; k++)
        walk(r.line, 3, (x, z, y, [dx, dz], s) => {
          if (y > -0.05) return;
          const mix = ([a, b]) => a + (b - a) * s;
          const lane = mix(r.lanes.width);
          const off = mix(r.half) - mix(r.lanes.right) - lane * (k + 0.5);
          if (Math.abs(off) + 1.2 > mix(r.half)) return; // it leaves with a ramp
          const at = (o) => {
            const [px, pz] = [x - dz * (off + o), z + dx * (off + o)];
            return [px, y + g(px, pz) + 0.4, pz];
          };
          places++;
          if (wall(at(-1.1), at(1.1))) hits.push(`${t} ${x | 0},${z | 0}`);
        });
    }
  }
  assert.ok(places > 2000, `${places}`);
  assert.ok(hits.length <= 2, `${hits.length} of ${places}: ${hits[0]}`);
});

test("columns carry their decks", () => {
  // Hessa Street and the flyover before Dubai Hills Mall.
  for (const t of ["27_16", "30_16"]) {
    const packed = tile(t);
    const { arrays } = packed;
    const g = ground(t);
    const { solid } = roads(packed, g, new Solid(), new Solid());
    const xy = decodeLines(arrays.r_xy, arrays.r_n, 0.1);
    const under = obstacles(solid);
    const feet = [];
    let [heads, loose] = [0, 0];
    for (let k = 0; k < arrays.v.length; k += 6) {
      if ([1, 2].includes(arrays.v[k + 5])) continue;
      const v = arrays.v.slice(k, k + 6);
      feet.push([v[0] * 0.04, v[1] * 0.04]);
      if (v[5] || heads > 600) continue;
      // Alone, to know its rim from the deck: the underside of the girder lies right below it.
      const one = new Solid();
      piers({ ...arrays, v }, g, one, xy);
      const p = one.position;
      // The rim is every second corner of the last ring.
      for (let i = p.length - 21 * 3; i < p.length; i += 6) {
        heads++;
        const [x, y, z] = [p[i], p[i + 1], p[i + 2]];
        if (!under([x, y - 0.02, z], [x, y - 0.7, z])) loose++;
      }
    }
    assert.ok(heads > 200, `${t}: ${heads}`);
    assert.ok(loose < heads * 0.05, `${t}: ${loose} of ${heads} rims`);
    let [all, free] = [0, 0];
    for (const r of network(packed))
      if (r.kind <= 3 && !(r.flag & 4))
        walk(r.line, 5, (x, z, y) => {
          if (y < 5.7 || Math.max(Math.abs(x), Math.abs(z)) > 965) return;
          all++;
          if (!feet.some(([a, b]) => Math.hypot(a - x, b - z) < 27)) free++;
        });
    assert.ok(all > 200, `${t}: ${all}`);
    assert.ok(free < all * 0.03, `${t}: ${free} of ${all} places hang free`);
  }
});
