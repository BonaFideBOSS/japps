// Rules of the finished city. Each one stands for a fault that was once in the map
// while every other test passed. The first part looks at all tiles as the map build
// wrote them, the second builds a few of them the way the game does, and the last one
// plays the page without a screen.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  alone,
  BALUSTERS,
  BARS,
  behind,
  beyond,
  bodyOf,
  built,
  closeOf,
  covered,
  faces,
  fromAbove,
  gardensOf,
  inSight,
  METAL,
  PLASTER,
  TILES,
  upright,
} from "./dubai-drive-faces.mjs";
import { answerFor, meshesOf, pageAt, pretend } from "./dubai-drive-page.mjs";
import {
  along,
  beside,
  boxOf,
  CROSSING,
  DECK,
  dot,
  Faults,
  game,
  HALL,
  HOME,
  HOUSE,
  has,
  holds,
  inLanes,
  LINK,
  METRO,
  map,
  mix,
  Net,
  ONEWAY,
  packed,
  ROCK,
  ROOF,
  Squares,
  sizeOf,
  spotsOf,
  stretch,
  survey,
  TANK,
  Tile,
  TRAM,
  total,
  UNPAVED,
  unit,
} from "./dubai-drive-tiles.mjs";

const { decodeLines } = await import(`${game}/format.ts`);
const { TILE } = await import(`${game}/grid.ts`);
const { measure, Mesh } = await import(`${game}/mesh.ts`);
const { ROAD_SIZE, roads } = await import(`${game}/roads.ts`);
const { Solid } = await import(`${game}/solid.ts`);
const { buildStreet } = await import(`${game}/street.ts`);
const { drawBoard, gantries } = await import(`${game}/verges.ts`);
const { heap } = await import(`${game}/rubble.ts`);
const { buildings } = await import(`${game}/buildings.ts`);
const { solids } = await import(`${game}/solids.ts`);
const { fitout, PLOT } = await import(`${game}/fitout.ts`);
const { buildTile } = await import(`${game}/geometry.ts`);
const { occupied, plant } = await import(`${game}/planting.ts`);
const { outlines } = await import(`${game}/homes/tile.ts`);
const { plotWalls } = await import(`${game}/homes/plot.ts`);

// ----- one walk over all tiles -----

const rules = [];
/**
 * A rule for the whole city. `look` sees every tile once and says where it is broken:
 * a place, what is wrong there, and how bad. Up to `most` of that may stay in the city,
 * because the open data itself is odd in places.
 */
function everywhere(title, { most = 0, unit: of, look, end }) {
  const faults = new Faults(most, of);
  rules.push({ look, end, faults });
  test(title, () => {
    walk();
    faults.check();
  });
}
let walked = false;
function walk() {
  if (walked) return;
  walked = true;
  for (const [i, j] of map.tiles) {
    const tile = new Tile(`${i}_${j}`);
    for (const { look, faults } of rules)
      look(tile, ({ x, z }, what, size) =>
        faults.add(`${tile.where(x, z)}: ${what}`, size),
      );
  }
  for (const { end, faults } of rules) end?.(faults);
}

test("every tile of the map is there to be looked at", () => {
  assert.ok(map.tiles.length > 1100, `${map.tiles.length} tiles`);
  for (const [i, j] of map.tiles)
    assert.ok(has(`tiles/${i}_${j}.bin`), `${i}_${j}`);
  for (const name of map.streets) assert.ok(has(`street/${name}.bin`), name);
});

// ----- streets -----

// 1,045 km of quiet streets lay bare: marked as junction areas, which only the fills
// draw, though no fill had been cut for them.
everywhere("every street has a surface between its kerbs", {
  unit: "m",
  most: 1000,
  look(tile, say) {
    for (const road of tile.roads.filter((r) => r.hollow)) {
      const [m, at] = stretch(road, 12, ({ x, z }) => !tile.paved(x, z));
      if (m > 20) say(at, `nothing on ${road.name}`, m);
    }
  },
});

// Steps are held in 16 bits, 1,310 m at most: a longer rail came back across the lanes.
everywhere("no line has a step that its numbers cannot hold", {
  unit: "lines",
  look(tile, say) {
    const all = [tile.arrays, tile.street.arrays].flatMap(Object.entries);
    for (const [name, steps] of all) {
      if (!/_xy$/.test(name) || !(steps instanceof Int16Array)) continue;
      const cut = steps.findIndex((v) => v > 32766 || v < -32767);
      if (cut >= 0)
        say({ x: 0, z: 0 }, `${name} holds ${steps[cut]} at ${cut}`);
    }
  },
});

const [PARAPET, HANDRAIL, CROWNED] = [0, 3, 5];
/** Barriers of some kinds that stand in the lanes of a road at their own height. */
const inTheWay = (codes) => (tile, say) => {
  for (const barrier of tile.barriers.filter((b) => codes.includes(b.code))) {
    const lane = ({ x, z, y }) => tile.lanesAt(x, z, y, 0.35).length > 0;
    const [m, at] = stretch(barrier, 2, lane);
    if (m > 3) say(at, `barrier ${barrier.code} in a lane`, m);
  }
};
everywhere("no guard rail, wall or fence runs through lanes", {
  ...{ unit: "m", most: 200, look: inTheWay([1, 2, 4, 6, 7, 8]) },
});
// Where a ramp joined, the parapets of both went on across the lanes of the other.
everywhere("no parapet runs across the lanes of a road at its height", {
  ...{ unit: "m", most: 500, look: inTheWay([PARAPET, CROWNED]) },
});

// Where lanes begin or end, both carriageways are moved a little so that their lines
// meet. Smoothing took the old place of the neighbour and cut the asphalt askew.
const ends = [];
everywhere("carriageways of main roads meet without a wedge between them", {
  unit: "m of wedges",
  most: 90,
  look(tile) {
    const [cx, cz] = tile.middle;
    for (const road of tile.roads) {
      const { line, long, kind, flag, half, hollow } = road;
      if (kind > 2 || hollow || flag & (UNPAVED | CROSSING) || long < 6)
        continue;
      for (const last of [0, 1]) {
        const p = last ? line.toReversed() : line;
        const place = { ...p[0], x: p[0].x + cx, z: p[0].z + cz };
        const flat = ({ x, z }) => [x, z];
        // Where the road goes once it has left the joint.
        const later = p.find((q) => Math.abs(q.s - p[0].s) > 12) ?? p.at(-1);
        const near = p.find((q) => Math.abs(q.s - p[0].s) > 2.5) ?? p[1];
        ends.push({
          ...{ road, last, half: half[last], tile: tile.name, ...place },
          cut: unit(flat(p[0]), flat(p[1])),
          way: unit(flat(near === later ? p[0] : near), flat(later)),
        });
      }
    }
  },
  end(faults) {
    const near = new Squares(8);
    for (const e of ends) near.add(e, [e.x, e.x, e.z, e.z], 8);
    /** The end that carries on from this one, whichever is closest. */
    const mate = (a) =>
      near
        .at(a.x, a.z)
        .filter((b) => {
          const oneway = a.road.flag & ONEWAY;
          if (a === b || a.road.name !== b.road.name) return false;
          if (oneway !== (b.road.flag & ONEWAY) || Math.abs(a.y - b.y) > 0.3)
            return false;
          if (oneway && a.last === b.last) return false;
          const ahead = dot([b.x - a.x, b.z - a.z], a.way);
          return dot(a.way, b.way) < -0.94 && Math.abs(ahead) < 1.2;
        })
        .map((b) => ({ b, far: Math.hypot(b.x - a.x, b.z - a.z) }))
        .sort((p, q) => p.far - q.far)[0]?.b;
    for (const a of ends) {
      const b = mate(a);
      if (!b || b.met || mate(b) !== a) continue;
      a.met = true;
      const into = unit(b.way, a.way);
      const across = [-into[1], into[0]];
      /** Both corners of a cut: how far across and how far along. */
      const corners = ({ x, z, cut, half }) =>
        [half, -half]
          .map((w) => [x - cut[1] * w, z + cut[0] * w])
          .map((p) => [dot(p, across), dot(p, into)])
          .sort((p, q) => p[0] - q[0]);
      const [ca, cb] = [corners(a), corners(b)];
      const on = ([p, q], u) => mix(p[1], q[1], (u - p[0]) / (q[0] - p[0]));
      const [lo, hi] = [
        Math.max(ca[0][0], cb[0][0]),
        Math.min(ca[1][0], cb[1][0]),
      ];
      if (hi - lo < 2) continue;
      const open = Math.max(...[lo, hi].map((u) => on(ca, u) - on(cb, u)));
      const at = [a.x, a.z].map(Math.round);
      if (open > 2) faults.add(`${a.tile} at ${at}: ${a.road.name}`, open);
    }
  },
});

/** How far a style of paving lies above the ground, see pavements() in street.ts. */
const lift = (style) => {
  if (style >= 30 && style < 36) return 0.038;
  return style === 8 || (style >= 36 && style < 40) ? 0.17 : 0.2;
};
// The build only knew stretches between two points of a road that lay high enough, and
// paved over the rest: over both carriageways of motorways where they dip into a tunnel.
everywhere("no pavement lies across a road that sinks or rises", {
  unit: "m",
  most: 60,
  look(tile, say) {
    for (const road of tile.street.arrays.q_r ? tile.roads : []) {
      if (road.kind > 7 || road.level || road.flag & UNPAVED) continue;
      const buried = (spot) => {
        if (spot.y > 0.16 || spot.covered) return false;
        const half = mix(...road.half, spot.share);
        const above = (style) => lift(style) > spot.y + 0.055;
        return [0, -0.85, 0.85, -0.42, 0.42].every((t) =>
          tile.paving(...beside(spot, half * t), above),
        );
      };
      const [m, at] = stretch(road, 1, buried);
      if (m > 3) say(at, `paving on ${road.name}`, m);
    }
  },
});

