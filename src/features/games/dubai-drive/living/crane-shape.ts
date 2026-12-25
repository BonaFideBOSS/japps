// Tower cranes and hoists as they stand on the sites of Dubai, in three shapes:
// with a level jib under a peak, with a level jib and a flat top, and with a jib
// that is raised and lowered, which most towers use because it needs no room over
// its neighbours. One shape serves all cranes; what a crane has not is left out by
// the graphics card, and lengths and heights stretch with the numbers of each.
//
// Sizes follow data sheets of cranes that are common here (Potain MC 310 and MDT
// 219, Jaso J 138, Raimondi LR 213, Alimak Scando 650): masts of 2 m, frames 10 m
// above the turntable, cages of 3.2 by 1.5 m.
import { SLING } from "./moves";
import { ALONE, Bars, Blocks, FOR, MAST } from "./parts";

/** Bays of the mast that are built bar by bar, around the height of the viewer. */
export const BAYS = 44;
const { level, flat, luffer, hoist, cranes } = FOR;
const LEVEL = level + flat;
/** Bars that belong to one kind of load only. */
const only = (kind: number, who = cranes) => who + 16 * kind;

/** Bars of a jib with a level or a raised position, bay by bay. */
function jib(b: Bars, far: boolean) {
  if (far) {
    b.add([0, 0.75, 0], [1, 0.6, 0], 1.45, "arm", "jib", level, "jib");
    b.add([0, 1, 0], [1, 0.6, 0], 1.8, "arm", "jib", flat, "jib");
    b.add([0.04, 0.72, 0], [1, 0.45, 0], 1.55, "arm", "jib", luffer, "jib");
    return;
  }
  const n = 24;
  // A ridge above two rails that the trolley runs on.
  for (const [who, root, tip] of [
    [level, 1.5, 1.05],
    [flat, 2.25, 1.15],
  ]) {
    const top = (u: number) => root + (tip - root) * u;
    b.add([0.5 / n, top(0), 0], [0.55, top(0.55), 0], 0.17, "arm", "jib", who);
    b.add([0.55, top(0.55), 0], [1, top(1), 0], 0.13, "arm", "jib", who);
    for (let j = 0; j < n; j++) {
      const [u, m, v] = [j / n, (j + 0.5) / n, (j + 1) / n];
      for (const z of [-0.64, 0.64]) {
        b.add([u, 0, z], [m, top(m), 0], 0.085, "arm", "jib", who);
        b.add([m, top(m), 0], [v, 0, z], 0.085, "arm", "jib", who);
      }
    }
  }
  for (const z of [-0.64, 0.64])
    b.add([0, 0, z], [1, 0, z], 0.16, "arm", "jib", LEVEL);
  for (let j = 0; j <= n; j++) {
    b.add([j / n, 0, -0.64], [j / n, 0, 0.64], 0.08, "arm", "jib", LEVEL);
    const s = j % 2 ? 0.64 : -0.64;
    if (j < n)
      b.add([j / n, 0, s], [(j + 1) / n, 0, -s], 0.07, "arm", "jib", LEVEL);
  }
  // Four posts that meet at the foot and draw together towards the head.
  const k = 22;
  const high = (u: number) =>
    u < 0.1 ? 0.2 + 12.5 * u : 1.45 - Math.max(u - 0.72, 0) * 2.6;
  for (let j = 0; j < k; j++) {
    const [u, v] = [j / k, (j + 1) / k];
    for (const z of [-0.72, 0.72]) {
      b.add([u, 0, z], [v, 0, z], 0.16, "arm", "jib", luffer);
      b.add([u, high(u), z], [v, high(v), z], 0.15, "arm", "jib", luffer);
      const [p, q] = j % 2 ? [0, high(v)] : [high(u), 0];
      b.add([u, p, z], [v, q, z], 0.075, "arm", "jib", luffer);
      b.add([v, 0, z], [v, high(v), z], 0.07, "arm", "jib", luffer);
    }
    const s = j % 2 ? 0.72 : -0.72;
    b.add([u, high(u), s], [v, high(v), -s], 0.07, "arm", "jib", luffer);
    b.add([u, 0, -s], [v, 0, s], 0.07, "arm", "jib", luffer);
  }
}

