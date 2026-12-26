// Builds every part of the street kit once: light enough, whole, nothing in one
// plane with something else, and able to leave the worker like all models.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { game, leave } from "../scripts/dubai-map/workbench.mjs";

after(leave);

const THREE = await import("three");
const kit = await import(`${game}/landmarks/street-kit.ts`);
const signs = await import(`${game}/landmarks/street-signs.ts`);
const fronts = await import(`${game}/landmarks/shop-front.ts`);
const green = await import(`${game}/landmarks/street-green.ts`);
const { pack } = await import(`${game}/landmarks/pack.ts`);
const { commonSkins } = await import(`${game}/landmarks/stock.ts`);
const { stage } = await import(`${game}/layers.ts`);
const { standIns } = await import(`${game}/foliage.ts`);

const skins = { ...commonSkins(), ...standIns(1) };
const names = new Map(Object.entries(skins).map(([name, m]) => [m, name]));
const O = [0, 0, 0];
const kinds = (list, limit, make) =>
  Object.fromEntries(list.map((kind) => [kind, [limit, make(kind)]]));

/** Every part with the most triangles it may have, by day and near. */
const PARTS = {
  chair: kinds(
    [
      "cane",
      "shell",
      "metal",
      "wood",
      "bentwood",
      "tub",
      "bar",
      "cube",
      "beanbag",
    ],
    112,
    (kind) => (m) => kit.chair(m, O, 0, { kind, pad: "#d8cfc0" }),
  ),
  table: {
    square: [50, (m) => kit.table(m, O)],
    round: [65, (m) => kit.table(m, O, 0, { shape: "round", foot: "tulip" })],
    long: [70, (m) => kit.table(m, O, 0, { shape: "long", foot: "legs" })],
    laid: [130, (m) => kit.table(m, O, 0, { cloth: "#ffffff", laid: 3 })],
    picnic: [130, (m) => kit.picnicTable(m, O)],
  },
  lounge: {
    sofa: [180, (m) => kit.sofa(m, O)],
    armchair: [130, (m) => kit.sofa(m, O, 0, { long: 0.95, pillows: [] })],
    sunbed: [130, (m) => kit.sunbed(m, O)],
  },
  parasol: {
    middle: [170, (m) => kit.parasol(m, O)],
    arm: [230, (m) => kit.parasol(m, O, 0, { stand: "arm", foot: "cross" })],
    round: [170, (m) => kit.parasol(m, O, 0, { shape: "round", tilt: 0.3 })],
    pagoda: [190, (m) => kit.parasol(m, O, 0, { shape: "pagoda" })],
    closed: [170, (m) => kit.parasol(m, O, 0, { closed: true })],
    named: [
      170,
      (m) => signs.namedParasol(m, O, 0, { color: "#c8102e" }, "قهوة"),
    ],
    heater: [170, (m) => kit.heater(m, O)],
    desk: [70, (m) => kit.desk(m, O, 0, { lit: "#ffd9a0" })],
  },
  fence: kinds(
    ["glass", "mesh", "cloth", "slats", "rope", "rail", "cross"],
    390,
    (kind) => (m) =>
      kit.fence(
        m,
        [
          [0, 0],
          [3, 0],
          [3, 2],
        ],
        0,
        { kind },
      ),
  ),
  bench: {
    slats: [90, (m) => kit.bench(m, O, 0, { back: true })],
    stone: [40, (m) => kit.bench(m, O, 0, { kind: "stone", glow: "#ffd9a0" })],
    plinth: [40, (m) => kit.bench(m, O, 0, { kind: "plinth" })],
    ledge: [50, (m) => kit.bench(m, O, 0, { kind: "ledge" })],
    ring: [260, (m) => kit.ringBench(m, O, 0.9)],
  },
  bin: kinds(
    ["slats", "box", "round", "wheels"],
    190,
    (kind) => (m) => kit.bin(m, O, 0, { kind }),
  ),
  bollard: kinds(
    ["steel", "stone", "iron", "lamp", "ball", "marker"],
    130,
    (kind) => (m) => kit.bollard(m, O, { kind, ring: "#ffffff" }),
  ),
  street: {
    bikes: [300, (m) => kit.bikeRack(m, O)],
    scooters: [120, (m) => kit.scooterDock(m, O)],
    hydrant: [150, (m) => kit.hydrant(m, O)],
    cabinet: [80, (m) => kit.cabinet(m, O)],
    vent: [50, (m) => kit.vent(m, O)],
    cameras: [190, (m) => kit.cameraPost(m, O)],
    cone: [70, (m) => kit.cone(m, O)],
    hoarding: [
      180,
      (m) =>
        kit.hoarding(
          m,
          [
            [0, 0],
            [7.3, 0],
          ],
          0,
          { lamps: true },
        ),
    ],
  },
  barrier: kinds(
    ["concrete", "plastic", "hurdle"],
    160,
    (kind) => (m) =>
      kit.barrier(
        m,
        [
          [0, 0],
          [3, 0],
        ],
        0,
        { kind },
      ),
  ),
  lamp: kinds(
    [
      "disc",
      "walk",
      "iron",
      "bell",
      "souk",
      "lake",
      "cube",
      "needle",
      "column",
      "crown",
      "dome",
      "wings",
      "street",
      "stem",
      "globes",
      "low",
    ],
    600,
    (kind) => (m) => kit.lampPost(m, O, 0, kind),
  ),
  wallLamp: kinds(
    ["box", "arm", "lantern", "ship", "disc"],
    180,
    (kind) => (m) => kit.wallLamp(m, [0, 2.2, 0], 0, { kind }),
  ),
  light: {
    uplight: [30, (m) => kit.uplight(m, O)],
    trunk: [80, (m) => kit.trunkLight(m, O)],
    bulbs: [
      480,
      (m) =>
        kit.bulbs(m, [
          [0, 3, 0],
          [6, 3, 0],
        ]),
    ],
    edge: [
      20,
      (m) =>
        kit.litEdge(m, [
          [0, 0.4, 0],
          [3, 0.4, 0],
        ]),
    ],
  },
  kiosk: {
    closed: [800, (m) => kit.kiosk(m, O)],
    stall: [330, (m) => kit.stall(m, O)],
    cart: [420, (m) => kit.cart(m, O)],
  },
  letters: {
    front: [20, (m) => signs.letters(m, "CAFÉ", O, 0, { light: "front" })],
    halo: [
      20,
      (m) =>
        signs.letters(m, "مقهى", O, 0, {
          light: "back",
          metal: true,
          off: 0.05,
        }),
    ],
    neon: [20, (m) => signs.letters(m, "hello", O, 0, { light: "neon" })],
    bulbs: [20, (m) => signs.letters(m, "SHOW", O, 0, { light: "bulbs" })],
    board: [
      60,
      (m) =>
        signs.board(m, [0, 3, 0], 0, {
          w: 3,
          h: 0.7,
          rows: [
            { words: "PHARMACY", high: 0.3 },
            { words: "صيدلية", high: 0.3 },
          ],
        }),
    ],
    blade: [
      80,
      (m) =>
        signs.blade(m, [0, 3, 0], 0, {
          w: 0.6,
          h: 0.6,
          rows: [{ words: "TEA", high: 0.2 }],
        }),
    ],
    round: [100, (m) => signs.roundSign(m, [0, 3, 0], 0, { words: "Allo" })],
    standing: [6000, (m) => signs.standingLetters(m, "DUBAI", O)],
  },
  plate: {
    ...kinds(
      Object.keys(signs.NOTICES),
      70,
      (which) => (m) => signs.notice(m, which, [0, 1.6, 0], 0),
    ),
    number: [40, (m) => signs.houseNumber(m, "148", [0, 2, 0], 0)],
    bay: [30, (m) => signs.bayNumber(m, "B 27", O, 0)],
  },
  stand: {
    menu: [70, (m) => signs.menuStand(m, O)],
    bins: [100, (m) => signs.binGroup(m, O, 0, { name: "RECYCLING" })],
    aBoard: [80, (m) => signs.aBoard(m, O)],
    poster: [40, (m) => signs.poster(m, [0, 1.5, 0])],
    screen: [60, (m) => signs.screen(m, O)],
    totem: [70, (m) => signs.totem(m, O, 0, { rows: [{ words: "THE WALK" }] })],
    flag: [120, (m) => signs.featherFlag(m, O, 0, { words: "OPEN" })],
  },
  traffic: kinds(
    [
      40,
      100,
      "stop",
      "yield",
      "no-entry",
      "no-parking",
      "no-stopping",
      "no-walkers",
      "crossing",
      "hump",
      "keep-right",
      "walk-cycle",
      "parking",
      "disabled",
      "one-way",
    ],
    90,
    (which) => (m) => signs.trafficSign(m, which, O, 0),
  ),
  front: {
    ...kinds(
      Object.keys(fronts.ROOMS),
      300 * 3,
      (trade) => (m) =>
        fronts.shopFront(m, O, 0, 4.8, {
          trade,
          board: { rows: [{ words: "SHOP", high: 0.3 }] },
        }),
    ),
    arched: [900, (m) => fronts.shopFront(m, O, 0, 4.8, { arch: "round" })],
    shut: [600, (m) => fronts.shopFront(m, O, 0, 4.8, { shut: 1 })],
    canopy: [120, (m) => fronts.canopy(m, [0, 3, 0], 0, { rods: true })],
    awning: [
      200,
      (m) =>
        fronts.awning(m, [0, 3, 0], 0, { stripe: "#ffffff", words: "TEA" }),
    ],
    shutter: [60, (m) => fronts.shutter(m, O)],
  },
  pot: kinds(
    [
      "ball",
      "cone",
      "bush",
      "grass",
      "flax",
      "snake",
      "agave",
      "areca",
      "paradise",
      "flowers",
      "bougainvillea",
      "trailing",
      "lollipop",
      "cypress",
      "cactus",
      "succulent",
    ],
    420,
    (plant) => (m) => green.potted(m, O, { plant }),
  ),
  green: {
    planter: [
      750,
      (m) => green.planter(m, O, 0, { plants: ["bush", "grass"] }),
    ],
    hedged: [500, (m) => green.planter(m, O, 0, { hedge: 0.5, legs: 0.15 })],
    ball: [310, (m) => green.ball(m, O)],
    block: [420, (m) => green.clipped(m, O, 0, { long: 2 })],
    hedge: [
      1500,
      (m) =>
        green.hedge(m, [
          [0, 0],
          [4, 0],
        ]),
    ],
    bed: [
      2600,
      (m) =>
        green.flowerBed(m, [
          [0, 0],
          [3, 0],
          [3, 2],
          [0, 2],
        ]),
    ],
    climber: [900, (m) => green.climber(m, O, 0, { petals: ["magenta"] })],
    vine: [
      900,
      (m) =>
        green.vine(m, [
          [0, 2.4, 0],
          [3, 2.4, 0],
        ]),
    ],
    olive: [1600, (m) => green.tree(m, O, "olive", { lit: "#ffd9a0" })],
    frangipani: [2400, (m) => green.tree(m, O, "frangipani")],
    cloud: [1300, (m) => green.tree(m, O, "cloud")],
    round: [700, (m) => green.tree(m, O, "round")],
    date: [1700, (m) => green.palm(m, O)],
    young: [2400, (m) => green.palm(m, O, "date", { high: 3 })],
    washingtonia: [1300, (m) => green.palm(m, O, "washingtonia")],
    royal: [1900, (m) => green.palm(m, O, "royal")],
  },
};