// A railing, lamps and the paving of the median stood on the tracks in the Marina,
// because the same piece of track climbs a bridge a kilometre further on.
everywhere("trams have their track to themselves", {
  unit: "m of track or lamps",
  most: 10,
  look(tile, say) {
    const tracks = tile.roads.filter((r) => r.kind === TRAM);
    if (!tracks.length) return;
    const barriers = new Net(tile.barriers, 1.2);
    for (const track of tracks)
      for (const spot of along(track, 4)) {
        const { x, z, y, long } = spot;
        if (Math.abs(y) > 0.02) continue;
        if (tile.paving(x, z)) say(spot, "paving on the tram", long);
        const railing = barriers.at(x, z, 1.2).some((b) => Math.abs(b.y) < 0.5);
        if (railing) say(spot, "a barrier on the tram", long);
      }
    const { u = [] } = tile.arrays;
    for (let k = 0; k < u.length; k += 5) {
      const [x, z] = [u[k] * 0.04, u[k + 1] * 0.04];
      for (const { road, right, y } of tile.net.at(x, z))
        if (road.kind === TRAM && Math.abs(right) < 1.2)
          if (Math.abs(y - u[k + 2] / 100) < 1)
            say({ x, z }, "a lamp on the tram");
    }
  },
});

// The rail on the ground ended where a road began to rise, the parapet of the bridge
// began many metres later, and both sides stayed open in between.
everywhere("barriers of motorways go on where the road begins to rise", {
  unit: "gaps of more than 8 m",
  most: 40,
  look(tile, say) {
    const rises = ({ kind, flag, top, low, long }) =>
      kind < 2 && !(flag & UNPAVED) && top > 0.3 && low === 0 && long > 30;
    const rising = tile.roads.filter(rises);
    if (!rising.length) return;
    const kept = tile.barriers.filter((b) => b.code !== HANDRAIL);
    const barriers = new Net(kept, 1.5);
    for (const road of rising)
      for (const side of [-1, 1]) {
        // The way since the last barrier, or null before the first one.
        let gap = null;
        for (const spot of along(road, 1)) {
          const half = mix(...road.half, spot.share);
          const edge = beside(spot, (half + 0.6) * side);
          if (!barriers.at(...edge, 1.3).length) {
            const next = tile.net.at(...edge, 0.8).some((q) => q.road !== road);
            // Where another road joins there is no edge to be guarded.
            if (!next) gap?.push(spot);
            continue;
          }
          // Open from the ground up to a low height, between two barriers.
          const long = total((gap ?? []).map((q) => q.long));
          const top = Math.max(0, ...(gap ?? []).map((q) => q.y));
          if (long > 8 && long < 150 && gap.some((q) => q.y < 0.02))
            if (top > 0.02 && top < 1.5)
              say(gap[0], `${Math.round(long)} m open on ${road.name}`);
          gap = [];
        }
      }
  },
});

// Widths are held in a byte, 31.9 m at most, and nothing filled the rest. A few roads end
// just there and need no more.
everywhere("the widest highways have asphalt out to their edge", {
  unit: "m",
  most: 600,
  look(tile, say) {
    const widest = 255 / 16;
    for (const road of tile.roads) {
      if (!road.level || road.kind > 8 || road.hollow) continue;
      if (road.flag & UNPAVED || Math.min(...road.half) < widest) continue;
      const bare = (spot) =>
        [widest + 0.15, -widest - 0.15].some(
          (out) => !tile.paved(...beside(spot, out), road),
        );
      const [m, at] = stretch(road, 4, bare);
      if (m > 4) say(at, `a bare strip beside ${road.name}`, m);
    }
  },
});

/** One kind of street furniture of a whole tile, as the game builds it. */
function furniture(tile, kind) {
  const rows = tile.things(kind).map(({ i }) => i);
  if (!rows.length) return [];
  const { arrays, meta } = tile.street;
  const only = { p_c: rows.map(() => 0) };
  for (const [name, n] of Object.entries({
    p_k: 1,
    p_xz: 2,
    p_y: 1,
    p_a: 1,
    p_m: 2,
    p_t: 1,
  }))
    only[name] = rows.flatMap((i) => [
      ...arrays[name].subarray(i * n, i * n + n),
    ]);
  return buildStreet({ arrays: only, meta }, 0, () => 0).mesh?.position ?? [];
}
// Three rows of red posts stand before the tip of a gore. They followed the main road,
// so where the ramp turns away they stood in its lane.
everywhere("red posts at the tips of gores keep out of the lanes", {
  unit: "posts",
  most: 20,
  look(tile, say) {
    const RED_POSTS = 46;
    const p = furniture(tile, RED_POSTS);
    let last = [Infinity, 0];
    for (let i = 0; i < p.length; i += 3) {
      const [x, y, z] = [p[i], p[i + 1], p[i + 2]];
      // One place for each post: its tip.
      if (y < 0.95 || Math.hypot(x - last[0], z - last[1]) < 0.3) continue;
      last = [x, z];
      const [hit] = tile.lanesAt(x, z, 0, 0.1);
      if (hit)
        say({ x, z }, `${inLanes(hit).toFixed(1)} m into ${hit.road.name}`);
    }
  },
});

/** The gantries of a tile with their plates; `at` gives a place along the frame. */
function framesOf({ arrays: { gf = [], gp = [] } }) {
  const plates = [];
  for (let i = 0; i < gp.length; i += 12) {
    const [px, pz, , , out, wide, foot, high, what] = gp.subarray(i, i + 12);
    const [mid, half] = [out / 100, wide / 200];
    plates.push({
      ...{ px, pz, out: mid, from: mid - half, to: mid + half },
      ...{ foot: foot / 100, top: (foot + high) / 100, kind: what >> 2 },
    });
  }
  const frames = [];
  for (let i = 0; i < gf.length; i += 7) {
    const [px, pz, up, turn, west, east, type] = gf.subarray(i, i + 7);
    const [x, z] = [px * 0.04, pz * 0.04];
    const way = [Math.cos(turn / 5000), -Math.sin(turn / 5000)];
    const at = (u) => ({ x: x + way[0] * u, z: z + way[1] * u });
    const own = plates.filter((p) => p.px === px && p.pz === pz);
    // Posts on both sides, or one on the right (1) or on the left (2).
    const feet = [[west, east], [east], [west], []][type].map((v) => v / 100);
    if (own.length) frames.push({ at, y: up / 100, type, feet, plates: own });
  }
  return frames;
}
// Feet were only tested against level asphalt, and bridges only over the middle.
everywhere("gantries stand beside lanes and tracks, and below nothing", {
  unit: "gantries",
  most: 3,
  look(tile, say) {
    const track = ({ road }) => road.kind === TRAM || road.kind === METRO;
    for (const { at, y, feet, plates } of framesOf(tile)) {
      if (y > 0.02) say(at(0), `on a road ${y} m up`);
      for (const foot of feet.map(at)) {
        const [lane] = tile.lanesAt(foot.x, foot.z, y, 0.15);
        if (lane) say(foot, `a post on ${lane.road.name}`);
        const near = tile.net.at(foot.x, foot.z, 1).filter(track);
        if (near.some((q) => Math.abs(q.y - y) < 0.8))
          say(foot, "a post on a track");
      }
      const [foot, top] = [
        Math.min(...plates.map((p) => p.foot)),
        Math.max(...plates.map((p) => p.top)),
      ];
      const all = [...feet, ...plates.flatMap((p) => [p.from, p.to])];
      const hit = new Set();
      for (let u = Math.min(...all); u <= Math.max(...all); u += 0.5)
        for (const { road, y: h } of tile.net.at(at(u).x, at(u).z)) {
          const deck = h - y;
          // The girder below a road is 1.5 m deep, see deck() in roads.ts.
          if (deck < 3.5 || deck - 1.5 > top || deck + 1.1 < foot) continue;
          if (!hit.has(road))
            say(at(u), `through ${road.name}, ${deck.toFixed(1)} m up`);
          hit.add(road);
        }
    }
  },
});

const parapetsOf = (tile) =>
  tile.barriers.filter((b) => b.code === PARAPET || b.code === CROWNED);
// Each tile kept the samples of a parapet that lay inside of it, so the piece across
// the border belonged to nobody.
everywhere("parapets of bridges run on from tile to tile", {
  unit: "gaps",
  most: 40,
  look(tile, say) {
    const out = (x, z) => Math.max(Math.abs(x), Math.abs(z));
    const parapets = new Net(parapetsOf(tile), 1);
    for (const road of tile.roads) {
      if (road.kind > 8 || road.top < 1 || road.flag & UNPAVED) continue;
      if (road.long < 3) continue;
      const spots = [...along(road, 0.5)];
      for (const [end, way] of [
        [road.line[0], spots],
        [road.line.at(-1), spots.toReversed()],
      ]) {
        if (Math.abs(out(end.x, end.z) - TILE / 2) > 0.3 || end.y < 1) continue;
        for (const side of [-1, 1]) {
          const guarded = way
            .slice(0, 24)
            .map((q) => beside(q, (mix(...road.half, q.share) + 0.2) * side))
            // What lies beyond the border is up to the next tile.
            .filter((p) => out(...p) < TILE / 2)
            .map((p) => parapets.at(...p, 0.45).length > 0);
          const first = guarded.indexOf(true);
          if (first > 1) say(end, `${first / 2} m open on ${road.name}`);
        }
      }
    }
  },
});

