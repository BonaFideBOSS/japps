// Reads a description with the eyes of a strict teacher: every word must be known,
// every number possible. Used by the tests and by the quick look of the authors.
import { fieldsOn, levelsOf, pick, readFields, ringOf } from "./plan";
import type { Part, Sides, Tower } from "./words";

const COLOR = /^#[0-9a-f]{6}$/i;
/** What each kind of skin understands besides its colour and `out`. */
export const SKINS: Record<string, string[]> = {
  wall: ["joints", "metal"],
  windows: "glass each size sill deep tall mirror metal".split(" "),
  glass: "glass each band deep mirror metal tall".split(" "),
  balcony:
    "glass each rail edge tint deep band share gap wave round join every mirror metal".split(
      " ",
    ),
  loggia: "glass each size rail tint sill band deep metal".split(" "),
  decks: ["each", "band"],
  raw: ["each", "share", "back"],
  slats: ["size", "share", "way", "back", "metal"],
  holes: ["size", "share", "form", "back", "metal"],
  checks: ["size", "back", "metal"],
  shops: ["glass", "each", "band"],
  lobby: ["glass", "each", "band"],
  lit: ["share"],
  net: [],
  green: [],
};
const KEYS = {
  tower:
    "id name at front floors height skins parts road guess source seen photos".split(
      " ",
    ),
  part: "plan round cut notch bow from to high at turn taper lean twist turnEach sides levels roof rim rimColor frames fins lines boxes plates crown words garden".split(
    " ",
  ),
  frame: "side color skin u from to over bar out deep closed".split(" "),
  fins: "side color skin u each from to over wide out far".split(" "),
  lines: "side color skin every at from to high out far".split(" "),
  box: "side color skin u from to out".split(" "),
  plate: "side color skin points holes thick out across".split(" "),
  crown:
    "is plan at turn high up out thick wide each arm corners color skin".split(
      " ",
    ),
  word: "text side u at high color on".split(" "),
  garden: "color pool at palms lawn".split(" "),
};
const CROWNS =
  "box lid screen spire dome pergola hip helipad crane posts wedge comb".split(
    " ",
  );
const WORDS: Record<string, string[]> = {
  way: ["level", "upright", "waves"],
  form: ["square", "round", "diamond", "hex"],
  rail: ["solid", "glass", "bars"],
};
/** Least and most of a number, where it is not simply a few metres. */
const LIMITS: Record<string, [number, number]> = {
  front: [0, 360],
  turn: [-360, 360],
  twist: [-400, 400],
  turnEach: [-90, 90],
  each: [0.2, 40],
  share: [0, 1],
  mirror: [0, 2],
  tall: [1, 6],
  deep: [0, 9],
  out: [-12, 12],
  band: [0, 4],
  sill: [0, 4],
  bar: [0.2, 6],
  over: [0, 40],
  round: [0, 40],
  cut: [0, 40],
  every: [1, 40],
  rim: [0, 12],
  high: [0, 90],
  arm: [5, 80],
  palms: [0, 80],
};

/** What is wrong with a description, in words that help to mend it. */
export function problems(tower: Tower): string[] {
  const out: string[] = [];
  const say = (where: string, what: string) => out.push(`${where}: ${what}`);
  const keys = (where: string, thing: object, known: string[]) => {
    for (const key of Object.keys(thing))
      if (!known.includes(key))
        say(where, `unknown word "${key}", known are ${known.join(", ")}`);
  };
  const values = (where: string, thing: object) => {
    for (const [key, v] of Object.entries(thing)) {
      const limit = LIMITS[key];
      if (limit && typeof v === "number" && !(v >= limit[0] && v <= limit[1]))
        say(where, `${key} ${v} is not between ${limit[0]} and ${limit[1]}`);
      if (/color$|^(glass|back|edge|tint|roof|on)$/i.test(key))
        if (typeof v !== "string" || !COLOR.test(v))
          say(where, `${key} "${v}" is no colour like #d8d4cb`);
      if (WORDS[key] && !WORDS[key].includes(v as string))
        say(where, `${key} "${v}", known are ${WORDS[key].join(", ")}`);
    }
  };
  keys("tower", tower, KEYS.tower);
  if (!tower.floors?.length) return [...out, "tower: no floors"];
  for (const [count, height] of tower.floors)
    if (!(count >= 1 && count <= 130 && height >= 2.4 && height <= 16))
      say("floors", `${count} storeys of ${height} m`);
  const levels = levelsOf(tower);
  if (tower.height && Math.abs(levels.total / tower.height - 1) > 0.04)
    say(
      "floors",
      `add up to ${levels.total.toFixed(1)} m, the roof lies at ${tower.height} m`,
    );
  const skins = tower.skins ?? {};
  for (const [name, skin] of Object.entries(skins)) {
    const where = `skin ${name}`;
    if (!/^[a-zA-Z][\w-]*$/.test(name)) say(where, "a name of letters, please");
    const known = SKINS[skin.is];
    if (!known) {
      say(where, `is "${skin.is}", known are ${Object.keys(SKINS).join(", ")}`);
      continue;
    }
    keys(where, skin, ["is", "color", "out", ...known]);
    values(where, skin);
  }
  const used = new Set<string>();
  const skin = (where: string, name?: string) => {
    if (!name) return;
    used.add(name);
    if (!skins[name]) say(where, `no skin "${name}"`);
  };
  tower.parts.forEach((part, k) => {
    checkPart(tower, part, `part ${k + 1}`, { say, keys, values, skin });
  });
  for (const name of Object.keys(skins))
    if (!used.has(name)) say(`skin ${name}`, "is never used");
  return out;
}

