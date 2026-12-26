import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const game = new URL("../src/features/games/dubai-drive", import.meta.url);
const { around, pieces } = await import(`${game}/metro/data.ts`);
const { gateOf, look } = await import(`${game}/metro/looks.ts`);
// METRO_JSON points at a map that is not published yet.
const map = JSON.parse(
  readFileSync(
    process.env.METRO_JSON ??
      new URL("../public/dubai/metro.json", import.meta.url),
  ),
);

/** What the map was built from; a row's gates have to agree with looks.ts. */
const rows = JSON.parse(
  readFileSync(
    new URL("../scripts/dubai-map/metro-stations.json", import.meta.url),
  ),
).stations;

/** Points of a line as [x, z, rail, ground]. */
const points = ({ p }) =>
  Array.from({ length: p.length / 4 }, (_, i) => p.slice(i * 4, i * 4 + 4));
const twins = map.lines.filter((l) => l.twin === 1);
const doubles = map.lines.filter((l) => l.twin);

/** Distance from a point to the segment a-b, and how far along it. */
const toSegment = ([x, z], a, b) => {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const l = dx * dx + dz * dz || 1;
  const t = Math.min(Math.max(((x - a[0]) * dx + (z - a[1]) * dz) / l, 0), 1);
  return [Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), t];
};
/** How far a point lies outside a turned rectangle; negative inside. */
const outside = ([x, z], [cx, cz, turn, length, width]) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const along = (x - cx) * c - (z - cz) * s;
  const right = (x - cx) * s + (z - cz) * c;
  return Math.max(Math.abs(along) - length / 2, Math.abs(right) - width / 2);
};
const footOf = ([, , x, z, , turn, l, w]) => [x, z, turn, l, w];
/** Corners, edges and middle of a tower, a metre inside its walls. */
const spots = ([, , x, z, , turn, l, w]) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const out = [];
  for (let a = -4; a <= 4; a++)
    for (const b of [-1, 0, 1]) {
      const [u, v] = [(a / 4) * (l / 2 - 0.5), b * (w / 2 - 0.5)];
      out.push([x + u * c + v * s, z - u * s + v * c]);
    }
  return out;
};
/** Entrances that footbridges lead to know the height of their floor. */
const towers = map.pods.filter((p) => p[8]);
const pairs = (tube) =>
  Array.from({ length: tube.length / 2 }, (_, i) =>
    tube.slice(i * 2, i * 2 + 2),
  );
/** Metres from the floor of a footbridge to the top of its roof. */
const ROOF = 3.5;
const TROUGH = 1.35;
/** Ends of footbridges inside malls, terminals and car parks. */
const HALLS = {
  Centrepoint: 1,
  "Emirates Towers": 2,
  "Burj Khalifa / Dubai Mall": 4,
  "Mall of the Emirates": 1,
  "National Paints": 1,
};

test("the metro has every open station of both lines once", () => {
  const codes = (line) =>
    map.stations.filter((s) => s.line === line).map((s) => s.code);
  assert.deepEqual(
    codes("red"),
    [
      11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 29, 31,
      32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42,
    ],
  );
  assert.deepEqual(codes("expo"), [38, 70, 71, 72, 73, 74, 76]);
  assert.deepEqual(
    codes("green"),
    Array.from({ length: 20 }, (_, i) => 11 + i),
  );
  assert.deepEqual(codes("palm"), [1, 2, 3, 5]);
});

test("viaducts are unbroken and gentle", () => {
  for (const line of doubles) {
    const p = points(line);
    for (let i = 1; i < p.length; i++) {
      const run = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      assert.ok(run < 90, `${line.line}: ${run} m without a point`);
      const slope = Math.abs(p[i][2] - p[i - 1][2]) / Math.max(run, 1);
      assert.ok(slope < 0.062, `${line.line}: slope ${slope}`);
    }
  }
});

test("a line only ends in a tunnel, at a terminus or where it goes on", () => {
  const tips = (l) => {
    const p = points(l);
    return [p[0], p.at(-1)];
  };
  const near = (a, b, d) => Math.hypot(a[0] - b[0], a[1] - b[1]) < d;
  const sides = map.lines.filter((l) => l.twin === 0).flatMap(tips);
  // Centrepoint, Life Pharmacy, National Paints, Expo City, e& and Creek.
  const last = map.stations.filter(
    (s) =>
      (s.line === "red" && [11, 38, 42].includes(s.code)) ||
      (s.line === "expo" && s.code === 76) ||
      (s.line === "green" && [11, 30].includes(s.code)),
  );
  for (const l of twins)
    for (const q of tips(l))
      assert.ok(
        map.portals.some((p) => near(p, q, 60)) ||
          sides.some((p) => near(p, q, 14)) ||
          last.some((s) => near(s.at, q, 1200)),
        `${l.line} ends at ${q}`,
      );
  assert.equal(map.portals.length, 6);
});