// A deck takes the height of the ground below its middle, its parapets took the one
// below themselves. And whoever thinned out their points looked at the plan only: over a
// straight bridge a parapet ran from end to end through the air or the deck.
everywhere(
  "parapets stand on their deck, also over a hump and across a slope",
  {
    unit: "m of parapet off their deck",
    most: 1000,
    look(tile, say) {
      for (const parapet of parapetsOf(tile)) {
        /** Metres above the deck whose edge is here, undefined where there is none. */
        const above = ({ x, z, y }) =>
          tile.net
            .at(x, z, 0.8)
            .filter((q) => q.road.kind <= 8 && Math.abs(q.right) > q.half - 0.2)
            .map((q) => {
              const middle = beside({ x, z, dx: q.dx, dz: q.dz }, -q.right);
              return y + tile.ground(x, z) - q.y - tile.ground(...middle);
            })
            .sort((a, b) => Math.abs(a) - Math.abs(b))[0];
        const off = (spot) => spot.y > 0.5 && Math.abs(above(spot)) > 0.3;
        const [m, at] = stretch(parapet, 10, off);
        if (m) say(at, `a parapet ${above(at).toFixed(1)} m above its deck`, m);
      }
    },
  },
);

// White chevrons hid a whole ramp beside Sheikh Zayed Road.
everywhere("hatching leaves the lanes free", {
  unit: "m2",
  most: 60,
  look(tile, say) {
    const { h_k = [], h_n, h_xy } = tile.street.arrays;
    const xy = h_k.length ? decodeLines(h_xy, h_n, 0.04) : [];
    let from = 0;
    h_k.forEach((kind, k) => {
      let [all, hidden, spot] = [0, 0, null];
      for (let i = from; !kind && i + 3 < from + h_n[k]; i += 2) {
        const [a, b, c, d] = [0, 1, 2, 3].map((q) =>
          xy.subarray((i + q) * 2, (i + q) * 2 + 2),
        );
        const wide = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const long = Math.hypot(c[0] - a[0], c[1] - a[1]);
        const [n, m] = [Math.ceil(wide) || 1, Math.ceil(long / 2) || 1];
        for (let q = 0; q < n * m; q++) {
          const [u, v] = [((q % n) + 0.5) / n, (Math.floor(q / n) + 0.5) / m];
          const [x, z] = [0, 1].map((e) =>
            mix(mix(a[e], b[e], u), mix(c[e], d[e], u), v),
          );
          const area = (wide * long) / n / m;
          all += area;
          const lane = ({ road }) => road.kind < 7 && !(road.flag & CROSSING);
          if (!tile.lanesAt(x, z, 0, 0.3).some(lane)) continue;
          hidden += area;
          spot ??= { x, z };
        }
      }
      if (hidden > 5 && hidden > all / 10)
        say(spot, "hatching on lanes", hidden);
      from += h_n[k];
    });
  },
});

// Plants were only tested against roads whose middle was within 11 m, and not at all
// against the tram; mapped trees were never tested. Some 320 of the placed ones were put
// there by hand after photographs, on drives that are narrower than the map says.
for (const [what, list, step, most] of [
  ["no mapped or wild tree", "p", 3, 20],
  ["hardly any placed plant", "q", 5, 400],
])
  everywhere(`${what} grows in the lanes of a road or on the tram`, {
    unit: "plants",
    most,
    look(tile, say) {
      const GROWS = [0, 1, 12, 13, 40, 41, 42, 43, 44, 45, 46, 47];
      const plants = tile.arrays[list] ?? [];
      for (let i = 0; i < plants.length; i += step) {
        const [x, z, kind] = plants.subarray(i, i + 3);
        if (!GROWS.includes(kind)) continue;
        const place = { x: x / 10, z: z / 10 };
        const hit = tile.net
          .at(place.x, place.z)
          .find(({ road, right, half, y }) => {
            if (Math.abs(y) > 0.3 || road.flag & UNPAVED) return false;
            return Math.abs(right) < (road.kind <= 8 ? half - 1 : 1);
          });
        if (hit) say(place, `plant ${kind} on ${hit.road.name}`);
      }
    },
  });

// ----- signs and names -----

const ARABIC = /[\u0600-\u06ff]/;
/** Things of the street with text: name plates on corners, plates of gantries. */
const [NAMEPLATE, PLATE] = [27, 28];
/** Plates of gantries: onwards to a city, a way that turns off, the number of an exit. */
const [ONWARDS, TURNING, EXIT] = [0, 1, 2];
/** What a plate says: `#kind colour|routes|metres|marks|Arabic|English|…` */
function wordsOf(text) {
  const [, metres, , ...names] = text.slice(4).split("|");
  const lines = names.flatMap((ar, i) =>
    i % 2 ? [] : { ar, en: names[i + 1] ?? "" },
  );
  return { kind: Number(text[1]), metres, lines };
}
const spoken = { lines: 0, silent: new Map() };
everywhere("gantries speak English and Arabic, each in its place", {
  unit: "lines",
  look(tile, say) {
    const wrong = [
      [({ ar }) => ar && !ARABIC.test(ar), "no Arabic in the Arabic line"],
      [({ en }) => ARABIC.test(en), "Arabic in the English line"],
      [({ en }) => /^(north|south|east|west)$/i.test(en), "names no place"],
      [
        ({ en }) =>
          /ariport|buisness|jumeria\b|diera\b|trafic|steet\b|medows/i.test(en),
        "misspelt",
      ],
    ];
    for (const plate of tile.things(PLATE)) {
      const { kind, lines } = wordsOf(plate.text);
      for (const line of kind === EXIT ? [] : lines) {
        const { ar, en } = line;
        spoken.lines++;
        if (en && !ar) spoken.silent.set(en, (spoken.silent.get(en) ?? 0) + 1);
        for (const [test, what] of wrong)
          if (test(line)) say(plate, `${what}: ${en || ar}`);
      }
    }
  },
});
test("nearly every name on a gantry has its Arabic beside it", () => {
  walk();
  const missing = total([...spoken.silent.values()]);
  const usual = [...spoken.silent].sort((a, b) => b[1] - a[1]).slice(0, 9);
  assert.ok(
    missing < spoken.lines * 0.04,
    `${missing} of ${spoken.lines} lines have none: ${usual.join(" times, ")}`,
  );
});

/** The plates of a gantry with their places on the map and their words. */
const platesOf = (tile) => {
  const words = tile.things(PLATE);
  return framesOf(tile).flatMap(({ at, y, type, plates }) => {
    const middle = at(0);
    return plates.map((plate) => {
      const { x, z } = at(plate.out);
      const height = tile.ground(middle.x, middle.z) + y + plate.foot;
      const [near] = words
        .filter((w) => Math.hypot(w.x - x, w.z - z) < 0.5)
        .map((w) => ({ ...w, off: tile.ground(w.x, w.z) + w.y - height }))
        .sort((a, b) => Math.abs(a.off) - Math.abs(b.off));
      return { ...plate, x, z, type, plates, near };
    });
  });
};
everywhere("every board over a road has its lettering, right in front of it", {
  unit: "boards",
  look(tile, say) {
    for (const plate of platesOf(tile)) {
      const { near } = plate;
      if (!near) say(plate, "a blank board");
      else if (Math.abs(near.off) > 0.1)
        say(plate, `letters ${near.off.toFixed(2)} m beside: ${near.text}`);
    }
  },
});

// For want of a west, E 44 fell back to the city in the south.
everywhere("no sign sends drivers to Hatta on their way to Dubai", {
  unit: "signs",
  look(tile, say) {
    for (const plate of tile.things(PLATE)) {
      const { kind, lines } = wordsOf(plate.text);
      if (kind !== ONWARDS || !lines.some(({ en }) => en === "Hatta")) continue;
      // The lettering looks at the driver, so he drives the other way.
      if (Math.sin(plate.turn) > 0.5) say(plate, "read on the way west");
    }
  },
});

