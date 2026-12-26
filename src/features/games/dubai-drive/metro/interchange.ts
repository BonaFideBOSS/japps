// The younger half of National Paints, where the Expo branch begins: no shell
// but a long hall of blue glass and grey fins under a thin golden roof that
// folds down to the street at one corner of each end. A golden box bridges the
// street from its landing to the black car park. After two photographs; the
// outlines are mapped.

import * as THREE from "three";
import {
  facade,
  finned,
  louvres,
  Model,
  metal,
  paint,
  panels,
  rect,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";
import type { MetroStation } from "./data";
import { BLADE, GLASS, RIM, ribbon } from "./gold-hall";

const SCREEN = panels("#87703f", 1.1, 1.1, 0, 0.75);
const FINS = louvres("#737a7d", 4, 0.36, 0.1);
const BLUE = finned("#a3acb0", "#15293f", 3, 0.7);
const SLATS = louvres("#9b9da0", 1.4, 0.34);
const GREY = paint("#a9a9a4", 0.15);
const LID = paint("#bdbbb4");
const DARK = paint("#14171a");
const STEEL = metal("#c6cacb", 0.3);
const DOORS = facade("#aab0b2", "#32464f", {
  pane: 1.6,
  storey: 3.2,
  band: 0.08,
  pier: 0.06,
  depth: 0.15,
});

/** Middle, length and width of the walls beside the track of the station. */
const HALL = { x: -2, z: -4.5, l: 86.6, w: 24.6 };
const ROOF = 21.6;
/** The landing between the hall and the bridge: along and across. */
const LANDING = { x0: 41, x1: 85, z0: -12.7, z1: -5.4 };
/** Middle of the golden bridge along the track, and the wall it ends at. */
const BRIDGE = { x: 62.5, half: 3.4, to: -46.4 };

const block = (x0: number, x1: number, z0: number, z1: number): Point[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** Gold around a box over the street, with a long rounded window each side. */
function bridge(m: Model, low: number) {
  const { x, half, to } = BRIDGE;
  const from = LANDING.z0 + 0.2;
  const high = low + 5.6;
  const long = from - to;
  m.solid(
    block(x - half + 0.35, x + half - 0.35, to, from),
    low + 0.3,
    high - 0.3,
    GLASS,
    GREY,
  );
  for (const [y, h] of [
    [low, 0.7],
    [high - 0.6, 0.6],
  ])
    m.box([x, y, (from + to) / 2], [half * 2, h, long], SCREEN);
  // Metres from the landing and height; the slant ends point to each other.
  const windows: Point[][] = [
    [
      [-1, 0.75],
      [long * 0.55, 0.75],
      [long * 0.7, 2.6],
      [long * 0.7, 3.6],
      [long * 0.62, 4.1],
      [-1, 4.8],
    ],
    [
      [long * 0.84, 1],
      [long + 1, 0.9],
      [long + 1, 4.6],
      [long * 0.8, 2.2],
    ],
  ];
  for (const s of [1, -1]) {
    const wall = new THREE.Shape();
    const ring = (q: Point[], path: THREE.Path) => {
      const p = q.map(
        ([a, b]): Point => [Math.min(Math.max(a, 0.02), long - 0.02), b],
      );
      p.forEach((b, i) => {
        const [a, c] = [p.at(i - 1) as Point, p[(i + 1) % p.length]];
        const by = (e: Point): Point => {
          const l = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1;
          const sharp = b[0] < 0.1 || b[0] > long - 0.1;
          const t = sharp ? 0.01 : Math.min(1.1 / l, 0.45);
          return [b[0] + (e[0] - b[0]) * t, b[1] + (e[1] - b[1]) * t];
        };
        if (i) path.lineTo(...by(a));
        else path.moveTo(...by(a));
        path.quadraticCurveTo(...b, ...by(c));
      });
      path.closePath();
      return path;
    };
    wall.moveTo(0, 0);
    wall.lineTo(long, 0);
    wall.lineTo(long, high - low);
    wall.lineTo(0, high - low);
    const holes = windows.map((q) => ring(q, new THREE.Path()));
    wall.holes.push(...holes);
    m.add(
      new THREE.ExtrudeGeometry(wall, {
        depth: 0.25,
        bevelEnabled: false,
        curveSegments: 4,
      })
        // The shape runs from the landing towards -z.
        .rotateY(Math.PI / 2)
        .translate(x + (s > 0 ? half - 0.25 : -half), low, from),
      SCREEN,
    );
    for (const q of holes)
      m.add(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(
            q
              .getPoints(4)
              .map(
                (p) => new THREE.Vector3(x + s * half, low + p.y, from - p.x),
              ),
          ),
          40,
          0.1,
          5,
        ),
        RIM,
      );
  }
  for (const z of [-20.6, -42.4])
    for (const s of [1, -1])
      m.box([x + s * 2.2, -1, z], [0.8, low + 1, 0.8], GREY);
}

export function interchange(site: MetroStation) {
  const [x, z, y, ground, turn] = site.at;
  const rail = y - ground;
  const m = new Model(800);
  // The hall is wider towards the street than towards the older half.
  m.at(HALL.x, 0, HALL.z, 0, () => {
    const { l, w } = HALL;
    const [a, b] = [l / 2, w / 2];
    const floor = rail - 4.6;
    m.solid(rect(l, w), -1.2, floor, SLATS, LID);
    // Towards the street the glass reaches the pavement.
    m.box([0, 0, -b], [l - 16, floor + 0.2, 0.5], GLASS);
    m.box([l * 0.22, 0, -b - 0.3], [9, 3.2, 0.4], DOORS);
    m.box([l * 0.22, 3.2, -b - 1.2], [11, 0.25, 2.6], STEEL);
    m.solid(rect(l, w), floor, rail + 5, GLASS, LID);
    m.solid(rect(l + 0.9, w + 0.9), rail + 5, rail + 8.6, FINS, LID);
    const top = rail + 8.6;
    // Short posts hold the roof clear of the walls.
    for (let i = 0; i <= 12; i++)
      for (const s of [1, -1])
        m.box(
          [(i / 12 - 0.5) * (l - 1), top, s * (b - 0.4)],
          [0.4, ROOF - top - 0.9, 0.4],
          DARK,
        );
    ribbon(m, {
      length: l + 11,
      width: w + 4.6,
      height: ROOF,
      foot: 6.5,
      run: 17,
      fold: 4.6,
      reach: 5,
    });
    // Mouths of the tracks, off the middle of the hall.
    for (const s of [1, -1])
      m.box([s * (a + 0.12), rail - 1.7, -HALL.z], [0.4, 6.6, 11.4], DARK);
    m.fine = true;
    for (let i = 0; i < 8; i++) {
      const h = floor + 0.7 + i * 1.25;
      for (const s of [1, -1])
        m.box([0, h, s * (b + 0.2)], [l + 0.6, 0.09, 0.4], BLADE);
    }
    m.fine = false;
  });
  // The landing with its lifts beside the viaduct.
  const { x0, x1, z0, z1 } = LANDING;
  const low = rail - 4.5;
  m.solid(block(72, x1 + 1.2, z0 - 0.8, z1 + 0.6), -1.2, low + 2.8, SLATS, LID);
  m.solid(block(x0, x1, z0, z1), low, low + 6.4, BLUE, LID);
  for (const px of [48, 55.5])
    m.box([px, -1, (z0 + z1) / 2], [1, low + 1, 1], GREY);
  m.fine = true;
  for (let i = 0; i < 8; i++)
    m.box(
      [(x0 + x1) / 2, low + 0.4 + i * 0.75, (z0 + z1) / 2],
      [x1 - x0 + 0.8, 0.09, z1 - z0 + 0.8],
      BLADE,
    );
  m.fine = false;
  bridge(m, low);
  const group = m.build();
  for (const o of group.children) o.position.y = ground;
  group.position.set(x, 0, z);
  group.rotation.y = turn;
  return group;
}