/** Everything above the turntable but the jib. */
function crown(b: Bars, far: boolean) {
  // The peak of a level crane, its stays and the rails of its rear arm.
  const peak = [-0.2, 8.6] as const;
  if (far) {
    b.add([0, 1, 0], [...peak, 0], 1.1, "head", "top", level, "jib");
    b.add([-1, 0.4, 0], [-14, 0.4, 0], 0.55, "head", "top", LEVEL);
  } else {
    const leg = (x: number, z: number, t: number) =>
      [
        x + (peak[0] - x) * t,
        1 + (peak[1] - 1) * t,
        z * (1 - t * 0.86),
      ] as const;
    const foot = [
      [0.9, 0.9],
      [0.9, -0.9],
      [-0.9, -0.9],
      [-0.9, 0.9],
    ];
    foot.forEach(([x, z], i) => {
      const [u, w] = foot[(i + 1) % 4];
      b.add(leg(x, z, 0), leg(x, z, 1), 0.18, "head", "top", level);
      for (const [t, up] of [
        [0, 0.36],
        [0.36, 0.68],
        [0.68, 1],
      ]) {
        b.add(leg(x, z, up), leg(u, w, up), 0.08, "head", "top", level);
        b.add(leg(x, z, t), leg(u, w, up), 0.09, "head", "top", level);
      }
    });
    for (const z of [-0.72, 0.72]) {
      for (const y of [0.85, 1.4])
        b.add([-2.2, y, z], [-14.2, y, z], 0.05, "head", "top", LEVEL);
      for (let x = -2.2; x > -14.5; x -= 2.4)
        b.add([x, 0.2, z], [x, 1.4, z], 0.05, "head", "top", LEVEL);
      b.add([-0.9, 2.2, z * 0.5], [-11, 0.4, z], 0.14, "head", "top", flat);
    }
  }
  const stay = far ? 0.12 : 0.09;
  for (const z of far ? [0] : [-0.14, 0.14]) {
    b.add([...peak, z], [0.4, 1.36, z], stay, "rope", ["top", "jib"], level);
    b.add([...peak, z], [0.8, 1.18, z], stay, "rope", ["top", "jib"], level);
  }
  for (const z of [-0.55, 0.55])
    b.add([...peak, 0], [-12.6, 0.45, z], stay, "rope", "top", level);

  // The frame of a luffing crane, the ropes that raise its jib and the block
  // between them.
  const [ax, ay] = [-3.3, 10.6];
  for (const s of [-1, 1]) {
    b.add([0.2, 1, s * 0.85], [ax, ay, s * 0.45], 0.3, "head", "top", luffer);
    b.add([-4.5, 1, s * 0.85], [ax, ay, s * 0.45], 0.22, "head", "top", luffer);
    if (far) continue;
    for (const t of [0.3, 0.55, 0.78]) {
      const [y, z] = [1 + (ay - 1) * t, s * (0.85 - 0.4 * t)];
      const [p, q] = [0.2 + (ax - 0.2) * t, -4.5 + (ax + 4.5) * t];
      b.add([p, y, z], [q, y, z], 0.1, "head", "top", luffer);
      b.add([p, y, -z], [p, y, z], 0.1, "head", "top", luffer);
      b.add([q, y, -z], [q, y, z], 0.08, "head", "top", luffer);
      const u = t + 0.24;
      const w = -4.5 + (ax + 4.5) * u;
      b.add([p, y, z], [w, 1 + (ay - 1) * u, z], 0.08, "head", "top", luffer);
    }
    // Rails round the machines and round the place at the top.
    for (const y of [1.55, 2.1])
      b.add(
        [-1.5, y, s * 1.15],
        [-7.6, y, s * 1.15],
        0.05,
        "head",
        "top",
        luffer,
      );
    for (const x of [-1.5, -3.5, -5.5, -7.6])
      b.add([x, 1, s * 1.15], [x, 2.1, s * 1.15], 0.05, "head", "top", luffer);
    b.add(
      [-2.4, ay + 1, s * 0.8],
      [-4.3, ay + 1, s * 0.8],
      0.05,
      "head",
      "top",
      luffer,
    );
    for (const x of [-2.4, -4.3])
      b.add(
        [x, ay, s * 0.8],
        [x, ay + 1, s * 0.8],
        0.05,
        "head",
        "top",
        luffer,
      );
  }
  for (const z of far ? [0] : [-0.32, 0, 0.32])
    b.add(
      [ax, ay - 0.1, z],
      [0, 0, z],
      far ? 0.16 : 0.06,
      "rope",
      ["top", "block"],
      luffer,
    );
  for (const z of far ? [0] : [-0.3, 0.3])
    b.add(
      [0, 0, z],
      [0.965, 0.8, z],
      far ? 0.11 : 0.06,
      "rope",
      ["block", "jib"],
      luffer,
    );
  if (!far)
    b.add(
      [ax, ay + 0.2, 0.1],
      [0, 0.6, 0.1],
      0.035,
      "rope",
      ["top", "head"],
      luffer,
    );
}