/** Draws a plate on paper that only notes how far its arrow is turned, in degrees. */
function arrowOf(text) {
  let turned = 0;
  const rotate = (angle) => {
    turned = Math.round((angle * 180) / Math.PI);
  };
  const pen = new Proxy(
    { rotate },
    { get: (own, key) => own[key] ?? (() => {}), set: () => true },
  );
  drawBoard(pen, text, [0, 0, 300, 200], 72, () => {});
  return turned;
}
// Every arrow pointed up to the right, whatever way its plate named.
const arrows = { ahead: 0, right: 0, left: 0 };
everywhere("arrows point to the side on which their plate hangs", {
  unit: "plates",
  look(tile, say) {
    const here = platesOf(tile).filter(
      ({ kind, near }) =>
        kind === TURNING && near && !wordsOf(near.text).metres,
    );
    for (const plate of here) {
      const angle = arrowOf(plate.near.text);
      arrows[angle > 10 ? "right" : angle < -10 ? "left" : "ahead"]++;
      // An exit on the left hangs left of the way ahead, or on an arm from there.
      const onwards = plate.plates.find((p) => p.kind === ONWARDS);
      const left = onwards ? plate.out < onwards.out : plate.type === 2;
      if (left && angle > -10)
        say(plate, `an exit on the left: ${plate.near.text}`);
      const crossed = here.some(
        (other) =>
          other.plates === plate.plates &&
          other.out < plate.out &&
          arrowOf(other.near.text) > angle,
      );
      if (crossed) say(plate, `crosses the way beside it: ${plate.near.text}`);
    }
  },
});
test("arrows at the ends of streets mostly point ahead, some to the left", () => {
  walk();
  const { ahead, right, left } = arrows;
  const all = ahead + right + left;
  assert.ok(ahead > all * 0.3 && left > 0, JSON.stringify(arrows));
});

everywhere("street signs never say the same line twice", {
  unit: "signs",
  look(tile, say) {
    for (const plate of tile.things(NAMEPLATE)) {
      const [ar, en] = plate.text.split("|");
      if (en && (en === ar || ARABIC.test(en))) say(plate, en);
    }
  },
});

/** Numbers of telephones in the Emirates, with or without blanks. */
const PHONE =
  /(\+?\b(00)?971[\s-]?|\b0)([2-9]|5\d)[\s-]?\d{3}[\s-]?\d{4}(?!\d)|(?<!\d)\d{9,12}(?!\d)/;
everywhere("no name on the map holds a telephone number", {
  unit: "names",
  look({ arrays: { n }, meta }, say) {
    meta.names.forEach((name, i) => {
      const place = { x: n?.[i * 4] / 10, z: n?.[i * 4 + 1] / 10 };
      if (PHONE.test(name)) say(place, name);
    });
  },
});
test("the search holds no telephone numbers either", () => {
  const text = new TextDecoder().decode(packed("search.bin").arrays.t);
  const names = text.split("\n");
  assert.ok(names.length > 1e5);
  const found = names.filter((name) => PHONE.test(name));
  assert.equal(
    found.length,
    0,
    `${found.length} names, as ${found.slice(0, 5)}`,
  );
});

test("big boards stand in tiles without a single gantry, too", () => {
  const [solid, trim] = [new Solid(), new Solid()];
  const BOARD = 3;
  const gf = Int32Array.from([0, 0, 0, 0, -600, 600, BOARD]);
  gantries({ gf }, () => 0, solid, trim);
  assert.ok(solid.count > 40, "nothing was drawn");
});

// ----- buildings -----

/** Bodies of the hand-made models by tile: a few prisms for each, see bodies.mjs. */
const bodies = new Map();
survey.models.forEach(([name, x, z, , , , , , ...prisms], id) => {
  for (const [, , , , ...ring] of prisms) {
    const p = Float64Array.from(ring, (v, i) => v / 10 + (i % 2 ? z : x));
    const box = boxOf(p);
    const [i0, i1] = [box[0], box[1]].map((v) =>
      Math.floor((v - map.x0) / TILE),
    );
    const [j0, j1] = [box[2], box[3]].map((v) =>
      Math.floor((v - map.z0) / TILE),
    );
    for (let i = i0; i <= i1; i++)
      for (let j = j0; j <= j1; j++) {
        const key = `${i}_${j}`;
        if (!bodies.has(key)) bodies.set(key, []);
        bodies.get(key).push({ id, name: name || `model ${id}`, p, box });
      }
  }
});
/**
 * Buildings of the map that belong inside of a model: steps and shops on the decks of
 * Jumeirah Lakes Towers, podiums that a tower stands on, halls below one large roof.
 */
const AT_HOME = [
  ...["-936,652", "-12085,10583", "14695,7161", "7273,-6543", "-12936,13403"],
  ...["-12918,13368", "-687,560", "-12460,13031", "-744,537", "-12277,13196"],
  ...["-12932,13305", "-13011,13399", "-12379,12938", "-12993,24272"],
  ...["-12376,26126", "-12341,26097", "792,-1479", "-13020,13554"],
  ...["-14678,14153", "-8376,6066", "10547,-4231", "-960,644"],
  ...["-12220,13115", "-8470,6216"],
].map((v) => v.split(",").map(Number));
// The twelve houses of Bluewaters Residences stood there twice, wall in wall, and a
// restaurant of The Beach stood in a villa two kilometres away.
everywhere("no building of the map stands inside of a hand-made model", {
  unit: "buildings",
  look(tile, say) {
    const [cx, cz] = tile.middle;
    const models = bodies.get(tile.name) ?? [];
    for (const b of models.length ? tile.houses : []) {
      if (b.area < 40 || b.top - b.foot < 3) continue;
      const [x, z] = [b.x + cx, b.z + cz];
      if (AT_HOME.some(([u, v]) => Math.hypot(u - x, v - z) < 3)) continue;
      const spots = spotsOf(b, 9);
      const inOne = new Map();
      for (const [u, v] of spots) {
        const on = models.filter((m) => holds(m, u + cx, v + cz));
        for (const name of new Set(on.map((m) => m.name)))
          inOne.set(name, (inOne.get(name) ?? 0) + 1);
      }
      for (const [name, count] of inOne)
        if (count > spots.length / 2) say(b, `${b.top} m high in ${name}`);
    }
  },
});

/** The widest gap on the shortest way that links all parts of a model. */
function gapOf(parts) {
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const rest = parts.slice(1).map((p) => ({ p, d: far(p, parts[0]) }));
  let gap = 0;
  while (rest.length) {
    rest.sort((a, b) => b.d - a.d);
    const { p, d } = rest.pop();
    gap = Math.max(gap, d);
    for (const q of rest) q.d = Math.min(q.d, far(p, q.p));
  }
  return gap;
}
test("no part of a model stands far away from the rest of it", () => {
  const faults = new Faults(0, "m of gaps");
  for (const [name, , , , , , , , ...prisms] of survey.models) {
    const gap = gapOf(prisms.map(([, , , , x, z]) => [x / 10, z / 10]));
    if (gap > 1200) faults.add(name, gap);
  }
  faults.check();
});

// A tower flush with its podium had two walls in one plane, with other windows on
// each, and some towers were packed two or three times.
everywhere("no two buildings share the plane of a wall", {
  unit: "m2",
  most: 8000,
  look(tile, say) {
    const walls = new Squares(6);
    for (const b of tile.houses) {
      // Houses put up their walls themselves, tanks are round.
      if ([HOUSE, ROOF, TANK].includes(b.style) || b.area < 60) continue;
      if (b.top - b.foot < 4) continue;
      for (let i = 0; i < b.n; i++) {
        const [a, c] = [i, (i + 1) % b.n].map((k) => [
          b.p[k * 2],
          b.p[k * 2 + 1],
        ]);
        const long = Math.hypot(c[0] - a[0], c[1] - a[1]);
        if (long < 1.5) continue;
        const way = unit(a, c);
        const wall = { b, a, c, long, way, out: way.map((v) => v * b.turn) };
        for (let s = 0; s < long + 3; s += 3) {
          const [x, z] = [0, 1].map((e) =>
            mix(a[e], c[e], Math.min(s / long, 1)),
          );
          walls.add(wall, [x, x, z, z]);
        }
      }
    }
    const [pairs, seen] = [new Map(), new Set()];
    for (const list of walls.cells.values())
      for (const [i, w] of list.entries())
        for (const v of list.slice(0, i)) {
          if (w.b === v.b || dot(w.out, v.out) < 0.9998) continue;
          const from = (p) => [p[0] - w.a[0], p[1] - w.a[1]];
          const off = [v.a, v.c].map((p) =>
            dot(from(p), [w.way[1], -w.way[0]]),
          );
          if (Math.max(...off.map(Math.abs)) > 0.03) continue;
          const on = [v.a, v.c].map((p) => dot(from(p), w.way));
          const wide =
            Math.min(w.long, Math.max(...on)) - Math.max(0, Math.min(...on));
          const high =
            Math.min(w.b.top, v.b.top) - Math.max(w.b.foot, v.b.foot);
          const once = [w.a, v.a].map(String).sort().join(" ");
          const key = [w.b.k, v.b.k].sort((p, q) => p - q).join("+");
          if (wide < 1 || high < 1 || seen.has(key + once)) continue;
          seen.add(key + once);
          const pair = pairs.get(key) ?? { area: 0, w, v };
          pair.area += wide * high;
          pairs.set(key, pair);
        }
    for (const [key, { area, w, v }] of pairs) {
      const [a, b] = [w.b, v.b].map(({ foot, top }) => `${foot} to ${top} m`);
      const at = { x: w.a[0], z: w.a[1] };
      if (area > 20) say(at, `buildings ${key}, ${a} and ${b}`, area);
    }
  },
});

// Podiums were given the storeys of a block of flats and swallowed their towers.
everywhere("a podium stays below the towers that stand on it", {
  unit: "towers",
  most: 5,
  look(tile, say) {
    for (const b of tile.houses) {
      if (b.area < 300 || b.foot > 0.5 || b.top < 15) continue;
      const near = spotsOf(b, 12).flatMap((p) => tile.town.at(...p));
      for (const tower of new Set(near)) {
        if (tower.area > b.area * 0.87 || tower.area < 60) continue;
        if (tower.top < 15 || tower.top > b.top + 1) continue;
        const spots = spotsOf(tower, 7);
        const on = spots.filter((p) => holds(b, ...p));
        if (on.length > spots.length * 0.8)
          say(b, `${b.top} m high around a tower of ${tower.top} m`);
      }
    }
  },
});