interface Tools {
  say: (where: string, what: string) => void;
  keys: (where: string, thing: object, known: string[]) => void;
  values: (where: string, thing: object) => void;
  skin: (where: string, name?: string) => void;
}

function checkPart(tower: Tower, part: Part, where: string, tools: Tools) {
  const { say, keys, values, skin } = tools;
  const levels = levelsOf(tower);
  keys(where, part, KEYS.part);
  values(where, part);
  const from = part.from ?? 0;
  const to = part.to ?? levels.count;
  if (!part.high && !(to > from)) say(where, `from ${from} to ${to}`);
  if (to > levels.count + 0.01)
    say(where, `to ${to}, but there are only ${levels.count} storeys`);
  // Without the map an outline of 40 by 40 metres has to do.
  const map = [
    [-20, 20],
    [20, 20],
    [20, -20],
    [-20, -20],
  ] as [number, number][];
  let ring: ReturnType<typeof ringOf>;
  try {
    ring = ringOf(part, map);
  } catch (error) {
    say(where, `plan: ${error}`);
    return;
  }
  const drawn =
    typeof part.plan === "object" &&
    !Array.isArray(part.plan) &&
    "map" in part.plan;
  const wide = Math.max(...ring.p.map(([x, z]) => Math.hypot(x, z)));
  if (!(wide > 1 && wide < 260))
    say(where, `plan reaches ${wide.toFixed(0)} m`);
  const names = new Set(ring.sides.flatMap((s) => s.names));
  const sides = (at: string, spec: Sides) => {
    const list = typeof spec === "string" ? { all: spec } : spec;
    for (const [name, text] of Object.entries(list)) {
      if (!names.has(name) && !drawn)
        say(at, `no side "${name}", there are ${[...names].join(", ")}`);
      try {
        const all = readFields(text);
        const read = (g: typeof all) => {
          for (const v of g.list)
            if ("list" in v) read(v);
            else skin(`${at}, ${name}`, v.skin);
        };
        read(all);
        if (drawn) continue;
        for (const side of ring.sides) {
          // Another name may suit this side better.
          if (pick(list, side) !== text) continue;
          const fixed = [...text.matchAll(/:([\d.]+)/g)];
          const sum = fixed.reduce((s, [, m]) => s + Number(m), 0);
          if (!/x\(/.test(text) && sum > side.length * 1.06)
            say(
              at,
              `fields of ${name} need ${sum.toFixed(1)} m, it has ${side.length.toFixed(1)}`,
            );
          fieldsOn(text, side.length);
        }
      } catch (error) {
        say(at, `${name}: ${error}`);
      }
    }
  };
  sides(`${where} sides`, part.sides);
  for (const level of part.levels ?? []) {
    const at = `${where} levels ${level.from} to ${level.to}`;
    keys(at, level, ["from", "to", "sides"]);
    if (
      level.from < from - 0.01 ||
      level.to > to + 0.01 ||
      level.to <= level.from
    )
      say(at, `the part goes from ${from} to ${to}`);
    sides(at, level.sides);
  }
  const every = <T extends { side?: string; skin?: string }>(
    kind: keyof typeof KEYS,
    list: T[] | undefined,
    look?: (thing: T, at: string) => void,
  ) =>
    list?.forEach((thing, i) => {
      const at = `${where} ${kind} ${i + 1}`;
      keys(at, thing, KEYS[kind]);
      values(at, thing);
      skin(at, thing.skin);
      if (thing.side && !names.has(thing.side) && !drawn)
        say(at, `no side "${thing.side}"`);
      look?.(thing, at);
    });
  every("frame", part.frames);
  every("fins", part.fins);
  every("lines", part.lines);
  every("box", part.boxes);
  every("plate", part.plates);
  every("crown", part.crown, (c, at) => {
    if (!CROWNS.includes(c.is))
      say(at, `is "${c.is}", known are ${CROWNS.join(", ")}`);
  });
  if (part.garden) {
    keys(`${where} garden`, part.garden, KEYS.garden);
    values(`${where} garden`, part.garden);
  }
  // Nothing written ever stands above the edge of a roof.
  const lids = (part.crown ?? []).filter(
    (c) => c.is === "lid" || c.is === "box",
  );
  const hat = Math.max(
    part.rim ?? 1.2,
    ...lids.map((c) => (c.up ?? 0) + (c.high ?? c.thick ?? 0)),
  );
  const roof = levels.at(to) + hat;
  every("word", part.words, (w, at) => {
    const y = levels.at(w.at) + w.high * 0.6;
    if (y > roof)
      say(
        at,
        `"${w.text}" reaches ${y.toFixed(1)} m, the edge is at ${roof.toFixed(1)}`,
      );
    if (!(w.high >= 0.3 && w.high <= 9)) say(at, `letters of ${w.high} m`);
    if (levels.at(w.at) < levels.at(from))
      say(at, `"${w.text}" hangs below its part`);
  });
}
