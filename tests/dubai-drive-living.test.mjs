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
const walls = await import(`${living}/screens-data.ts`);
const water = await import(`${living}/falls-data.ts`);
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
  // Work goes on from morning to sunset, and stops at dusk.
  const world = text("../world.ts");
  const suns = world.slice(world.indexOf("const suns"));
  for (const [time, rest] of Object.entries({
    morning: false,
    day: false,
    afternoon: false,
    sunset: false,
    dusk: true,
    night: true,
  })) {
    const night = suns.match(
      new RegExp(`\\n {2}${time}: \\{[^}]*?\\n {4}night: ([\\d.]+)`),
    );
    assert.equal(moves.rests(Number(night?.[1]) > 0.9, 0, 0), rest, time);
  }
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

// ----- walls of light and falling water -----

test("walls of light have a size, a frame to hang in and a source", () => {
  for (const row of walls.SCREENS) {
    const [x, y, z, facing, wide, high, gx, gz, lean = 0] = row;
    const name = `${x} ${z}`;
    assert.ok(row.every(Number.isFinite), name);
    assert.ok(facing >= 0 && facing < 360, `${name} looks to ${facing}`);
    assert.ok(wide > 3 && wide < 60 && high > 2 && high < 40, name);
    assert.ok(y > high / 2 && Math.abs(lean) < wide / 2, name);
    assert.ok(near([x, z], [gx, gz]) < 160, `${name} far from its model`);
  }
  // Two screens of Jawhara with 177 square metres together, back to back.
  const pair = walls.SCREENS.filter((r) => r[6] === walls.JAWHARA[0]);
  const area = pair.reduce(
    (sum, r) => sum + (r[4] - Math.abs(r[8]) / 2) * r[5],
    0,
  );
  assert.equal(pair.length, 2);
  assert.ok(Math.abs(area - 177) < 9, `${area} m2`);
  assert.equal(Math.abs(pair[0][3] - pair[1][3]), 180);
  const said = text("screens-data.ts").replaceAll("\n// ", " ");
  assert.match(said, /invidis\.com, 23 February 2022/);
  assert.match(said, /public aerial videos/);
  assert.deepEqual(
    walls.off([0, 0], 90, 5, 2).map((v) => Math.round(v * 100) / 100),
    [5, 2],
  );
});

test("the waterfall hangs from both edges of its bridge and is heard there", () => {
  const [sea, bay] = water.FALLS.map(([x0, z0, x1, z1]) => {
    const long = Math.hypot(x1 - x0, z1 - z0);
    return {
      long,
      middle: [(x0 + x1) / 2, (z0 + z1) / 2],
      // To the right of the way from bank to bank, where the foam drifts.
      out: [-(z1 - z0) / long, (x1 - x0) / long],
    };
  });
  for (const [one, other] of [
    [sea, bay],
    [bay, sea],
  ]) {
    assert.ok(one.long > 75 && one.long < 95, `${one.long} m`);
    const [dx, dz] = [0, 1].map((k) => other.middle[k] - one.middle[k]);
    assert.ok(dx * one.out[0] + dz * one.out[1] < -60, "falls onto the road");
  }
  assert.match(text("falls-data.ts"), /rta\.ae, 21 February 2024/);
  const city = new hearing.Surroundings({ x0: -20000, z0: -20000 });
  const loud = (x, z) => {
    const pose = { x, z, y: 1.7, heading: 0, pitch: 0, ground: 3 };
    const still = { night: 0, dunes: 0, speed: 0, rain: 0, dust: 0, time: 9 };
    const all = city.voices({ ...pose, ...still }, () => 1);
    return Math.max(
      -99,
      ...all.filter((v) => v.kind === "torrent").map((v) => v.loud),
    );
  };
  assert.ok(loud(-1995, 1187) > -6);
  assert.ok(loud(-2150, 1270) < loud(-1995, 1187) - 6);
  assert.equal(loud(-1200, 1200), -99);
});

// ----- cost -----

test("at most six meshes are on at any place, and none where nothing is near", async () => {
  const { Living } = await import(`${living}/index.ts`);
  const { shared } = await import(
    "../src/features/games/dubai-drive/shaders.ts"
  );
  const { ESCALATORS } = await import(`${living}/escalators-data.ts`);
  const { SAIL_AT } = await import(`${living}/sail.ts`);
  const all = new Living();
  all.settle(() => 0);
  shared.uMotion.value = 2;
  shared.uWind.value.w = 1;
  const eye = shared.uSun.value.clone();
  /** Meshes for the view itself; the light of floodlights goes into a map of its own. */
  const on = (x, z, y, night) => {
    shared.uNight.value = night;
    all.look(eye.set(x, y, z));
    const names = [];
    all.group.traverse((o) => {
      if (!o.isMesh || !o.visible || !(o.layers.mask & 1)) return;
      if (o.geometry.instanceCount !== 0) names.push(o.name || o.uuid);
    });
    return names;
  };
  const places = [
    ...SITES.map((r) => [r[1] + 20, r[2]]),
    ...walls.SCREENS.map((r) => [r[0], r[2]]),
    ...ESCALATORS.map((r) => [r[0], r[2]]),
    ...water.FALLS.map((r) => [r[0], r[1]]),
    ...plan.worksLights().map((r) => [r[0], r[1]]),
    SAIL_AT,
  ];
  let most = 0;
  for (const [x, z] of places)
    for (const y of [2, 60])
      for (const night of [0, 0.32, 1]) {
        const now = on(x, z, y, night);
        most = Math.max(most, now.length);
        assert.ok(now.length <= 6, `${x} ${z}, night ${night}: ${now}`);
      }
  assert.ok(most > 3, `never more than ${most}`);
  // Out in the desert, and high above the sea.
  assert.deepEqual(on(30000, 30000, 2, 1), []);
  assert.deepEqual(on(-30000, -9000, 300, 0), []);
  all.dispose();
});