// Where no height is mapped, the storeys of a card replaced what the satellite had
// seen: a pavilion on the water became a slab of 189 m. The limits leave half as much
// again as was seen, and a storey or two.
const SEEN_LOW = {
  "Telal Hotel, its podium": [-10129, 10789, 20],
  "Crown Time Residence, its podium": [-10380, 10989, 20],
  "Al Fahad Tower, its podium": [-9739, 11023, 20],
  "Cello, its podium": [-7639, 16124, 20],
  "Binghatti Phantom, its podium": [-5797, 15253, 32],
  "a pavilion in Dubai Creek Harbour": [8297, -49, 24],
  "a hall in Dubai Creek Harbour": [7988, -57, 24],
  "the foundation of Dubai Creek Tower": [8140, -50, 7],
  "Dubai Creek Harbour Sales Center": [6893, -629, 45],
  "Park Hyatt Dubai": [5882, -5180, 38],
  "The Pavilion in Al Furjan": [-12294, 19062, 24],
  "Nucleotide Lab": [-3202, 13370, 30],
  "Villa 61": [3191, 2275, 30],
  "beside Al Safa School for Boys": [-2355, 688, 24],
  "The Wharf on Bluewaters": [-15277, 12978, 24],
  "80 m2 in Satwa": [2009, -3896, 24],
  "81 m2 at the Creek": [7684, -1091, 68],
  "staff housing in Al Qusais Industrial 1": [11312, -10277, 24],
  "607 m2 beside Dubai Hills": [-1056, 6263, 28],
  "352 m2 beside Dubai Hills": [1644, 7357, 32],
};
test("heights that nobody mapped stay near what the satellite saw", () => {
  const faults = new Faults(0, "buildings");
  for (const [name, [x, z, most]] of Object.entries(SEEN_LOW)) {
    const [i, j] = [x - map.x0, z - map.z0].map((v) => Math.floor(v / TILE));
    const tile = new Tile(`${i}_${j}`);
    const far = (b) =>
      Math.hypot(b.x + tile.middle[0] - x, b.z + tile.middle[1] - z);
    const [b] = tile.houses
      .filter((h) => far(h) < 12)
      .sort((p, q) => far(p) - far(q));
    if (b?.top > most)
      faults.add(`${name} at ${x},${z}: ${b.top} m, not ${most}`);
  }
  faults.check();
});
everywhere("what is broader than a tower is not as high as one", {
  unit: "buildings",
  // Some 70 were seen or mapped that high.
  most: 82,
  look(tile, say) {
    for (const b of tile.houses)
      if (b.area > 3500 && b.top > 60 && b.foot < 1 && b.style !== DECK)
        say(b, `${Math.round(b.area)} m2 and ${b.top} m high`);
  },
});

/** Quarters of towers, where nobody lives in a villa: rings of x and z on the map. */
const TOWERS = Object.entries({
  "Jumeirah Lakes Towers": [
    ...[-14230, 14740, -13340, 13520, -12400, 12600, -11940, 12980],
    ...[-11820, 13250, -12540, 13540, -13830, 15050],
  ],
  "Dubai Marina": [
    ...[-14970, 14130, -14390, 14210, -13820, 13520, -13200, 12910],
    ...[-12730, 12270, -13290, 11970, -12710, 11390, -12120, 12250],
    ...[-13240, 13310, -14320, 14630],
  ],
  Downtown: [
    ...[-660, 330, -920, 30, -320, -790, 1410, 260, 910, 550, 350, 1300],
    ...[-470, 710],
  ],
  "the financial centre": [
    ...[-70, -730, -90, -800, 640, -2050, 930, -1940, 880, -1780],
    ...[500, -1440, 350, -540],
  ],
  "Business Bay": [
    ...[-2410, 1900, -740, -180, -540, -70, -770, 290, -560, 710, 350, 1400],
    ...[1040, 530, 1520, 290, 1840, 580, 1940, 1500, 570, 1920],
    ...[-650, 3050, -1170, 2840],
  ],
}).map(([name, p]) => ({ name, p, box: boxOf(p) }));
/** Names of shops and offices, and those that sound like a home. */
const TRADE =
  /\b(zoom|mall|shops?|store|(super|hyper)?market|cafe|café|coffee|tim hortons|restaurant|burger|pizza|cinema|clinic|hospital|pharmacy|school|bank|atm|police|mosque|substation|station|adnoc|enoc|eppco|emarat|box office|museum|library|theatre|hotel|club|gym|salon|laundry|showroom|warehouse)\b/i;
const LIVED_IN =
  /\bvilla(?!ge)|\bhouses?\b|town ?house|palace|residen|suites?\b|building|block|camp|consul|embassy|nursery/i;
const isVilla = (b) => b.style === HOUSE && b.type === HOME && b.garden;
// Whatever was small and had no class became a villa with a wall and gates: shops of
// petrol stations, the box office of the opera, plant rooms between the towers.
everywhere("no villa with a garden wall stands among the towers", {
  unit: "villas",
  most: 3,
  look(tile, say) {
    const [cx, cz] = tile.middle;
    // Far from all of them there is nothing to ask.
    if (
      Math.min(...TOWERS.map(({ p }) => Math.hypot(p[0] - cx, p[1] - cz))) >
      6000
    )
      return;
    for (const b of tile.houses.filter(isVilla)) {
      const quarter = TOWERS.find((q) => holds(q, b.x + cx, b.z + cz));
      if (quarter) say(b, `${Math.round(b.area)} m2 in ${quarter.name}`);
    }
  },
});
everywhere("nothing with the name of a shop or an office is a walled villa", {
  unit: "villas",
  most: 5,
  look(tile, say) {
    const { n } = tile.arrays;
    const BUILDING = 9;
    tile.meta.names.forEach((name, i) => {
      if (!TRADE.test(name) || LIVED_IN.test(name)) return;
      const [x, z] = [n[i * 4] / 10, n[i * 4 + 1] / 10];
      if (n[i * 4 + 2] !== BUILDING) return;
      const villa = tile.town
        .at(x, z)
        .find((b) => isVilla(b) && holds(b, x, z));
      if (villa) say(villa, name);
    });
  },
});

// Hotels, malls and a golf club were sliced into townhouses 60 m deep.
everywhere("townhouses in a row are not deeper than two back to back", {
  unit: "houses",
  most: 40,
  look(tile, say) {
    let last = null;
    for (const b of tile.houses) {
      const flat = b.style === HOUSE && b.type === HOME && b.area > 200;
      const [wide, deep] = flat ? sizeOf(b) : [0, 0];
      const slice = wide > 6 && wide < 14 && deep > 32 ? { b, wide } : null;
      // Slices of one outline follow each other, as wide as they are apart.
      if (slice && last?.b.top === b.top) {
        const apart = Math.hypot(last.b.x - b.x, last.b.z - b.z);
        if (apart < (wide + last.wide) / 2 + 1)
          say(b, `${Math.round(wide)} by ${Math.round(deep)} m`);
      }
      last = slice;
    }
  },
});

// Boxes that a computer had seen in pictures lay across streets and ramps.
everywhere("buildings leave the carriageways free", {
  unit: "buildings",
  most: 300,
  look(tile, say) {
    for (const b of tile.houses) {
      if (b.foot > 0.5 || [ROOF, DECK, ROCK].includes(b.style)) continue;
      const near = spotsOf(b, 2).some((p) => tile.net.at(...p, 1.4).length);
      if (!near && b.area < 900) continue;
      const spots = spotsOf(b, 8);
      const street = ({ road, y }) => road.kind < 8 && Math.abs(y) < 1;
      const on = spots.filter((p) => tile.net.at(...p).some(street));
      if (on.length > spots.length / 3)
        say(b, `${on.length} of ${spots.length} spots on a street`);
    }
  },
});

// The largest were left out as too much work: the crescent of the Palm had not one stone.
everywhere("every breakwater is covered with boulders", {
  unit: "breakwaters",
  look(tile, say) {
    for (const b of tile.houses.filter((h) => h.style === ROCK)) {
      const stones = [];
      heap([...b.p], 0, 1.8, stones);
      if (stones.length < 100) say(b, `${Math.round(b.area)} m2 of bare slab`);
    }
  },
});

// ----- a few tiles, built as the game builds them -----

// Al Quoz with its sheds, row houses in Mirdif and blocks with towers at their
// corners: office fronts, plaster and towers ended flush with the wall behind.
for (const name of ["29_15", "40_9", "39_10"])
  test(`no wall of a building lies in the plane of another in ${name}`, () => {
    const place = built(name);
    const faults = new Faults(120, "m2 in one plane");
    for (const { spot, area } of inSight(place, covered(upright(place.walls))))
      faults.add(place.tile.where(spot[0], spot[2]), area);
    faults.check();
  });

