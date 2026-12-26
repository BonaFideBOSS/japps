// What a listener hears at a place: which things around them are loud enough to
// matter, from where and how loud. Numbers only, no audio and no three.js, so
// that all of it can be tested.
import { BLOCK, type MapIndex, TILE } from "../grid";
import { hash } from "../hash";
import { burning, rests } from "../living/moves";
import { BEAT, travel } from "../surf";
import {
  BUILT,
  CELL,
  CELLS,
  CORNER,
  COVER,
  LEAVES,
  LOUVRE,
  PALM,
  ROOF,
  SAND,
  SCRUB,
  SHORE,
  SPOT,
  type TileSounds,
  WALL,
} from "./names";
import type { Sound } from "./synth";

export interface Ear {
  x: number;
  z: number;
  /** Metres above what one can stand on, the water included. */
  y: number;
  /** Degrees: 0 looks north, 90 east; pitch is above the horizon. */
  heading: number;
  pitch: number;
  /** 0 by day, 1 at night. */
  night: number;
  /** The clock of the picture, which waves and fountains keep. */
  time: number;
  /** Height of the ground above the sea bed, null where it is not known. */
  ground: number | null;
  /** Strength of dunes at this place, from 0 to 1. */
  dunes: number;
  /** Metres per second at which the listener moves. */
  speed: number;
  /** Strength of the rain and of a dust storm, from 0 to 1. */
  rain: number;
  dust: number;
}

/** Something that sounds, seen from the listener. */
export interface Voice {
  /** The same thing keeps its number for as long as it is heard. */
  key: number;
  kind: Kind;
  /** Metres from the listener: east, up and south. */
  dx: number;
  dy: number;
  dz: number;
  far: number;
  /** Decibels, everything counted in. */
  loud: number;
  /** Speed at which the sound is played. */
  rate: number;
  /** Where a breaker meets the sand, for the clock of its waves. */
  x: number;
  z: number;
}

interface Nature {
  sound: Sound;
  /** Decibels at `near` metres and closer. */
  level: number;
  near: number;
  /** Silent from here on. */
  far: number;
  /** Loss with distance: 1 for a point, less for a row or a field. */
  fall: number;
  /** How strongly it follows the wind. */
  wind: number;
  /** Most voices of this kind at once. */
  most: number;
}

const kinds = {
  palm: n("palm", -17, 6, 130, 0.85, 2, 2),
  leaves: n("leaves", -19, 6, 120, 0.85, 2, 2),
  scrub: n("scrub", -12, 3, 60, 0.8, 1.4, 2),
  wall: n("lap", -11, 4, 140, 0.75, 0.35, 2),
  roof: n("aircon", -13, 4, 110, 1, 0, 2),
  louvre: n("vent", -15, 3, 80, 1, 0, 2),
  corner: n("whistle", -17, 10, 120, 0.8, 2.2, 2),
  transformer: n("transformer", -9, 2.5, 70, 1, 0, 1),
  cooling: n("aircon", 0, 10, 320, 0.95, 0, 1),
  escalator: n("escalator", -8, 3, 60, 1, 0, 1),
  shaft: n("vent", -4, 3, 110, 1, 0, 1),
  spray: n("spray", -9, 3, 160, 0.95, 0, 2),
  jets: n("jets", -3, 14, 900, 0.8, 0, 3),
  flag: n("flag", -11, 7, 130, 0.95, 1.6, 2),
  halyard: n("halyard", -8, 6, 80, 1, 1.8, 1),
  pontoon: n("creak0", -5, 4, 60, 1, 0.3, 1),
  sand: n("sand", -9, 5, 60, 0.7, 3, 1),
  /** Breakers one by one, and the whole beach behind them. */
  breaker: n("wave0", -4, 7, 330, 0.8, 0.25, 3),
  surf: n("surf", -12, 25, 2600, 0.62, 0.3, 1),
  /** Wavelets under somebody who flies low over open water. */
  chop: n("lap", -15, 3, 70, 0.7, 0.8, 1),
  /** Building sites, see living/sites-data.ts; they work by day. */
  hammer: n("hammer", -9, 12, 420, 0.9, 0, 2),
  grinder: n("grinder", -12, 12, 380, 0.95, 0, 1),
  crane: n("crane", -13, 14, 240, 0.95, 0, 1),
  beeper: n("beeper", -17, 25, 460, 0.85, 0, 1),
  arc: n("arc", -15, 5, 90, 1, 0, 1),
  generator: n("generator", -14, 5, 170, 1, 0, 1),
  net: n("net", -14, 8, 130, 0.9, 1.7, 1),
  /** Rain on leaves, on sheets of metal, and running down the corners of houses. */
  patter: n("patter", -14, 5, 70, 0.8, 0, 2),
  drum: n("drum", -15, 4, 60, 1, 0, 1),
  gutter: n("gutter", -13, 2.5, 45, 1, 0, 2),
} satisfies Record<string, Nature>;
export type Kind = keyof typeof kinds;
export const natures: Record<Kind, Nature> = kinds;
const order = Object.keys(kinds) as Kind[];

