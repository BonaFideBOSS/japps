import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, test } from "node:test";
import { file, game, leave } from "../scripts/dubai-map/workbench.mjs";

after(async () => {
  // Orders that were still on their way when the last test ended.
  await calm();
  leave();
});

const THREE = await import("three");
const { Raiser, sightOf } = await import(`${game}/landmarks/raiser.ts`);
const { Room } = await import(`${game}/landmarks/quarter.ts`);
const { Bodies } = await import(`${game}/landmarks/bodies.ts`);
const { Town } = await import(`${game}/landmarks/town.ts`);
const { Yard } = await import(`${game}/landmarks/yard.ts`);
const { closeUpOf } = await import(`${game}/landmarks/close-up.ts`);
const { commonSkins } = await import(`${game}/landmarks/stock.ts`);
const { extent } = await import(`${game}/layers.ts`);
const { recipes } = await import(`${game}/shaders.ts`);
const { standIns } = await import(`${game}/foliage.ts`);
await import(`${game}/landmarks/worker.ts?worker`);
const hear = globalThis.self.onmessage;

const quiet = () => {};
const map = JSON.parse(file("map.json"));
const survey = JSON.parse(file("bodies.json"));
const site = {
  footprints: map.footprints,
  corner: [map.x0, map.z0],
  base: "http://localhost/dubai",
};
/** What the page has grown; every world has leaves of its own. */
const greenery = standIns(1);
const structure = new THREE.MeshStandardMaterial();
const stock = { structure, ...greenery };
const pause = () => new Promise(setImmediate);
const MARINA = [-12000, 13100];

/** Hands every message to the real code of the worker, as a browser would. */
class NearbyWorker {
  static all = [];
  /** Who waits for the next answers; one worker of a browser answers in order. */
  static turns = [];
  orders = [];
  gone = false;
  constructor() {
    NearbyWorker.all.push(this);
    globalThis.self.postMessage = (answer, given) => {
      const data = structuredClone(answer, { transfer: given });
      const { turns } = NearbyWorker;
      // The places of all models come in two messages, all else in one.
      const [to] = turns;
      if (data.type !== "places" || data.last) turns.shift();
      setImmediate(() => to.gone || to.onmessage({ data }));
    };
  }
  postMessage(order) {
    this.orders.push(order);
    NearbyWorker.turns.push(this);
    const data = structuredClone(order);
    setImmediate(() => hear({ data }));
  }
  terminate() {
    this.gone = true;
  }
}
/** All workers here are one, so a new test must not get answers for the old. */
async function calm() {
  while (NearbyWorker.turns.length) await pause();
  NearbyWorker.all = [];
}

// ----- the same model, whoever builds it -----

const numbers = (mesh) => ({
  ...mesh.geometry.attributes,
  index: mesh.geometry.index,
  instanceMatrix: mesh.instanceMatrix,
  instanceColor: mesh.instanceColor,
});
const bytes = ({ buffer, byteOffset, byteLength }) =>
  Buffer.from(buffer, byteOffset, byteLength);
/** A short sum over all numbers, so that shapes can be compared as text. */
function sum(columns) {
  let [a, b] = [7, 5381];
  for (const [name, column] of Object.entries(columns)) {
    if (!column) continue;
    const { array, itemSize, normalized } = column;
    const words = bytes(array);
    for (let i = 0; i + 4 <= words.length; i += 4) {
      a = Math.imul(a ^ words.readInt32LE(i), 16777619);
      b = (Math.imul(b, 33) + words.readInt32LE(i)) | 0;
    }
    a ^= name.length * 131 + itemSize * 7 + Number(normalized) + words.length;
  }
  return `${a},${b}`;
}
const spot = (matrix) =>
  matrix.elements.map((v) => Math.round(v * 1000) + 0).join();
/** Everything about a material that ends up in the picture. */
function finish(m) {
  const { uuid, version, userData, ...look } = m;
  const plain = Object.entries(look).map(([key, v]) => [
    key,
    v?.isColor
      ? v.toArray()
      : v?.isTexture
        ? [v.wrapS, v.wrapT, v.magFilter, v.anisotropy, v.colorSpace]
        : typeof v === "function"
          ? "code"
          : JSON.stringify(v),
  ]);
  const { key, edits } = recipes.get(m) ?? {};
  const { uniforms, ...words } = edits ?? {};
  const list = [...plain, key, { ...words }, Object.keys(uniforms ?? {})];
  return JSON.stringify(list);
}
const reachOf = (o) => {
  for (let up = o.parent; up; up = up.parent)
    if (up.isLOD && up.userData.reach) return up.userData.reach;
  return 0;
};
const flagsOf = (o) =>
  [o.castShadow, o.receiveShadow, o.renderOrder, o.frustumCulled]
    .concat(o.layers.mask, !!o.userData.ghost)
    .join();