// Where streets bend, plots overlap: every eighth metre of wall stood in the garden of
// somebody else, and gates opened on a wall. Houses in a second row, without a street of
// their own, still have such gates: that share is the second number.
for (const [name, share] of Object.entries({
  "26_19": 0.01,
  "28_13": 0.03,
  "29_16": 0.07,
}))
  test(`garden walls and gates keep to their own plots in ${name}`, () => {
    const place = built(name);
    const { list, other } = gardensOf(place);
    assert.ok(list.length > 1000, `${list.length} gardens`);
    const { other: house } = outlines(place.tile.packed);
    const long = ({ a, b }) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    const walls = total(list.flatMap(({ plot }) => plot.walls.map(long)));
    const gates = total(list.map(({ plot }) => plot.gates.length));
    const foreign = new Faults(walls * 0.01, "m of wall in gardens of others");
    const blocked = new Faults(gates * share, "blocked gates");
    for (const own of list) {
      let size = 0;
      for (const { a, b } of own.plot.walls) {
        const n = Math.ceil(long({ a, b }));
        for (let t = 0.5 / n; t < 1; t += 1 / n)
          if (other(own, mix(a[0], b[0], t), mix(a[1], b[1], t), 0.7))
            size += long({ a, b }) / n;
      }
      if (size) foreign.add(own.where, size);
      for (const { a, b, n } of own.plot.gates) {
        const out = (d) => [0, 1].map((e) => (a[e] + b[e]) / 2 + n[e] * d);
        // What somebody meets after one step.
        const way = [0.6, 1, 1.4].map(out);
        if (way.some((p) => house(own.s.index, ...p)))
          blocked.add(`${own.where} by a house`);
        else if (way.some((p) => other(own, ...p, 0.2)))
          blocked.add(`${own.where} by another garden`);
      }
    }
    foreign.check();
    blocked.check();
  });

test("garden walls do not lie in the plane of a house or of each other", () => {
  const place = built("30_12");
  const mesh = new Mesh();
  for (const { s, house } of gardensOf(place).list)
    plotWalls(mesh, s, house, place.tile.ground);
  const all = [
    ...upright(place.walls, "house"),
    ...upright(bodyOf(mesh), "garden"),
  ];
  const among = (f, g) => f.from === "garden" || g.from === "garden";
  const faults = new Faults(60, "m2 in one plane");
  for (const { spot, area, f, g } of inSight(
    place,
    covered(all, { both: true, among }),
  )) {
    const text = `${place.tile.where(spot[0], spot[2])}: a garden wall on a`;
    // Two garden walls in like colours are hard to tell apart: they count half.
    if (f.from === g.from) faults.add(`${text} garden wall`, area / 2);
    else faults.add(`${text} house`, area);
  }
  faults.check();
});

// Railings stood 15 cm out in the air, and roofs over doors were built inside out.
test("railings stand on their balcony, and the roof over a door looks up", () => {
  let [balconies, porches] = [0, 0];
  const faults = new Faults(0, "houses");
  const places = ["26_19", "29_16"].map(built);
  for (const place of places)
    for (const [i, [s, house]] of place.homes.entries()) {
      // One in seven will do.
      if (i % 7 || house.style.hut) continue;
      const list = faces(closeOf(place, s, house));
      const where = place.tile.where(s.x, s.z);
      const tiled = list.filter(({ code }) => TILES.includes(code));
      if (tiled.length) porches++;
      const down = tiled.filter(({ n }) => n[1] < -0.01).length;
      if (down) faults.add(`${where}: ${down} tiled faces look down`);

      // The railing of a terrace stands on the roof of a room.
      if (house.style.balcony === "terrace over ground floor") continue;
      const floor = s.low + house.storey + 0.08;
      const on = ([, y]) => Math.abs(y - floor) < 0.02;
      const slab = list.filter(({ c, n }) => n[1] > 0.9 && c.every(on));
      if (!slab.length) continue;
      const off = list
        .filter(({ code }) => code === BALUSTERS || code === BARS)
        .flatMap(({ c }) =>
          c.filter(([, y]) => Math.abs(y - floor - 0.12) < 0.18),
        )
        .map(([x, , z]) => Math.min(...slab.map(({ c }) => beyond(c, x, z))))
        // Farther away it belongs to something else.
        .filter((d) => d < 0.3);
      if (off.length) balconies++;
      const most = Math.max(0, ...off);
      if (most > 0.05)
        faults.add(`${where}: a railing ${most.toFixed(2)} m beyond its slab`);
    }
  assert.ok(balconies > 100, `${balconies} balconies`);
  assert.ok(porches > 100, `${porches} porches`);
  faults.check();
});

// Slopes that met a wall that stays upright had holes of up to 16 m2.
test("tiled roofs are closed, seen from above", () => {
  const holes = [];
  const bare = [];
  let roofs = 0;
  for (const name of ["31_19", "26_19"]) {
    const { tile, walls, tops, homes } = built(name);
    const top = fromAbove([walls, ...tops]);
    for (const [s, { style, parts }] of homes) {
      if (style.hut === "car roof") continue;
      let [open, tiled, sloping] = [0, 0, 0];
      const step = 0.4;
      for (const { cover, loops, top: eaves } of parts) {
        if (cover === "flat" || cover === "barrel") continue;
        const part = { p: loops[0], box: boxOf(loops[0]) };
        const [x0, x1, z0, z1] = part.box;
        for (let x = x0 + step / 2; x < x1; x += step)
          for (let z = z0 + step / 2; z < z1; z += step) {
            if (!holds(part, x, z)) continue;
            sloping++;
            const over = top(x, z);
            if (!over || over.y < s.low + eaves - 0.4) open += step ** 2;
            else if (TILES.includes(over.code)) tiled++;
          }
      }
      if (!sloping) continue;
      roofs++;
      const where = tile.where(s.x, s.z);
      if (open > 0.6) holes.push(`${where}: a hole of ${open.toFixed(1)} m2`);
      if (!tiled) bare.push(`${where}: flat, though meant to be tiled`);
    }
  }
  assert.ok(roofs > 2000, `${roofs} roofs`);
  for (const [share, list] of [
    [0.02, holes],
    [0.12, bare],
  ]) {
    const faults = new Faults(roofs * share, "houses");
    for (const text of list) faults.add(text);
    faults.check();
  }
});

// Roofs ended upright wherever something stood beside them, be it a room of 3 m.
for (const name of ["29_16", "30_12", "40_9"])
  test(`no blank wall rises over a lower house beside it in ${name}`, () => {
    const { tile, walls, homes } = built(name);
    const top = fromAbove([walls]);
    const squares = new Squares(25);
    for (const [s, house] of homes) {
      const box = boxOf(s.outline);
      squares.add({ s, house, p: s.outline, box }, box);
    }
    const sums = new Map();
    for (const { c, n, area, code } of upright(walls)) {
      if (code !== PLASTER) continue;
      const middle = [0, 1, 2].map((e) => total(c.map((p) => p[e])) / 3);
      const [x, , z] = middle.map((v, e) => v - n[e] * 0.1);
      const own = squares.at(x, z).find((b) => holds(b, x, z));
      if (!own) continue;
      // A neighbour of the same height hides nothing, but there a gable is right.
      const foot = Math.min(...c.map(([, y]) => y)) + 0.3;
      const eaves = own.house.parts.map((part) => own.s.low + part.top);
      const least = Math.max(...eaves.filter((y) => y < foot)) - 0.5;
      let [bare, all] = [0, 0];
      for (let i = 1 / 3; i < 5; i++)
        for (let j = 1 / 3; j < 5 - i; j++) {
          const [u, y, v] = [0, 1, 2].map(
            (e) => mix(c[0][e], c[1][e], i / 5) + ((c[2][e] - c[0][e]) * j) / 5,
          );
          all++;
          const beside = top(u + n[0] * 0.1, v + n[2] * 0.1);
          if (!beside || beside.y < Math.min(y, least)) bare++;
        }
      sums.set(own.s, (sums.get(own.s) ?? 0) + (area * bare) / all);
    }
    const faults = new Faults(homes.length * 0.01, "houses");
    for (const [s, size] of sums)
      if (size > 4)
        faults.add(`${tile.where(s.x, s.z)}: ${size.toFixed(0)} m2 of wall`);
    faults.check();
  });

// The Meadows lie on a slope. Floors were as high as the highest corner of a house, so
// that doors and garages opened up to 2 m above the street.
test("whoever leaves a house by a door or garage never falls", () => {
  const place = built("27_18");
  const { tile, homes } = place;
  let doors = 0;
  const falls = [];
  for (const [s, house] of homes) {
    let top = null;
    for (const { a, b, n, ground: way } of house.style.hut
      ? []
      : house.pieces) {
      // Tall windows of stairs are held like doors.
      const WINDOW = 2;
      const window = way?.kind === WINDOW && !way.garage;
      for (const t of way && !window ? [way.door / 32, way.garage / 16] : []) {
        if (!t) continue;
        doors++;
        const out = (d) => [0, 1].map((e) => mix(a[e], b[e], t) + n[e] * d);
        if (tile.ground(...out(1)) > s.low - 0.3) continue;
        top ??= fromAbove([closeOf(place, s, house)]);
        let [last, fall] = [s.low, 0];
        for (let d = 0.2; d < 6; d += 0.1) {
          const steps = top(...out(d), s.low + 0.2)?.y ?? -Infinity;
          const y = Math.max(steps, tile.ground(...out(d)));
          fall = Math.max(fall, last - y);
          last = y;
        }
        if (fall > 0.4)
          falls.push(`${tile.where(...out(0))}: ${fall.toFixed(1)} m down`);
      }
    }
  }
  assert.ok(doors > 4000, `${doors} doors`);
  const faults = new Faults(doors * 0.01, "doors");
  for (const text of falls) faults.add(text);
  faults.check();
});

