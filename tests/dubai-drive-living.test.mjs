// Building sites and road works: what they rest on, and that their machines move as
// real ones do. Everything here is arithmetic; nothing is drawn.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({
  resolve(specifier, context, next) {
    if (/^\.{1,2}\//.test(specifier) && !/\.\w+$/.test(specifier))
      return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});
const living = "../src/features/games/dubai-drive/living";
const { SITES, FLOODS, WELDS } = await import(`${living}/sites-data.ts`);
const moves = await import(`${living}/moves.ts`);
const { heard } = await import(`${living}/heard.ts`);
const plan = await import(`${living}/works-plan.ts`);
const { FLASH } = await import(`${living}/flash-kinds.ts`);
const hearing = await import(
  "../src/features/games/dubai-drive/sound/hearing.ts"
);
const text = (name) =>
  readFileSync(new URL(`${living}/${name}`, import.meta.url), "utf8");

const cranes = SITES.filter(([kind]) => kind !== "hoist");
const near = ([ax, az], [bx, bz]) => Math.hypot(ax - bx, az - bz);
const machine = ([kind, x, z, foot, high, jib, heading, roof, yard]) => ({
  high: high - foot,
  jib,
  yard: (heading * Math.PI) / 180,
  roof: roof - foot,
  ground: yard - foot,
  luffs: kind === "luffer",
  seed: moves.seedOf([x, z]),
});

// ----- what is known -----

test("every building site names its source and a date", () => {
  const lines = text("sites-data.ts").split("\n");
  const from = lines.findIndex((l) => l.startsWith("export const SITES"));
  const to = lines.indexOf("];", from);
  let site = "";
  let rows = 0;
  for (const line of lines.slice(from + 1, to)) {
    if (line.startsWith("  // ")) site = line.slice(5);
    else {
      rows++;
      assert.match(site, /\b20[12]\d\b/, `no date: ${site}`);
      assert.match(
        site,
        /picture|photograph|satellite|notice|model|OpenStreetMap/i,
        site,
      );
    }
  }
  assert.equal(rows, SITES.length);
  // Road works as well: a paper or the road authority, and the day.
  const works = text("works-plan.ts").replaceAll("\n// ", " ");
  for (const known of [
    /Al Mustaqbal Street.+rta\.ae.+20 December 2026/,
    /Al Safa Street.+The National, 13 September 2026/,
  ])
    assert.match(works, known);
});

test("nothing tells on which day somebody took a photograph", () => {
  for (const name of ["sites-data.ts", "plots.ts", "lake-site.ts"])
    assert.doesNotMatch(
      text(name),
      /photographs? (of|from|taken on) \d+ \w+ 20\d\d/i,
      name,
    );
});

// ----- machines -----

test("machines have room to stand, to lift and to turn", () => {
  for (const row of SITES) {
    const [kind, , , foot, high, jib, heading, roof, yard, wide] = row;
    const name = row.slice(0, 3).join(" ");
    assert.ok(row.slice(1, 10).every(Number.isFinite), name);
    assert.ok(heading >= 0 && heading < 360 && wide > 0.5 && wide < 3, name);
    assert.ok(foot > -15 && high > foot + 5 && high < 520, name);
    if (kind === "hoist") continue;
    assert.ok(jib >= 24 && jib <= 80, `${name}: jib of ${jib} m`);
    assert.ok(high > roof + 5 && roof > yard, `${name}: under its own roof`);
  }
});

test("no mast stands inside another one", () => {
  for (const [i, a] of SITES.entries())
    for (const b of SITES.slice(i + 1))
      assert.ok(
        near(a.slice(1, 3), b.slice(1, 3)) > (a[9] + b[9]) / 2 + 1,
        `${a.slice(0, 3)} and ${b.slice(0, 3)}`,
      );
});

test("jibs swing and hooks run as fast as those of real cranes, without a jump", () => {
  const step = 0.5;
  for (const row of cranes.filter((_, i) => i % 6 === 0)) {
    const c = machine(row);
    const name = row.slice(0, 3).join(" ");
    const trip = moves.craneAt(c, 0).all;
    let last = moves.craneAt(c, 0);
    let lifted = 0;
    // The bearing of the yard is where trips begin and end.
    for (let t = step; t < trip * 2; t += step) {
      const now = moves.craneAt(c, t);
      const turned = Math.abs(now.turn - last.turn) * (180 / Math.PI);
      assert.ok(turned <= 3.6 * step, `${name} turns ${turned} at ${t}`);
      assert.ok(Math.abs(now.hook - last.hook) <= 2.6 * step, `${name}, ${t}`);
      assert.ok(Math.abs(now.out - last.out) <= 1.1 * step, `${name}, ${t}`);
      assert.ok(now.hook > c.ground + 1 && now.hook < c.high + c.jib, name);
      assert.ok(now.out > c.jib * 0.3 && now.out < c.jib, name);
      lifted = Math.max(lifted, now.hook);
      last = now;
    }
    assert.ok(lifted > c.roof, `${name} never reaches its floor`);
    assert.ok(trip > 200 && trip < 1100, `${name}: ${trip} s for one trip`);
  }
});