/** Every mesh of a model in a line of text. */
function meshesOf(root) {
  const list = [];
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh) return;
    const { center, radius } = extent(o);
    list.push(
      [
        sum(numbers(o)),
        spot(o.matrixWorld),
        reachOf(o),
        flagsOf(o),
        o.count ?? o.geometry.instanceCount ?? "",
        [...center.toArray(), radius].map((v) => v.toFixed(2)),
        !!closeUpOf(o) || Object.hasOwn(o, "onBeforeRender"),
        finish(o.material),
      ].join("|"),
    );
  });
  return list.sort();
}

test("every landmark comes from the workers in two steps as the page would build it", async () => {
  const { Shelf } = await import(`${game}/landmarks/unpack.ts`);
  const { Finishes } = await import(`${game}/landmarks/finishes.ts`);
  const own = { ...stock, ...commonSkins() };
  const finishes = new Finishes();
  const shelf = new Shelf(own, finishes);
  const table = new Uint32Array(finishes.texture.image.data.buffer);
  const yard = new Yard(site, structure);
  await yard.addMetro("");
  const [answers, waiting] = [[], []];
  globalThis.self.postMessage = (answer, given) => {
    const data = structuredClone(answer, { transfer: given });
    if (waiting.length) waiting.shift()(data);
    else answers.push(data);
  };
  const answer = async () =>
    answers.shift() ?? new Promise((done) => waiting.push(done));
  hear({ data: { type: "open", site, leaves: 1, packing: null } });
  const places = [...(await answer()).places, ...(await answer()).places];
  assert.deepEqual(places, yard.places());
  assert.ok(places.length > 1200, `${places.length} models`);
  const bodies = new Bodies(survey);
  assert.equal(survey.models.length, places.length, "run bodies.mjs again");

  let [blocks, points, pictures] = [0, 0, 0];
  const old = [];
  const corner = new THREE.Vector3();
  /** Height below which nine tenths of the walls of a model lie. */
  const heightOf = (root) => {
    const list = [];
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.userData.ghost) return;
      const { position } = o.geometry.attributes;
      const ix = o.geometry.index?.array;
      for (let i = 0; i < (ix?.length ?? position.count); i += 3) {
        const [a, b, c] = [0, 1, 2].map((k) =>
          corner
            .fromBufferAttribute(position, ix ? ix[i + k] : i + k)
            .applyMatrix4(o.matrixWorld)
            .clone(),
        );
        const area = b.clone().sub(a).cross(c.clone().sub(a)).length();
        list.push([(a.y + b.y + c.y) / 3, area]);
      }
    });
    list.sort((p, q) => p[0] - q[0]);
    let left = list.reduce((s, [, area]) => s + area, 0) * 0.9;
    for (const [y, area] of list) {
      left -= area;
      if (left <= 0) return y;
    }
    return 0;
  };
  for (let id = 0; id < places.length; id++) {
    const where = `${places[id].name || "model"} ${id}`;
    const root = new THREE.Group();
    let high = 0;
    for (const step of ["early", "late"]) {
      hear({ data: { type: "build", id, step } });
      const { type, parcel, reason } = await answer();
      assert.equal(type, "built", `${where}: ${reason}`);
      const { things, loads, close } = shelf.open(parcel, (mesh) => {
        mesh.onBeforeRender = () => {};
      });
      root.quaternion.fromArray(parcel.turn);
      if (places[id].placed) root.position.y = parcel.y;
      const part = new THREE.Group();
      if (things.length) part.add(...things);
      pictures += parcel.pictures.length;
      for (const load of loads) {
        blocks++;
        const g = new THREE.BufferGeometry();
        const { position, normal, aAt, aPick } = load.columns;
        // Written out again, the surfaces are what they were.
        const n = aPick.array.length / 2;
        const [aCoat, aTint, aGrid] = [0, 1, 2].map((k) => {
          const words = new Uint32Array(n);
          for (let i = 0; i < n; i++)
            words[i] = table[aPick.array[i * 2] * 3 + k];
          const array = new Uint8Array(words.buffer);
          return { array, size: 4, normalized: true };
        });
        const all = { position, normal, aAt, aCoat, aTint, aGrid };
        for (const [name, c] of Object.entries(all))
          g.setAttribute(
            name,
            new THREE.BufferAttribute(c.array, c.size, c.normalized),
          );
        g.setIndex(new THREE.BufferAttribute(load.index, 1));
        g.boundingSphere = load.sphere;
        points += g.attributes.position.count;
        const mesh = new THREE.Mesh(g, own[load.paint]);
        load.at.decompose(mesh.position, mesh.quaternion, mesh.scale);
        assert.equal(load.reach > 0, step === "late", where);
        const holder = new THREE.LOD();
        if (load.reach) holder.userData.reach = load.reach;
        (load.reach ? holder : part).add(mesh);
        if (load.reach) part.add(holder);
      }
      root.add(part);
      if (step === "early") high = heightOf(root);
      part.close = close;
    }
    const twin = yard.build(id);
    twin.position.set(0, places[id].placed ? twin.position.y : 0, 0);
    assert.deepEqual(meshesOf(root), meshesOf(twin), where);
    yard.clear(id);
    for (const part of root.children) part.close();

    // The stand-in is still that of this model.
    const body = bodies.of(id, places[id]);
    if (!body) old.push(`${where}: moved`);
    else if (high > 20) {
      const [x, , z] = places[id].at.map(Math.round);
      const top = Math.max(0, ...bodies.prisms(body).map((p) => p.top));
      if (top < high * 0.9 - 4 && !THIN.has(`${x},${z}`))
        old.push(`${where}: ${top} m for ${high.toFixed(1)} m`);
    }
  }
  assert.ok(blocks > 1800, `${blocks} shapes for the quarters`);
  assert.ok(points > 9e6, `${points} corners`);
  assert.ok(pictures > 300, `${pictures} pictures`);
  assert.ok(finishes.size < 14000, `${finishes.size} surfaces`);
  assert.deepEqual(old, [], "run scripts/dubai-map/bodies.mjs again");
  shelf.dispose();
});

