// The first villas of Palm Jumeirah (2006 to 2009), after aerial films of the
// trunk and pictures taken from the water: narrow ones with a garage under a
// terrace, and the wide ones with wings round a court. Each comes in its
// mirror image as well, see `flip` in palm-homes.ts.
import { type Finish, metal, paint } from "./coat";
import { type Box, DOWN, panes, type Skins } from "./palm-homes-kit";

/** Whatever a house of a kind needs to know of itself. */
export interface House {
  /** What shows from afar, up to 700 m, and from the street. */
  far: Skins;
  mid: Skins;
  near: Skins;
  /** Half its width along the street, half its depth. */
  a: number;
  b: number;
  wall: Finish;
  tiles: Finish;
  trim: Finish;
  /** A number from 0 to 1 of its own. */
  dice: (k: number) => number;
}

/** Eaves of the upper floor, and the roof of the ground floor. */
const EAVES = 6.9;
const LOW = 3.45;

export const PALE = paint("#efe9dc", 0.05);
const DECK = paint("#a89b83");
const DARK = paint("#5d5a55");
const UNIT = metal("#e4e4df");
export const PANES = panes("#e9e3d6", "#2b3a42");
export const DOOR = paint("#5a3b28");
export const GARAGE = paint("#8d6c4d");

/** A well in the slope of a roof, with the cooling units that stand in it. */
export function well(h: House, [x0, z0, x1, z1]: Box, y: number) {
  const { far, mid, wall } = h;
  far.block(wall, DARK, [x0, z0, x1, z1], y - 1.4, y);
  const long = x1 - x0 > z1 - z0;
  const n = Math.max(Math.round((long ? x1 - x0 : z1 - z0) / 1.5), 1);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const [x, z] = long
      ? [x0 + (x1 - x0) * t, (z0 + z1) / 2]
      : [(x0 + x1) / 2, z0 + (z1 - z0) * t];
    mid.block(UNIT, UNIT, [x - 0.5, z - 0.45, x + 0.5, z + 0.45], y, y + 0.55);
  }
}

/** Cooling units and a tank on a flat roof. */
export function plant(h: House, [x0, z0, x1, z1]: Box, y: number, n: number) {
  for (let i = 0; i < n; i++) {
    const [x, z] = [
      x0 + (x1 - x0) * h.dice(40 + i),
      z0 + (z1 - z0) * ((i + 0.5) / n),
    ];
    const s = 0.55 + h.dice(60 + i) * 0.35;
    h.far.block(UNIT, UNIT, [x - s, z - 0.45, x + s, z + 0.45], y, y + 0.9);
  }
}

/** A small tower with a tiled cap and windows all round. */
function belvedere(
  h: House,
  x: number,
  z: number,
  r: number,
  top: number,
  sides: number,
) {
  const { far, mid, wall, tiles } = h;
  far.drum(wall, [x, z], r, EAVES - 0.4, top, sides);
  far.cap(tiles, [x, z], r + 0.55, top, r * 0.85, sides);
  if (sides > 4)
    mid.drum(PANES, [x, z], r + 0.02, top - 1.25, top - 0.35, sides);
}

/** The garage before a narrow house: two arched doors, a terrace on top. */
function garage(h: House, box: Box) {
  const { far, mid, wall } = h;
  const [x0, , x1, z1] = box;
  far.terrace(wall, PALE, DECK, box, [DOWN, LOW, 0.85]);
  mid.row(GARAGE, [x0, z1], [x1, z1], 2, [0.05, 2.5, 2.5], true);
}

/** Windows of the back, which looks at the beach. */
function seaside(h: House, x0: number, x1: number, z: number) {
  const { mid } = h;
  const n = x1 - x0 > 8 ? 3 : 2;
  mid.row(PANES, [x1, z], [x0, z], n, [0.1, 1.9, 2.75], true);
  mid.row(PANES, [x1, z], [x0, z], n, [3.75, 1.45, 2.2]);
}
/** Small windows along a side. */
function flank(h: House, x: number, z0: number, z1: number, right: boolean) {
  const n = Math.max(Math.round((z1 - z0) / 3.6), 1);
  const [a, b]: [[number, number], [number, number]] = right
    ? [
        [x, z1],
        [x, z0],
      ]
    : [
        [x, z0],
        [x, z1],
      ];
  h.mid.row(PANES, a, b, n, [4.2, 0.95, 1.35]);
  h.mid.row(PANES, a, b, Math.max(n - 1, 1), [0.9, 0.95, 1.5]);
}