test("arcs burn now and then, for seconds and not for minutes", () => {
  let [lit, all] = [0, 0];
  for (const [x, z] of WELDS.slice(0, 40)) {
    let long = 0;
    for (let t = 0; t < 300; t++) {
      const on = moves.burning(x, z, t);
      long = on ? long + 1 : 0;
      assert.ok(long < 12, `${x} ${z} burns for ${long} s`);
      lit += on;
      all++;
    }
  }
  assert.ok(lit / all > 0.05 && lit / all < 0.3, `${lit / all}`);
});

// ----- rest -----

test("works rest at night, in rain and in a dust storm, and are loud otherwise", () => {
  assert.equal(moves.rests(false, 0, 0), false);
  for (const [night, rain, dust] of [
    [true, 0, 0],
    [false, 1, 0],
    [false, 0, 1],
  ])
    assert.equal(moves.rests(night, rain, dust), true);
  const works = new Set(["hammer", "grinder", "crane", "beeper", "arc"]);
  const city = new hearing.Surroundings({ x0: -20000, z0: -20000 });
  city.extras = { places: {}, flags: [], sites: heard() };
  const [, x, z] = cranes[0];
  const during = (more) => {
    const kinds = new Set();
    for (let time = 0; time < 1500; time += 20) {
      const pose = { x: x + 30, z, y: 1.7, heading: 0, pitch: 0, ground: 3 };
      const still = { night: 0, dunes: 0, speed: 0, rain: 0, dust: 0 };
      const ear = { ...pose, ...still, ...more, time };
      for (const { kind } of city.voices(ear, () => 1)) kinds.add(kind);
    }
    return [...kinds].filter((kind) => works.has(kind));
  };
  assert.ok(during({}).length >= 4, "a quiet site by day");
  for (const more of [{ night: 1 }, { rain: 1 }, { dust: 1 }])
    assert.deepEqual(during(more), [], JSON.stringify(more));
});

test("a motor is heard exactly while its jib or hook moves", () => {
  const [, x, z] = cranes[0];
  const site = heard().find((s) => near([s.x, s.z], [x, z]) < 95);
  let [on, off] = [0, 0];
  for (let t = 0; t < 1200; t += 3) site.crane(t) ? on++ : off++;
  assert.ok(on > 50 && off > 0, `${on} on, ${off} off`);
  assert.ok(FLOODS.every((row) => row.every(Number.isFinite) && row[3] > 5));
});

// ----- road works -----

test("barriers close a ring, and one in four carries an amber lamp", () => {
  for (const ring of [plan.OVAL, plan.STRIP, plan.SAFA]) {
    const line = plan.inwards(ring, 1.1);
    const row = plan.tanks(line);
    row.forEach(({ at }, i) => {
      const next = row[(i + 1) % row.length].at;
      assert.ok(near(at, next) < plan.TANK * 1.6, `gap at ${at}`);
    });
    const lamps = row.filter(({ k }) => plan.lamped(k)).length;
    assert.ok(Math.abs(lamps / row.length - 0.25) < 0.02);
    // Moved inwards, not out onto the lanes that are open.
    const wide = (p) =>
      Math.abs(
        p.reduce((sum, [x, z], i) => {
          const [u, v] = p[(i + 1) % p.length];
          return sum + x * v - u * z;
        }, 0) / 2,
      );
    assert.ok(wide(line) < wide(ring));
  }
});

test("lamps of the road works are few, whole and of the right kind", () => {
  const lights = plan.worksLights();
  assert.ok(lights.length > 100 && lights.length < 600, `${lights.length}`);
  const kinds = new Set([FLASH.amber, FLASH.runner]);
  for (const [x, z, y, kind, step, size, color] of lights) {
    assert.ok([x, z, y, step, size].every(Number.isFinite));
    assert.ok(kinds.has(kind) && y > 0.9 && y < 5 && size < 0.2);
    assert.match(color, /^#[0-9a-f]{6}$/);
  }
  // Boards stand inside the closed ground and look out of it.
  for (const { at } of plan.BOARDS)
    assert.ok(plan.OVAL.some((p) => near(p, at) < 30));
});