/**
 * Places of models that are high but thin, so that nothing plain can stand in:
 * Al Wasl Dome, the arches of International City, the poles of Etihad Museum,
 * Tolerance Bridge, the wind towers of Madinat Jumeirah and alike.
 */
const THIN = new Set([
  ...["-12486,26170", "13480,4175", "14037,3265", "-510,-4897"],
  ...["-3022,872", "-8940,6980", "2100,-7258", "86850,41748", "-13621,9250"],
  // Lines of light: the frame on the V Hotel and the mast at the canal.
  ...["-2014,1432", "-1981,1132"],
  // Chimneys of the power station and cranes of the port of Jebel Ali.
  ...["-15300,14620", "-20800,18200"],
  // Rings, see HOLLOW in bodies.mjs, and the open lace of the funnels.
  ...["748,-2433", "2618,-4244", "-15192,12963", "-15140,13240", "-22,-8"],
]);

test("something stands wherever the map leaves out a building", () => {
  const removed = JSON.parse(
    readFileSync(
      new URL("../scripts/dubai-map/removed.json", import.meta.url),
      "utf8",
    ),
  );
  assert.ok(removed.length > 900, `${removed.length} outlines`);
  const grid = new Map();
  const cell = (x, z) => `${Math.floor(x / 100)},${Math.floor(z / 100)}`;
  for (const [, x, z, , , , , , ...prisms] of survey.models)
    for (const [, top, , , ...ring] of prisms) {
      const xs = ring.filter((_, i) => i % 2 === 0).map((v) => x + v / 10);
      const zs = ring.filter((_, i) => i % 2).map((v) => z + v / 10);
      const box = [xs, zs].map((l) => [Math.min(...l), Math.max(...l)]);
      for (let a = box[0][0] - 100; a < box[0][1] + 100; a += 100)
        for (let b = box[1][0] - 100; b < box[1][1] + 100; b += 100) {
          const key = cell(a, b);
          grid.set(key, [...(grid.get(key) ?? []), { top: top / 10, box }]);
        }
    }
  const empty = removed.filter(([, x, z, area, height]) => {
    if (height < 15 || area < 200) return false;
    const off = Math.sqrt(area) / 2;
    return !(grid.get(cell(x, z)) ?? []).some(
      ({ top, box: [[x0, x1], [z0, z1]] }) =>
        x > x0 - off &&
        x < x1 + off &&
        z > z0 - off &&
        z < z1 + off &&
        top > Math.min(height * 0.3, 8),
    );
  });
  const known = new Set(GONE);
  assert.deepEqual(
    empty.filter(([id]) => !known.has(id)),
    [],
  );
});
/** Outlines where nothing of that height stands, whatever the map says. */
const GONE = [
  // Towers of Jumeirah Village that were never built, or stand in the outline beside.
  ...["46decf99", "1d41354b", "d0212086"],
  // Expo Valley Views, still bare sand in December 2026.
  ...["0d48dfe1", "454c7577", "4a1f4f2d", "5916a181"],
  ...["5d9a9cb5", "7e6238ce", "809c112e", "c318c202"],
  // A shed of the building site where Sobha One stands now.
  ...["87d12402"],
  // Tents of a yearly fair beside Emirates Towers.
  ...["1559d128", "27f89ffc", "bd6a22d1"],
  // The raft of Burj Azizi and what stood there before.
  ...["83204af0", "89d629ea"],
  // Stones by the water in the Design District.
  ...["7c1bb428", "c93d0bfa"],
  // A second outline of one hotel, and the plot of a whole campus.
  ...["8573ed39", "f9bf4a74"],
  // An empty plot in Deira, and a low house at Al Seef that the map has 25 m high.
  ...["01091f11", "9ab8c938"],
  // Barges in the Creek.
  ...["5872126d", "71f0d2dc"],
  // Rings with nothing in the middle have no body, see HOLLOW in bodies.mjs.
  ...["1951ad83", "33aef9c5"],
  // Al Wasl Dome is a net; low walls stand in for it.
  "f81e9382",
];

