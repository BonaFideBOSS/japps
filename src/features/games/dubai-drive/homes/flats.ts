// What a community adds to the tops of its blocks of flats: cornices, a rim of
// tiles, towers over the stairs or a corner.
import { box, CONCRETE, type Mesh, PLASTER } from "../mesh";
import { drum, mast } from "../roofs";
import type { Solid, Volume } from "../solids";
import { hood } from "./close";
import type { P2 } from "./massing";
import { COVER, sweep, tiledRim } from "./shell";

export function flatsTop(
  mesh: Mesh,
  tops: Mesh,
  s: Solid,
  v: Volume,
  y: number,
  parapet: number,
  trim: number[],
) {
  const { block } = s;
  if (!block) return;
  const loop = v.loops[0];
  const n = loop.length / 2;
  const corners = Array.from(
    { length: n },
    (_, i): P2 => [loop[i * 2], loop[i * 2 + 1]],
  );
  const top = y + parapet;
  const cover = block.cover === "none" ? "roman tile" : block.cover;
  const tiles = [...block.roofColor, COVER[cover]];
  if (block.roof === "tiled edge" || block.roof === "mansard") {
    const frame = { c: 1, s: 0 };
    const pitch = block.roof === "mansard" ? 1 : block.pitch;
    tiledRim(mesh, loop, top - 0.2, pitch, tiles, frame, s.roof, s.seed);
  } else if (block.coping === "cornice")
    sweep(
      tops,
      { p: corners, closed: true, party: corners.map(() => false) },
      top,
      [
        [0, -0.7],
        [0.42, -0.2],
        [0.42, 0.02],
        [0, 0.02],
      ],
      [...trim.slice(0, 3), PLASTER],
      s.seed,
      1,
    );
  const { at, shape, hat, rise } = block.tower;
  if (at === "none" || v.to < 7) return;
  // --- where the towers stand: on the ends, on the corner at the street, or
  // over the entrance
  const runs = v.runs[0].filter((r) => r.nx.length === 1);
  const spots: { p: P2; d: P2 }[] = [];
  const half = Math.min(2.1, Math.sqrt(s.area) * 0.16);
  const beside = (r: (typeof runs)[0], t: number) => {
    const [ax, az, bx, bz] = r.p;
    const d: P2 = [(bx - ax) / r.length, (bz - az) / r.length];
    // A little out of the wall, so that the tower shows from top to bottom.
    const k = half - 0.3;
    spots.push({
      p: [ax + (bx - ax) * t - r.nx[0] * k, az + (bz - az) * t - r.nz[0] * k],
      d,
    });
  };
  const longest = [...runs].sort((a, b) => b.length - a.length);
  const front = longest.find((r) => r.front) ?? longest[0];
  if (!front) return;
  if (at === "entrance") beside(front, 0.5);
  // Out of the end wall as well, or both would lie in one plane.
  else if (at === "corner") beside(front, (half - 0.3) / front.length);
  else {
    const [x, z] = [front.nz[0], -front.nx[0]];
    for (const way of [1, -1]) {
      const end = runs
        .filter(
          (r) => (r.nx[0] * x + r.nz[0] * z) * way > 0.8 && r.length > half * 2,
        )
        .sort((a, b) => b.length - a.length)[0];
      if (end) beside(end, 0.5);
    }
  }
  const wall = [...s.wall.slice(0, 3), PLASTER];
  const from = s.low + Math.max(v.lift, v.from, 0);
  const high = top + Math.max(rise, 1);
  for (const { p, d } of spots) {
    const [x, z] = p;
    if (shape === "square")
      box(mesh, x, from, z, half, half, high - from, wall, s.seed, d[0], d[1]);
    else {
      const sides = shape === "round" ? 14 : 8;
      mast(mesh, x, from, z, half, half, high - from, wall, s.seed, sides);
      if (hat !== "dome")
        drum(
          tops,
          x,
          high - 0.05,
          z,
          half + 0.12,
          0.25,
          [...trim.slice(0, 3), CONCRETE],
          s.seed,
        );
    }
    if (hat === "tiles")
      hood(mesh, p, high, d, half + 0.45, block.roofColor, COVER[cover]);
    if (hat !== "dome") continue;
    let [r0, y0] = [half, high];
    for (let i = 1; i <= 5; i++) {
      const a = (i / 5) * (Math.PI / 2);
      const [r1, y1] = [Math.cos(a) * half, high + Math.sin(a) * half];
      mast(mesh, x, y0, z, r0, Math.max(r1, 0.05), y1 - y0, wall, s.seed, 14);
      [r0, y0] = [r1, y1];
    }
  }
}
