import * as THREE from "three";
import { lettering } from "./dubai-mall";
import type { Point } from "./kit";
import { type Finish, LAMP, METAL, SHOP, STONE } from "./skin";
import { circle, Solid } from "./solid";

// Oval that fits the mapped outline: half axes and turn of the long one.
const [LONG, SHORT, TURN] = [95.5, 63, 0.808];
const TOP = 45;
const FOOT = 5.4;
const ROWS = 9;
const COLUMNS = 132;
/** Panels lean this many columns from the bottom row to the top one. */
const LEAN = 6.4;

const STEEL: Finish = { kind: METAL, a: "#9b9d9b" };
const RIM: Finish = { kind: METAL, a: "#c9cac6", w: 6, h: 9 };
const SAIL: Finish = { kind: STONE, a: "#e6e3da" };
const PANELS = ["#b0966c", "#a58145", "#67534a", "#7b8782", "#bca684"];

/** Point on the shell, which widens a little towards the roof. */
function shell(a: number, y: number, d = 0) {
  const k = 1 + 0.045 * (y / TOP) + d / 78;
  const [u, v] = [
    Math.cos(a) * LONG * 0.965 * k,
    Math.sin(a) * SHORT * 0.965 * k,
  ];
  const [c, s] = [Math.cos(TURN), Math.sin(TURN)];
  return new THREE.Vector3(u * c - v * s, y, u * s + v * c);
}

/** Angles that cut the oval into equal lengths. */
function even(count: number) {
  const fine = 1440;
  const sum = [0];
  for (let i = 1; i <= fine; i++) {
    const [p, q] = [i - 1, i].map((k) => shell((k / fine) * Math.PI * 2, 0));
    sum.push(sum[i - 1] + p.distanceTo(q));
  }
  let i = 0;
  const list: number[] = [];
  for (let k = 0; k < count; k++) {
    const goal = (sum[fine] * k) / count;
    while (sum[i + 1] < goal) i++;
    list.push(
      ((i + (goal - sum[i]) / (sum[i + 1] - sum[i])) / fine) * Math.PI * 2,
    );
  }
  return { list, bay: sum[fine] / count };
}