test("no two models stand on the same ground", () => {
  const { models } = JSON.parse(file("bodies.json"));
  // Cells of 3 m that each model fills 20 m above its ground.
  const [size, height] = [3, 200];
  const owners = new Map();
  const cells = models.map(([, x, z, , , , , , ...prisms], id) => {
    let count = 0;
    for (const [foot, top, , , ...ring] of prisms) {
      if (foot > height || top <= height) continue;
      const p = [];
      for (let k = 0; k < ring.length; k += 2)
        p.push([x + ring[k] / 10, z + ring[k + 1] / 10]);
      const range = (k) => {
        const all = p.map((q) => q[k] / size);
        return [Math.floor(Math.min(...all)), Math.ceil(Math.max(...all))];
      };
      const [[i0, i1], [j0, j1]] = [range(0), range(1)];
      for (let i = i0; i < i1; i++)
        for (let j = j0; j < j1; j++) {
          const [u, v] = [(i + 0.5) * size, (j + 0.5) * size];
          let within = false;
          for (let a = 0, b = p.length - 1; a < p.length; b = a++)
            if (
              p[a][1] > v !== p[b][1] > v &&
              u <
                ((p[b][0] - p[a][0]) * (v - p[a][1])) / (p[b][1] - p[a][1]) +
                  p[a][0]
            )
              within = !within;
          if (!within) continue;
          const key = `${i}_${j}`;
          if (!owners.has(key)) owners.set(key, new Set());
          if (!owners.get(key).has(id)) count++;
          owners.get(key).add(id);
        }
    }
    return count;
  });
  const shared = new Map();
  for (const ids of owners.values())
    for (const a of ids)
      for (const b of ids)
        if (a < b) shared.set(`${a}_${b}`, (shared.get(`${a}_${b}`) ?? 0) + 1);
  // The tower grows out of its podium, and the parts of the Burj Khalifa out of
  // each other. Metro pieces have no name.
  const joined = new Set(["Podium"]);
  const tallest = /Burj Khalifa/;
  for (const [pair, count] of shared) {
    const [a, b] = pair.split("_").map(Number);
    const names = [models[a][0], models[b][0]];
    if (names.some((name) => !name || joined.has(name))) continue;
    if (names.every((name) => tallest.test(name))) continue;
    const share = count / Math.min(cells[a], cells[b]);
    assert.ok(
      count < 20 || share < 0.25,
      `${names.join(" and ")} share ${Math.round(share * 100)} % of their ground`,
    );
  }
});

test("bodies are closed and face outwards", () => {
  const bodies = new Bodies(survey);
  const [a, b, c, n] = [0, 0, 0, 0].map(() => new THREE.Vector3());
  let count = 0;
  for (const [id, model] of survey.models.entries()) {
    const [name, x, z] = model;
    const body = bodies.of(id, { name, at: [x, 0, z] });
    if (!body.rows.length) continue;
    const { position, normal, index, picks } = bodies.shape(body);
    assert.equal(picks.pick.length / 2, position.length / 3);
    assert.ok(Math.max(...picks.pick) < picks.surfaces.length / 3, name);
    let volume = 0;
    for (let i = 0; i < index.length; i += 3) {
      const [p, q, r] = index.subarray(i, i + 3);
      a.fromArray(position, p * 3);
      b.fromArray(position, q * 3);
      c.fromArray(position, r * 3);
      volume += a.dot(n.crossVectors(b, c)) / 6;
      n.crossVectors(b.sub(a), c.sub(a));
      assert.ok(n.dot(c.fromArray(normal, p * 4)) > -0.01, name);
    }
    assert.ok(volume > 50, `${name}: ${volume} cubic metres`);
    count++;
  }
  assert.ok(count > 600, `${count} bodies`);
});

test("rooms in a buffer are handed out and taken back", () => {
  const room = new Room();
  room.grow(100);
  const [a, b, c] = [30, 40, 30].map((n) => room.take(n));
  assert.deepEqual([a, b, c, room.take(1)], [0, 30, 70, -1]);
  room.give(b, 40);
  room.give(a, 30);
  assert.equal(room.take(71), -1);
  assert.equal(room.take(70), 0, "neighbours become one again");
  room.give(0, 70);
  room.grow(150);
  assert.equal(room.take(60), 0, "the smallest gap that fits");
  assert.equal(room.take(45), 100);
  assert.equal(room.used, 135);
  const taken = new Map();
  let seed = 5;
  const any = (n) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed % n;
  };
  const many = new Room();
  many.grow(5000);
  for (let k = 0; k < 4000; k++) {
    const n = 1 + any(200);
    const from = many.take(n);
    if (from >= 0) {
      for (const [f, l] of taken) assert.ok(from + n <= f || f + l <= from);
      taken.set(from, n);
    }
    if (from < 0 || any(3) === 0) {
      const [f, l] = [...taken][any(taken.size)];
      many.give(f, l);
      taken.delete(f);
    }
  }
  for (const [f, l] of taken) many.give(f, l);
  assert.equal(many.used, 0);
  assert.equal(many.take(5000), 0);
});

// ----- who builds what, and when -----