const build = (make, early = false) => {
  stage.early = early;
  try {
    const m = new kit.Street();
    make(m);
    const group = m.build();
    group.updateMatrixWorld(true);
    return group;
  } finally {
    stage.early = false;
  }
};
const meshes = (group) => {
  const list = [];
  group.traverse((o) => o.isMesh && list.push(o));
  return list;
};
const heavy = ({ geometry: g, count = 1 }) =>
  ((g.index?.count ?? g.attributes.position.count) / 3) * count;

/** Triangles that hide what lies less than so many metres below them. */
function clashes(group, gap) {
  const planes = [];
  for (const mesh of meshes(group)) {
    if (names.get(mesh.material) !== "coat") continue;
    const { position } = mesh.geometry.attributes;
    const index = mesh.geometry.index.array;
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) =>
        new THREE.Vector3()
          .fromBufferAttribute(position, index[i + k])
          .applyMatrix4(mesh.matrixWorld),
      );
      const n = b.clone().sub(a).cross(c.clone().sub(a));
      if (n.length() < 2e-5) continue;
      n.normalize();
      planes.push({ n, d: n.dot(a), p: [a, b, c] });
    }
  }
  const found = [];
  planes.forEach((one, i) => {
    const u = new THREE.Vector3(one.n.y, one.n.z, one.n.x)
      .cross(one.n)
      .normalize();
    const v = one.n.clone().cross(u);
    const flat = (t) => t.p.map((q) => [q.dot(u), q.dot(v)]);
    for (const other of planes.slice(i + 1)) {
      const apart = Math.abs(one.d - other.d);
      if (apart > gap || one.n.dot(other.n) < 0.9998) continue;
      const area = shared(flat(one), flat(other));
      const round = (q) => q.toArray().map((c) => +c.toFixed(3));
      if (area > 5e-4)
        found.push([
          round(one.p[0]),
          apart,
          area,
          round(one.n),
          round(other.p[0]),
        ]);
    }
  });
  return found;
}
/** Area that two triangles have in common. */
function shared(a, b) {
  const side = ([px, py], [qx, qy], [x, y]) =>
    (qx - px) * (y - py) - (qy - py) * (x - px);
  const way = Math.sign(side(...b)) || 1;
  let left = a;
  for (let i = 0; i < 3; i++) {
    const [p, q] = [b[i], b[(i + 1) % 3]];
    const next = [];
    left.forEach((s, k) => {
      const t = left[(k + 1) % left.length];
      const [ds, dt] = [side(p, q, s) * way, side(p, q, t) * way];
      if (ds >= 0) next.push(s);
      if (ds * dt < 0)
        next.push([0, 1].map((c) => s[c] + ((t[c] - s[c]) * ds) / (ds - dt)));
    });
    left = next;
  }
  const sum = left.reduce((s, [x, y], i) => {
    const [z, w] = left[(i + 1) % left.length];
    return s + x * w - z * y;
  }, 0);
  return Math.abs(sum) / 2;
}

