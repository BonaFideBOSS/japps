// Ground, colours and small helpers for the older half of Dubai International
// Academic City. Everything is given in metres east and south of the middle of
// that half, which is where its group stands.
import * as THREE from "three";
import {
  type Finish,
  facade,
  leaf,
  louvres,
  Model,
  metal,
  paint,
  paved,
  stone,
  type Vec,
} from "./coat";
import { mergeGeometries, type Point } from "./kit";

/** Decimetres of terrain above the middle of the site, nodes 50 m apart. */
interface Relief {
  x: number;
  z: number;
  rows: number[][];
}
// biome-ignore format: a table of heights
const WEST: Relief = { x: 100, z: -1640, rows: [
  [-2,3,6,6,7,6,6,6,7,9,13,17],
  [-2,2,4,5,7,7,7,8,10,13,17,22],
  [-1,2,4,6,9,10,9,10,13,15,19,25],
  [-1,2,5,7,9,10,10,12,14,17,21,27],
  [-3,3,6,6,8,9,11,14,16,19,23,29],
  [-6,4,7,6,7,9,11,15,18,21,25,30],
  [-9,1,6,7,8,10,12,16,20,24,26,33],
  [-9,-2,4,9,11,12,14,18,22,26,28,34],
  [-8,-2,3,9,14,16,17,20,24,26,29,33],
  [-7,-3,2,6,11,15,17,20,23,27,30,33],
  [-7,-2,2,5,9,13,16,20,24,28,31,35],
  [-9,-2,3,5,9,13,17,21,26,30,34,39],
] };
// biome-ignore format: a table of heights
const EAST: Relief = { x: 1050, z: -1440, rows: [
  [53,49,47,47,48,52,55,59,63],
  [49,48,48,49,52,55,58,63,69],
  [48,48,49,51,54,58,62,68,74],
  [50,50,51,53,56,60,65,71,78],
  [50,51,52,52,53,60,67,75,84],
  [52,51,51,54,56,63,73,81,90],
  [54,51,50,60,67,72,80,88,95],
  [57,54,54,63,73,80,86,92,98],
  [61,61,64,71,78,84,89,94,99],
  [64,67,73,78,83,87,91,96,100],
] };

// biome-ignore format: a table of heights
const SOUTH: Relief = { x: 550, z: 410, rows: [
  [93,110,126,143,163,181,198,217,236],
  [101,120,139,157,176,192,209,231,251],
  [115,131,150,171,191,208,225,243,260],
  [137,150,168,189,207,225,240,251,266],
  [161,174,193,214,231,247,263,271,282],
  [181,194,208,227,247,267,286,295,303],
  [204,219,230,242,256,274,294,306,316],
  [223,240,259,272,278,285,299,313,326],
  [244,254,274,293,304,310,316,326,334],
] };

// biome-ignore format: a table of heights
const OUTSOURCE: Relief = { x: 1500, z: -1590, rows: [
  [62,69,71,72,75,79,84,89,94],
  [66,72,73,75,79,84,89,94,99],
  [66,71,74,79,84,89,94,99,103],
  [68,73,78,83,88,93,98,104,109],
  [74,79,83,88,93,98,104,111,115],
  [81,85,90,98,104,109,115,119,121],
  [87,92,97,108,117,124,128,128,128],
  [92,98,103,111,119,128,133,133,135],
] };

/** Height of the terrain, on the very triangles the game draws. */
export function ground(x: number, z: number) {
  const { rows, ...from } =
    z > 0 ? SOUTH : x > 1480 ? OUTSOURCE : x > 850 ? EAST : WEST;
  const u = Math.min(Math.max((x - from.x) / 50, 0), rows[0].length - 1.001);
  const v = Math.min(Math.max((z - from.z) / 50, 0), rows.length - 1.001);
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const [fx, fz] = [u - i, v - j];
  const [a, b] = [rows[j][i], rows[j][i + 1]];
  const [c, d] = [rows[j + 1][i], rows[j + 1][i + 1]];
  const h =
    fx > fz ? a + fx * (b - a) + fz * (d - b) : a + fz * (c - a) + fx * (d - c);
  return h / 10;
}

