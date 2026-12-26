// The page of Dubai Drive without a screen: its real methods, but workers that only
// note their orders and a graphics card that takes whatever it gets. And the real
// worker, which answers here and now. For dubai-drive-city.test.mjs.
import { file, game, map } from "./dubai-drive-tiles.mjs";

/** Sets things that a browser has for as long as something runs. */
export async function pretend(globals, run) {
  const before = Object.keys(globals).map((key) => [
    key,
    Object.getOwnPropertyDescriptor(globalThis, key),
  ]);
  const own = { configurable: true, writable: true };
  for (const [key, value] of Object.entries(globals))
    Object.defineProperty(globalThis, key, { value, ...own });
  try {
    return await run();
  } finally {
    for (const [key, old] of before)
      if (old) Object.defineProperty(globalThis, key, old);
      else delete globalThis[key];
  }
}

/** A page with the camera at a place, perhaps on its way to a `goal`. */
export async function pageAt(pose, goal = null) {
  const THREE = await import("three");
  const { World } = await import(`${game}/world.ts`);
  const { qualityOf } = await import(`${game}/quality.ts`);
  const props = await import(`${game}/props.ts`);
  const { outdoorGeometries } = await import(`${game}/outdoor.ts`);
  /** Makes whatever is asked for, once. */
  const any = (make) =>
    new Proxy({}, { get: (own, key) => (own[key] ??= make()) });
  const paint = () => new THREE.MeshBasicMaterial();
  const box = new THREE.BoxGeometry(1, 1, 1, 2, 2, 4);
  const orders = [];
  // The constructor wants a graphics card, so what it sets is set here.
  return Object.assign(Object.create(World.prototype), {
    ...{ THREE, orders, index: map, quality: qualityOf(0.7) },
    controls: { pose, goal },
    workers: [0, 1, 2, 3].map((worker) => ({
      postMessage: (order) => orders.push({ worker, ...order }),
    })),
    ...{ open: [0, 0, 0, 0], jobs: new Map(), jobId: 0, busy: 0, arrived: [] },
    ...{ blocks: new Map(), tiles: new Map(), firstLanes: new Map() },
    skyline: new Map(),
    ...{ blockKinds: new Map(), tileKeys: new Set(), streetKeys: new Set() },
    materials: any(paint),
    lampLight: any(paint),
    foliage: {
      ...{ far: box, farMaterial: paint(), shadowMaterial: paint() },
      ...{ edging: any(() => box), edgingMaterial: paint() },
      ...{ near: any(() => box), nearMaterial: paint(), weight: any(() => 1) },
    },
    props: { ...props.propGeometries(), ...outdoorGeometries() },
    ...{ lamps: props.lampGeometries(), mosque: props.mosqueGeometries() },
    ...{ pool: box, panel: box, boulder: box, rocks: any(() => box) },
    signs: { add() {}, remove() {} },
    nearTowers: { add() {}, remove() {}, plan() {}, work() {} },
    town: {
      ...{ plan: () => false, carries: () => false, work() {}, settle() {} },
      dock: { bring: async () => {}, has: () => true, forget() {} },
    },
    ...{ scene: new THREE.Scene(), seeds: [] },
    camera: new THREE.PerspectiveCamera(58, 16 / 9, 0.4, 1e5),
    ...{ view: new THREE.Frustum(), viewing: new THREE.Matrix4() },
    ...{ going: { x: 0, z: 0 }, speed: 0, reach_: 1, sincePlan: 0 },
    ...{ shadowsStale: [], night: 0, changes: 0, fitting: 9 },
    ...{ texture: () => null, settleLeaves() {} },
  });
}

/** What the map worker answers for a tile; its paintings stay blank. */
export async function answerFor(name) {
  const [i, j] = name.split("_").map(Number);
  const getImageData = (_x, _y, wide, high) => ({
    data: new Uint8ClampedArray(wide * high * 4),
  });
  const pen = new Proxy(
    { getImageData },
    { get: (own, key) => own[key] ?? (() => {}), set: () => true },
  );
  class Paper {
    getContext = () => pen;
  }
  const answers = [];
  const self = { postMessage: (answer) => answers.push(answer) };
  const browser = {
    ...{ self, OffscreenCanvas: Paper, ImageBitmap: class {} },
    createImageBitmap: async () => ({ close() {} }),
    fetch: async (address) => new Response(file(address.replace(/^map\//, ""))),
  };
  return pretend(browser, async () => {
    await import(`${game}/worker.ts`);
    const order = { id: 1, type: "tile", i, j, base: "map", size: 1024 };
    await self.onmessage({ data: order });
    const [{ error, result }] = answers;
    if (error) throw new Error(error);
    return result;
  });
}

/** All meshes in what a worker sent. */
export const meshesOf = (v) => {
  if (!v || typeof v !== "object" || ArrayBuffer.isView(v)) return [];
  if (v.position instanceof Float32Array && v.index) return [v];
  return Object.values(v).flatMap(meshesOf);
};
