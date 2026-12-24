// Pairs of towers joined high above the street.
import * as THREE from "three";
import { Model } from "./coat";
import type { Point } from "./kit";
import { dress, nightLines } from "./marina-walk-skin";
import { type Finish, GLASS, LAMP, METAL, SHOP, STONE } from "./skin";
import { grow, Solid } from "./solid";

const group = (solid: Solid, skin: THREE.Material) =>
  new THREE.Group().add(solid.build(skin));

/** Bridge outline at Sky View, relative to the map origin. */
const DECK: Point[] = [
  [-404, -445],
  [-395, -445],
  [-337, -490],
  [-314, -507],
  [-294, -531],
  [-294, -538],
  [-298, -540],
  [-316, -529],
  [-339, -521],
  [-361, -504],
  [-383, -486],
  [-410, -469],
];

/**
 * Address Sky View: two oval towers, 264 and 236 m, whose roofs fall towards
 * each other in steps, and the bridge with its pool deck 220 m up.
 */
export function addressSkyView(
  podium: Point[],
  tall: Point[],
  low: Point[],
  [x, z]: Point,
  skin: THREE.Material,
) {
  const solid = new Solid();
  const face: Finish = {
    kind: GLASS,
    a: "#587789",
    b: "#e6e2d8",
    w: 1.7,
    h: 3.8,
    fw: 0.09,
    fh: 0.36,
  };
  const cream: Finish = { kind: STONE, a: "#e6e2d8", w: 2, h: 1.9 };
  const deck = DECK.map(([a, b]): Point => [a - x, b - z]).reverse();
  for (const [ring, from, to] of [
    [tall, 264, 226],
    [low, 236, 220],
  ] as [Point[], number, number][]) {
    // Steps run along the line between the towers.
    const along = ring.map(([a, b]) => a * 0.77 - b * 0.64);
    const [near, far] = [Math.min(...along), Math.max(...along)];
    const share = (a: number, b: number) => {
      const k = (a * 0.77 - b * 0.64 - near) / (far - near);
      return ring === tall ? k : 1 - k;
    };
    const top = (a: number, b: number) =>
      from +
      ((to - from) * Math.round(Math.max(0, share(a, b) * 1.5 - 0.5) * 7)) / 7;
    solid.finish(face).wall(ring, 9, top, 0.8);
    solid.finish(cream).wall(
      grow(ring, 0.5),
      (a, b) => top(a, b) - 1,
      (a, b) => top(a, b) + 1.4,
      0.8,
    );
    solid.cap(grow(ring, 0.5), (a, b) => top(a, b) + 1.4);
    for (const y of [66, 130, 190])
      solid
        .wall(grow(ring, 0.5), y, y + 1.6, 0.8)
        .cap(grow(ring, 0.5), y + 1.6)
        .cap(grow(ring, 0.5), y, true);
  }
  solid.finish({ ...face, fh: 0.18, fw: 0.06 }).wall(deck, 200, 217, 0.8);
  solid.finish({ kind: METAL, a: "#eceae3", w: 2, h: 2 });
  for (const [y0, y1] of [
    [197, 200.5],
    [216.5, 219.5],
  ])
    solid
      .wall(grow(deck, 0.8), y0, y1, 0.8)
      .cap(grow(deck, 0.8), y1)
      .cap(grow(deck, 0.8), y0, true);
  solid
    .finish({ kind: LAMP, a: "#dfe8ec", b: "#8fd0ff" })
    .wall(grow(deck, 0.9), 196.6, 197, 0.8);
  solid.finish({
    kind: SHOP,
    a: "#4c626c",
    b: "#d2c9b7",
    w: 3,
    h: 5,
    fw: 0.08,
    fh: 0.12,
  });
  solid
    .wall(podium, -1, 10, 0.7)
    .finish(cream)
    .cap(podium, 9.4)
    .wall(grow(podium, 0.6), 9, 11, 0.7);
  const whole = group(solid, skin);
  whole.add(...skyLights(tall, low, [x, z]).children);
  return whole;
}

/**
 * After dark every floor of the upper half of Address Sky View shines along its
 * edge, up to the bridge and round it.
 */
export function skyLights(tall: Point[], low: Point[], [x, z]: Point) {
  const m = new Model(900);
  const white = nightLines("#e4ffe2", 1.9, 2);
  const shell = (ring: Point[], from: number, to: number, d: number) => {
    const line = grow(ring, d);
    m.tower(
      [
        { y: from, p: line },
        { y: to, p: line },
      ],
      white,
      null,
    );
  };
  shell(tall, 138, 226, 1);
  shell(low, 126, 219, 1);
  const deck = DECK.map(([a, b]): Point => [a - x, b - z]);
  shell(deck, 197, 219.5, 1.2);
  // The top of the taller tower steps down towards the bridge.
  const high = tall.filter(
    ([a, b]) => a * 0.77 - b * 0.64 < middleOf(tall) + 4,
  );
  if (high.length > 2)
    m.sheet(
      high.length - 1,
      1,
      (u, v) => {
        const [a, b] = high[Math.round(u * (high.length - 1))];
        return [a * 1.02, 226 + v * 36, b * 1.02];
      },
      white,
    );
  return dress(m.build());
}
const middleOf = (ring: Point[]) =>
  ring.reduce((s, [a, b]) => s + a * 0.77 - b * 0.64, 0) / ring.length;

/** One Za'abeel: two glass slabs and The Link, a long gallery across the road. */
export function oneZaabeel(
  tall: Point[],
  short: Point[],
  link: Point[],
  skin: THREE.Material,
) {
  const solid = new Solid();
  const face: Finish = {
    kind: GLASS,
    a: "#4a6474",
    b: "#c9cdcd",
    w: 1.5,
    h: 4,
    fw: 0.1,
    fh: 0.12,
  };
  const trim: Finish = { kind: METAL, a: "#cfd2d1", w: 1.5, h: 2 };
  for (const [ring, top] of [
    [tall, 305],
    [short, 235],
  ] as [Point[], number][]) {
    solid.finish(face).wall(ring, 8, top, 2);
    solid
      .finish(trim)
      .cap(ring, top - 4)
      .wall(grow(ring, 0.3), top - 1.2, top, 2)
      .wall([...ring].reverse(), top - 4, top, 2);
    solid
      .finish({
        kind: SHOP,
        a: "#4c626c",
        b: "#8d8d88",
        w: 3,
        h: 8,
        fw: 0.05,
        fh: 0.05,
      })
      .wall(ring, -1, 8, 2);
    // Dark joints split each slab where the plant floors are.
    solid.finish({ kind: METAL, a: "#59636a", w: 0.4, h: 4 });
    for (const y of [92, 126, top * 0.76])
      solid.wall(grow(ring, 0.1), y, y + 4, 2);
  }
  solid.finish({
    kind: GLASS,
    a: "#3c5260",
    b: "#dcdedc",
    w: 3,
    h: 5,
    fw: 0.05,
    fh: 0.09,
  });
  solid.wall(grow(link, 0.6), 103, 120, 2);
  solid.finish({ ...trim, a: "#e2e3e0" });
  for (const [y0, y1] of [
    [100, 103],
    [120, 123],
  ])
    solid
      .wall(grow(link, 1.2), y0, y1, 2)
      .cap(grow(link, 1.2), y1)
      .cap(grow(link, 1.2), y0, true);
  solid
    .finish({ kind: LAMP, a: "#e2e3e0", b: "#ffd7a0" })
    .wall(grow(link, 0.9), 99.7, 100, 2);
  return group(solid, skin);
}