const dice = (i: number, j: number) => {
  const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * Coca-Cola Arena: an oval shell of slanting diamond panels in sand, ochre,
 * brown and grey-green over black glass, each tilted a little. Height and
 * panel sizes are estimates from street level.
 */
export function arena(skin: THREE.Material) {
  const solid = new Solid();
  const { list, bay } = even(COLUMNS);
  const angle = (i: number) => {
    const k = Math.floor(i);
    const at = (n: number) =>
      list[((n % COLUMNS) + COLUMNS) % COLUMNS] +
      Math.floor(n / COLUMNS) * Math.PI * 2;
    return at(k) + (at(k + 1) - at(k)) * (i - k);
  };
  const row = (TOP - FOOT) / ROWS;
  const glass: Finish = {
    kind: SHOP,
    a: "#2b3438",
    b: "#1d2224",
    w: bay,
    h: row,
  };
  // Walking up a slanted line: column i at the foot, i + lean at the top.
  const at = (i: number, j: number, d = 0) =>
    shell(angle(i - (j / ROWS) * LEAN), FOOT + j * row, d);
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < COLUMNS; i++) {
      // Solid panels crowd at the top and thin out into glass below.
      const wave = 0.5 + 0.5 * Math.sin(i * 0.21) * Math.sin(i * 0.083 + 1);
      const share = Math.min(
        Math.max((j - 0.6 - wave * 3.2) / 4.2, 0.04),
        0.94,
      );
      const full = dice(i, j) < share;
      const tint = PANELS[Math.floor(dice(i + 40, j * 3) * PANELS.length)];
      solid.finish(full ? { kind: METAL, a: tint } : glass);
      // Each pane is tilted, so its neighbours catch other light.
      const tilt = (n: number) => (dice(i * 3 + n, j + 9) - 0.5) * 0.34;
      const [u, v] = [i * bay, j * row];
      solid.polygon(
        [
          at(i + 1, j, tilt(0)),
          at(i, j, tilt(1)),
          at(i, j + 1, tilt(2)),
          at(i + 1, j + 1, tilt(3)),
        ],
        [
          [u, v],
          [u + bay, v],
          [u + bay, v + row],
          [u, v + row],
        ],
      );
    }
  // Slanting fins and thin level bars.
  solid.finish(STEEL);
  for (let i = 0; i < COLUMNS; i++)
    for (let j = 0; j < ROWS; j++) {
      const [a, b] = [at(i, j, -0.2), at(i, j + 1, -0.2)];
      const [c, e] = [at(i, j + 1, 0.42), at(i, j, 0.42)];
      solid.polygon([a, b, c, e]);
      const w = 0.07 / bay;
      solid.polygon([
        at(i + w, j, 0.42),
        at(i - w, j, 0.42),
        at(i - w, j + 1, 0.42),
        at(i + w, j + 1, 0.42),
      ]);
    }
  const ring = (y: number, d: number) =>
    Array.from({ length: 96 }, (_, i): Point => {
      const p = shell((-i / 96) * Math.PI * 2, y, d);
      return [p.x, p.z];
    });
  for (let j = 0; j <= ROWS; j++) {
    const y = FOOT + j * row;
    solid.wall(ring(y, 0.3), y - 0.07, y + 0.07);
  }
  // Thin pale roof edge and a low metal roof.
  solid.finish(RIM);
  solid.wall(ring(TOP, 1.5), TOP, TOP + 1.1);
  solid.cap(ring(TOP, 1.5), TOP, true, [ring(TOP, -1)]);
  solid.cap(ring(TOP, 1.5), TOP + 1.1, false, [ring(TOP, -7)]);
  solid.finish({ kind: METAL, a: "#a9aba8", w: 3, h: 30 });
  solid.wall(ring(TOP, -7), TOP + 1.1, TOP + 3.4, 0.9, ring(TOP, -26));
  solid.cap(ring(TOP, -26), TOP + 3.4);
  // Dark glazed foyer under the shell.
  solid.finish({
    kind: SHOP,
    a: "#39464a",
    b: "#26292a",
    w: 2.4,
    h: 3.3,
    fw: 0.05,
    fh: 0.04,
  });
  solid.wall(ring(0, -2.4), -1, FOOT);
  solid.finish({ kind: LAMP, a: "#8e8f8c", b: "#6e5732" });
  solid.cap(ring(FOOT, 0.3), FOOT, true, [ring(0, -2.4)]);

  // Grey visor over the main doors, facing the forecourt in the north-west.
  const door = Math.PI;
  const visor = (d: number, wide: number) =>
    Array.from({ length: 13 }, (_, i): Point => {
      const s = i / 12 - 0.5;
      const p = shell(door - s * wide, FOOT, d * Math.cos(s * Math.PI) ** 0.6);
      return [p.x, p.z];
    });
  const lip = visor(6, 0.86);
  const plate = [
    ...lip,
    ...visor(0, 0.86).map((_, i, all): Point => {
      const s = 0.5 - i / (all.length - 1);
      const p = shell(door - s * 0.86, FOOT, -2);
      return [p.x, p.z];
    }),
  ];
  solid.finish({ kind: METAL, a: "#a3a5a3", w: 3, h: 4 });
  solid.strip(lip, FOOT - 0.4, FOOT + 1.5).cap(plate, FOOT + 1.5);
  solid.finish({ kind: LAMP, a: "#c9c4b6", b: "#8d6c3a" });
  solid.cap(plate, FOOT - 0.4, true);

  // White sails on thin masts along the forecourt.
  for (let i = -4; i <= 4; i++) {
    const a = door - i * 0.155;
    const [p, q] = [shell(a - 0.074, 0, 13), shell(a + 0.074, 0, 13)];
    const [r, t] = [shell(a - 0.074, 0, 22), shell(a + 0.074, 0, 22)];
    const sail = (u: number, v: number) => {
      const s = p.clone().lerp(q, u).lerp(r.clone().lerp(t, u), v);
      const [e, f] = [2 * u - 1, 2 * v - 1];
      return s.setY(
        4 + (i & 1 ? 1 : -1) * e * f * 0.9 + 0.5 * (e * e + f * f) * 0.6,
      );
    };
    solid.finish(SAIL).sheet(8, 8, sail, (u, v) => [u, v]);
    solid.finish({ kind: METAL, a: "#5c6163" });
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ]) {
      const tip = sail(u, v);
      solid.beam(
        tip.clone().setY(-0.3),
        tip.clone().setY(tip.y + 0.4),
        0.09,
        6,
      );
    }
  }
  // Steel bollards with a yellow band.
  for (let i = -16; i <= 16; i++) {
    const p = shell(door - i * 0.031, 0, 25);
    solid.finish(STEEL).prism(circle(0.1, 8, p.x, p.z), -0.2, 1);
    solid.finish({ kind: METAL, a: "#d8b030" });
    solid.wall(circle(0.105, 8, p.x, p.z), 0.72, 0.86);
  }
  // Forecourt of pale and grey facets.
  const spot = (i: number, j: number) => {
    const shift = dice(i, j + 70) - 0.5;
    const p = shell(door + (i + shift * 0.7) * 0.13, 0, -1 + j * 6.5);
    return p.setY(0.13);
  };
  for (let i = -7; i < 7; i++)
    for (let j = 0; j < 5; j++)
      for (const [k, facet] of [
        [spot(i, j), spot(i, j + 1), spot(i + 1, j + 1)],
        [spot(i, j), spot(i + 1, j + 1), spot(i + 1, j)],
      ].entries()) {
        const pale = dice(i + k * 31, j + 50) > 0.45;
        solid.finish({
          kind: STONE,
          a: pale ? "#c6c3bb" : "#9c9d9b",
          w: 1.2,
          h: 0.6,
        });
        solid.polygon(facet.reverse());
      }
  const group = new THREE.Group();
  // The name stands over the visor in plain letters.
  const sign = lettering("COCA-COLA ARENA", 30, "#d0b48e");
  sign.position.copy(shell(door, 9.6, 3.4));
  const out = shell(door, 0, 1).sub(shell(door, 0));
  sign.rotation.y = Math.atan2(out.x, out.z);
  group.add(solid.build(skin), sign);
  return group;
}