function n(
  sound: Sound,
  level: number,
  near: number,
  far: number,
  fall: number,
  wind: number,
  most: number,
): Nature {
  return { sound, level, near, far, fall, wind, most };
}

const clamp = (v: number, low: number, high: number) =>
  Math.min(Math.max(v, low), high);
export const ease = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Decibels lost over a distance; fades out smoothly before the end. */
export function falloff(kind: Kind, metres: number): number {
  const { near, far, fall } = natures[kind];
  if (metres >= far) return -200;
  const lost = -20 * fall * Math.log10(Math.max(metres, near) / near);
  return lost + 20 * Math.log10(1 - ease(far * 0.6, far, metres) + 1e-9);
}

/** Air takes the brightness out of what is far away; at night a little less. */
export function brightness(metres: number, night: number): number {
  return Math.max(17000 / (1 + metres / (95 + night * 45)), 260);
}

/** Strength of the wind over that in the street: more, the higher one is. */
export function windAt(height: number, built: number): number {
  const free = (clamp(height, 1.7, 450) / 10) ** 0.2;
  // Among houses the wind passes overhead until one is above the roofs.
  const down = 0.4 + 0.6 * Math.exp(-built / 9);
  const above = ease(built * 0.7, built * 1.7 + 6, height);
  return free * (down + (1 - down) * above);
}

/** Quietest that still gets a voice, in decibels. */
const FAINT = -47;

/**
 * Picks who may sound: the loudest first, not too many of a kind, and none from
 * nearly the same direction as a louder one of its kind, which then speaks for
 * both. Those that sound already are kept a little longer.
 */
export function choose(
  all: Voice[],
  most: number,
  sounding: ReadonlySet<number>,
): Voice[] {
  const bonus = (v: Voice) => v.loud + (sounding.has(v.key) ? 5 : 0);
  const sorted = all
    .filter((v) => bonus(v) > FAINT)
    .sort((a, b) => bonus(b) - bonus(a));
  const picked: Voice[] = [];
  const more: number[] = [];
  const count: Partial<Record<Kind, number>> = {};
  for (const v of sorted) {
    let same = -1;
    for (let i = 0; i < picked.length && same < 0; i++) {
      const p = picked[i];
      if (p.kind !== v.kind) continue;
      const cos =
        (p.dx * v.dx + p.dy * v.dy + p.dz * v.dz) / (p.far * v.far + 1e-6);
      if (cos > 0.72 || (p.far < 6 && v.far < 25)) same = i;
    }
    if (same >= 0) more[same] += 10 ** (v.loud / 10);
    else if (
      picked.length < most &&
      (count[v.kind] ?? 0) < natures[v.kind].most &&
      // Nobody hears what is that much fainter than the loudest.
      (!picked.length || v.loud > picked[0].loud - 34)
    ) {
      picked.push(v);
      more.push(10 ** (v.loud / 10));
      count[v.kind] = (count[v.kind] ?? 0) + 1;
    }
  }
  return picked.map((v, i) => ({
    ...v,
    loud: Math.min(10 * Math.log10(more[i]), v.loud + 5),
  }));
}

