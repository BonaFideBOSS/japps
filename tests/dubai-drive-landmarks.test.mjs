import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { after, test } from "node:test";

// The feature uses bundler-style imports without file extensions. What the
// worker loads is marked, so that it shares no variables with the page.
registerHooks({
  resolve(specifier, context, next) {
    if (!/^\.{1,2}\//.test(specifier)) return next(specifier, context);
    const named = /\.\w+(\?\w+)?$/.test(specifier);
    const found = next(named ? specifier : `${specifier}.ts`, context);
    if (context.parentURL?.endsWith("?worker")) found.url += "?worker";
    return found;
  },
});

// ----- a page and a worker without a browser -----

/** Remembers its size; whatever is drawn on it is lost. */
class Canvas {
  width = 300;
  height = 150;
  getContext() {
    this.pen ??= new Proxy(
      { canvas: this },
      {
        set: () => true,
        get: (own, key) => {
          if (key in own) return own[key];
          if (key === "measureText") return () => ({ width: 10 });
          if (/Gradient|Pattern/.test(String(key)))
            return () => ({ addColorStop() {} });
          if (key === "getImageData")
            return (_x, _y, width, height) => ({
              data: new Uint8ClampedArray(width * height * 4).fill(9),
            });
          return () => {};
        },
      },
    );
    return this.pen;
  }
}
const quiet = () => {};
const file = (name) =>
  readFileSync(new URL(`../public/dubai/${name}`, import.meta.url));
const world = {
  OffscreenCanvas: Canvas,
  Path2D: class {
    moveTo = quiet;
    lineTo = quiet;
    closePath = quiet;
    arc = quiet;
    rect = quiet;
    roundRect = quiet;
    addPath = quiet;
  },
  document: { createElement: () => new Canvas() },
  window: { matchMedia: () => ({ matches: false }) },
  fetch: async (url) => ({
    ok: true,
    json: async () => JSON.parse(file(String(url).split("/").at(-1))),
    blob: async () => null,
  }),
  createImageBitmap: async () => ({ width: 64, height: 48, close: quiet }),
  self: { location: { origin: "http://localhost" } },
};
const before = Object.fromEntries(
  Object.keys(world).map((key) => [
    key,
    Object.getOwnPropertyDescriptor(globalThis, key),
  ]),
);
for (const [key, value] of Object.entries(world))
  Object.defineProperty(globalThis, key, {
    value,
    configurable: true,
    writable: true,
  });
after(() => {
  for (const [key, old] of Object.entries(before))
    if (old) Object.defineProperty(globalThis, key, old);
    else delete globalThis[key];
});

const game = "../src/features/games/dubai-drive";
const THREE = await import("three");
const { Raiser } = await import(`${game}/landmarks/raiser.ts`);
const { closeUpOf } = await import(`${game}/landmarks/close-up.ts`);
const { extent } = await import(`${game}/layers.ts`);
const { recipes } = await import(`${game}/shaders.ts`);
const { standIns } = await import(`${game}/foliage.ts`);
await import(`${game}/landmarks/worker.ts?worker`);
/** What the page has grown; every world has leaves of its own. */
const greenery = standIns(1);

/** Hands every message to the real code of the worker, as a browser would. */
class NearbyWorker {
  static last = null;
  gone = false;
  constructor() {
    NearbyWorker.last = this;
    globalThis.self.postMessage = (answer, given) => {
      const data = structuredClone(answer, { transfer: given });
      setImmediate(() => this.gone || this.onmessage({ data }));
    };
  }
  postMessage(order) {
    const data = structuredClone(order);
    setImmediate(() => this.gone || globalThis.self.onmessage({ data }));
  }
  terminate() {
    this.gone = true;
  }
}

const map = JSON.parse(file("map.json"));
function hire(Worker, wishes = {}) {
  if (Worker) globalThis.Worker = Worker;
  else delete globalThis.Worker;
  const structure = new THREE.MeshStandardMaterial();
  const lost = [];
  const raiser = new Raiser({
    site: {
      footprints: map.footprints,
      corner: [map.x0, map.z0],
      base: "http://localhost/dubai",
    },
    leaves: 1,
    stock: { structure, ...greenery },
    onGroups: quiet,
    onLost: () => lost.push(true),
    ...wishes,
  });
  raiser.start();
  return { raiser, lost };
}
const far = ({ position: { x, z } }) => Math.hypot(x, z);
const near = (raiser, reach) =>
  raiser.marks
    .filter(({ group, place }) => far(group) < Math.min(reach, place.within))
    .map(({ group }) => group);
/** Puts up whatever is to be seen near the middle of Downtown. */
async function raiseNear(raiser, reach) {
  const order = [];
  const end = performance.now() + 90000;
  while (
    !raiser.complete ||
    near(raiser, reach).some((g) => !g.children.length)
  ) {
    raiser.ask(0, 0);
    const mark = raiser.raise(0, 0);
    if (mark) order.push(mark);
    else await new Promise(setImmediate);
    if (performance.now() > end) assert.fail("a landmark is missing");
  }
  return order;
}
/** And all the others, each as seen from its own place. */
async function raiseRest(raiser) {
  for (const group of raiser.groups)
    while (!group.children.length) {
      const { x, z } = group.position;
      raiser.ask(x, z);
      if (!raiser.raise(x, z)) await new Promise(setImmediate);
    }
}

/** What is to be the same, whoever built it. */
function describe(root) {
  const list = [];
  root.traverse((o) => {
    const { name, visible, castShadow, receiveShadow, renderOrder } = o;
    const entry = {
      type: o.type,
      name,
      visible,
      castShadow,
      receiveShadow,
      renderOrder,
      frustumCulled: o.frustumCulled,
      layers: o.layers.mask,
      place: [o.position.toArray(), o.scale.toArray(), o.quaternion.toArray()],
      ghost: o.userData.ghost,
      levels: o.levels?.map((l) => [l.distance, o.children.indexOf(l.object)]),
    };
    if (o.isMesh) {
      const { center, radius } = extent(o);
      entry.sphere = [...center.toArray(), radius];
      entry.count = o.count ?? o.geometry.instanceCount;
      entry.watched = Object.hasOwn(o, "onBeforeRender");
    }
    list.push(entry);
  });
  return list;
}
const numbers = (mesh) => ({
  ...mesh.geometry.attributes,
  index: mesh.geometry.index,
  instanceMatrix: mesh.instanceMatrix,
  instanceColor: mesh.instanceColor,
});
/** Everything about a material that ends up in the picture. */
function finish(m) {
  const { uuid, version, userData, ...look } = m;
  const plain = Object.fromEntries(
    Object.entries(look).map(([key, v]) => [
      key,
      v?.isColor
        ? v.toArray()
        : v?.isTexture
          ? [v.wrapS, v.wrapT, v.magFilter, v.minFilter, v.anisotropy].concat(
              v.colorSpace,
              v.generateMipmaps,
            )
          : typeof v === "function"
            ? "code"
            : JSON.stringify(v),
    ]),
  );
  const { key, edits } = recipes.get(m) ?? {};
  const { uniforms, ...words } = edits ?? {};
  return {
    ...plain,
    key,
    words: { ...words },
    uniforms: Object.keys(uniforms ?? {}),
  };
}

test("every landmark is the same from the worker as from the page", async () => {
  const warn = console.warn;
  const warnings = [];
  console.warn = (...words) => warnings.push(words.join(" "));
  const [away, here] = [hire(NearbyWorker), hire(null)];
  try {
    const order = await raiseNear(away.raiser, 1500);
    await raiseRest(away.raiser);
    await raiseNear(here.raiser, 1500);
    await raiseRest(here.raiser);
    // Only the second raiser has no worker; not one model stayed behind.
    assert.equal(warnings.length, 1, warnings.join("; "));
    const { length } = away.raiser.groups;
    assert.ok(length > 800, `${length} models`);
    assert.equal(length, here.raiser.groups.length);
    assert.deepEqual([away.lost, here.lost], [[], []]);
    // The nearest of the city's own models come first.
    const first = order.slice(0, 8).map(far);
    assert.ok(Math.max(...first) < 800, `${first.map(Math.round)}`);

    const [paints, pictures] = [new Map(), new Set()];
    let points = 0;
    away.raiser.groups.forEach((model, id) => {
      const twin = here.raiser.groups[id];
      const where = model.name || `model ${id}`;
      assert.ok(model.children.length, `${where} is empty`);
      assert.deepEqual(describe(model), describe(twin), where);
      const meshes = [model, twin].map((root) => {
        const list = [];
        root.traverse((o) => o.isMesh && list.push(o));
        return list;
      });
      meshes[0].forEach((mesh, k) => {
        const other = meshes[1][k];
        const [a, b] = [numbers(mesh), numbers(other)];
        assert.deepEqual(Object.keys(a), Object.keys(b), where);
        points += mesh.geometry.attributes.position.count;
        for (const [name, column] of Object.entries(a)) {
          if (!column || !b[name]) {
            assert.equal(!column, !b[name], `${where}: ${name}`);
            continue;
          }
          const [p, q] = [column, b[name]];
          assert.equal(p.itemSize, q.itemSize);
          assert.equal(p.normalized, q.normalized);
          assert.equal(p.count, q.count, `${where}: ${name}`);
          assert.ok(
            Buffer.from(p.array.buffer).equals(
              Buffer.from(
                q.array.buffer,
                q.array.byteOffset,
                q.array.byteLength,
              ),
            ),
            `${where}: other numbers in ${name}`,
          );
        }
        // One material here is one material there, with the same look.
        const known = paints.get(mesh.material);
        if (known) assert.equal(known, other.material, `${where}: material`);
        else {
          paints.set(mesh.material, other.material);
          assert.deepEqual(
            finish(mesh.material),
            finish(other.material),
            `${where}: material`,
          );
        }
        for (const v of Object.values(mesh.material))
          if (v?.isTexture) pictures.add(v);
        assert.equal(!!closeUpOf(other), Object.hasOwn(mesh, "onBeforeRender"));
      });
    });
    assert.ok(points > 3e6, `${points} corners`);
    assert.ok(pictures.size > 40, `${pictures.size} pictures`);
    for (const { image } of pictures)
      assert.equal(image.data.length, image.width * image.height * 4);
    assert.equal(away.raiser.tend(0, 0), false, "nothing is left to do");
    assert.equal(here.raiser.tend(0, 0), false);
  } finally {
    console.warn = warn;
    away.raiser.dispose();
    here.raiser.dispose();
  }
  assert.ok(NearbyWorker.last.gone, "the worker leaves with the world");
});

test("the page builds what a failing worker leaves behind", async () => {
  const warn = console.warn;
  console.warn = quiet;
  /** Gives up in the middle of its work. */
  class Dying extends NearbyWorker {
    set onmessage(hear) {
      let left = 8;
      this.hear = (event) => {
        if (event.data.type === "built" && !left--) this.onerror();
        else hear(event);
      };
    }
    get onmessage() {
      return this.hear;
    }
  }
  /** Cannot draw, as in browsers without a canvas for workers. */
  class Blind extends NearbyWorker {
    postMessage() {
      const data = { type: "unable", reason: "no canvas" };
      setImmediate(() => this.gone || this.onmessage({ data }));
    }
  }
  /** Finds every third model too odd to be sent. */
  class Picky extends NearbyWorker {
    set onmessage(hear) {
      this.hear = ({ data }) =>
        hear({
          data:
            data.type === "built" && data.id % 3 === 0
              ? { type: "broken", id: data.id, reason: "too odd" }
              : data,
        });
    }
    get onmessage() {
      return this.hear;
    }
  }
  class Missing {
    constructor() {
      throw new Error("no workers here");
    }
  }
  const lists = [];
  try {
    for (const Worker of [NearbyWorker, Dying, Blind, Picky, Missing, null]) {
      const { raiser, lost } = hire(Worker);
      await raiseNear(raiser, 900);
      lists.push(
        near(raiser, 900).map((g) => [
          g.name,
          ...g.position,
          describe(g).length,
        ]),
      );
      assert.deepEqual(lost, []);
      raiser.dispose();
    }
  } finally {
    console.warn = warn;
  }
  assert.ok(lists[0].length > 15, `${lists[0].length} models near by`);
  for (const list of lists.slice(1)) assert.deepEqual(list, lists[0]);
});

test("details go when the viewer leaves and come back with them", async () => {
  const { raiser } = hire(NearbyWorker);
  const rail = async () => {
    // Handrails of the metro only exist within a kilometre.
    for (let k = 0; k < 4000; k++) {
      raiser.ask(...spot);
      const mark = raiser.raise(...spot);
      if (mark && raiser.marks.some((m) => m.group === mark && m.passing))
        return mark;
      if (!mark) await new Promise(setImmediate);
    }
    return assert.fail("no handrails");
  };
  let spot = [0, 0];
  for (let k = 0; k < 2000 && !raiser.complete; k++)
    await new Promise(setImmediate);
  const { at } = raiser.marks.find(({ place }) => place.within === 1000).place;
  spot = [at[0], at[2]];
  const first = await rail();
  let disposed = 0;
  first.traverse((o) =>
    o.geometry?.addEventListener("dispose", () => disposed++),
  );
  raiser.tend(spot[0] + 5000, spot[1]);
  assert.equal(first.children.length, 0);
  assert.ok(disposed > 0, "its shapes leave the graphics card");
  for (let k = 0; k < 50 && !first.children.length; k++) await rail();
  assert.ok(first.children.length, "it is built a second time");

  const paint = new Set();
  for (const group of raiser.groups)
    group.traverse((o) => o.isMesh && paint.add(o.material));
  let gone = 0;
  for (const m of paint) m.addEventListener("dispose", () => gone++);
  raiser.dispose();
  assert.equal(gone, paint.size, "materials go with the world");
});

test("large models reach the graphics card in small helpings", async () => {
  const { Dock } = await import(`${game}/landmarks/dock.ts`);
  const [columns, rows] = [new Set(), new Map()];
  let now = 0;
  const dock = new Dock({
    getRenderTarget: () => null,
    setRenderTarget: quiet,
    render: (scene) =>
      scene.traverse((o) => {
        for (const a of Object.values(o.geometry?.attributes ?? {})) {
          now += a.array.byteLength;
          columns.add(a);
          a.onUploadCallback();
        }
      }),
    initTexture: (t) => assert.equal(t.source.dataReady, false),
    copyTextureToTexture: (band, picture, _, { y }) => {
      const { width, height, data } = band.image;
      now += data.byteLength;
      assert.equal(data.byteLength, width * height * 4);
      const seen = rows.get(picture) ?? [];
      seen.push([y, y + height, picture.generateMipmaps]);
      rows.set(picture, seen);
    },
  });
  const { raiser } = hire(NearbyWorker);
  const scene = new THREE.Scene();
  const wanted = ["The Myriad", "Silicon Central Mall"];
  try {
    const eye = new THREE.Vector3();
    let held = 0;
    for (const start of wanted) {
      while (!raiser.groups.some((g) => g.name.startsWith(start)))
        await new Promise(setImmediate);
      const group = raiser.groups.find((g) => g.name.startsWith(start));
      while (!group.children.length) {
        const { x, z } = group.position;
        raiser.ask(x, z);
        if (!raiser.raise(x, z)) await new Promise(setImmediate);
      }
      scene.add(group);
      group.updateMatrixWorld(true);
      const meshes = [];
      group.traverse((o) => o.isMesh && meshes.push(o));
      const large = meshes.filter(({ geometry: { attributes } }) =>
        Object.values(attributes).some((a) => a.array.byteLength > 4e5),
      );
      let shown = false;
      eye.copy(group.position);
      const done = dock.add(group, eye, 1e-4).then(() => {
        shown = true;
      });
      for (const mesh of large) {
        const holder = mesh.parent.isLOD ? mesh.parent : mesh;
        assert.ok(dock.holds(holder) && !holder.visible);
        held++;
      }
      while (dock.busy) {
        now = 0;
        dock.send();
        assert.ok(now <= 2.2e6, `${now} bytes in one frame`);
      }
      await done;
      assert.ok(shown);
      for (const mesh of large) {
        const holder = mesh.parent.isLOD ? mesh.parent : mesh;
        assert.ok(!dock.holds(holder) && holder.visible);
        for (const a of Object.values(mesh.geometry.attributes)) {
          assert.ok(columns.has(a), "every number is sent");
          assert.equal(a.array.length, 0, "and leaves the page");
          assert.ok(a.count > 0);
        }
      }
    }
    assert.ok(held >= 3, `${held} large meshes`);
    assert.ok(rows.size >= 2, `${rows.size} large pictures`);
    for (const [{ image }, bands] of rows) {
      bands.forEach(([from, , smaller], i) => {
        assert.equal(from, i ? bands[i - 1][1] : 0);
        assert.equal(smaller, i === bands.length - 1);
      });
      assert.equal(bands.at(-1)[1], image.height);
      assert.equal(image.data, null);
    }
  } finally {
    dock.dispose();
    raiser.dispose();
  }
});