// Two hoods lay in each other, hoods ended beyond the corner of their hall, and boards
// hung on the wall behind the offices, where nobody can read them.
test("hoods fit the doors of sheds, and shop boards hang before the offices", () => {
  const faults = new Faults(4, "sheds");
  let hooded = 0;
  for (const name of ["29_15", "22_22"]) {
    const { tile } = built(name);
    for (const b of tile.houses.filter(({ type }) => type === HALL)) {
      const one = alone(tile.packed, b.k);
      const [s] = solids(one, tile.land);
      if (!s?.hall) continue;
      const { hall, volumes } = s;
      const say = (what) => faults.add(`${tile.where(b.x, b.z)}: ${what}`);
      const runs = volumes[0].runs[0].filter((r) => r.nx.length === 1);
      /** Metres along a wall and out of it. */
      const from = ({ p, nx, nz }, x, z) => {
        const off = [x - p[0], z - p[1]];
        return [dot(off, [nz[0], -nx[0]]), dot(off, [nx[0], nz[0]])];
      };
      const { mesh, signs } = buildings(one, tile.land);
      // Offices stand 45 cm out of the wall, from the pavement to the roof.
      const offices = [];
      for (const { c, n } of hall.office ? upright(bodyOf(mesh)) : [])
        for (const run of runs) {
          const at = c.map(([x, , z]) => from(run, x, z));
          const flat = at.every(([, d]) => Math.abs(d - 0.45) < 0.03);
          if (!flat || dot([n[0], n[2]], [run.nx[0], run.nz[0]]) < 0.99)
            continue;
          const us = at.map(([u]) => u);
          offices.push([run, Math.min(...us), Math.max(...us)]);
        }
      const behind = (x, z, least) =>
        offices.some(([run, a, b]) => {
          const [u, d] = from(run, x, z);
          return u > a + 0.05 && u < b - 0.05 && d > -0.05 && d < least;
        });
      for (let i = 0; i < signs.length; i += 7)
        if (behind(signs[i], signs[i + 2], 0.44))
          say("a shop board behind the offices");

      if (!hall.canopy) continue;
      const corner = [s.x, s.z].map((v) => Math.floor(v / PLOT) * PLOT);
      const { solid } = fitout(one, tile.land, () => 0, ...corner);
      const y = s.low + Math.min(hall.door.height, volumes[0].to - 0.4) + 0.2;
      const level = ([, v]) => v > y - 0.02 && v < y + 0.2;
      const corners = faces(solid)
        .filter((f) => f.code === METAL && f.tone === `${hall.door.color}`)
        .flatMap(({ c }) => (c.every(level) ? c : []));
      if (corners.length) hooded++;
      /** How far a corner of a hood lies beyond the end of its wall. */
      const past = ([x, , z]) => {
        const ends = runs.flatMap((run) => {
          const [u, d] = from(run, x, z);
          const before = d > -0.02 && d < hall.canopy + 0.05;
          return before ? Math.max(-u, u - run.length, 0) : [];
        });
        return ends.length ? Math.min(...ends) : 0;
      };
      const far = Math.max(0, ...corners.map(past));
      if (far > 0.3) say(`a hood ${far.toFixed(1)} m past the corner`);
      if (corners.some(([x, , z]) => behind(x, z, 9)))
        say("a hood on the offices");
      // Their backs lie on the wall, where nobody sees them.
      const back = ({ n }) =>
        runs.some((r) => dot([n[0], n[2]], [r.nx[0], r.nz[0]]) < -0.99);
      const open = upright(solid).filter((f) => !back(f));
      if (total(covered(open).map(({ area }) => area)) > 0.05)
        say("two hoods in one");
    }
  }
  assert.ok(hooded > 100, `${hooded} sheds with hoods`);
  faults.check();
});

// Blocks of Bur Dubai whose first floor stands out over the pavement, 1.5 m or more.
test("canopies over shops do not end in the plane of the storey above", () => {
  const { tile, busy, walls } = built("33_7");
  const low = ({ c: [[x, y, z]] }) => y - tile.ground(x, z) < 6;
  const shell = upright(walls, "shell").filter(low);
  const faults = new Faults(1, "m2 in one plane");
  for (const square of ["1,5", "2,3", "3,6", "6,1", "7,0"]) {
    const [x, z] = square.split(",").map((k) => k * PLOT - TILE / 2);
    const { solid } = fitout(tile.packed, tile.land, busy, x, z);
    const near = ({ c: [[u, , v]] }) =>
      Math.abs(u - x - PLOT / 2) < PLOT && Math.abs(v - z - PLOT / 2) < PLOT;
    const canopies = upright(solid, "canopy").filter(low);
    const among = (f, g) => f.from !== g.from;
    const list = [...shell.filter(near), ...canopies];
    for (const { spot, area } of covered(list, { among }))
      if (area > 0.05) faults.add(tile.where(spot[0], spot[2]), area);
  }
  faults.check();
});

/** What boards carry instead of a trade: blades stand out from a wall. */
const [BLADE, LETTERS] = [50, 100];
// Boards of cash machines and stalls below open roofs hung three metres up in the air.
test("shop boards hang on a wall", () => {
  const faults = new Faults(0, "boards");
  let boards = 0;
  for (const name of ["34_9", "36_9", "31_11"]) {
    const { tile, walls, signs, names } = built(name);
    const wall = behind(walls);
    for (let i = 0; i < signs.length; i += 7) {
      const [x, y, z, turn, , , trade] = signs.slice(i, i + 7);
      if (trade >= BLADE) continue;
      boards++;
      if (!wall(x, y, z, turn))
        faults.add(`${tile.where(x, z)}: ${names[i / 7]} in the air`);
    }
  }
  assert.ok(boards > 1500, `${boards} boards`);
  faults.check();
});

test("names of buildings hang low on their own wall, never on a roof", () => {
  const faults = new Faults(0, "names");
  let names = 0;
  for (const [i, j] of map.tiles) {
    const { big } = packed(`tiles/${i}_${j}.bin`).meta;
    if (!big?.length) continue;
    const tile = new Tile(`${i}_${j}`);
    for (const [n, word] of big.entries()) {
      const one = alone(tile.packed, tile.arrays.w[n], word);
      const { mesh, signs } = buildings(one, tile.land);
      const wall = behind(bodyOf(mesh));
      for (let k = 0; k < signs.length; k += 7) {
        const [x, y, z, turn, , high, trade] = signs.slice(k, k + 7);
        if (trade < LETTERS) continue;
        names++;
        const say = (what) =>
          faults.add(`${tile.where(x, z)}: ${word} ${what}`);
        const top = y + high / 2 - tile.land(x, z);
        if (top < 2) say("is buried");
        if (top > 11) say(`reaches ${top.toFixed(1)} m`);
        if (!wall(x, y + high / 2 - 0.1, z, turn)) say("stands above its wall");
      }
    }
  }
  // Most towers of the Marina and JLT are models now and carry their names themselves.
  assert.ok(names > 60, `${names} names`);
  faults.check();
});

// The lines of both flickered for kilometres of Al Qudra Street and Emirates Road. Now
// carriageways lie beside each other, and a road covers the ramps that begin in its lanes.
for (const name of ["35_28", "32_20", "46_20"])
  test(`where two carriageways meet on one ground, one lies on top in ${name}`, () => {
    const tile = new Tile(name);
    const { surface } = roads(
      tile.packed,
      tile.ground,
      new Solid(),
      new Solid(),
    );
    const { position, index, extra } = surface.build(
      "aRoad",
      ROAD_SIZE,
      "aCode",
    );
    const [code] = extra.aCode;
    const squares = new Squares(10);
    for (let i = 0; i < index.length; i += 3) {
      const at = [...index.subarray(i, i + 3)];
      const [kind, flag] = code.subarray(at[0] * 4, at[0] * 4 + 2);
      // Above the kind of road stands a rank: which of two lies on top.
      if (kind % 32 > 4 || flag & (UNPAVED | CROSSING)) continue;
      const c = at.map((k) => position.subarray(k * 3, k * 3 + 3));
      squares.add(
        { c, rank: kind >> 5 },
        boxOf(c.flatMap(([x, , z]) => [x, z])),
      );
    }
    const ties = new Map();
    for (const [key, list] of squares.cells) {
      if (list.length < 2) continue;
      const i = Math.round(key / 65536);
      const [x0, z0] = [i * 10, (key - i * 65536) * 10];
      for (let x = x0 + 0.5; x < x0 + 10; x++)
        for (let z = z0 + 0.5; z < z0 + 10; z++) {
          const on = list.flatMap(({ c: [a, b, d], rank }) => {
            const side = (p, q) =>
              (q[2] - p[2]) * (x - p[0]) - (q[0] - p[0]) * (z - p[2]);
            const w = [side(b, d), side(d, a), side(a, b)];
            if (Math.min(...w) <= 0) return [];
            const y = total([a, b, d].map((p, k) => p[1] * w[k])) / total(w);
            return { rank, y };
          });
          const tie = on.some((f, k) =>
            on
              .slice(k + 1)
              .some((g) => Math.abs(f.y - g.y) < 0.0115 && f.rank === g.rank),
          );
          if (!tie) continue;
          const where = tile.where(
            Math.round(x / 200) * 200,
            Math.round(z / 200) * 200,
          );
          ties.set(where, (ties.get(where) ?? 0) + 1);
        }
    }
    const faults = new Faults(200, "m2 of lines in one plane");
    for (const [where, size] of ties) faults.add(where, size);
    faults.check();
  });