/** The middle of the Dubai Fountain, see landmarks/fountain.ts. */
const SHOW = [178, 180] as const;
/** Places among its rings: x, z, the kind of ring and the size. */
const RINGS = [
  [0, 0, 0, 3],
  [39, -20, 1, 1.6],
  [-39, 6, 1, 1.6],
  [60, -14, 3, 1.5],
  [-52, 26, 4, 1.5],
] as const;

/** How fast its figures change, as in the shader; a test compares the two. */
export const FIGURES = 0.15;
/** Share of its height at which a ring of the Dubai Fountain plays. */
export function playing(ring: number, time: number): number {
  return ease(-0.35, 0.9, Math.sin(time * FIGURES + ring * 1.7));
}
/** Whether the tallest jets of its middle ring shoot up right now. */
export const shooting = (time: number) =>
  Math.sin((time * FIGURES) / 2 + 1) > 0.94;

/** What the page knows beyond the tiles, see sounds.py and flags.py. */
export interface Extras {
  /** x, z and size of things by kind. */
  places: Partial<Record<Kind, readonly number[]>>;
  /** x, z, height and picture of flags. */
  flags: readonly (readonly number[])[];
  /** Building sites and what works there. */
  sites?: readonly Works[];
}
/** One building site as it is heard. */
export interface Works {
  x: number;
  z: number;
  /** Height of the floor that is being built. */
  high: number;
  /** Whether a motor of one of its cranes runs at a moment. */
  crane?: (
    time: number,
  ) => { x: number; y: number; z: number; loud: number } | null;
  /** Places of welders and whether they work at a moment. */
  arcs: readonly (readonly [x: number, z: number, y: number])[];
}
const EMPTY: Extras = { places: {}, flags: [] };
/** Flag of the Union, 123 m tall, beside the Etihad Museum. */
const UNION = [-1390, -3850, 118, 0] as const;

/** Names in sounds.json, and the kind each stands for. */
const names: Record<string, Kind> = {
  fountain: "spray",
  transformer: "transformer",
  cooling: "cooling",
  escalator: "escalator",
  vent: "shaft",
  pontoon: "pontoon",
};

/** Reads both files; whatever is not a list of numbers counts as nothing. */
export function readExtras(places: unknown, flags: unknown): Extras {
  const numbers = (v: unknown, step: number): v is number[] =>
    Array.isArray(v) &&
    v.length % step === 0 &&
    v.every((q) => Number.isFinite(q));
  const out: Partial<Record<Kind, number[]>> = {};
  if (places && typeof places === "object")
    for (const [name, list] of Object.entries(places))
      if (Object.hasOwn(names, name) && numbers(list, 3))
        out[names[name]] = list;
  return {
    places: out,
    flags: Array.isArray(flags)
      ? flags.filter((f): f is number[] => numbers(f, 4) && f[2] > 0)
      : [],
  };
}

/** Level of the beds, which come from all around. */
export interface Air {
  /** Decibels and upper end of the wind. */
  wind: number;
  bright: number;
  /** The city's machines, too many to tell apart. */
  hum: number;
  /** 0 in the open, 1 deep in a tunnel; and how much of it echoes. */
  inside: number;
  echo: number;
  /** Decibels of rain all around, of a storm, and of the grit it carries. */
  rain: number;
  storm: number;
  grit: number;
}

const kindOf: Record<number, Kind> = {
  [PALM]: "palm",
  [LEAVES]: "leaves",
  [SCRUB]: "scrub",
  [WALL]: "wall",
  [ROOF]: "roof",
  [LOUVRE]: "louvre",
  [CORNER]: "corner",
};

/** Everything around the listener that is known to make a sound. */
/** Steps in which the surroundings are gone through. */
export const PARTS = 3;

export class Surroundings {
  tiles = new Map<string, TileSounds>();
  shores = new Map<string, Float32Array>();
  /** Whether each piece of a shore is a beach: 0 not known yet, 1 or 2 if not. */
  private beaches = new WeakMap<Float32Array, Uint8Array>();
  extras = EMPTY;
  private corner: [number, number];
  constructor(index: Pick<MapIndex, "x0" | "z0">) {
    this.corner = [index.x0, index.z0];
  }

