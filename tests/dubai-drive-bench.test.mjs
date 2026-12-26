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
const bench = await import("../src/features/games/dubai-drive/bench.ts");
const { benchReport, drawn, fingerprint, part, ROUTES, Route, runBench, runs } =
  bench;
const { spare, stalls, workOf } = bench;
const map = JSON.parse(
  readFileSync(new URL("../public/dubai/map.json", import.meta.url)),
);

test("percentiles come from the sorted list and never run past it", () => {
  const list = Float32Array.from({ length: 200 }, (_, k) => k + 1);
  assert.equal(part(list, 0.5), 101);
  assert.equal(part(list, 0.95), 191);
  assert.equal(part(list, 0.99), 199);
  assert.equal(part(list, 1), 200);
  assert.equal(part([7], 0.99), 7);
  assert.equal(part([], 0.5), 0);
});

test("only frames over 50 ms are stalls", () => {
  assert.deepEqual(stalls([16, 50, 50.1, 17, 180]), { count: 2, longest: 180 });
  assert.deepEqual(stalls([]), { count: 0, longest: 0 });
});

test("spare time is what work leaves of a frame", () => {
  assert.equal(Math.round(spare(12.5, 60)), 25);
  assert.equal(Math.round(spare(25, 30)), 25);
  assert.equal(Math.round(spare(33.33, 60)), -100);
  // The slower of processor and card decides.
  assert.equal(workOf(16.7, 4, 9, 60), 9);
  assert.equal(workOf(16.7, 11, 9, 60), 11);
  // With the card's time hidden, late frames leave nothing to spare.
  assert.equal(workOf(16.7, 4, null, 60), 4);
  assert.equal(workOf(33.3, 4, null, 60), 33.3);
  assert.equal(workOf(33.3, 4, null, 30), 4);
});

for (const [id, stretch] of Object.entries(ROUTES))
  test(`the route "${id}" is driven evenly and turns smoothly`, () => {
    const route = new Route(stretch, map.origin);
    assert.equal(route.length, stretch.length);
    const step = stretch.speed / 3.6 / 60;
    const pose = {};
    let [x, z, heading, turned] = [0, 0, 0, 0];
    for (let gone = 0; gone < route.length; gone += step) {
      route.place(gone, pose);
      assert.ok(pose.heading >= 0 && pose.heading < 360);
      if (gone) {
        const moved = Math.hypot(pose.x - x, pose.z - z);
        assert.ok(Math.abs(moved / step - 1) < 0.01, `${moved} of ${step} m`);
        const turn = ((pose.heading - heading + 540) % 360) - 180;
        turned += turn;
        assert.ok(Math.abs(turn) < 0.6, `${turn} degrees at ${gone} m`);
        // The camera looks where it is going.
        const to = (Math.atan2(pose.x - x, z - pose.z) * 180) / Math.PI;
        const off = ((to - pose.heading + 900) % 360) - 180;
        assert.ok(Math.abs(off) < 3, `${off} degrees off at ${gone} m`);
      }
      [x, z, heading] = [pose.x, pose.z, pose.heading];
    }
    if (id === "jlt") assert.ok(turned > 60, "goes around the bend");
    assert.deepEqual([pose.altitude, pose.pitch], [1.5, 0]);
  });

test("a sharp corner is rounded and the ends hold", () => {
  const [lat, lon] = [25.2, 55.27];
  const line = [lat, lon, lat + 0.001, lon, lat + 0.001, lon - 0.001];
  const route = new Route({ line, from: 0, length: 300 }, map.origin);
  const pose = {};
  let last = null;
  for (let gone = 0; gone <= route.length; gone++) {
    route.place(gone, pose);
    const turn = ((pose.heading - (last ?? pose.heading) + 540) % 360) - 180;
    assert.ok(Math.abs(turn) < 12, `${turn} degrees in a metre`);
    last = pose.heading;
  }
  // From north to west, past 0 degrees.
  assert.ok(Math.abs(last - 270) < 1);
  const end = { ...pose };
  route.place(1e6, pose);
  assert.deepEqual(pose, end);
});

test("the runs cover every route and stay within six minutes", () => {
  const all = runs(false);
  const time = (list) =>
    list.reduce(
      (sum, { place }) =>
        sum + ROUTES[place].length / (ROUTES[place].speed / 3.6),
      0,
    );
  for (const place of Object.keys(ROUTES)) {
    const own = all.filter((r) => r.place === place);
    assert.ok(own[0].cold && !own[1].cold, `${place}: cold, then warm`);
  }
  assert.equal(all.filter((r) => r.night).length, 2);
  assert.equal(all.filter((r) => r.round).length, 6);
  assert.equal(all.filter((r) => r.adaptive).length, 2);
  // Room for loading before each run.
  assert.ok(time(all) + all.length * 1.5 < 360, `${time(all)} s of driving`);
  assert.deepEqual([...new Set(runs(true).map((r) => r.place))].length, 2);
});