test("elevated stations stand on their line, level with it", () => {
  for (const s of map.stations) {
    if (s.kind === "under") continue;
    const [, , rail, ground, turn] = s.at;
    // At Expo City each track has a viaduct of its own.
    const expo = s.kind === "expo";
    const near = (expo ? map.lines : doubles)
      .filter((l) => expo || l.line === s.line)
      .flatMap((l) => points(l).map((p, i, all) => [p, all[i + 1]]))
      .filter(([, b]) => b);
    let best = { away: 1e9 };
    for (const [a, b] of near) {
      const [away, t] = toSegment(s.at, a, b);
      if (away < best.away)
        best = {
          away,
          rail: a[2] + (b[2] - a[2]) * t,
          turn: Math.atan2(a[1] - b[1], b[0] - a[0]),
        };
    }
    assert.ok(
      best.away < (expo ? 20 : 1.5),
      `${s.name} is ${best.away} m off its line`,
    );
    assert.ok(Math.abs(best.rail - rail) < 0.3, `${s.name} is not level`);
    assert.ok(
      Math.abs(Math.sin(best.turn - turn)) < 0.08,
      `${s.name} is askew`,
    );
    assert.ok(rail - ground > 8 && rail - ground < 21, `${s.name}: height`);
  }
});

test("piers reach from the street to the underside of the viaduct", () => {
  assert.ok(map.piers.length > 1500);
  for (const [, , top, foot] of map.piers) assert.ok(top - foot > 3.8);
});

test("no stretch of viaduct goes without a pier for long", () => {
  for (const line of map.lines) {
    const p = points(line);
    // Every pier of this line as metres along it, stations as stretches.
    const [stand, halls] = [[], []];
    let along = 0;
    let low = [];
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]];
      const run = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (const q of map.piers) {
        if (Math.abs(q[0] - a[0]) > 90 || Math.abs(q[1] - a[1]) > 90) continue;
        const [away, t] = toSegment(q, a, b);
        if (away < 2.2) stand.push(along + run * t);
      }
      for (const s of map.stations) {
        if (!s.size) continue;
        const [away, t] = toSegment(s.at, a, b);
        if (away < 26)
          halls.push([
            along + run * t - s.size[0] / 2,
            along + run * t + s.size[0] / 2,
          ]);
      }
      // Near the street the trough stands on walls.
      if (Math.min(a[2] - a[3], b[2] - b[3]) < 4.6)
        low.push([along, along + run]);
      along += run;
    }
    low = low.concat(halls).sort((a, b) => a[0] - b[0]);
    const all = [...stand, 0, along].sort((a, b) => a - b);
    for (let i = 1; i < all.length; i++) {
      let [from, gap] = [all[i - 1], 0];
      for (const [a, b] of [...low, [all[i], all[i]]]) {
        if (b < from) continue;
        gap = Math.max(gap, Math.min(a, all[i]) - from);
        from = Math.max(from, b);
        if (from >= all[i]) break;
      }
      assert.ok(
        gap < 60,
        `${line.line}: ${gap.toFixed()} m without a pier, ${all[i - 1].toFixed()} m along from ${p[0]}`,
      );
    }
  }
});

test("no entrance stands there twice or inside another", () => {
  for (const [i, a] of map.pods.entries())
    for (const b of map.pods.slice(i + 1)) {
      const far = Math.hypot(a[2] - b[2], a[3] - b[3]);
      assert.ok(far > 1, `${a[0]} at ${a[1]} twice, ${a[2]}, ${a[3]}`);
      if (towers.includes(a) && towers.includes(b) && far < 60)
        assert.ok(
          spots(a).filter((q) => outside(q, footOf(b)) < 0).length < 3,
          `towers of ${a[1]} run into each other at ${a[2]}, ${a[3]}`,
        );
    }
});

