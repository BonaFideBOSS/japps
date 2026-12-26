// Who has green when. The approaches of a junction take turns, one after the other,
// as at most junctions of Dubai; then every car stands at red and all crossings of
// the junction are green together. So nobody walks where a car may drive.

/** Seconds an approach takes: green, flashing green, amber, and red for all. */
export const DRIVE = { green: 16, flash: 19, amber: 22, turn: 24 };
/** Seconds for those on foot: green, flashing green, and red for all. */
export const WALK = { green: 12, flash: 19, turn: 23 };

/** Kinds of props: signals on a mast and on a post, and those for people on foot. */
const [MAST, POST, FOOT] = [10, 11, 12];
/** Signals nearer than this to each other belong to one junction. */
const REACH = 65;
/** Half the side of a tile, in metres. */
const EDGE = 1000;

const known = new WeakMap<object, number[]>();

/**
 * The code of every signal of a tile: which approach it belongs to, how many the
 * junction has, and when its round begins. `signalOn` reads it on the graphics card.
 */
export function turnsOf(props: Record<string, ArrayLike<number>>) {
  const before = known.get(props);
  if (before) return before;
  // Kinds, places in steps of 4 cm from the middle of the tile, and which way they
  // face, 5000 for a radian.
  const { p_k, p_xz, p_a } = props;
  const all: number[] = [];
  for (let i = 0; i < p_k.length; i++)
    if (p_k[i] >= MAST && p_k[i] <= FOOT) all.push(i);
  const at = (i: number) => [p_xz[i * 2] * 0.04, p_xz[i * 2 + 1] * 0.04];
  // Signals close to each other, and those close to these in turn, are one junction.
  const head = new Map(all.map((i) => [i, i]));
  const lead = (i: number): number => {
    const up = head.get(i) ?? i;
    if (up === i) return i;
    const top = lead(up);
    head.set(i, top);
    return top;
  };
  all.forEach((i, k) => {
    const [x, z] = at(i);
    for (let j = 0; j < k; j++) {
      const [u, v] = at(all[j]);
      if (Math.abs(u - x) < REACH && Math.hypot(u - x, v - z) < REACH)
        head.set(lead(i), lead(all[j]));
    }
  });
  const junctions = new Map<number, number[]>();
  for (const i of all) {
    const top = lead(i);
    junctions.set(top, [...(junctions.get(top) ?? []), i]);
  }
  const codes: number[] = [];
  for (const [top, group] of junctions) {
    const cars = group.filter((i) => p_k[i] === MAST || p_k[i] === POST);
    // The grid of the streets that meet here, however it lies.
    let [c, s] = [0, 0];
    for (const i of cars) {
      c += Math.cos((p_a[i] / 5000) * 4);
      s += Math.sin((p_a[i] / 5000) * 4);
    }
    const grid = Math.atan2(s, c) / 4;
    const quarter = (i: number) =>
      ((Math.round((p_a[i] / 5000 - grid) / (Math.PI / 2)) % 4) + 4) % 4;
    // One that reaches into the next tile takes all four turns, as it does there.
    const split = group.some((i) =>
      at(i).some((v) => Math.abs(v) > EDGE - REACH),
    );
    const ways = [...new Set(cars.map(quarter))].sort((a, b) => a - b);
    // A crossing on an open road stops both directions at once.
    const straight = ways.length === 2 && ways[1] - ways[0] === 2;
    const used = split ? [0, 1, 2, 3] : straight ? ways.slice(0, 1) : ways;
    const start = split ? 0 : (top * 7) % 16;
    const count = Math.max(used.length, 1);
    for (const i of group) {
      const turn = Math.max(used.indexOf(quarter(i)), 0);
      codes[i] = start * 128 + (count - 1) * 32 + turn * 8;
    }
  }
  known.set(props, codes);
  return codes;
}

/** Seconds of a whole round of a junction with so many approaches. */
export const roundOf = (count: number) => count * DRIVE.turn + WALK.turn;

/** Lenses of a head for cars from below, then of one for people on foot. */
export const LENS = { green: 0, amber: 1, red: 2, stop: 3, walk: 4 };

/** The same as below, for tests: how brightly a lens shines at a time. */
export function lit(code: number, time: number) {
  const lens = code % 8;
  const turn = Math.floor(code / 8) % 4;
  const count = (Math.floor(code / 32) % 4) + 1;
  const round = roundOf(count);
  const now = ((time / round + Math.floor(code / 128) / 16) % 1) * round;
  const flash = now % 1 >= 0.5 ? 1 : 0;
  if (lens < 3) {
    const s = now - turn * DRIVE.turn;
    const green = s >= 0 && s < DRIVE.flash;
    const amber = s >= DRIVE.flash && s < DRIVE.amber;
    if (lens === LENS.green) return green ? (s < DRIVE.green ? 1 : flash) : 0;
    return lens === LENS.amber ? +amber : +(!green && !amber);
  }
  const s = now - count * DRIVE.turn;
  const go = s >= 0 && s < WALK.flash;
  if (lens === LENS.walk) return go ? (s < WALK.green ? 1 : flash) : 0;
  return +!go;
}

/** Whether this lamp of a signal is lit now. */
export const signalOn = /* glsl */ `
float signalOn(float code) {
  float lens = mod(code, 8.), turn = mod(floor(code / 8.), 4.), count = mod(floor(code / 32.), 4.) + 1.;
  float around = count * ${DRIVE.turn}. + ${WALK.turn}.;
  float now = fract(uTime / around + floor(code / 128.) / 16.) * around, flash = step(.5, fract(now));
  if (lens < 2.5) {
    float s = now - turn * ${DRIVE.turn}.;
    float green = step(0., s) * step(s, ${DRIVE.flash}.), amber = step(${DRIVE.flash}., s) * step(s, ${DRIVE.amber}.);
    return lens < .5 ? green * (s < ${DRIVE.green}. ? 1. : flash) : lens < 1.5 ? amber : 1. - max(green, amber);
  }
  float s = now - count * ${DRIVE.turn}., go = step(0., s) * step(s, ${WALK.flash}.);
  return lens > 3.5 ? go * (s < ${WALK.green}. ? 1. : flash) : 1. - go;
}
`;
