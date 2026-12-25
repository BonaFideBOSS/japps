// Builds the described towers of a tile: what always shows goes into the mesh of
// all buildings, balconies and other small parts are made when somebody is near.
import { LETTERS } from "../boards";
import { type Ground, hash, Mesh, ringArea } from "../mesh";
import { roofscape } from "../roofs";
import { type Body, raiseBody, type Site } from "./body";
import { Builder, openOf } from "./build";
import { crown, edgeOf, garden } from "./crown";
import { plain } from "./paint";
import { axes, levelsOf, spots } from "./plan";
import { balconies } from "./trays";
import { dress, sidesOf } from "./trim";
import type { P2, Part, Placed } from "./words";

export interface Raised {
  /** Insides of parapets and machines on roofs, drawn for eyes high up. */
  tops: Mesh;
  /** Shop boards and letters, as in boards.ts. */
  signs: number[];
  names: string[];
  /** x, y, z, turn and size of palms on podiums. */
  palms: number[];
}

const pale = (hex: string) =>
  [1, 3, 5].reduce((s, i) => s + Number.parseInt(hex.slice(i, i + 2), 16), 0) >
  380;

/** Height of the street before a tower: the middle of what its outline shows. */
function streetOf(t: Placed, ground: Ground) {
  const ring = t.ring ?? [t.x, t.z];
  const heights: number[] = [];
  for (let i = 0; i < ring.length; i += 2)
    heights.push(ground(ring[i], ring[i + 1]));
  heights.sort((a, b) => a - b);
  return heights[heights.length >> 1];
}

function siteOf(tower: Placed): Site {
  const { at, from } = axes(tower);
  const levels = levelsOf(tower);
  const map: P2[] = [];
  const ring = tower.ring ?? [];
  for (let i = 0; i < ring.length; i += 2)
    map.push(from([ring[i], ring[i + 1]]));
  const tops = tower.parts.map((p) =>
    p.high ? levels.at(p.from ?? 0) + p.high : levels.at(p.to ?? levels.count),
  );
  return {
    tower,
    levels,
    map,
    put: (p) => at(p),
    tall: Math.max(...tops),
    seed: Math.floor(hash(tower.x, tower.z) * 255),
  };
}

/** Every storey of a part as a slab of its own, turned a little further. */
function storeys(part: Part, count: number): Part[] {
  const { turnEach, from = 0, to = count, turn = 0, ...rest } = part;
  if (!turnEach) return [part];
  return Array.from({ length: Math.round(to - from) }, (_, k) => ({
    ...rest,
    from: from + k,
    to: from + k + 1,
    turn: turn + turnEach * k,
    rim: from + k + 1 >= to ? (part.rim ?? 1.2) : 0,
    crown: from + k + 1 >= to ? part.crown : undefined,
  }));
}

const PLAIN = [0, 0, 0, 0];
/** Takes shapes and forgets them: for parts that somebody else builds. */
function nowhere() {
  const mesh = new Mesh();
  mesh.vertex = () => 0;
  mesh.quad = () => {};
  mesh.smooth.set = () => mesh.smooth;
  return mesh;
}

function build(
  tower: Placed,
  ground: Ground,
  far: Mesh,
  near: Mesh,
  glass: Mesh,
) {
  const site = siteOf(tower);
  const base = streetOf(tower, ground);
  const make = (mesh: Mesh) => new Builder(mesh, base, site.put);
  const [b, close, panes] = [make(far), make(near), make(glass)];
  const bodies: Body[] = [];
  for (const whole of tower.parts)
    for (const part of storeys(whole, site.levels.count)) {
      const body = raiseBody(b, site, part);
      bodies.push(body);
      dress(b, close, site, body);
      for (const c of part.crown ?? []) crown(b, close, site, body, c);
    }
  return { site, base, close, panes, bodies, far: b };
}

/** What always shows of a tower. */
export function raiseTower(
  tower: Placed,
  ground: Ground,
  mesh: Mesh,
  out: Raised,
) {
  const { site, base, bodies, far } = build(
    tower,
    ground,
    mesh,
    nowhere(),
    nowhere(),
  );
  for (const body of bodies) {
    const { part } = body;
    above(far.with(body.put, out.tops), body, site);
    if (part.garden)
      for (const [x, z] of garden(far, body, part.garden, site.tall))
        out.palms.push(
          x,
          base + body.y1,
          z,
          hash(x, z) * 6.283,
          0.55 + 0.2 * hash(z, x),
        );
    for (const w of part.words ?? []) {
      const [side] = sidesOf(body, w.side);
      const [at] = spots(
        body.ring,
        side,
        w.u,
        Math.min(w.u + 0.5, side.length),
      );
      const y = site.levels.at(w.at);
      const wide = w.text.length * w.high * 0.72 + w.high * 0.4;
      const deep = 0.14;
      const [x, z] = body.put(
        [at.p[0] + at.m[0] * deep, at.p[1] + at.m[1] * deep],
        y,
      );
      const [x0, z0] = body.put(at.p, y);
      out.signs.push(
        x,
        base + y,
        z,
        Math.atan2(x - x0, z - z0),
        wide,
        w.high * 1.25,
        // Dark letters are lit from behind at night, pale ones shine.
        LETTERS + (pale(w.color ?? "#f6f4ec") ? 0 : 1),
      );
      out.names.push(`${w.text}\t${w.on ?? "#000000"}${w.color ?? "#f6f4ec"}`);
    }
  }
  mesh.look = mesh.fit = PLAIN;
}

/** What only shows from above: insides of parapets, machines on the roof. */
function above(b: Builder, { part, top, y1, covers }: Body, site: Site) {
  const { rim = 1.2, crown, garden: green } = part;
  const tone = plain(part.rimColor ?? "#d8d4cb", { tall: site.tall });
  if (rim > 0.3)
    for (const line of openOf(edgeOf(top), b.put, y1, covers))
      b.slab(line, [-0.25, 0], [y1, y1 + rim], tone, {
        front: false,
        back: true,
        down: false,
        ends: false,
      });
  b.mesh.look = b.mesh.fit = PLAIN;
  if (crown?.length || green || part.turnEach) return;
  const flat = top.flatMap((p) => b.put(p, y1));
  const n = top.length;
  const area = Math.abs(ringArea(flat, 0, n));
  const { front } = site.tower;
  const turn = ((front + (part.turn ?? 0)) * Math.PI) / 180;
  const steel = [184, 180, 172, 40];
  roofscape(b.mesh, flat, n, area, turn, b.base + y1, y1, 1, site.seed, steel);
}

export interface Close {
  solid: Mesh;
  glass: Mesh;
}

/** Balconies, thin fins and strips of a tower, for somebody close to it. */
export function closeTower(tower: Placed, ground: Ground): Close {
  const [solid, glass] = [new Mesh(), new Mesh()];
  const { site, close, panes, bodies } = build(
    tower,
    ground,
    nowhere(),
    solid,
    glass,
  );
  for (const body of bodies) {
    const [b, g] = [close.with(body.put), panes.with(body.put)];
    for (const band of body.bands) balconies(b, g, body, band, site.tall);
  }
  return { solid, glass };
}