/** Long hipped roof from the street to the beach and one across behind it. */
export function crossed(h: House) {
  const { far, mid, a, b, wall, tiles } = h;
  const front = b - 5.6;
  const right = a - 3.9;
  far.block(wall, null, [-a, -b, right, front], DOWN, EAVES);
  far.roof(tiles, [-a, -b, right, front], EAVES, { way: "z" });
  const wing: Box = [right - 2.4, -b + 1.2, a, -b + 8.6];
  far.block(wall, null, wing, DOWN, EAVES);
  far.roof(tiles, wing, EAVES, { way: "x" });
  // The way in lies beside the garage, one storey high.
  const porch: Box = [right - 0.3, -b + 8.6, a - 0.6, front - 2.2];
  far.block(wall, null, porch, DOWN, LOW);
  far.roof(tiles, porch, LOW, { way: "x", slope: 0.36, over: 0.4 });
  belvedere(h, right - 0.4, 0.6, 1.75, EAVES + 2.5, 4 + 4 * +(h.dice(3) < 0.5));
  garage(h, [-a + 0.3, front - 0.3, -a + 6.7, b]);
  const x = (right - a) / 2 - 2.6;
  well(h, [x - 1, -b + 5.2, x + 0.8, -b + 7.6], EAVES + 1.75);
  if (b > 9.2) well(h, [x - 1, 0.4, x + 0.8, 2.6], EAVES + 1.75);
  mid.row(PANES, [-a + 0.6, front], [right, front], 2, [LOW + 0.1, 1.5, 2.4]);
  mid.opening(
    DOOR,
    [right, front - 2.2],
    [a - 0.6, front - 2.2],
    [(a - right) / 2 - 0.3, 0, 1.6, 2.6],
    true,
  );
  seaside(h, -a, right, -b);
  flank(h, -a, -b, front, false);
  flank(h, a, wing[1], wing[3], true);
}

/** Two gables towards the street, one behind the other. */
export function gabled(h: House) {
  const { far, mid, a, b, wall, tiles } = h;
  const front = b - 5.4;
  const main: Box = [-a, -b, 1.4, front];
  far.block(wall, null, main, DOWN, EAVES);
  far.roof(tiles, main, EAVES, { way: "z", gable: "+", wall });
  const second: Box = [0.6, -b + 5.5, a, front - 2.6];
  far.block(wall, null, second, DOWN, EAVES - 0.3);
  far.roof(tiles, second, EAVES - 0.3, { way: "z", gable: "+", wall });
  const back: Box = [0.8, -b + 0.8, a - 0.4, -b + 6.5];
  far.block(wall, null, back, DOWN, EAVES - 0.15);
  far.roof(tiles, back, EAVES - 0.15, { way: "x" });
  garage(h, [-a + 0.3, front - 0.3, -a + 6.8, b]);
  well(h, [-a / 2 - 0.6, -b + 4, -a / 2 + 2, -b + 9], EAVES + 2.1);
  mid.opening(
    PANES,
    [-a, front],
    [1.4, front],
    [(a + 1.4) / 2, LOW + 0.1, 2.2, 3.1],
    true,
  );
  mid.row(PANES, [1.4, second[3]], [a, second[3]], 2, [4, 1.1, 1.9], true);
  mid.opening(
    DOOR,
    [1.4, second[3]],
    [a, second[3]],
    [(a - 1.4) / 2, 0, 1.9, 2.7],
    true,
  );
  seaside(h, -a, 1.4, -b);
  flank(h, -a, -b, front, false);
  flank(h, a, second[1], second[3], true);
}

/** Flat roofs full of cooling units, and a round corner under tiles. */
export function flat(h: House) {
  const { far, mid, a, b, wall, tiles } = h;
  const front = b - 5.5;
  const main: Box = [-a, -b + 3.4, a, front];
  far.terrace(wall, PALE, DECK, main, [DOWN, EAVES + 0.4, 0.75]);
  const r = Math.min(a * 0.52, 3.8);
  far.drum(wall, [-a + r + 0.2, -b + r + 0.3], r, DOWN, EAVES, 8);
  far.cap(tiles, [-a + r + 0.2, -b + r + 0.3], r + 0.6, EAVES, 1.9, 8);
  const room: Box = [a - 5, -b + 5, a - 1.6, -b + 9.4];
  far.terrace(wall, PALE, DECK, room, [EAVES, EAVES + 2.9, 0.3]);
  plant(h, [-a + 1.5, -1, a - 6, front - 1.5], EAVES + 0.4, 6);
  garage(h, [-a + 0.3, front - 0.3, -a + 6.7, b]);
  mid.row(PANES, [-a, front], [a, front], 4, [LOW + 0.5, 1.7, 2.3], true);
  mid.row(PANES, [a, -b + 3.4], [0, -b + 3.4], 2, [0.1, 1.9, 2.75], true);
  mid.row(PANES, [a, -b + 3.4], [0, -b + 3.4], 2, [3.9, 1.6, 2.2]);
  mid.drum(PANES, [-a + r + 0.2, -b + r + 0.3], r + 0.02, 4, 6.1, 8);
  mid.opening(DOOR, [1, front], [a, front], [(a - 1) / 2, 0, 1.8, 2.7], true);
  flank(h, -a, -b + 6, front, false);
  flank(h, a, -b + 4, front, true);
}

