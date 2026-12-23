// Fronts of the University of Birmingham Dubai: a cream concrete grid of nine
// metre bays with pink lattice panels, bronze windows and sun shades. Every
// front is drawn as seen from outside: x to the right, y up, z towards you.
import * as THREE from "three";
import {
  type Finish,
  facade,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  panels,
  paved,
  type Vec,
  weave,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import { mergeGeometries, type Point } from "./kit";

/** From floor to floor, from a photograph set against the aerial view. */
export const FLOOR = 4.75;
/** Rows of panes are drawn this high: the shader lights nearly all of them. */
export const LIT = 4.55;
export const CREAM = paint("#d9cfc1", 0.16);
export const SHADE = paint("#a89d90", 0.1);
export const PINK = weave("#cf9c8a", "#bd8877", 0.15);
const SMOOTH = paint("#cc9583", 0.12);
export const BRONZE = paint("#54453a");
export const ATTIC = louvres("#81766a", 3, 0.17);
export const BROWN = louvres("#5f4638", 4, 0.13);
/** Upright metal ribs of the brown end blocks. */
export const BRICK = louvres("#755747", 12, 0.24);
/** Cream concrete with upright grooves and a joint on every floor. */
export const FLUTED = paved("#ddd3c4", 0.42, 4.6, 0.2);
const RAIL = panels("#8d8375", 1.5, 1.5);
const glazed = (glass: string, depth: number) =>
  facade("#4b3d32", glass, {
    pane: 1.5,
    storey: LIT,
    band: 0.05,
    pier: 0.07,
    depth,
  });
export const GLASS = glazed("#39424a", 0.12);
/** Windows behind upright fins. */
const SLATTED = facade("#4b3d32", "#2f363c", {
  pane: 1.5,
  storey: LIT,
  band: 0.05,
  pier: 0.34,
  depth: 0.3,
});
const DOORS = lamp("#b99f74", 0.4);

/** Works on a wall from `a` to `b`, listed left to right from outside. */
export function along(
  m: Model,
  [ax, az]: Point,
  [bx, bz]: Point,
  build: (long: number) => void,
) {
  const long = Math.hypot(bx - ax, bz - az);
  m.at(ax, 0, az, Math.atan2(az - bz, bx - ax), () => build(long));
}

/** Glass divided into `cols` by `rows` equal panes. */
export const glass = (
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  cols: number,
  rows: number,
  finish = GLASS,
) =>
  m.sheet(
    1,
    1,
    (u, v): Vec => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z],
    finish,
    [cols * 1.5, rows * LIT],
  );

/** A wall whose pattern stands upright. */
export const upright = (
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  finish: Finish,
) =>
  m.sheet(
    1,
    1,
    (u, v): Vec => [x1 - (x1 - x0) * v, y0 + (y1 - y0) * u, z],
    finish,
    [y1 - y0, x1 - x0],
  );

const flat = (f: Faces, [x0, x1]: Point, [y0, y1]: Point, z: number) =>
  f.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);

/** Panels around a window opening. */
function around(
  f: Faces,
  [x0, x1]: Point,
  [y0, y1]: Point,
  w: number[],
  z: number,
) {
  const [a, b, c, d] = w;
  flat(f, [x0, a], [y0, y1], z);
  flat(f, [b, x1], [y0, y1], z);
  flat(f, [a, b], [y0, c], z);
  flat(f, [a, b], [d, y1], z);
}

export type Look = "park" | "drive" | "court" | "hall";

interface Front {
  bays: number;
  floors: number;
  look: Look;
  /** Depth of the open walk behind the piers of the ground floor. */
  walk?: number;
}