// Al Wasl Road has a hedge and palms, Sheikh Rashid Road flowers; nothing grew there.
for (const name of ["30_10", "30_11", "33_8"])
  test(`medians that pictures show planted are planted in ${name}`, () => {
    const tile = new Tile(name);
    const { packed: all, middle } = tile;
    const [SHRUBS, FLOWERS, HEDGE] = [[13, 44, 45, 46, 47], 3, 4];
    const { plants } = plant(all, occupied(all), middle);
    const squares = new Squares(4);
    for (const kind of SHRUBS)
      for (let i = 0; i < (plants[kind]?.length ?? 0); i += 4) {
        const [x, z] = plants[kind].slice(i, i + 2);
        squares.add([x, z], [x, x, z, z], 3);
      }
    let [long, green, bare] = [0, 0, null];
    for (const road of tile.roads) {
      const { k, kind, flag, level, half } = road;
      const bed = all.arrays.r_w[k * 3] & 7;
      if (bed !== FLOWERS && bed !== HEDGE) continue;
      if (kind > 3 || !level || !(flag & ONEWAY) || flag & (LINK | UNPAVED))
        continue;
      for (const spot of along(road, 4)) {
        const left = (m) => beside(spot, -mix(...half, spot.share) - m);
        const lane = (q) => q.road.kind < 6;
        // How far it is to the other carriageway, if there is a median at all.
        let wide = 0.5;
        while (wide < 15 && !tile.net.at(...left(wide)).some(lane)) wide += 0.5;
        if (wide < 2.5 || wide === 15) continue;
        long += spot.long;
        const [x, z] = left(wide / 2);
        const near = ([u, v]) => Math.hypot(u - x, v - z) < 3;
        if (squares.at(x, z).some(near)) green += spot.long;
        else bare ??= tile.where(x, z);
      }
    }
    const [some, sum] = [green, long].map(Math.round);
    assert.ok(sum > 500, `${sum} m of medians`);
    assert.ok(
      some > sum / 3,
      `${some} of ${sum} m planted, bare from ${bare} on`,
    );
  });

// Its photographs were filed under another street, whose sections no road used.
test("Al Nahda Street has the planted median of its photographs", () => {
  const [PLANTED, GREEN] = [2, 0.6];
  let [long, green] = [0, 0];
  for (const name of ["36_6", "37_6", "37_7", "38_7"]) {
    const tile = new Tile(name);
    for (const road of tile.roads) {
      if (road.name !== "Al Nahda Street" || road.kind > 3) continue;
      long += road.long;
      const bed = tile.arrays.r_w?.[road.k * 3] & 7;
      if (bed >= PLANTED) green += road.long;
    }
  }
  assert.ok(long > 5000, `${Math.round(long)} m`);
  const share = `${Math.round(green)} of ${Math.round(long)} m`;
  assert.ok(green > long * GREEN, `${share} with a planted median`);
});

// ----- the page, without a screen -----

const browser = { location: { origin: "" } };

test("orders go to the worker with the least to do, wherever the tile lies", () =>
  pretend(browser, async () => {
    const page = await pageAt({ x: 0, z: 0, altitude: 2 });
    // All four lie in one square of 8 km, which one worker once had for itself.
    for (const name of ["28_8", "29_8", "28_9", "29_9"])
      page.requestTile(name, ...name.split("_").map(Number));
    const busy = page.orders.map(({ worker }) => worker).sort();
    assert.deepEqual(busy, [0, 1, 2, 3]);
  }));

test("on the way to a place the page asks for what lies there, not below", () =>
  pretend(browser, async () => {
    const goal = { x: -9000, z: 9000, altitude: 170 };
    const page = await pageAt({ x: 0, z: 0, altitude: 170 }, goal);
    for (const [i, j] of map.blocks)
      page.blocks.set(`${i}_${j}`, { tiles: new Map() });
    for (const [i, j] of map.tiles) page.tileKeys.add(`${i}_${j}`);
    page.removeBlock = () => {};
    page.plan();
    const away = page.orders.map(({ i, j }) => {
      const x = map.x0 + (i + 0.5) * TILE - goal.x;
      return Math.round(Math.hypot(x, map.z0 + (j + 0.5) * TILE - goal.z));
    });
    assert.ok(away.length > 2, `${away.length} orders`);
    assert.ok(Math.max(...away) < 4000, `tiles ${away} m from the goal`);
  }));

test("the map is on its way while the shaders are compiled", () => {
  const { setInterval, clearInterval } = globalThis;
  const window = { setInterval, clearInterval, matchMedia: () => ({}) };
  return pretend({ ...browser, window }, async () => {
    const page = await pageAt({ x: 0, z: 0, altitude: 170 });
    let plans = 0;
    page.plan = () => plans++;
    page.prepare = () => new Promise((done) => setTimeout(done, 150));
    page.renderer = { setAnimationLoop() {} };
    page.town.start = () => {};
    await page.warmUp();
    assert.ok(plans > 0, "nothing was asked for");
  });
});

test("a tile comes ready from its worker, and light", async (t) => {
  // The Springs, with three thousand gardens.
  const { tile } = await answerFor("27_18");
  await t.test("the page has nothing left to measure", () => {
    const meshes = meshesOf(tile);
    assert.ok(meshes.length > 20);
    assert.ok(meshes.every(({ ball }) => ball));
  });
  await t.test("lists that only the worker reads stay there", () => {
    const [yards, beds] = [tile.yards, tile.beds].map((v) => v?.length ?? 0);
    assert.deepEqual([yards, beds], [0, 0]);
  });
});

test("a tile that arrives costs little and is sorted before it is drawn", (t) =>
  pretend(browser, async () => {
    // Jumeirah Park, seen from a street 1,300 m south of its edge.
    const SOUTH = 2300;
    const { tile } = built("26_19");
    const answer = {
      tile: buildTile(tile.packed, tile.land),
      ...{ paint: null, surface: null },
    };
    measure(answer);
    const [x, z] = tile.middle;
    const page = await pageAt({ x, z: z + SOUTH, altitude: 1.5 });
    page.tileKeys.add(tile.name);
    const { prototype } = page.THREE.BufferGeometry;
    const { computeBoundingSphere } = prototype;
    let measured = 0;
    prototype.computeBoundingSphere = function () {
      if (!this.boundingSphere) measured += this.attributes.position.count;
      computeBoundingSphere.call(this);
    };
    page.addTile(tile.name, answer);
    prototype.computeBoundingSphere = computeBoundingSphere;
    // What waits for the graphics card goes on now.
    await new Promise(setImmediate);
    const { group } = page.tiles.get(tile.name);
    const meshes = [];
    group.traverse((o) => o.isMesh && meshes.push(o));
    await t.test("nothing is measured again on the page", () => {
      assert.ok(measured < 20_000, `${measured} corners`);
    });
    await t.test("the next picture sorts it before it draws", () => {
      // Every quarter of a second would be too late, all of it would be drawn.
      assert.ok(page.sincePlan > 0.25);
    });
    page.plan();
    const { road, structure } = page.materials;
    const of = (paint) => meshes.filter((o) => o.material === paint);
    await t.test("roads only show as far as they can be made out", () => {
      const lanes = of(road).filter((o) => o.visible);
      const all = of(road).length;
      const share = `${lanes.length} of ${all} pieces`;
      assert.ok(lanes.length > 0 && lanes.length < all, share);
      for (const { geometry } of lanes) {
        const { center, radius } = geometry.boundingSphere;
        const away = Math.hypot(center.x, center.z - SOUTH) - radius;
        assert.ok(away < page.laneReach() + 60, `${Math.round(away)} m away`);
      }
    });
    await t.test("garden walls come in pieces that can be left out", () => {
      const walls = of(structure).map((o) => o.geometry.boundingSphere.radius);
      const widest = Math.round(Math.max(...walls));
      assert.ok(widest < 600, `a piece with a radius of ${widest} m`);
    });
    await t.test("mosques far away are plain", () => {
      const { dome, minaret } = page.mosque;
      const [far, fine] = [false, true].map((close) =>
        meshes.filter(
          (o) => o.visible && close === [dome, minaret].includes(o.geometry),
        ),
      );
      const domes = answer.tile.domes.length / 5;
      assert.ok(domes > 0 && far.some((o) => o.count === domes));
      assert.equal(fine.length, 0, "960 triangles for each dome");
    });
    await t.test("lamps near the ground cast their shadow once", () => {
      const posts = meshes.filter((o) => o.userData.post);
      assert.ok(posts.length > 0 && posts.every((o) => !o.castShadow));
    });
    await t.test("the page keeps no copy of what is on the card", () => {
      const sent = new Set();
      for (const { geometry } of meshes)
        for (const a of [...Object.values(geometry.attributes), geometry.index])
          if (a) sent.add(a);
      for (const a of sent) a.onUploadCallback?.();
      const kept = new Set([...sent].map((a) => a.array));
      const bytes = total([...kept].map((a) => a.byteLength));
      assert.ok(bytes < 3e6, `${(bytes / 1e6).toFixed(1)} MB`);
    });
  }));