function hire(Worker, wishes = {}) {
  if (Worker) globalThis.Worker = Worker;
  else delete globalThis.Worker;
  const lost = [];
  const bodies = new Bodies(survey);
  const raiser = new Raiser({
    site,
    leaves: 1,
    packing: null,
    stock: { ...stock, ...commonSkins() },
    crew: 1,
    onMarks: (marks) => {
      for (const mark of marks) {
        const body = bodies.of(mark.id, mark.place);
        if (body) raiser.tell(mark, body);
      }
    },
    onLost: () => lost.push(true),
    ...wishes,
  });
  raiser.start();
  return { raiser, lost };
}
const viewAt = ([x, z], wishes = {}) => ({
  eye: new THREE.Vector3(x, 60, z),
  sees: () => true,
  limit: 1e9,
  taken: 0,
  ...wishes,
});
/** Builds until nothing is missing around a place; a list of what came. */
async function raise(raiser, view, enough = () => false) {
  const order = [];
  const end = performance.now() + 120000;
  while (!raiser.complete) await pause();
  for (;;) {
    const { drop, missing } = raiser.plan(view);
    for (const part of drop) part.state = "away";
    raiser.ask();
    for (let next = raiser.next(); next; next = raiser.next()) {
      next.part.state = "up";
      order.push(next.part);
    }
    if (!missing || enough(order)) return order;
    await pause();
    if (performance.now() > end) assert.fail("a landmark is missing");
  }
}
const far = ({ mark: { group } }, [x, z]) =>
  Math.hypot(group.position.x - x, group.position.z - z);

test("what is large, near and in view is built first, and nothing twice", async () => {
  await calm();
  const { raiser } = hire(NearbyWorker, { crew: 3 });
  while (!raiser.complete) await pause();
  const north = (centre) => centre.z < MARINA[1];
  const view = viewAt(MARINA, { sees: north, limit: 25e6 });
  const order = await raise(raiser, view, (list) => list.length > 60);
  const first = order.slice(0, 40);
  const seen = first.filter(({ mark }) => mark.group.position.z < MARINA[1]);
  assert.ok(seen.length > 28, `${seen.length} of 40 are in view`);
  assert.ok(first.filter((p) => p.step === "early").length > 30);
  assert.ok(first.every((p) => far(p, MARINA) < 3000));
  // Pavements and furniture are not even asked for from afar.
  for (const part of order) {
    const { body } = part.mark;
    if (part.step === "early")
      assert.ok(far(part, MARINA) - body.radius < sightOf(body));
  }
  const mean = (list) => list.reduce((s, p) => s + p.worth, 0) / list.length;
  assert.ok(mean(order.slice(0, 20)) > 1.5 * mean(order.slice(-20)));
  // Three workers share the orders, and never get the same one.
  assert.equal(NearbyWorker.all.length, 3);
  const builds = NearbyWorker.all.map(({ orders }) =>
    orders.filter((o) => o.type === "build").map((o) => `${o.id},${o.step}`),
  );
  for (const list of builds) assert.ok(list.length > 10, `${list.length}`);
  assert.equal(new Set(builds.flat()).size, builds.flat().length);

  // Whatever does not fit has to wait; what matters more takes its place.
  await raise(raiser, { ...view, sees: () => true });
  const up = () =>
    raiser.marks
      .flatMap(({ early, late }) => [early, late])
      .filter((p) => p.state === "up");
  const total = (list) => list.reduce((s, p) => s + p.bytes, 0);
  assert.ok(total(up()) < 28e6, `${total(up())} bytes`);
  assert.ok(total(up()) > 20e6, `${total(up())} bytes`);
  const { drop } = raiser.plan(viewAt([0, 0], { limit: 25e6 }));
  assert.ok(drop.length > 20, "far away all of it can go");
  assert.ok(drop.every((p) => far(p, [0, 0]) > 5000));
  raiser.dispose();
  assert.ok(NearbyWorker.all.every(({ gone }) => gone));
});

test("on a drive the fronts along the road ahead come first", async () => {
  await calm();
  const { raiser } = hire(NearbyWorker);
  while (!raiser.complete) await pause();
  // Along the ring road of Jumeirah Lakes Towers, 90 m of it every three seconds.
  const [x, z] = [-13180, 13730];
  const eye = new THREE.Vector3(x, 6, z);
  const way = [1.5, 3].map((s) => new THREE.Vector3(x + 21 * s, 6, z + 21 * s));
  const ahead = [eye, ...way];
  const beside = ({ body, group, place }) => {
    const middle = group.position.clone();
    middle.y = (place.placed ? 0 : middle.y) + body.middle;
    const off = ahead.map((at) => middle.distanceTo(at) - body.radius * 0.8);
    return Math.max(Math.min(...off), 0);
  };
  const rank = (view) => {
    raiser.plan(view);
    const queue = raiser.queue;
    const near = queue.filter((p) => p.step === "early" && beside(p.mark) < 25);
    assert.ok(near.length > 5, `${near.length} models beside the road`);
    return near.reduce((sum, p) => sum + queue.indexOf(p), 0) / near.length;
  };
  const view = { ...viewAt([x, z]), eye };
  const [without, with_] = [rank(view), rank({ ...view, way })];
  assert.ok(with_ < without, `${with_} instead of ${without}`);
  // What is missing there is counted, and what is far away is not.
  const missing = raiser.lacks(ahead, 60);
  assert.ok(missing > 5, `${missing}`);
  assert.ok(missing < raiser.queue.length / 2);
  for (const { early, late } of raiser.marks)
    for (const part of [early, late]) part.state = "up";
  assert.equal(raiser.lacks(ahead, 60), 0);
  raiser.dispose();
});