/** One front of equal bays between piers, with its parapet rail. */
export function front(
  m: Model,
  long: number,
  { bays, floors, look, walk = 1.1 }: Front,
) {
  const w = long / bays;
  const top = floors * FLOOR + 0.5;
  const cream = new Faces();
  const pink = new Faces();
  const smooth = new Faces();
  const dark = new Faces();
  const tall = look === "hall" ? 2 : 1;
  const deep = Math.max(walk, 0.9);
  for (let i = 0; i <= bays; i++) {
    const x = Math.min(Math.max(i * w, 0.45), long - 0.45);
    const [a, b] = [x - 0.45, x + 0.45];
    flat(cream, [a, b], [0, top], 0);
    cream.quad([a, 0, -0.9], [a, 0, 0], [a, top, 0], [a, top, -0.9]);
    cream.quad([b, 0, 0], [b, 0, -0.9], [b, top, -0.9], [b, top, 0]);
  }
  for (let k = tall; k <= floors; k++) {
    const y0 = k * FLOOR - 0.35;
    const y1 = k === floors ? top : y0 + 0.65;
    flat(cream, [0, long], [y0, y1], -0.07);
    const back = k === tall ? -deep : -0.9;
    cream.quad(
      [0, y0, back],
      [long, y0, back],
      [long, y0, -0.07],
      [0, y0, -0.07],
    );
    cream.quad(
      [0, y1, -0.07],
      [long, y1, -0.07],
      [long, y1, -0.9],
      [0, y1, -0.9],
    );
  }
  for (let i = 0; i < bays; i++) {
    const [x0, x1] = [i * w + 0.45, (i + 1) * w - 0.45];
    const wide = x1 - x0;
    // Ground floor.
    if (look === "park" || look === "drive") {
      // The wall behind the open walk runs on past the last piers.
      const [a, b] = [i ? x0 - 0.9 : 0, i < bays - 1 ? x1 : long];
      const door = x0 + (look === "park" ? 1.7 : 0.5);
      const high = FLOOR - 0.35;
      flat(pink, [door, b], [0, 3.35], -deep);
      glass(m, [a, door], [0, high], -deep, 1, 1);
      glass(m, [door, b], [3.35, high], -deep, 5, 1);
    } else {
      const y1 = tall * FLOOR - 0.35;
      glass(m, [x0, x1], [0, y1], -0.75, 6, tall * 2);
    }
    for (let k = tall; k < floors; k++) {
      const [y0, y1] = [k * FLOOR + 0.3, (k + 1) * FLOOR - 0.35];
      const high = y1 - y0;
      if (look === "park" || look === "drive") {
        const span = look === "park" ? 0.145 : 0.14;
        const a = x0 + wide * span;
        const b = x1 - wide * span;
        const [c, d] =
          look === "park"
            ? [y0 + high * 0.33, y0 + high * 0.92]
            : [y0 + high * 0.24, y0 + high * 0.87];
        around(pink, [x0, x1], [y0 + 0.22, y1], [a, b, c, d], -0.36);
        flat(smooth, [x0, x1], [y0, y0 + 0.22], -0.3);
        if (look === "drive") glass(m, [a, b], [c, d], -0.36, 8, 1, SLATTED);
        else {
          glass(m, [a, b], [c, d], -0.36, 4, 1);
          // Two sloping sun shades across each window.
          for (const y of [d - 0.25, d - 0.85])
            dark.quad(
              [a - 0.1, y - 0.12, 0.42],
              [b + 0.1, y - 0.12, 0.42],
              [b + 0.1, y + 0.05, -0.36],
              [a - 0.1, y + 0.05, -0.36],
            );
        }
      } else {
        glass(m, [x0, x1], [y0, y1], -0.7, 6, 2);
        // Pink boxes stand out of every other bay of the courtyards.
        if (look === "court" && i % 2) {
          const [a, b, c, d] = [
            x0 - 0.2,
            x0 + wide * 0.76,
            y0 - 0.15,
            y0 + 2.2,
          ];
          flat(pink, [a, b], [c, d], 0.75);
          smooth.quad([a, c, -0.7], [a, c, 0.75], [a, d, 0.75], [a, d, -0.7]);
          smooth.quad([b, c, 0.75], [b, c, -0.7], [b, d, -0.7], [b, d, 0.75]);
          smooth.quad([a, d, 0.75], [b, d, 0.75], [b, d, -0.7], [a, d, -0.7]);
          smooth.quad([a, c, -0.7], [b, c, -0.7], [b, c, 0.75], [a, c, 0.75]);
        }
        if (look === "hall")
          for (let n = 1; n < 8; n++) {
            const y = y0 + (high * n) / 8;
            dark.quad(
              [x0, y, -0.2],
              [x1, y, -0.2],
              [x1, y + 0.08, -0.5],
              [x0, y + 0.08, -0.5],
            );
          }
      }
    }
  }
  cream.into(m, CREAM);
  pink.into(m, PINK);
  smooth.into(m, SMOOTH);
  dark.into(m, metal("#4a473f"));
  if (look !== "court") rail(m, long, top);
  return top;
}

/** The bronze rail on the edge of a roof. */
export function rail(m: Model, long: number, y: number) {
  panel(m, 0.1, long - 0.1, y, y + 1.4, -0.35, RAIL);
  m.fine = true;
  m.box([long / 2, y + 1.4, -0.35], [long - 0.2, 0.12, 0.16], BRONZE);
  m.box([long / 2, y + 0.38, -0.31], [long - 0.2, 0.08, 0.12], BRONZE);
  m.fine = false;
}