test("towers of footbridges stand clear of viaducts and stations", () => {
  for (const tower of towers)
    for (const q of spots(tower)) {
      for (const line of map.lines) {
        const p = points(line);
        for (let i = 1; i < p.length; i++) {
          if (Math.abs(p[i][0] - q[0]) > 90) continue;
          const [away] = toSegment(q, p[i - 1], p[i]);
          assert.ok(
            away > (line.twin ? 4.85 : 2.7),
            `${tower[1]}: ${tower[0]} under a viaduct at ${q}`,
          );
        }
      }
      for (const s of map.stations)
        if (s.size)
          assert.ok(
            outside(q, [
              s.at[0],
              s.at[1],
              s.at[4],
              s.size[0],
              s.size[1] * 0.9,
            ]) > -0.5,
            `${tower[1]}: ${tower[0]} inside ${s.name}`,
          );
    }
});

test("every end of a footbridge is in a tower, a station or a building", () => {
  for (const s of map.stations) {
    const ways = (s.tubes ?? []).map(pairs);
    const loose = [];
    ways.forEach((tube, i) => {
      for (const e of [tube[0], tube.at(-1)]) {
        // On a tower's floor plan, below the hall, or where bridges meet.
        if (towers.some((p) => outside(e, footOf(p)) < -0.4)) continue;
        if (outside(e, [s.at[0], s.at[1], s.at[4], s.size[0], 18]) < 0.2)
          continue;
        const joins = ways.some(
          (o, j) =>
            j !== i &&
            o.some((p, k) => k && toSegment(e, o[k - 1], p)[0] < 0.6),
        );
        if (!joins) loose.push(e.map(Math.round));
      }
    });
    // These end in the building they serve.
    const known = HALLS[s.name] ?? 0;
    assert.ok(
      s.line === "palm" || loose.length <= known,
      `${s.name}: bridges end in the air at ${loose.join(" and ")}`,
    );
  }
});

/** Metres along and to the right of a station or a tower. */
const seen = ([x, z], [cx, cz, turn]) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return [(x - cx) * c - (z - cz) * s, (x - cx) * s + (z - cz) * c];
};

test("the map and the models agree on how a station looks", () => {
  const names = (v) =>
    [v ?? []].flat(1).map((g) => (Array.isArray(g) ? g[0] : g));
  for (const row of rows) {
    const style = look(row);
    const where = `${row.line}${row.code} ${row.name}`;
    assert.equal(row.look?.type, style?.type, where);
    if (!style) continue;
    assert.equal(row.look.shift ?? 0, style.shift ?? 0, where);
    for (const side of ["left", "right"])
      assert.deepEqual(
        names(row.look[side]),
        names(style.gates?.[side]),
        `${where}, ${side}`,
      );
  }
});

test("each side of a station has the entrances it is known for", () => {
  for (const row of rows) {
    if (!row.look) continue;
    const site = map.stations.find(
      (s) => s.line === row.line && s.code === row.code,
    );
    const at = [site.at[0], site.at[1], site.at[4]];
    const own = towers.filter((p) => p[1] === row.name);
    for (const side of ["left", "right"]) {
      const here = own.filter(
        (p) => seen([p[2], p[3]], at)[1] > 0 === (side === "right"),
      );
      const made = here
        .filter((p) => p[6] * p[7] >= 110)
        .map((p) => gateOf(p, map.stations))
        // One of the half shells at DMCC is modelled as a whole.
        .map((name) => (name === "dmccShell" ? "halfShell" : name))
        .sort();
      const known = (row.look[side] ?? []).map((g) => [g].flat()[0]).sort();
      // A small outline can be all there is of a plain box.
      if (!made.length && here.length && known.join() === "patternBox")
        continue;
      assert.deepEqual(made, known, `${row.name}, ${side}`);
    }
  }
});

test("footbridges reach an entrance at its back, away from the doors", () => {
  for (const s of map.stations.filter((s) => s.tubes?.length))
    for (const p of towers.filter((p) => p[1] === s.name && p[0] === "egg")) {
      const tubes = (s.tubes ?? []).map(pairs);
      const heart = [p[2], p[3], p[5]];
      const back = tubes.some((t) =>
        t.some((b, i) => {
          const a = t[i - 1] ?? b;
          const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
          return Array.from({ length: n + 1 }, (_, k) =>
            [0, 1].map((j) => a[j] + ((b[j] - a[j]) * k) / (n || 1)),
          ).some((q) => outside(q, footOf(p)) < 0 && seen(q, heart)[0] < 0);
        }),
      );
      assert.ok(back, `${s.name}: no bridge to ${p[2]}, ${p[3]}`);
      const ends = tubes
        .flatMap((t) => [t[0], t.at(-1)])
        .filter((e) => outside(e, footOf(p)) < 0);
      for (const e of ends)
        assert.ok(
          seen(e, heart)[0] < 0.05 * p[6],
          `${s.name}: a bridge arrives at the doors of ${p[2]}, ${p[3]}`,
        );
    }
});