  tileAt(x: number, z: number): [i: number, j: number] {
    const [x0, z0] = this.corner;
    return [Math.floor((x - x0) / TILE), Math.floor((z - z0) / TILE)];
  }

  /** Tiles that reach within `range` metres of a place. */
  *near(x: number, z: number, range: number) {
    const [x0, z0] = this.corner;
    const [i0, j0] = this.tileAt(x - range, z - range);
    const [i1, j1] = this.tileAt(x + range, z + range);
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const tile = this.tiles.get(`${i}_${j}`);
        if (tile)
          yield [tile, x0 + (i + 0.5) * TILE, z0 + (j + 0.5) * TILE] as const;
      }
  }

  /** 1 on loose sand, 2 elsewhere and 0 while the tile is not there. */
  private sandy(x: number, z: number): number {
    const [i, j] = this.tileAt(x, z);
    const tile = this.tiles.get(`${i}_${j}`);
    if (!tile) return 0;
    const u = Math.floor((x - this.corner[0] - i * TILE) / SAND);
    const v = Math.floor((z - this.corner[1] - j * TILE) / SAND);
    return tile.sand[v * (TILE / SAND) + u] === 1 ? 1 : 2;
  }

  /** Mean height of the houses around a place. */
  built(x: number, z: number): number {
    const [i, j] = this.tileAt(x, z);
    const tile = this.tiles.get(`${i}_${j}`);
    if (!tile) return 0;
    const side = TILE / BUILT;
    const u = (x - this.corner[0] - i * TILE) / BUILT - 0.5;
    const v = (z - this.corner[1] - j * TILE) / BUILT - 0.5;
    let [sum, all] = [0, 0];
    for (let b = Math.floor(v) - 1; b <= v + 2; b++)
      for (let a = Math.floor(u) - 1; a <= u + 2; a++) {
        const w = Math.max(2.1 - Math.hypot(a - u, b - v), 0);
        if (a < 0 || b < 0 || a >= side || b >= side) continue;
        sum += tile.built[b * side + a] * w;
        all += w;
      }
    return all ? sum / all : 0;
  }

  /** Floor space around a place, weighed by distance: about 1 in Downtown. */
  private city(x: number, z: number, y: number): number {
    let sum = 0;
    for (const [tile, cx, cz] of this.near(x, z, 900))
      for (let k = 0; k < 64; k++) {
        if (!tile.floors[k]) continue;
        const dx = cx - TILE / 2 + ((k % 8) + 0.5) * 250 - x;
        const dz = cz - TILE / 2 + ((k >> 3) + 0.5) * 250 - z;
        const d = Math.hypot(dx, dz, y * 0.8);
        if (d < 1100) sum += tile.floors[k] / (1 + (d / 330) ** 2);
      }
    return sum / 2500;
  }

  /** How far the listener is below a bridge, in a tunnel or under a deck. */
  private cover({ x, y, z }: Ear): [inside: number, tunnel: boolean] {
    // Whoever is lower than one can stand has something overhead.
    let [most, tunnel] = [0.85 * ease(-0.5, -1.5, y), false];
    for (const [{ covers }, cx, cz] of this.near(x, z, 40)) {
      const [px, pz] = [x - cx, z - cz];
      for (let k = 0; k < covers.length; k += COVER) {
        const [ax, az] = [covers[k], covers[k + 1]];
        const [bx, bz] = [covers[k + 2] - ax, covers[k + 3] - az];
        const half = covers[k + 4];
        const t = clamp(
          ((px - ax) * bx + (pz - az) * bz) / (bx * bx + bz * bz || 1),
          0,
          1,
        );
        const off = Math.hypot(px - ax - bx * t, pz - az - bz * t);
        if (off > half + 4) continue;
        if (y < covers[k + 5] - 1 || y > covers[k + 6]) continue;
        const deep = covers[k + 7] === 1;
        const share =
          ease(half + 4, half * 0.4, off) * (deep ? 1 : ease(3, 9, half) * 0.6);
        if (share > most) [most, tunnel] = [share, deep];
      }
    }
    return [most, tunnel];
  }

  air(ear: Ear, gust: number): Air {
    const built = this.built(ear.x, ear.z);
    const [cover, tunnel] = this.cover(ear);
    const inside = cover * (tunnel ? 1 : 0.55);
    const own = Math.min(ear.speed / 60, 1) * 0.5;
    // Thin air far above the city moves fast but carries less sound.
    const thin = 1 - 0.55 * ease(2500, 30000, ear.y);
    const force =
      (gust * windAt(ear.y, built) + own) * (1 - 0.8 * inside) * thin;
    const city = this.city(ear.x, ear.z, ear.y);
    // Up in the air there is nothing near for rain to fall on.
    const wet = 20 * Math.log10(Math.max(ear.rain * (1 - 0.94 * inside), 1e-4));
    const blow = 20 * Math.log10(Math.max(ear.dust * force, 1e-4));
    return {
      rain: -9 + wet - 13 * ease(6, 120, ear.y),
      storm: -7 + blow,
      grit: -13 + 1.4 * blow - 9 * ease(4, 90, ear.y),
      wind: -11 + 20 * Math.log10(Math.max(force, 0.05)),
      bright: clamp(700 + 2300 * force ** 1.4, 400, 7000),
      hum:
        -16 +
        8 * Math.log10(Math.max(city, 1e-4)) -
        3 * ear.night -
        9 * inside -
        6 * ease(150, 900, ear.y),
      inside,
      echo: cover * (tunnel ? 1 : 0.5),
    };
  }

  /** Everything that might be heard, loud or faint. */
  voices(ear: Ear, gustAt: (x: number, z: number) => number): Voice[] {
    const out: Voice[] = [];
    for (let part = 0; part < PARTS; part++)
      this.collect(part, ear, gustAt, out);
    return out;
  }

  /** The same in small steps, one of PARTS at a time. */
  collect(
    part: number,
    ear: Ear,
    gustAt: (x: number, z: number) => number,
    out: Voice[],
  ) {
    const { x, y, z } = ear;
    const add: Add = (kind, px, py, pz, extra, rate = 1, far) => {
      const [dx, dy, dz] = [px - x, py - y, pz - z];
      const d = far ?? Math.sqrt(dx * dx + dy * dy + dz * dz);
      const { level, wind, far: reach } = natures[kind];
      // Whoever races past something would only hear it click.
      if (reach < ear.speed * 1.2) return;
      let loud = level + extra + falloff(kind, d);
      // Even a gust would not make it loud enough.
      if (loud < FAINT - 8 - 7.5 * wind) return;
      if (wind)
        loud +=
          20 *
          wind *
          Math.log10(
            Math.max(gustAt(px, pz) * (clamp(py, 2, 200) / 10) ** 0.14, 0.05),
          );
      if (loud < FAINT - 8) return;
      out.push({
        key: place(kind, px, pz),
        kind,
        dx,
        dy,
        dz,
        far: Math.max(d, 0.5),
        loud,
        rate,
        x: px,
        z: pz,
      });
    };
    if (part === 0 && y < 420) this.tileVoices(ear, add);
    if (part === 1 && y < 1500) this.shoreVoices(ear, add);
    if (part !== 2) return;
    if (y < 400) this.extraVoices(ear, add);
    if (y < 420) this.siteVoices(ear, add);
    this.show(ear, add);
    // Over open water, away from any shore, wavelets lap below.
    if (ear.ground !== null && ear.ground < 0.3 && y < 60)
      add("chop", x + 4, 0, z + 3, 0);
    if (ear.dunes > 0.1 && y < 40) {
      // Sand runs over the crest that lies upwind.
      const [px, pz] = [x - 5.5, z - 5.5];
      add("sand", px, 0.2, pz, 10 * Math.log10(ear.dunes) - 3);
    }
  }

  private tileVoices(ear: Ear, add: Add) {
    const { x, y, z } = ear;
    const range = 140;
    for (const [tile, cx, cz] of this.near(x, z, range)) {
      const [u, v] = [x - cx + TILE / 2, z - cz + TILE / 2];
      const i0 = clamp(Math.floor((u - range) / CELL), 0, CELLS - 1);
      const i1 = clamp(Math.floor((u + range) / CELL), 0, CELLS - 1);
      const j0 = clamp(Math.floor((v - range) / CELL), 0, CELLS - 1);
      const j1 = clamp(Math.floor((v + range) / CELL), 0, CELLS - 1);
      for (let j = j0; j <= j1; j++)
        for (
          let k = tile.from[j * CELLS + i0];
          k < tile.from[j * CELLS + i1 + 1];
          k++
        ) {
          const s = tile.spots;
          const o = k * SPOT;
          const [px, pz] = [s[o] + cx, s[o + 1] + cz];
          if (Math.abs(px - x) > range || Math.abs(pz - z) > range) continue;
          const kind = kindOf[s[o + 3]];
          if (ear.rain > 0.05) {
            const wet = 20 * Math.log10(ear.rain);
            const own = 0.92 + 0.16 * hash(pz, px);
            if (kind === "palm" || kind === "leaves")
              add(
                "patter",
                px,
                s[o + 2],
                pz,
                10 * Math.log10(s[o + 4]) + wet,
                own,
              );
            else if (kind === "louvre") add("drum", px, s[o + 2], pz, wet, own);
            // Roofs of towers drain at their corners.
            else if (kind === "corner") add("gutter", px, 0.4, pz, wet, own);
          }
          let extra = 10 * Math.log10(s[o + 4]);
          let py = s[o + 2];
          let rate = 0.92 + 0.16 * hash(px, pz);
          if (kind === "roof") {
            // The edge of the roof hides machines from the street.
            if (y < py) extra -= 5;
            if (ear.night) extra -= 2;
          } else if (kind === "corner") {
            if (y > py + 15) continue;
            // It whistles all the way up, loudest next to the listener.
            py = Math.min(py, y + 5);
            rate = 0.72 + 0.5 * windAt(py, 0) * 0.5 + 0.12 * hash(pz, px);
          } else if (kind === "palm" || kind === "leaves")
            // A crown rustles from all its leaves, not from its middle.
            py += clamp(y - py, -1.5, 1.5);
          add(kind, px, py, pz, extra, rate);
        }
    }
  }

  private shoreVoices(ear: Ear, add: Add) {
    const { x, y, z } = ear;
    const [x0, z0] = this.corner;
    let [sx, sz, all, near] = [0, 0, 0, Infinity];
    const range = 1500;
    for (const [key, shore] of this.shores) {
      const [bi, bj] = key.split("_").map(Number);
      const [cx, cz] = [x0 + bi * BLOCK, z0 + bj * BLOCK];
      if (
        Math.abs(cx + BLOCK / 2 - x) > BLOCK / 2 + range ||
        Math.abs(cz + BLOCK / 2 - z) > BLOCK / 2 + range
      )
        continue;
      let sand = this.beaches.get(shore);
      if (!sand) {
        sand = new Uint8Array(shore.length / SHORE);
        this.beaches.set(shore, sand);
      }
      const [lx, lz] = [x - cx, z - cz];
      for (let k = 0, q = 0; k < shore.length; k += SHORE, q++) {
        const [ux, uz] = [shore[k] - lx, shore[k + 1] - lz];
        const square = ux * ux + uz * uz;
        if (square > range * range) continue;
        const [px, pz, d] = [ux + x, uz + z, Math.sqrt(square)];
        const [ox, oz] = [shore[k + 2], shore[k + 3]];
        // Small bays have small waves.
        const open = ease(80, 1300, shore[k + 4]);
        // Further away nobody could tell a beach from a wall.
        if (d <= 700 && !sand[q]) {
          const near = this.sandy(px - ox * 12, pz - oz * 12);
          sand[q] = near === 2 ? this.sandy(px - ox * 28, pz - oz * 28) : near;
        }
        const beach = d > 700 ? open > 0.8 : sand[q] === 1;
        if (beach && open > 0.03) {
          const w = (open * (d > 700 ? 0.6 : 1)) / Math.max(d, 25) ** 2;
          sx += (px - x) * w;
          sz += (pz - z) * w;
          all += w;
          near = Math.min(near, d);
        }
        if (d > 330) continue;
        if (beach) add("breaker", px, 0, pz, -9 * (1 - open) - 2 * ear.night);
        else add("wall", px, 0, pz, -7 + 7 * open, 0.94 + 0.12 * hash(px, pz));
      }
    }
    if (!all || near > range) return;
    const [px, pz] = [x + sx / all, z + sz / all];
    // All of the beach together: a row of sounds, so it carries far.
    const share =
      10 * Math.log10(clamp(all * 26 * Math.max(near, 25), 0.01, 3));
    // From close by one hears the single waves instead.
    const single = 6 * ease(110, 15, near);
    const loud = share - 2 * ear.night - single;
    add("surf", px, 0, pz, loud, 1, Math.hypot(near, y));
  }

  private extraVoices(ear: Ear, add: Add) {
    const { x, y, z } = ear;
    for (const [kind, list] of Object.entries(this.extras.places) as [
      Kind,
      readonly number[],
    ][]) {
      const { far } = natures[kind];
      for (let k = 0; k < list.length; k += 3) {
        const [px, pz, size] = [list[k], list[k + 1], list[k + 2]];
        if (Math.abs(px - x) > far || Math.abs(pz - z) > far) continue;
        let [on, extra, py] = [kind, 0, 1.5];
        if (kind === "spray") {
          extra = 14 * Math.log10(clamp(size, 1.5, 16) / 4);
          // Wide basins have tall jets.
          if (size > 11) [on, extra] = ["jets", extra - 13];
        } else if (kind === "transformer" || kind === "cooling") {
          extra = 6 * Math.log10(clamp(size, 2, 60) / 6);
          py = kind === "cooling" ? 9 : 1.5;
          // From the fence around it, not from its middle.
          const d = Math.hypot(px - x, pz - z);
          const reach = Math.min(size * 0.7, d * 0.8);
          add(
            on,
            px - ((px - x) / (d || 1)) * reach,
            py,
            pz - ((pz - z) / (d || 1)) * reach,
            extra,
          );
          continue;
        } else if (kind === "pontoon") py = 0;
        add(on, px, py, pz, extra, 0.94 + 0.12 * hash(px, pz));
      }
    }
    for (const [px, pz, tall] of [...this.extras.flags, UNION]) {
      if (Math.abs(px - x) > 260 || Math.abs(pz - z) > 260) continue;
      const size = tall / 14;
      // Large cloth beats slowly, see flags.ts.
      const rate = clamp(1.05 / size ** 0.42, 0.42, 1.25);
      add("flag", px, tall * 0.85, pz, 13 * Math.log10(size), rate);
      if (tall < 25)
        add(
          "halyard",
          px,
          Math.min(tall * 0.5, y + 1),
          pz,
          -2,
          1 / size ** 0.2,
        );
    }
  }

  /** Building sites: hammers and grinders by day, cranes and arcs as one sees them. */
  private siteVoices(ear: Ear, add: Add) {
    const { x, z, time } = ear;
    const works = !rests(ear.night > 0.9, ear.rain, ear.dust);
    this.extras.sites?.forEach((site, i) => {
      const [dx, dz] = [site.x - x, site.z - z];
      if (Math.abs(dx) > 470 || Math.abs(dz) > 470) return;
      const own = hash(site.x, site.z);
      const turn = own * 6.283;
      const at = (r: number, a: number): [number, number] => [
        site.x + Math.cos(turn + a) * r,
        site.z + Math.sin(turn + a) * r,
      ];
      // Nets hang from the upper floors.
      const [nx, nz] = at(16, 2);
      if (site.high > 12)
        add("net", nx, site.high * 0.8, nz, 0, 0.9 + 0.2 * own);
      const [gx, gz] = at(24, 4);
      add("generator", gx, 1, gz, ear.night ? 0 : -4, 0.94 + 0.12 * own);
      if (!works) return;
      // Trades take turns, so that a site is never the same for long.
      const shift = Math.floor(time / 45 + own * 9);
      const now = (k: number) => hash(shift + k * 3.7, i + 0.5);
      const floor = site.high * (0.35 + 0.6 * now(1));
      const [hx, hz] = at(12, now(2) * 6);
      if (now(3) < 0.72) add("hammer", hx, floor, hz, 0, 0.9 + 0.2 * now(4));
      const [cx, cz] = at(14, now(5) * 6);
      if (now(6) < 0.34)
        add(
          "grinder",
          cx,
          site.high * (0.2 + 0.7 * now(7)),
          cz,
          0,
          0.94 + 0.14 * own,
        );
      const [bx, bz] = at(34, now(8) * 6);
      if (now(9) < 0.3) add("beeper", bx, 1, bz, 0, 0.93 + 0.16 * own);
      const crane = site.crane?.(time);
      if (crane)
        add("crane", crane.x, crane.y, crane.z, crane.loud, 0.9 + 0.2 * own);
      for (const [ax, az, ay] of site.arcs)
        if (
          Math.abs(ax - x) < 90 &&
          Math.abs(az - z) < 90 &&
          burning(ax, az, time)
        )
          add("arc", ax, ay, az, 0, 0.95 + 0.1 * own);
    });
  }

  /** The Dubai Fountain, in step with the jets one sees. */
  private show(ear: Ear, add: Add) {
    const [cx, cz] = SHOW;
    if (Math.hypot(cx - ear.x, cz - ear.z) > 1100) return;
    for (const [dx, dz, ring, size] of RINGS) {
      const high = playing(ring, ear.time);
      const extra = 10 * Math.log10(size) + 20 * Math.log10(0.12 + 0.88 * high);
      add("jets", cx + dx, 3 + 12 * high, cz + dz, extra, 0.9 + 0.1 * high);
    }
  }
}