/** White gables at both ends towards the beach, arcade and balcony between. */
export function twins(h: House) {
  const { far, mid, a, b, wall, tiles } = h;
  const w = Math.min(a * 0.62, 9.6);
  const inner = a - w;
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -a : inner;
    const wing: Box = [x0, -b, x0 + w, b - (s < 0 ? 0 : 3.2)];
    far.block(wall, null, wing, DOWN, EAVES);
    far.roof(tiles, wing, EAVES, { way: "z", gable: "-", wall, slope: 0.42 });
    mid.row(PANES, [x0 + w, -b], [x0, -b], 3, [0.1, 1.8, 2.8], true);
    mid.row(PANES, [x0 + w, -b], [x0, -b], 2, [4, 1.6, 1.9]);
    mid.row(PANES, [x0, wing[3]], [x0 + w, wing[3]], 2, [4.1, 1.2, 1.7]);
    flank(h, s * a, -b, wing[3], s > 0);
  }
  mid.row(GARAGE, [inner, b - 3.2], [a, b - 3.2], 2, [0.05, 2.6, 2.5], true);
  const link: Box = [-inner - 0.5, -b + 3.6, inner + 0.5, b - 8.5];
  far.block(wall, null, link, DOWN, EAVES);
  far.roof(tiles, link, EAVES, { way: "x", slope: 0.42 });
  const balcony: Box = [-inner, -b + 0.7, inner, -b + 3.7];
  far.terrace(wall, PALE, DECK, balcony, [DOWN, LOW, 0.9]);
  mid.row(
    PANES,
    [inner, -b + 0.7],
    [-inner, -b + 0.7],
    3,
    [0.1, 2.1, 2.9],
    true,
  );
  mid.row(
    PANES,
    [inner, -b + 3.6],
    [-inner, -b + 3.6],
    3,
    [3.6, 1.7, 2.6],
    true,
  );
  const ridge = (link[1] + link[3]) / 2;
  well(h, [-inner + 0.6, ridge - 1.1, inner - 0.6, ridge + 1.3], EAVES + 2.6);
  belvedere(h, -inner + 1.4, link[3] + 0.6, 2, EAVES + 2.3, 8);
  mid.opening(
    DOOR,
    [-inner, link[3]],
    [inner, link[3]],
    [inner + 1.2, 0, 2.2, 3],
    true,
  );
}

/** Two wings bent round a tower whose roofs lie round it like a fan. */
export function fan(h: House) {
  const { far, mid, a, b, wall, tiles } = h;
  const w = a - 3.4;
  for (const s of [-1, 1])
    for (const part of [far, mid])
      part.at(s * (3.2 + w / 2), 0.4, -s * 0.3, () => {
        const wing: Box = [-w / 2 - 1.2, -4.9, w / 2 + 0.6, 4.7];
        if (part === far) {
          far.block(wall, null, wing, DOWN, EAVES);
          far.roof(tiles, wing, EAVES, { way: "x" });
          return;
        }
        const [x0, z0, x1, z1] = wing;
        mid.row(PANES, [x1, z0], [x0, z0], 3, [0.1, 1.9, 2.8], true);
        mid.row(PANES, [x1, z0], [x0, z0], 3, [4, 1.4, 1.9]);
        mid.row(PANES, [x0, z1], [x1, z1], 3, [4.1, 1.2, 1.6]);
        mid.row(PANES, [x0, z1], [x1, z1], 2, [1, 1.2, 1.7]);
      });
  const c: [number, number] = [0, -b + 7.4];
  far.drum(wall, c, 6.6, DOWN, LOW, 12);
  far.cap(tiles, c, 7.3, LOW, 1.2, 12, 5);
  far.drum(wall, c, 5.1, LOW, EAVES + 0.5, 12);
  far.cap(tiles, c, 5.8, EAVES + 0.5, 1.5, 12, 3);
  far.drum(PALE, c, 3, EAVES + 1.4, EAVES + 2.9, 12);
  far.disc(DECK, c, 3, EAVES + 2.3, 12);
  mid.drum(PANES, c, 5.13, 4.4, 6.7, 12);
  mid.drum(PANES, c, 6.63, 0.2, 2.9, 12);
  belvedere(h, 0.4, 4.6, 2.3, EAVES + 1.8, 8);
  const porch: Box = [-3.4, 4, 3.4, b - 1.5];
  far.block(wall, null, porch, DOWN, LOW + 0.4);
  far.roof(tiles, porch, LOW + 0.4, { way: "z", gable: "+", wall });
  mid.opening(DOOR, [-3.4, b - 1.5], [3.4, b - 1.5], [3.4, 0, 2.2, 3], true);
}