const read = async ({ image: { width, height } }) => ({
  width,
  height,
  pixels: new Uint8Array(width * height * 4),
});

for (const [group, parts] of Object.entries(PARTS))
  test(`street kit: ${group}`, async (t) => {
    const weights = [];
    for (const [name, [limit, make]] of Object.entries(parts)) {
      const part = build(make);
      const list = meshes(part);
      assert.ok(list.length, `${name} is empty`);
      const solid = list.filter((o) => names.get(o.material) === "coat");
      const [all, own] = [list, solid].map((l) =>
        l.reduce((sum, o) => sum + heavy(o), 0),
      );
      weights.push(`${name} ${own}+${all - own}`);
      assert.ok(all <= limit, `${name} has ${all} triangles, not ${limit}`);
      for (const { geometry } of list)
        for (const [key, a] of Object.entries(geometry.attributes))
          assert.ok(a.array.every(Number.isFinite), `${name} ${key}`);
      const { min, max } = new THREE.Box3().setFromObject(part);
      assert.ok(
        min.y > -2.5 && max.y < 16,
        `${name} reaches ${min.y} ${max.y}`,
      );
      assert.ok(
        max.x - min.x < 30 && max.z - min.z < 30,
        `${name} is too wide`,
      );
      assert.deepEqual(
        clashes(part, 0.0115),
        [],
        `${name} has faces in one plane`,
      );
      for (const step of ["early", "late"]) {
        const { parcel } = await pack(
          build(make, step === "early"),
          step,
          names,
          read,
        );
        assert.ok(
          parcel.paints.length <= 8,
          `${name} needs too many materials`,
        );
      }
    }
    t.diagnostic(weights.join(", "));
  });