test("small things beside the viewer come before all that is far away", async () => {
  await calm();
  const { raiser } = hire(NearbyWorker);
  while (!raiser.complete) await pause();
  const limit = 40e6;
  const small = raiser.marks.filter(
    (mark) =>
      mark.body.radius < 6 && mark.body.late && far({ mark }, MARINA) < 1500,
  );
  assert.ok(small.length > 10, `${small.length} small models`);
  for (const { body, group, early, late } of small) {
    const { x, y, z } = group.position;
    const eye = new THREE.Vector3(x + 18, y + 2, z);
    raiser.plan({ ...viewAt([x, z]), eye, limit });
    const parts = raiser.marks.flatMap((mark) => [mark.early, mark.late]);
    const kept = parts.filter((part) => part.worth && part.wanted);
    assert.ok(late.wanted, "a sign has its letters");
    assert.ok(early.wanted || !body.early);
    assert.ok(kept.length < parts.filter((part) => part.worth).length);
    assert.ok(kept.reduce((sum, { bytes }) => sum + bytes, 0) <= limit);
  }
  raiser.dispose();
});

test("every model has a reach of its own size", () => {
  const { models } = survey;
  const bodies = new Bodies(survey);
  const sight = (name) => {
    const id = models.findIndex((m) => m[0] === name);
    const [, x, z] = models[id];
    return sightOf(bodies.of(id, { name, at: [x, 0, z] }));
  };
  for (const low of ["Dubai Marina east promenade", "The Beach", "Podium"])
    assert.ok(sight(low) > 1000 && sight(low) < 2600, `${low} ${sight(low)}`);
  const high = ["Almas Tower", "Ain Dubai", "Burj Al Arab"].map(sight);
  assert.ok(Math.min(...high) > 3000, `${high}`);
  assert.ok(Math.max(...models.map(([name]) => sight(name))) < 12000);
});

test("workers with nothing to do go home and come back", async () => {
  await calm();
  const { raiser } = hire(NearbyWorker, { crew: 3 });
  while (!raiser.complete) await pause();
  while (NearbyWorker.turns.length) await pause();
  await pause();
  raiser.plan(viewAt([1e6, 1e6]));
  for (let k = 0; k < 30; k++) raiser.ask(1);
  assert.deepEqual([raiser.queue.length, raiser.hands.length], [0, 1]);
  raiser.plan(viewAt([0, 0]));
  raiser.ask(0.1);
  assert.equal(raiser.hands.length, 3);
  raiser.dispose();
});

test("the page builds what a failing worker leaves behind", async () => {
  const warn = console.warn;
  console.warn = quiet;
  /** Gives up in the middle of its work. */
  class Dying extends NearbyWorker {
    set onmessage(tell) {
      let left = 8;
      this.tell = (event) => {
        if (event.data.type === "built" && !left--) this.onerror();
        else tell(event);
      };
    }
    get onmessage() {
      return this.tell;
    }
  }
  /** Cannot draw, as in browsers without a canvas for workers. */
  class Blind {
    postMessage() {
      const data = { type: "unable", reason: "no canvas" };
      setImmediate(() => this.gone || this.onmessage({ data }));
    }
    terminate() {
      this.gone = true;
    }
  }
  /** Finds every third model too odd to be sent. */
  class Picky extends NearbyWorker {
    set onmessage(tell) {
      this.tell = ({ data }) => {
        const { type, id, step } = data;
        const odd = type === "built" && id % 3 === 0;
        tell({
          data: odd ? { type: "broken", id, step, reason: "too odd" } : data,
        });
      };
    }
    get onmessage() {
      return this.tell;
    }
  }
  class Missing {
    constructor() {
      throw new Error("no workers here");
    }
  }
  const lists = [];
  const view = viewAt([0, 0], { limit: 30e6 });
  try {
    for (const Worker of [NearbyWorker, Dying, Blind, Picky, Missing, null]) {
      await calm();
      const { raiser, lost } = hire(Worker, { crew: 2 });
      await raise(raiser, view);
      const up = raiser.marks.flatMap(({ early, late }) => [early, late]);
      lists.push(
        up
          .filter((p) => p.state === "up")
          .map((p) => `${p.mark.id} ${p.mark.place.name} ${p.step}`),
      );
      assert.deepEqual(lost, []);
      raiser.dispose();
    }
  } finally {
    console.warn = warn;
  }
  assert.ok(lists[0].length > 25, `${lists[0].length} parts near by`);
  for (const list of lists.slice(1)) assert.deepEqual(list, lists[0]);
});

// ----- on the page -----