/** One place of its own around `middle`; its fine parts vanish past `reach`. */
export function place(
  [x, z]: Point,
  reach: number,
  draw: (m: Model) => void,
): THREE.Group {
  const m = new Model(reach);
  draw(m);
  const built = m.build();
  built.traverse((o) => {
    if (o instanceof THREE.Mesh) o.geometry.translate(-x, 0, -z);
  });
  const group = new THREE.Group();
  group.add(...built.children);
  group.position.set(x, 0, z);
  return group;
}

/** Stands what `build` adds on the ground at x, z, turned about y. */
export const stand = (
  m: Model,
  [x, z]: Point,
  turn: number,
  build: () => void,
  lift = 0,
) => m.at(x, ground(x, z) + lift, z, turn, build);

type Corner = [number, number];

/** A flat piece of ground, cut small enough to follow the terrain. */
export function area(
  m: Model,
  ring: Point[],
  lift: number,
  finish: Finish,
  size = 16,
  /** Way the pattern of the finish runs. */
  turn = 0,
  height = ground,
) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const spots: Corner[] = ring.map(([x, z]) => [x, z]);
  const middles = new Map<string, number>();
  const long = (a: number, b: number) =>
    Math.hypot(spots[a][0] - spots[b][0], spots[a][1] - spots[b][1]);
  const middle = (a: number, b: number) => {
    const key = a < b ? `${a}_${b}` : `${b}_${a}`;
    let k = middles.get(key);
    if (k === undefined) {
      k = spots.length;
      spots.push([
        (spots[a][0] + spots[b][0]) / 2,
        (spots[a][1] + spots[b][1]) / 2,
      ]);
      middles.set(key, k);
    }
    return k;
  };
  const wait = THREE.ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new THREE.Vector2(x, z)),
    [],
  );
  const index: number[] = [];
  while (wait.length) {
    const [a, b, c] = wait.pop() as number[];
    const sides = [long(a, b), long(b, c), long(c, a)];
    const most = Math.max(...sides);
    if (most <= size) {
      // Seen from above, corners run against the clock.
      const [p, q, r] = [spots[a], spots[b], spots[c]];
      const up =
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) < 0;
      index.push(...(up ? [a, b, c] : [a, c, b]));
    } else if (most === sides[0]) {
      const k = middle(a, b);
      wait.push([a, k, c], [k, b, c]);
    } else if (most === sides[1]) {
      const k = middle(b, c);
      wait.push([a, b, k], [a, k, c]);
    } else {
      const k = middle(c, a);
      wait.push([a, b, k], [k, b, c]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      spots.flatMap(([x, z]) => [
        x * c - z * s,
        height(x, z) + lift,
        x * s + z * c,
      ]),
      3,
    ),
  );
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      spots.flatMap(() => [0, 1, 0]),
      3,
    ),
  );
  g.setIndex(index);
  return m.at(0, 0, 0, turn, () => {
    m.add(g, finish);
  });
}

/** Many flat pieces of four corners each as one shape: marks, planks. */
export function pieces(m: Model, corners: number[], finish: Finish) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(corners, 3));
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      corners.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setIndex(
    Array.from({ length: corners.length / 12 }, (_, i) =>
      [0, 1, 2, 0, 2, 3].map((k) => i * 4 + k),
    ).flat(),
  );
  m.add(g, finish);
}

/** Points every few metres along a path, so that it follows the ground. */
export function dense(path: Point[], step = 9): Point[] {
  const out: Point[] = [path[0]];
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step);
    for (let k = 1; k <= n; k++)
      out.push([
        a[0] + ((b[0] - a[0]) * k) / n,
        a[1] + ((b[1] - a[1]) * k) / n,
      ]);
  }
  return out;
}

/** The path lifted onto the ground. */
const onGround = (path: Point[], lift = 0, step = 9): Vec[] =>
  dense(path, step).map(([x, z]) => [x, ground(x, z) + lift, z]);

/** A flat band along a path, from `left` to `right` metres beside it. */
export const band = (
  m: Model,
  path: Point[],
  [left, right]: Point,
  lift: number,
  finish: Finish,
) =>
  m.run(
    onGround(path, lift),
    [
      [right, 0],
      [left, 0],
    ],
    finish,
  );