/** The university's shield, in plain flat fields. */
export function shield(
  m: Model,
  x: number,
  y: number,
  z: number,
  wide: number,
) {
  const s = wide / 2;
  const field = (points: Point[], out: number, finish: Finish) =>
    m.add(
      new THREE.ShapeGeometry(
        new THREE.Shape(
          points.map(([u, v]) => new THREE.Vector2(u * s, v * s)),
        ),
      ).translate(x, y, z + out),
      finish,
    );
  const foot: Point[] = [
    [-1, -0.45],
    [-0.75, -1],
    [0, -1.45],
    [0.75, -1],
    [1, -0.45],
  ];
  field([...foot, [1, 1.2], [-1, 1.2]], 0, lamp("#17171a", 0.02));
  field(
    [
      [-0.93, -0.3],
      [0, 0.35],
      [0, 1.13],
      [-0.93, 1.13],
    ],
    0.03,
    lamp("#b5342a", 0.5),
  );
  field(
    [
      [0, 0.35],
      [0.93, -0.3],
      [0.93, 1.13],
      [0, 1.13],
    ],
    0.03,
    lamp("#c79a4a", 0.5),
  );
  field(
    [
      [-0.5, -0.75],
      [0.5, -0.75],
      [0.5, -0.15],
      [-0.5, -0.15],
    ],
    0.03,
    lamp("#e8ddc4", 0.5),
  );
}

/** Pair of doors with their frame. */
export function doors(m: Model, x: number, z: number, wide = 2.4, high = 3) {
  panel(m, x - wide / 2, x + wide / 2, 0, high, z, DOORS);
  m.fine = true;
  for (const u of [-wide / 2, 0, wide / 2])
    m.box([x + u, 0, z + 0.05], [0.12, high, 0.12], BRONZE);
  m.box([x, high, z + 0.05], [wide + 0.12, 0.14, 0.14], BRONZE);
  m.fine = false;
}

let picture: THREE.MeshStandardMaterial | null = null;
/** Every word on the campus shares one picture. */
function words() {
  if (picture) return picture;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [2048, 512];
  const ctx = canvas.getContext("2d");
  const at: Record<string, number[]> = {};
  if (ctx) {
    ctx.textBaseline = "alphabetic";
    const serif = "Georgia, 'Times New Roman', serif";
    const write = (text: string, x: number, y: number, size: number) => {
      ctx.font = `700 ${size}px ${serif}`;
      ctx.fillText(text, x, y);
      return x + ctx.measureText(text).width;
    };
    ctx.fillStyle = "#fbf8f0";
    const name = (parts: string[], x: number, y: number, size: number) =>
      parts.reduce(
        (from, text) =>
          text === "OF"
            ? write(text, from + size * 0.06, y - size * 0.24, size * 0.6)
            : write(text, from, y, size),
        x,
      );
    const end = name(["UNIVERSITY", "OF", " BIRMINGHAM DUBAI"], 8, 96, 100);
    at.line = [0, 8, end + 8, 104];
    ctx.fillStyle = "#1d1a18";
    name(["UNIVERSITY", "OF"], 8, 196, 64);
    name(["BIRMINGHAM"], 8, 256, 64);
    name(["DUBAI"], 8, 316, 64);
    at.stack = [0, 140, 520, 184];
    name(["UNIVERSITY", "OF"], 1300, 210, 90);
    name(["BIRMINGHAM"], 1300, 300, 90);
    at.plaza = [1292, 128, 720, 184];
    const sans = (text: string, x: number, y: number, size: number) => {
      ctx.font = `600 ${size}px 'Helvetica Neue', Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(text, x, y);
      ctx.textAlign = "left";
    };
    sans("Bus", 720, 200, 70);
    sans("Drop off", 720, 272, 70);
    sans("إنزال الركاب", 720, 338, 60);
    at.bus = [560, 140, 320, 220];
    sans("Main", 1050, 200, 60);
    sans("Entrance", 1050, 262, 60);
    sans("المدخل الرئيسي", 1050, 330, 44);
    at.main = [900, 140, 300, 220];
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  picture = new THREE.MeshStandardMaterial({
    map,
    alphaTest: 0.4,
    emissive: "#ffffff",
    emissiveMap: map,
    emissiveIntensity: 0,
    roughness: 0.6,
  });
  picture.userData.at = at;
  return picture;
}

/** A sign: which words, their width in metres, and where they hang. */
export interface Sign {
  words: "line" | "stack" | "bus" | "main" | "plaza";
  wide: number;
  at: Vec;
  turn: number;
}

/** All signs as one mesh; white words shine after dark. */
export function signs(list: Sign[]) {
  const material = words();
  const boxes: Record<string, number[]> = material.userData.at;
  return new THREE.Mesh(
    mergeGeometries(
      list.map(({ words: key, wide, at, turn }) => {
        const [x, y, w, h] = boxes[key] ?? [0, 0, 1, 1];
        const g = new THREE.PlaneGeometry(wide, (wide * h) / w);
        const uv = g.getAttribute("uv");
        for (let i = 0; i < uv.count; i++)
          uv.setXY(
            i,
            (x + uv.getX(i) * w) / 2048,
            1 - (y + h - uv.getY(i) * h) / 512,
          );
        return g.rotateY(turn).translate(...at);
      }),
    ),
    material,
  );
}