/** A graphics card that only keeps account of its buffers. */
class Card {
  COPY_READ_BUFFER = 36662;
  COPY_WRITE_BUFFER = 36663;
  ELEMENT_ARRAY_BUFFER = 34963;
  STATIC_DRAW = 35044;
  UNSIGNED_INT = 5125;
  VERTEX_ARRAY_BINDING = 34229;
  bound = new Map();
  buffers = new Set();
  sent = 0;
  createBuffer() {
    const buffer = { data: new Uint8Array(0) };
    this.buffers.add(buffer);
    return buffer;
  }
  deleteBuffer(buffer) {
    this.buffers.delete(buffer);
  }
  getParameter() {
    return "three";
  }
  bindVertexArray(which) {
    this.array = which;
  }
  bindBuffer(target, buffer) {
    if (target === this.ELEMENT_ARRAY_BUFFER) {
      assert.equal(this.array, null, "the state of three.js is left alone");
      if (buffer) buffer.joint = true;
    }
    if (buffer) assert.ok(this.buffers.has(buffer), "a buffer that is gone");
    this.bound.set(target, buffer);
  }
  bufferData(target, size) {
    this.bound.get(target).data = new Uint8Array(size);
  }
  bufferSubData(target, at, array, from = 0, n = array.length - from) {
    const { BYTES_PER_ELEMENT: b, buffer, byteOffset } = array;
    const { data } = this.bound.get(target);
    assert.ok(at + n * b <= data.length, "within the buffer");
    data.set(new Uint8Array(buffer, byteOffset + from * b, n * b), at);
    this.sent += n * b;
  }
  copyBufferSubData(from, to, at, there, n) {
    const [a, b] = [from, to].map((t) => this.bound.get(t).data);
    assert.ok(at + n <= a.length && there + n <= b.length);
    b.set(a.subarray(at, at + n), there);
  }
  get bytes() {
    return [...this.buffers].reduce((sum, { data }) => sum + data.length, 0);
  }
}

function found(wishes = {}) {
  const card = new Card();
  const scene = new THREE.Scene();
  let changes = 0;
  const helpings = [];
  const renderer = {
    getContext: () => card,
    getRenderTarget: () => null,
    setRenderTarget: quiet,
    render: (some) =>
      some.traverse((o) => {
        for (const a of Object.values(o.geometry?.attributes ?? {})) {
          card.sent += a.array.byteLength;
          a.onUploadCallback();
        }
      }),
    initTexture: quiet,
    copyTextureToTexture: (band, picture, _, { y }) => {
      const { width, height, data } = band.image;
      card.sent += data.byteLength;
      assert.equal(data.byteLength, width * height * 4);
      helpings.push([picture, y, y + height]);
    },
  };
  globalThis.Worker = NearbyWorker;
  const town = new Town({
    renderer,
    scene,
    site,
    leaves: 1,
    packing: null,
    stock,
    touch: false,
    prepare: async () => {},
    ground: () => 4,
    onChange: () => changes++,
    onLost: () => assert.fail("nothing is lost"),
    lamps: { add() {}, moved() {} },
    ...wishes,
  });
  town.start();
  return { town, card, scene, helpings, changes: () => changes };
}
const camera = new THREE.PerspectiveCamera(60, 16 / 9, 1, 1e5);
function look([x, z], y = 200) {
  camera.position.set(x, y, z);
  camera.lookAt(x + 1000, 0, z + 100);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  return new THREE.Frustum().setFromProjectionMatrix(
    new THREE.Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    ),
  );
}
/** One frame; the city is looked at anew in every second one. */
function frame({ town, card }, at, limit, n) {
  const view = look(at);
  card.sent = 0;
  town.work(0.05);
  assert.ok(card.sent <= 2.3e6, `${card.sent} bytes in one frame`);
  town.fade(0.05);
  return n % 2 ? true : town.plan(camera.position, 0.0024, limit, view);
}
const covers = ({ town }, mark) => {
  const body = town.bodies.get(mark);
  return !body || body.on || mark.early.state === "up";
};