type Add = (
  kind: Kind,
  x: number,
  y: number,
  z: number,
  extra: number,
  rate?: number,
  far?: number,
) => void;

/** A number for a thing at a place, exact to a metre. */
const place = (kind: Kind, x: number, z: number) =>
  kind === "surf" || kind === "chop" || kind === "sand"
    ? order.indexOf(kind)
    : (Math.round(x + 131072) * 262144 + Math.round(z + 131072)) * 32 +
      order.indexOf(kind) +
      32;

// ----- waves ---------------------------------------------------------------

/** The hash of the shaders, so that the wave one hears is the one one sees. */
export function hash12(x: number, y: number): number {
  const part = (v: number) => v - Math.floor(v);
  let [a, b, c] = [part(x * 0.1031), part(y * 0.1031), part(x * 0.1031)];
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
  a += d;
  b += d;
  c += d;
  return part((a + b) * c);
}

/** Red, green, blue and alpha of the city's noise at a place, as in surf.ts. */
export function noiseAt(data: ArrayLike<number>, x: number, z: number) {
  const size = Math.sqrt(data.length / 4);
  const [u, v] = [x * 0.0165 - 0.5, z * 0.0165 - 0.5];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const [f, g] = [u - i, v - j];
  const wrap = (q: number) => ((q % size) + size) % size;
  const read = (a: number, b: number, c: number) =>
    data[(wrap(b) * size + wrap(a)) * 4 + c] / 255;
  return [0, 1, 2, 3].map(
    (c) =>
      (read(i, j, c) * (1 - f) + read(i + 1, j, c) * f) * (1 - g) +
      (read(i, j + 1, c) * (1 - f) + read(i + 1, j + 1, c) * f) * g,
  );
}

export interface Wave {
  number: number;
  /** When it runs up the sand, on the clock of the picture. */
  time: number;
  /** When it falls over further out. */
  breaks: number;
  /** About 0.2 to 1.4. */
  size: number;
}

/** Waves keep ahead of or behind their neighbours; `noise` is from noiseAt. */
const lagOf = (noise: readonly number[]) => noise[3] * 1.25 + 0.11;

/** One wave at one stretch of beach, as surf.ts draws it. */
export function waveOf(number: number, noise: readonly number[]): Wave {
  const size =
    (0.4 + 0.6 * hash12(number, 3.7)) *
    (0.95 + 0.5 * Math.sin(noise[2] * 9 + number * 2.4));
  const time = (number - lagOf(noise)) * BEAT;
  return { number, time, breaks: time - travel(2 + 6 * size), size };
}
/** Number of the first wave that reaches a stretch of beach after a moment. */
export const waveAfter = (time: number, noise: readonly number[]) =>
  Math.floor(time / BEAT + lagOf(noise)) + 1;