test("streets below the louvred walls are known to their ends", () => {
  const styled = map.stations.filter((s) => look(s) && s.clear?.length);
  assert.ok(styled.some((s) => s.clear.some((c) => c[0] === -78)));
  assert.ok(styled.some((s) => s.clear.some((c) => c[1] === 78)));
});

test("the four roofs at BurJuman have the crossing on their right", () => {
  const four = map.pods.filter((p) => p[1] === "BurJuman" && p[0] === "wedge");
  assert.equal(four.length, 4);
  const [x, z] = [0, 1].map((i) => four.reduce((n, p) => n + p[2 + i], 0) / 4);
  // That is where their louvred walls stand; the outlines fit only this way.
  for (const p of four) assert.ok(seen([x, z], [p[2], p[3], p[5]])[1] > 20);
});

test("the gold halls of Route 2020 come in pairs", () => {
  for (const name of ["Jumeirah Golf Estates", "Dubai Investment Park"]) {
    const two = map.pods.filter((p) => p[1] === name && p[0] === "gold");
    assert.equal(two.length, 2, name);
    // Their doors look towards each other.
    const [a, b] = two;
    assert.ok(seen([b[2], b[3]], [a[2], a[3], a[5]])[0] > 0, name);
    assert.ok(seen([a[2], a[3]], [b[2], b[3], b[5]])[0] > 0, name);
  }
});

test("footbridges pass below the viaducts, over the traffic", () => {
  for (const s of map.stations) {
    if (!s.tubes?.length || s.kind === "mono") continue;
    assert.ok(s.floor - 0.7 - s.at[3] > 4.8, `${s.name}: low footbridge`);
    for (const tube of s.tubes.map(pairs))
      for (let i = 1; i < tube.length; i++) {
        const [a, b] = [tube[i - 1], tube[i]];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
        for (let k = 0; k <= n; k++) {
          const q = [0, 1].map((j) => a[j] + ((b[j] - a[j]) * k) / (n || 1));
          for (const line of map.lines) {
            const p = points(line);
            for (let j = 1; j < p.length; j++) {
              if (Math.abs(p[j][0] - q[0]) > 90) continue;
              const [away, t] = toSegment(q, p[j - 1], p[j]);
              if (away > (line.twin ? 7 : 5)) continue;
              const rail = p[j - 1][2] + (p[j][2] - p[j - 1][2]) * t;
              assert.ok(
                s.floor + ROOF < rail - TROUGH,
                `${s.name}: roof ${s.floor + ROOF} under a rail at ${rail}`,
              );
            }
          }
        }
      }
  }
});

test("stations know the streets below them and stand beside those", () => {
  const over = map.stations.filter((s) => s.clear?.length).map((s) => s.name);
  for (const name of ["Dubai Internet City", "DMCC", "Al Furjan", "Oud Metha"])
    assert.ok(over.includes(name), `${name} stands over a street`);
  const plan = [-29, 29, -6.5, 6.5];
  for (const s of map.stations)
    for (const [x0, x1, z0, z1] of around(s.clear ?? [], plan)) {
      assert.ok(x0 >= -29 && x1 <= 29 && z0 >= -6.5 && z1 <= 6.5);
      for (const [a, b, c, d] of s.clear ?? [])
        assert.ok(
          x1 <= a + 0.1 || x0 >= b - 0.1 || z1 <= c + 0.1 || z0 >= d - 0.1,
          `${s.name}: core on the street`,
        );
    }
  assert.deepEqual(around([], plan), [plan]);
  assert.deepEqual(around([[-40, 40, -2, 40]], plan), [[-29, 29, -6.5, -2.6]]);
});

test("pieces of a line share their end points", () => {
  const p = Array.from({ length: 40 }, (_, i) => [i * 10, 0, 11, 0]).flat();
  const parts = pieces(p, 100);
  assert.equal(parts.length, 4);
  for (let i = 1; i < parts.length; i++) {
    assert.deepEqual(parts[i].points[0], parts[i - 1].points.at(-1));
    assert.deepEqual(parts[i].before, parts[i - 1].points.at(-2));
    assert.deepEqual(parts[i - 1].after, parts[i].points[1]);
  }
  const all = parts.flatMap(({ points }) => points);
  assert.equal(all.length, 40 + parts.length - 1);
});