/** A clipped hedge or a kerb along a path, `wide` metres and `high`. */
export function ridge(
  m: Model,
  path: Point[],
  wide: number,
  high: number,
  finish: Finish,
  soft = 0,
) {
  const line = onGround(path, 0, 14);
  const [low, top] = [wide / 2, wide / 2 - soft / 2];
  m.run(
    line,
    [
      [low, 0],
      [top, high],
      [-top, high],
      [-low, 0],
    ],
    finish,
  );
  // Both ends are closed.
  for (const [a, b] of [
    [line[0], line[1]],
    [line[line.length - 1], line[line.length - 2]],
  ]) {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    const [nx, nz] = [(a[2] - b[2]) / l, (b[0] - a[0]) / l];
    m.sheet(
      1,
      1,
      (u, v) => {
        const w = (u * 2 - 1) * (v ? top : low);
        return [a[0] + nx * w, a[1] + v * high, a[2] + nz * w];
      },
      finish,
    );
  }
}

export const circle = ([x, z]: Point, r: number, n = 14): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });

export const inside = ([x, z]: Point, ring: Point[]) => {
  let odd = false;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + ring.length - 1) % ring.length];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax)
      odd = !odd;
  });
  return odd;
};

/** The same numbers between 0 and 1 on every visit. */
export function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Render since the repainting: white walls, warm grey stone, green bands. */
export const WHITE = paint("#e9e3d6", 0.16);
export const CREAM = paint("#d2c6b3", 0.2);
export const TEAL = paint("#5c8079", 0.1);
export const DIM = paint("#a59c8d", 0.05);
export const ROOF = paint("#8b8880");
export const PLANT = paint("#d8d5cc");
export const GLASS = "#2b6f8c";
export const SOLAR = facade("#5e6a76", "#17233a", {
  pane: 2.1,
  storey: 1.05,
  band: 0.05,
  pier: 0.04,
  depth: 0,
});
export const IRON = metal("#3a3b3d");
export const STEEL = metal("#b9bcbe", 0.05);
export const LIGHT = paved("#b3aea2", 0.6, 0.3, 0.05);
/** Planks of light and dark stone, laid at random. */
export const PLANKS: Finish = {
  ...louvres("#c0b8a7", 3, 0.5, 0.4),
  tint: [146, 142, 133, 0],
};
export const PALE = paint("#c6c1b5", 0.06);
export const MID = paint("#97948b", 0.05);
export const SMOKE = paint("#747574", 0.04);
export const SAND = paved("#cdb894", 0.4, 0.4);
export const LAWN = leaf("#4f6930");
export const DARK = leaf("#3f4d27");
export const HEDGE = leaf("#56692f");
export const KERB = stone("#b6b3aa");
export const TAR = paint("#3d3f41");
export const LINE = paint("#dcdad2");

export interface Words {
  text: string;
  wide: number;
  at: Vec;
  turn: number;
  color?: string;
  /** Ground colour of a board behind the words. */
  board?: string;
}

/** All names on the walls as one mesh that shines after dark. */
export function signs(list: Words[]) {
  const ROW = 64;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = ROW * list.length;
  const ctx = canvas.getContext("2d");
  const sizes = list.map(({ text, color, board }, i) => {
    if (!ctx) return 512;
    ctx.font = "600 46px 'Helvetica Neue', Arial, sans-serif";
    const most = Math.min(ctx.measureText(text).width + 24, 1020);
    if (board) {
      ctx.fillStyle = board;
      ctx.fillRect(0, i * ROW + 2, most, ROW - 4);
    }
    ctx.textBaseline = "middle";
    ctx.fillStyle = color ?? "#3c4a4d";
    ctx.fillText(text, 12, i * ROW + ROW / 2 + 2, most - 24);
    return most;
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const g = mergeGeometries(
    list.map(({ wide, at: [x, y, z], turn }, i) => {
      const plane = new THREE.PlaneGeometry(wide, (wide * ROW) / sizes[i]);
      const uv = plane.getAttribute("uv");
      for (let k = 0; k < uv.count; k++)
        uv.setXY(
          k,
          (uv.getX(k) * sizes[i]) / 1024,
          1 - (i + 1 - uv.getY(k)) / list.length,
        );
      return plane.rotateY(turn).translate(x, y, z);
    }),
  );
  return new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({
      map,
      alphaTest: 0.4,
      emissive: "#ffffff",
      emissiveMap: map,
      emissiveIntensity: 0,
      roughness: 0.6,
    }),
  );
}