/** Ropes, and the slings of each kind of load. */
function ropes(b: Bars, far: boolean) {
  if (far) {
    b.add([0, -0.3, 0], [0, 0.3, 0], 0.1, "rope", ["trolley", "hook"], LEVEL);
    b.add([0, -0.4, 0], [0, 0.3, 0], 0.1, "rope", ["head", "hook"], luffer);
    return;
  }
  for (const x of [-0.4, 0.4])
    for (const z of [-0.1, 0.1]) {
      b.add(
        [x * 1.4, -0.3, z],
        [x, 0.2, z],
        0.032,
        "rope",
        ["trolley", "hook"],
        LEVEL,
      );
      b.add(
        [x * 0.8, -0.4, z],
        [x, 0.2, z],
        0.032,
        "rope",
        ["head", "hook"],
        luffer,
      );
    }
  // Empty slings hang down; under a load they spread to its ends.
  for (const x of [-0.12, 0.12])
    b.add([0, -0.7, 0], [x, -3.9, x], 0.035, "rope", "hook", cranes);
  for (const x of [-2.6, 2.6])
    b.add([0, SLING - 0.7, 0], [x, 0.25, 0], 0.04, "rope", "load", only(1));
  for (const x of [-0.72, 0.72])
    for (const z of [-0.72, 0.72])
      b.add([0, SLING - 0.7, 0], [x, 0.85, z], 0.035, "rope", "load", only(2));
  for (const x of [-1.05, 1.05])
    for (const z of [-0.5, 0.5])
      b.add([0, SLING - 0.7, 0], [x, 0.5, z], 0.035, "rope", "load", only(3));
}

/** Masts: a lattice around the viewer's height and painted ones beyond it. */
function masts(b: Bars, far: boolean) {
  const everyone = cranes + hoist;
  const [foot, from, to, top] = [MAST.foot, MAST.from, MAST.to, MAST.top].map(
    (y) => [0, y, 0] as const,
  );
  if (far) {
    b.add(foot, top, 1.16, "mast", "mast", everyone, "mast");
    return;
  }
  b.add(foot, from, 1.16, "mast", "mast", everyone, "mast");
  b.add(to, top, 1.16, "mast", "mast", everyone, "mast");
  const corners = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ];
  for (let j = 0; j < BAYS; j++)
    corners.forEach(([x, z], i) => {
      const [u, w] = corners[(i + 1) % 4];
      b.add([x, j, z], [x, j + 1, z], 0.1, "mast", "mast", everyone);
      b.add([x, j, z], [u, j, w], 0.045, "mast", "mast", everyone);
      const [p, q] = (i + j) % 2 ? [j, j + 1] : [j + 1, j];
      b.add([x, p, z], [u, q, w], 0.055, "mast", "mast", everyone);
    });
}

/** What is left of the solid pieces of a machine a kilometre away. */
function blobs(b: Bars) {
  const alone = (who: number) => who + 16 * ALONE;
  b.add([0, -1.9, 0], [0, 1.1, 0], 2.1, "head", "top", alone(cranes));
  b.add([-13, -2, 0], [-13, 0.9, 0], 2, "concrete", "top", alone(LEVEL));
  b.add([-7.6, -0.8, 0], [-7.6, 2, 0], 2.3, "concrete", "top", alone(luffer));
  b.add([-1, 1, 0], [-8, 1, 0], 0.9, "head", "top", alone(luffer));
  b.add([1.2, 0.2, 1.8], [1.2, 2, 1.8], 1.6, "cab", "top", alone(luffer));
  b.add([1.4, -2.1, 1.6], [1.4, -0.2, 1.6], 1.5, "cab", "top", alone(LEVEL));
  b.add([0, -0.6, 0], [0, 0.4, 0], 0.8, "hook", "hook", alone(cranes));
  for (const [part, s] of [
    ["cage", 1],
    ["twin", -1],
  ] as const)
    b.add(
      [0.2, 0, s * 2.1],
      [0.2, 2.6, s * 2.1],
      2.4,
      "head",
      part,
      alone(hoist),
    );
}

/** All bars of a machine, in full for near ones or as few as tell it from afar. */
export function machineBars(far: boolean) {
  const b = new Bars();
  masts(b, far);
  jib(b, far);
  crown(b, far);
  ropes(b, far);
  if (far) blobs(b);
  return b;
}