test("the report names what was measured and what the browser hides", () => {
  const memory = { textures: 200, buffers: 90, targets: 30, page: null };
  const result = {
    title: "Somewhere, cold, day, fixed",
    run: { place: "jlt", cold: true, round: 1 },
    frame: [16.7, 18, 40],
    stalls: { count: 1, longest: 81 },
    code: [5, 8, 12],
    card: null,
    draws: [400, 520],
    triangles: [1.2e6, 1.6e6],
    behind: 12,
    longest: 1.5,
    whole: null,
    near: { behind: 4, longest: 0.6, whole: 3.1 },
    bare: 0.4,
    before: memory,
    after: memory,
    scale: 0.78,
    rung: 2,
    broken: false,
    early: false,
  };
  const text = benchReport([result], "Head");
  assert.match(text, /^Head\n1\. Somewhere, cold/);
  assert.match(
    text,
    /at 60\/s: 70 % free, in the slowest 5% 52 % free.*processor only/,
  );
  // The road counts apart from the city further off.
  assert.match(
    text,
    /road ahead.*missing for 0\.4 s.* 4 % .*0\.6 s; first complete after 3\.1 s/,
  );
  assert.match(text, /graphics not told/);
  assert.match(text, /whole city.*12 %.*first complete not before the end/);
  assert.match(text, /graphics memory 320 to 320 MB/);
  assert.match(text, /lowest resolution 78 %, savings 2 of 6/);
});

test("the picture's size and the map's name are worked out", () => {
  const quality = { ratio: 2, pixels: 1e6 };
  assert.deepEqual(drawn(quality, 400, 300, 1), [400, 300]);
  const [w, h] = drawn(quality, 1600, 900, 2);
  assert.ok(Math.abs(w * h - 1e6) < 2000);
  assert.notEqual(fingerprint("a"), fingerprint("b"));
  assert.match(fingerprint("map"), /^[\da-f]{8}$/);
});

test("the whole drive runs on a stand-in for the game", async (t) => {
  let on = true;
  t.after(() => {
    on = false;
  });
  let clock = 0;
  let queue = [];
  const listeners = new Set();
  const globals = {
    requestAnimationFrame: (call) => queue.push(call),
    document: {
      hidden: false,
      addEventListener: (_, call) => listeners.add(call),
      removeEventListener: (_, call) => listeners.delete(call),
    },
    devicePixelRatio: 1,
    screen: { width: 800, height: 600 },
    matchMedia: () => ({ matches: false }),
    fetch: async () => new Response(""),
  };
  for (const [name, value] of Object.entries(globals)) {
    const was = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { value, configurable: true });
    t.after(() =>
      was
        ? Object.defineProperty(globalThis, name, was)
        : Reflect.deleteProperty(globalThis, name),
    );
  }
  t.mock.method(performance, "now", () => clock);

  const times = [];
  const seen = { fixed: 0, eased: 0, steps: [], far: 0 };
  class Controls {
    pose = { x: 0, z: 0, altitude: 0, heading: 0, pitch: 0 };
    size = { width: 800, height: 600 };
    goTo(pose) {
      this.pose = { ...pose };
      if (pose.x < -200_000) seen.far++;
    }
    update() {}
  }
  class Governor {
    rung = 0;
    strict = true;
    feed() {
      seen.eased++;
      this.rung = 1;
    }
  }
  const governor = new Governor();
  const controls = new Controls();
  const world = {
    controls,
    governor,
    quality: { share: 0.5, ratio: 1, pixels: 1e6 },
    meter: null,
    showing: true,
    closed: false,
    busy: 0,
    arrived: [],
    blocks: new Map(),
    tiles: new Map(),
    figures: { ready: true, scale: 1, draws: 9, triangles: 99, card: 6 },
    settled: async () => {},
    eye: { x: 0, y: 2, z: 0 },
    lacks: (places) => {
      // Five places from the camera up to 150 m ahead, never past the end.
      assert.equal(places.length, 5);
      assert.ok(
        Math.hypot(places[4].x - places[0].x, places[4].z - places[0].z) < 151,
      );
      return { road: 0, all: 0 };
    },
    setTime: (time) => times.push(time),
    setQuality: (share, strict) => {
      assert.equal(share, 0.5);
      governor.strict = strict;
      governor.rung = 0;
      return true;
    },
  };
  // The game's own frame: it moves the camera, then works for 4 ms.
  const frame = () => {
    if (Object.hasOwn(governor, "feed")) seen.fixed++;
    governor.feed();
    const { x, z } = controls.pose;
    controls.update(1 / 60);
    const moved = Math.hypot(controls.pose.x - x, controls.pose.z - z);
    if (moved) seen.steps.push(moved);
    clock += 4;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  let start = 0;
  const screenFrame = () => {
    start += 1000 / 60;
    clock = start;
    const now = queue;
    queue = [];
    // As in browsers, promises are answered after each of the calls.
    const next = () => {
      const call = now.shift();
      if (!on) return;
      if (call) {
        call(start);
        setImmediate(next);
      } else setImmediate(screenFrame);
    };
    next();
  };
  screenFrame();

  const text = await runBench(world, map, false, () => {});
  const list = runs(false);
  assert.match(text, /^Dubai Drive test/);
  assert.equal(text.match(/^\d+\. /gm).length, list.length);
  // The clock runs before and after the game's frame: 4 ms of work in it.
  assert.equal(
    text.match(/processor 4\.0 ms, 95% 4\.0; graphics 6/g).length,
    22,
  );
  assert.equal(text.match(/frame 16\.7 ms.*stalls 0/g).length, list.length);
  assert.match(text, /Memory at the start of each round\n {2}Sheikh/);
  assert.equal(text.match(/savings 1 of 6/g).length, 2);
  assert.deepEqual(times, ["night", "day"]);
  assert.equal(seen.far, list.filter((r) => r.cold).length);
  assert.ok(Math.max(...seen.steps) < 100 / 3.6 / 60 + 0.01);
  // Everything is handed back as it was.
  assert.ok(seen.fixed && seen.eased && !Object.hasOwn(governor, "feed"));
  assert.ok(!Object.hasOwn(controls, "update") && !listeners.size);
  assert.equal(governor.strict, true);
});