test("a town stands without holes, within its memory, and leaves nothing behind", async () => {
  await calm();
  const made = found();
  const { town, card, scene } = made;
  const { raiser } = town;
  const limit = 60e6;
  while (!raiser.complete || !town.known) await pause();
  for (let k = 0; k < 80 && town.chores.length; k++)
    frame(made, MARINA, limit, k + 1);
  assert.ok(town.bodies.size > 600, `${town.bodies.size} bodies`);
  assert.ok(card.bytes < 12e6, `${card.bytes} bytes of bodies`);

  // Along Sheikh Zayed Road, from the Marina to Downtown and back.
  let most = 0;
  const stops = [MARINA, [-6000, 6500], [0, 0], MARINA];
  let ups = 0;
  for (const stop of stops) {
    const end = performance.now() + 90000;
    for (let n = 0; ; n++) {
      const missing = frame(made, stop, limit, n);
      most = Math.max(most, town.bytes);
      for (const mark of raiser.marks)
        if (!covers(made, mark)) assert.fail(`${mark.place.name} is missing`);
      if (!missing && !town.leaving.length) break;
      await pause();
      if (performance.now() > end) assert.fail("the town is not finished");
    }
    for (let k = 0; k < 24; k++) frame(made, stop, limit, k);
    const up = raiser.marks.filter((m) => m.early.state === "up");
    assert.ok(up.length > 6, `${up.length} models at ${stop}`);
    ups += up.length;
    // Whoever stands is drawn from the numbers it was built with.
    for (const { early } of up)
      for (const { piece } of town.stands.get(early).pieces) {
        assert.ok(piece.on && !piece.due.length && !piece.columns);
        assert.ok(piece.level === 1 || !piece.near);
      }
    for (const quarter of town.quarters.values()) check(quarter);
  }
  assert.ok(ups > 200, `${ups}`);
  // New models arrive before old ones go. How much stands at the worst moment
  // depends on which ones meet: 9 to 13 % over the limit with today's models.
  assert.ok(most < limit * 1.15, `${most} bytes`);
  assert.ok(town.quarters.size < 24, `${town.quarters.size} quarters`);

  // With no room at all only the bodies stay.
  for (let n = 0; n < 60; n++) frame(made, [0, 0], 1, n);
  assert.equal(town.stands.size, 0);
  assert.equal(town.quarters.size, 1);
  for (const piece of town.bodies.values()) assert.ok(piece.on);
  const materials = new Set([...town.painted]);
  assert.ok(materials.size < 30, `${materials.size} materials are kept`);
  town.dispose();
  assert.equal(card.buffers.size, 0, "every buffer is given back");
  scene.traverse((o) => assert.ok(!o.isBatchedMesh));
  assert.ok(NearbyWorker.all.every(({ gone }) => gone));
});

/** What a quarter draws is what lies in its buffers, and nothing overlaps. */
function check(quarter) {
  quarter.onBeforeRender(null, null, camera);
  const joints = new Uint32Array(quarter.buffers.get("").data.buffer);
  const spans = [...quarter.pieces].map((p) => [p.from, p.from + p.corners]);
  spans.sort((a, b) => a[0] - b[0]);
  spans.forEach(([from], i) => {
    if (i) assert.ok(from >= spans[i - 1][1], "corners overlap");
  });
  const slots = quarter._indirectTexture.image.data;
  const bySlot = new Map([...quarter.pieces].map((p) => [p.slot, p]));
  assert.equal(bySlot.size, quarter.pieces.size);
  for (let i = 0; i < quarter._multiDrawCount; i++) {
    const piece = bySlot.get(slots[i]);
    assert.equal(quarter._multiDrawStarts[i], piece.first * 4);
    assert.equal(quarter._multiDrawCounts[i], piece.index.length);
    for (const k of [0, piece.index.length >> 1, piece.index.length - 1])
      assert.equal(joints[piece.first + k], piece.from + piece.index[k]);
  }
}

test("a road lies on the girder of the map until its bridge stands", async () => {
  const { roads } = await import(`${game}/roads.ts`);
  const { Solid } = await import(`${game}/solid.ts`);
  const { buildTile } = await import(`${game}/geometry.ts`);
  const { unpack } = await import(`${game}/format.ts`);
  const { gunzipSync } = await import("node:zlib");
  const [x, z] = survey.roads[0];
  const [i, j] = [x - map.x0, z - map.z0].map((v) => Math.floor(v / 2000));
  const { buffer, byteOffset, byteLength } = gunzipSync(
    file(`tiles/${i}_${j}.bin`),
  );
  const tile = unpack(buffer.slice(byteOffset, byteOffset + byteLength));
  assert.ok(tile.arrays.r_f.some((f) => f & 4));
  const { girders } = buildTile(tile, () => 0);
  assert.ok(girders.length > 0);
  // Without the bridges the map would have drawn the same all along.
  const count = ({ solid, girders: list }) =>
    solid.count + list.reduce((sum, g) => sum + g.solid.count, 0);
  const now = roads(tile, () => 0, new Solid(), new Solid());
  tile.arrays.r_f = tile.arrays.r_f.map((f) => f & ~4);
  const plain = roads(tile, () => 0, new Solid(), new Solid());
  assert.equal(plain.girders.length, 0);
  assert.ok(now.solid.count < plain.solid.count);
  assert.ok(Math.abs(count(now) - count(plain)) < plain.solid.count * 0.02);

  await calm();
  const made = found();
  const { town } = made;
  while (!town.raiser.complete || !town.known) await pause();
  assert.equal(town.carries(x, z), false, "nothing stands yet");
  const mark = town.owners.get(town.known.under(x, z));
  assert.match(mark.place.name, /Bridge/);
  for (let n = 0; mark.early.state !== "up"; n++) {
    frame(made, [x, z], 40e6, n);
    await pause();
    assert.ok(n < 60000);
  }
  assert.equal(town.carries(x, z), true);
  for (let n = 0; n < 9; n++) frame(made, [x, z], 1, n);
  assert.equal(town.carries(x, z), false, "it was taken down again");
  assert.equal(town.carries(x + 500, z), false);
  town.dispose();
});