/** What is solid: turntables, cabs, weights, hooks, loads and cages. */
export function machineBlocks() {
  const b = new Blocks();
  b.box([0, -1.4, 0], [2.35, 1.2, 2.35], "mast", "top", cranes);
  b.drum([0, -0.8, 0], 1.25, 0.42, "dark", "top", cranes);
  b.box([0, 0.3, 0], [2.1, 1.4, 2], "head", "top", cranes);

  // Level cranes: rear arm, winch, weights, cab under the root of the jib.
  b.box([-7.6, 0.12, 0], [13.6, 0.16, 1.35], "dark", "top", LEVEL);
  for (const z of [-0.68, 0.68])
    b.box([-7.6, 0.1, z], [13.6, 0.36, 0.13], "head", "top", LEVEL);
  for (let i = 0; i < 4; i++)
    b.box(
      [-12.2 - i * 0.56, -0.62, 0],
      [0.48, 2.9, 1.22],
      "concrete",
      "top",
      LEVEL,
    );
  b.box([-9.3, 0.95, 0], [2.3, 1.3, 1.05], "head", "top", LEVEL);
  b.box([-3.5, 1.15, 0], [1.4, 1.8, 0.95], "cab", "top", LEVEL);
  b.box([1.4, -1.15, 1.62], [1.7, 2.1, 1.15], "cab", "top", LEVEL);
  b.box([2.27, -1, 1.62], [0.06, 1.5, 1], "glass", "top", LEVEL);
  b.box([1.6, -0.85, 2.21], [1.1, 1, 0.05], "glass", "top", LEVEL);
  b.box([0, -0.12, 0], [1.7, 0.2, 1.62], "head", "trolley", LEVEL);
  b.box([0, -0.34, 0], [1, 0.3, 0.4], "dark", "trolley", LEVEL);

  b.box([0, 1.65, 0], [1.9, 1.3, 1.5], "head", "top", flat);

  // Luffing cranes: machines and weights on a short deck behind the mast.
  b.box([-3.5, 1, 0], [9.4, 0.34, 2.2], "head", "top", luffer);
  for (let i = 0; i < 4; i++)
    b.box(
      [-6.75 - i * 0.55, 0.6, 0],
      [0.47, 2.9, 2.45],
      "concrete",
      "top",
      luffer,
    );
  b.box([-2.6, 1.8, 0], [1.9, 1.35, 1.5], "head", "top", luffer);
  b.box([-5.1, 2, 0], [1.3, 1.7, 1.7], "cab", "top", luffer);
  b.box([1.15, 0.95, 1.9], [2, 2.15, 1.25], "cab", "top", luffer);
  b.box([2.17, 1.1, 1.9], [0.06, 1.55, 1.1], "glass", "top", luffer);
  b.box([1.3, 1.25, 2.54], [1.3, 1.05, 0.05], "glass", "top", luffer);
  b.box([-3.35, 10.55, 0], [2.1, 0.12, 1.65], "head", "top", luffer);
  b.box([-3.3, 10.85, 0], [0.7, 0.6, 1.05], "dark", "top", luffer);
  b.box([0, 0, 0], [0.8, 0.46, 0.95], "head", "block", luffer);
  b.box([0.05, -0.05, 0], [0.9, 0.95, 0.85], "arm", "head", luffer);

  // Hook block: two cheeks round its wheels, and the hook.
  for (const z of [-0.2, 0.2])
    b.box([0, 0, z], [1.05, 0.62, 0.07], "hook", "hook", cranes);
  b.box([0, 0.02, 0], [0.9, 0.42, 0.3], "dark", "hook", cranes);
  b.box([0, -0.5, 0], [0.24, 0.46, 0.2], "hook", "hook", cranes);

  // Loads: bars in a bundle, a skip of concrete, panels and beams for a floor.
  const load = (kind: number) => ({ kind });
  b.box([0, 0, 0], [11.6, 0.3, 0.52], "steel", "load", cranes, load(1));
  b.box([0.2, 0.2, 0.05], [11.2, 0.2, 0.36], "steel", "load", cranes, load(1));
  b.box([0, 0.2, 0], [1.5, 1.3, 1.5], "skip", "load", cranes, {
    kind: 2,
    thin: 0.42,
  });
  b.box([0, 0.86, 0], [1.62, 0.1, 1.62], "skip", "load", cranes, load(2));
  b.box([0, -0.62, 0], [1.2, 0.08, 1.2], "dark", "load", cranes, load(2));
  for (const y of [-0.12, 0.12, 0.36])
    b.box([0, y, 0], [2.5, 0.17, 1.22], "board", "load", cranes, load(3));
  for (const x of [-0.85, 0.85])
    b.box([x, -0.26, 0], [0.12, 0.12, 1.3], "steel", "load", cranes, load(3));

  // Two cages, one on either side of the mast, with their motors on top.
  for (const [part, s] of [
    ["cage", 1],
    ["twin", -1],
  ] as const) {
    b.box([0.2, 1.3, s * 2.1], [1.5, 2.45, 3.1], "head", part, hoist);
    b.box([0.2, 2.8, s * 1.5], [1, 0.6, 1.3], "dark", part, hoist);
  }
  return b;
}