/** Long hipped houses side by side, small gables over the way in. */
export function long(h: House) {
  const { far, mid, a, b, wall, tiles } = h;
  const left: Box = [-a, -b + 1.5, 1.5, b - 6];
  const right: Box = [0, -b, a, b - 9];
  far.block(wall, null, left, DOWN, EAVES);
  far.roof(tiles, left, EAVES, { way: "x" });
  far.block(wall, null, right, DOWN, EAVES - 0.2);
  far.roof(tiles, right, EAVES - 0.2, { way: "x" });
  const porch: Box = [-3.6, b - 8, 1.2, b - 3.8];
  far.block(wall, null, porch, DOWN, EAVES - 0.4);
  far.roof(tiles, porch, EAVES - 0.4, { way: "z", gable: "+", wall });
  const cars: Box = [a - 7.4, b - 9.5, a, b - 1];
  far.terrace(wall, PALE, DECK, cars, [DOWN, LOW, 0.7]);
  mid.row(GARAGE, [a - 7.4, b - 1], [a, b - 1], 2, [0.05, 2.7, 2.5], true);
  const z = (left[1] + left[3]) / 2;
  well(h, [-a + 5, z - 1, -a + 8.4, z + 1.3], EAVES + 2.7);
  belvedere(h, a - 6, -b + 3, 1.8, EAVES + 2.6, 4);
  mid.row(PANES, [-a, b - 6], [-3.6, b - 6], 3, [4, 1.5, 1.7]);
  mid.row(PANES, [-a, b - 6], [-3.6, b - 6], 3, [0.9, 1.5, 1.8]);
  mid.opening(DOOR, [-3.6, b - 3.8], [1.2, b - 3.8], [2.4, 0, 2, 2.9], true);
  mid.opening(PANES, [-3.6, b - 3.8], [1.2, b - 3.8], [2.4, 4, 1.8, 2.2], true);
  mid.row(PANES, [0, left[1]], [-a, left[1]], 4, [0.1, 2, 2.7], true);
  mid.row(PANES, [0, left[1]], [-a, left[1]], 4, [3.8, 1.4, 2.2]);
  mid.row(PANES, [a, -b], [1.5, -b], 3, [0.1, 2, 2.7], true);
  mid.row(PANES, [a, -b], [1.5, -b], 3, [3.8, 1.4, 2.2]);
  flank(h, -a, left[1], left[3], false);
  flank(h, a, right[1], right[3], true);
}

/** Cream boxes of many heights with stepped rims and a wind tower. */
export function arabic(h: House) {
  const { far, mid, a, b, wall } = h;
  const main: Box = [-a + 3, -b + 2.4, a - 5, b - 6];
  far.terrace(wall, PALE, DECK, main, [DOWN, EAVES + 0.5, 0.8]);
  far.terrace(wall, PALE, DECK, [a - 8.5, -b, a, b - 3], [DOWN, 5.4, 0.9]);
  far.terrace(wall, PALE, DECK, [-a, -b, -a + 7.5, 1], [DOWN, 4.2, 0.8]);
  const tower: Box = [-a + 4, 0, -a + 7.4, 3.4];
  far.terrace(wall, PALE, DARK, tower, [EAVES, EAVES + 4.4, 0.3]);
  far.terrace(wall, PALE, DECK, [-2.2, b - 6.4, 2.6, b - 3.4], [DOWN, 5, 0.6]);
  plant(h, [-a + 9, -b + 4, a - 7, b - 8], EAVES + 0.5, 6);
  for (const [p, q] of [
    [
      [tower[0], tower[3]],
      [tower[2], tower[3]],
    ],
    [
      [tower[2], tower[1]],
      [tower[0], tower[1]],
    ],
  ] as [[number, number], [number, number]][])
    mid.row(DARK, p, q, 3, [EAVES + 1.9, 0.6, 2]);
  mid.row(PANES, [a - 5, main[1]], [-a + 3, main[1]], 5, [3.9, 1.6, 2.4], true);
  mid.row(PANES, [a, -b], [a - 8.5, -b], 2, [0.1, 2.4, 2.8], true);
  mid.row(PANES, [-a + 7.5, -b], [-a, -b], 2, [0.1, 2.4, 2.8], true);
  mid.row(PANES, [-a + 3, b - 6], [a - 8.5, b - 6], 4, [4, 1.3, 2], true);
  mid.opening(DOOR, [-2.2, b - 3.4], [2.6, b - 3.4], [2.4, 0, 2, 3], true);
  mid.row(GARAGE, [a - 7.5, b - 3], [a - 0.5, b - 3], 2, [0.05, 2.7, 2.5]);
}
