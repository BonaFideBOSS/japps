// Expo City: two wings spread from the spine of the station over its plazas.

import type * as THREE from "three";
import {
  finned,
  louvres,
  Model,
  metal,
  paint,
  panels,
  rect,
} from "../landmarks/coat";
import { around, type MetroStation, type Strip } from "./data";

const SKIN = panels("#c9ccca", 3.2, 1.6, 0.05, 0.6);
const BELLY = panels("#b8a98c", 3.2, 1.6, 0, 0.7);
const GLASS = finned("#d9dddd", "#22303a", 2.8, 1.4);
const STONE = louvres("#dcd8cd", 2.4, 1.3, 0.22);
const LID = paint("#cfcdc5");
const DARK = paint("#101214");
const STEEL = metal("#cdd1d2", 0.3);

export function expo(site: MetroStation) {
  const [x, z, y, ground, turn] = site.at;
  const rail = y - ground;
  const m = new Model(900);
  // Hall along the tracks and the entrance halls across them.
  // Streets run on below it, so on the ground it stands on what they leave.
  const block = ([a, b, c, d]: Strip) =>
    rect(b - a, d - c).map(([u, v]): [number, number] => [
      u + (a + b) / 2,
      v + (c + d) / 2,
    ]);
  const clear = site.clear ?? [];
  const lid = rail - 2.6;
  for (const p of around(clear, [-58, 58, -23, 23]))
    m.solid(block(p), -0.6, lid, STONE, LID);
  m.solid(rect(116, 46), lid, rail - 1.6, STONE, LID);
  m.solid(rect(110, 44), rail - 1.6, rail + 8.4, GLASS, LID);
  // Each track enters through a mouth of its own.
  for (const end of [1, -1])
    for (const s of [1, -1])
      m.box([end * 54.9, rail - 0.4, s * 16], [0.6, 5.6, 6.4], DARK);
  for (const s of [1, -1])
    m.at(0, 0, s * 44, 0, () => {
      const own = clear.map(
        ([a, b, c, d]): Strip => [a, b, c - s * 44, d - s * 44],
      );
      for (const p of around(own, [-12.5, 12.5, -21, 21]))
        m.solid(block(p), -0.6, rail - 3, GLASS, LID);
      m.solid(rect(25, 42), rail - 3, rail - 2, GLASS, LID);
      m.solid(rect(27.5, 44), rail - 2, rail - 1.4, STEEL, LID);
    });
  // Wings: broad at the spine, swept back and rising towards the tips.
  for (const s of [1, -1]) {
    const wing = (u: number, v: number, drop: number) => {
      const out = v * 58;
      const chord = 64 * (1 - 0.62 * v ** 1.3);
      const back = s * 13 * v ** 1.6;
      const across = (u - 0.5) * 2;
      const camber = 2.6 * (1 - across * across) * (1 - 0.5 * v);
      return [
        across * chord + back,
        rail + 9.6 + 8.5 * v ** 1.7 + camber - drop * (1 - across ** 4),
        s * out,
      ] as [number, number, number];
    };
    m.sheet(22, 14, (u, v) => wing(s > 0 ? 1 - u : u, v, 0), SKIN, [120, 60]);
    m.sheet(
      22,
      10,
      (u, v) => wing(s > 0 ? u : 1 - u, v, 1.6 * (1 - v * 0.6)),
      BELLY,
      [120, 60],
    );
    for (const u of [0, 1])
      m.bar(
        Array.from({ length: 12 }, (_, i) => wing(u, i / 11, 0)),
        0.35,
        STEEL,
        6,
      );
    m.bar(
      Array.from({ length: 6 }, (_, i) => wing(i / 5, 1, 0)),
      0.35,
      STEEL,
      6,
    );
    for (const a of [-1, 1])
      m.bar(
        [
          [a * 20, -0.5, s * 26],
          [a * 24 + s * 5, rail + 11.4, s * 38],
        ],
        0.7,
        STEEL,
        10,
        0.45,
      );
  }
  const group = m.build();
  for (const o of group.children) o.position.y = ground;
  group.position.set(x, 0, z);
  group.rotation.y = turn;
  return group as THREE.Group;
}