test("a whole street of parts stays a few drawings", () => {
  const m = new kit.Street();
  const all = Object.values(PARTS).flatMap((parts) => Object.values(parts));
  for (const [i, [, make]] of all.entries())
    m.at(i * 3, 0, 0, 0, () => make(m));
  // Solid things, their fine parts, shades, light, words, halos, rooms, leaves.
  assert.ok(new Set(meshes(m.build()).map((o) => o.material)).size < 16);
});

test("terraces fill their outline and leave room to walk", () => {
  const ring = [
    [0, 0],
    [14, 0],
    [14, 6],
    [6, 9],
    [0, 9],
  ];
  const sets = [
    { chair: { kind: "cane" }, table: { shape: "round" }, seats: 4, share: 2 },
    { chair: { kind: "tub" }, table: {}, seats: 2 },
  ];
  const looks = [1, 2, 3].map((seed) => {
    const m = new kit.Street();
    const seats = kit.terrace(m, ring, { seed, sets, parasol: { wide: 3 } });
    assert.ok(seats.length >= 5, `only ${seats.length} tables`);
    const corners = ({ at: [x, z], turn, w, d }) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, b]) => {
        const [u, v] = [(a * w) / 2, (b * d) / 2];
        const [c, s] = [Math.cos(turn), Math.sin(turn)];
        return [x + u * c + v * s, z - u * s + v * c];
      });
    const boxes = seats.map(corners);
    for (const [i, box] of boxes.entries()) {
      for (const p of box)
        assert.ok(kit.within(p, ring), `table ${i} is outside`);
      for (const [k, other] of boxes.entries())
        if (k > i) {
          const area = [
            [0, 1, 2],
            [0, 2, 3],
          ].reduce(
            (sum, a) =>
              sum +
              [
                [0, 1, 2],
                [0, 2, 3],
              ].reduce(
                (s, b) =>
                  s +
                  shared(
                    a.map((q) => box[q]),
                    b.map((q) => other[q]),
                  ),
                0,
              ),
            0,
          );
          assert.ok(area < 1e-4, `tables ${i} and ${k} overlap`);
        }
    }
    return JSON.stringify(seats);
  });
  assert.equal(new Set(looks).size, 3, "every seed is another terrace");
});
