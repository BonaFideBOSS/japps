// The drive-through McDonald's in front of JLT's Cluster M, as it stood in
// December 2026: a tall frame of pale stone round brown slats, a dark wall with
// the name, a white canopy, and a lit restaurant behind clear glass. Measured on
// photographs taken from the plaza; the back is a guess.
import * as THREE from "three";
import { mirror } from "../facade";
import { patch } from "../shaders";
import {
  type Finish,
  lamp,
  louvres,
  Model,
  paint,
  rect,
  type Vec,
} from "./coat";
import { PLAZA_TURN } from "./jlt-plaza-plan";
import { mergeGeometries, type Point } from "./kit";
import { LETTERS, signBoard, signPart } from "./lit-sign";

/** The golden arches as a flat, extruded letter `high` metres tall. */
function arches(high: number, deep = 0.09) {
  const outer = new THREE.Shape();
  // Two tall, narrow bows that share their inner foot.
  outer.moveTo(-1, 0);
  outer.bezierCurveTo(-0.98, 1.1, -0.78, 1.8, -0.5, 1.8);
  outer.bezierCurveTo(-0.3, 1.8, -0.1, 1.45, 0, 0.95);
  outer.bezierCurveTo(0.1, 1.45, 0.3, 1.8, 0.5, 1.8);
  outer.bezierCurveTo(0.78, 1.8, 0.98, 1.1, 1, 0);
  outer.lineTo(0.73, 0);
  outer.bezierCurveTo(0.71, 0.9, 0.62, 1.6, 0.49, 1.6);
  outer.bezierCurveTo(0.3, 1.6, 0.15, 1, 0.14, 0.1);
  outer.lineTo(-0.14, 0.1);
  outer.bezierCurveTo(-0.15, 1, -0.3, 1.6, -0.49, 1.6);
  outer.bezierCurveTo(-0.62, 1.6, -0.71, 0.9, -0.73, 0);
  outer.closePath();
  const g = new THREE.ExtrudeGeometry(outer, {
    depth: deep,
    bevelEnabled: false,
    curveSegments: 10,
  });
  const k = high / 1.8;
  return g.scale(k, k, 1);
}

const DARK = "#48474c";
/** The same as the wall behind it shows once it is lit. */
const BEHIND = "#3f3e43";
const BOARD = [1024, 512] as const;
/** The name, two lit menus, a poster and the words on the inner wall. */
function boards() {
  return signBoard(...BOARD, (ctx) => {
    ctx.fillStyle = BEHIND;
    ctx.fillRect(0, 0, 1024, 512);
    ctx.fillStyle = "#fffaf0";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = `900 132px ${LETTERS}`;
    ctx.fillText("McDonald's", 384, 150, 720);
    // Menus: rows of dishes on black.
    const dish = (x: number, y: number, r: number, k: number) => {
      const [bun, meat, green] = [
        ["#d99a4a", "#6b2f16", "#8fbf3f"],
        ["#c8752c", "#8a3a1a", "#f0c23a"],
        ["#e8c070", "#c2431f", "#f7e3b0"],
      ][k % 3];
      for (const [dy, color, h] of [
        [0.35, bun, 0.4],
        [0.1, meat, 0.3],
        [-0.08, green, 0.22],
        [-0.3, bun, 0.55],
      ] as [number, string, number][]) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(x, y + dy * r, r, r * h, 0, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = "#f4f0e8";
      ctx.fillRect(x - r * 0.8, y + r * 0.95, r * 1.6, 3);
    };
    for (const x0 of [0, 260]) {
      ctx.fillStyle = "#0d0d0f";
      ctx.fillRect(x0, 200, 250, 300);
      ctx.fillStyle = x0 ? "#c8201c" : "#0d0d0f";
      ctx.fillRect(x0 + 6, 206, 238, 40);
      ctx.fillStyle = "#ffc72c";
      ctx.fillRect(x0 + 18, 216, 90, 9);
      ctx.fillStyle = "#e8e4dc";
      ctx.fillRect(x0 + 18, 230, 150, 5);
      for (let i = 0; i < 12; i++)
        dish(
          x0 + 44 + (i % 3) * 80,
          282 + Math.floor(i / 3) * 56,
          x0 && i > 8 ? 26 : 21,
          i * 5 + x0,
        );
    }
    // A burger on yellow, beside the way in.
    ctx.fillStyle = "#f7b520";
    ctx.fillRect(530, 200, 150, 300);
    ctx.fillStyle = "#fff6da";
    ctx.fillRect(546, 216, 118, 40);
    ctx.fillStyle = "#c8201c";
    ctx.font = `800 24px ${LETTERS}`;
    ctx.fillText("NEW", 605, 245);
    dish(605, 372, 52, 0);
    ctx.fillStyle = "#c8201c";
    ctx.fillRect(560, 458, 90, 24);
    // Dark words on oak inside.
    ctx.fillStyle = "#94703f";
    ctx.fillRect(700, 200, 300, 300);
    ctx.fillStyle = "#24150a";
    ctx.textAlign = "left";
    ctx.font = `900 62px ${LETTERS}`;
    ctx.fillText("TASTE", 716, 380, 260);
    ctx.fillText("GOOD", 716, 446, 260);
  });
}

let panes: THREE.MeshStandardMaterial | null = null;
/** Clear glass that lets one look in and shows some of the city. */
function pane() {
  panes ??= patch(
    new THREE.MeshStandardMaterial({
      color: "#0e1417",
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      roughness: 0.2,
      side: THREE.DoubleSide,
    }),
    "dubai-shop-pane",
    {
      vertexHead: "varying vec3 vPaneN; varying vec3 vPaneP;",
      vertexMain:
        "vPaneN = mat3(modelMatrix) * objectNormal; vPaneP = (modelMatrix * vec4(transformed, 1.)).xyz;",
      fragmentHead: `varying vec3 vPaneN; varying vec3 vPaneP;${mirror}`,
      color: /* glsl */ `
vec3 look_ = normalize(vPaneP - cameraPosition), n_ = normalize(vPaneN);
float share_ = .1 + .9 * pow(1. - abs(dot(look_, n_)), 5.);
gGlow += cityMirror(reflect(look_, n_), vPaneP) * share_ / .6 * mix(1.25, .5, uNight);`,
    },
  );
  return panes;
}

const STONE = paint("#b5b3ae", 0.2);
const LID = paint("#8d8b86");
const BLACK = paint("#232325");
const WHITE = paint("#e6e4df", 0.25);
const RED = paint("#97202c", 0.1);
const FRAME = paint("#2b2a2b", 0.05);
const SLATS: Finish = louvres("#5a4032", 3, 0.115);
/** Lit rooms: walls, floor and ceiling, brighter than daylight reaches. */
const lit = (hex: string, glow: number) => {
  const dim = new THREE.Color(hex).convertLinearToSRGB();
  dim.multiplyScalar(0.55).convertSRGBToLinear();
  return lamp(`#${dim.getHexString()}`, Math.min(glow * 0.85, 1));
};

// x runs along the front towards the north-east, z out to the car park; the
// middle of the front is at 0, 0 and the paving at 0.
const [LEFT, RIGHT] = [-10, 10.1];
const DEEP = -11.4;

function room(m: Model) {
  const oak = lit("#8f673c", 0.42);
  const floor = lit("#5b4b3c", 0.26);
  // Floor, ceiling with its lamps, back wall and counter.
  m.box([-1.6, 0.03, -2.9], [15.6, 0.06, 5.6], floor);
  m.box([-1.6, 2.72, -2.9], [15.6, 0.08, 5.6], lit("#3a2f27", 0.2));
  m.box([-1.6, 0, -5.8], [15.8, 2.75, 0.12], oak);
  m.box([-9.6, 0, -2.9], [0.1, 2.75, 5.6], lit("#6d1d22", 0.34));
  m.box([2.42, 0, -2.9], [0.1, 2.75, 5.6], lit("#74502d", 0.36));
  m.box([-1.2, 0, -4.5], [6.4, 1.05, 0.7], lit("#b08d58", 0.5));
  m.box([-1.2, 1.05, -4.5], [6.5, 0.05, 0.8], lit("#d8cfc0", 0.6));
  m.box([-1.2, 1.95, -5.6], [6.2, 0.7, 0.08], lit("#ffe9c2", 1.1));
  for (const [x, color] of [
    [-3.4, "#c8361f"],
    [-1.9, "#f2b632"],
    [-0.4, "#7a3a1c"],
    [1.1, "#d98e34"],
  ] as [number, string][])
    m.box([x, 2.0, -5.54], [1.2, 0.58, 0.03], lit(color, 1));
  // An oak panel with a lamp above, and a yellow poster behind the glass.
  m.box([0.05, 0, -1.5], [1.1, 2.7, 0.1], lit("#94703f", 0.5));
  m.box([0.05, 2.42, -1.38], [0.6, 0.05, 0.08], lit("#ffdca0", 1.3));
  m.box([-2.42, 0.64, -0.9], [0.78, 1.24, 0.05], lit("#d99f3a", 0.75));
  m.box([-3.95, 0, -2.4], [0.1, 2.7, 3], lit("#6f4a2b", 0.4));
  m.fine = true;
  for (const x of [-8.7, -7.3, -5.9, -4.6, -2.6, -1.2, 0.6, 1.7])
    for (const z of [-1.2, -3.1]) {
      m.bar(
        [
          [x, 2.72, z],
          [x, 2.1, z],
        ],
        0.008,
        BLACK,
        3,
      );
      m.add(
        new THREE.SphereGeometry(0.13, 8, 6).translate(x, 2.02, z),
        lit("#ffd9a0", 1.6),
      );
    }
  // Tables for four with their stools.
  for (const [x, z] of [
    [-8.5, -1.3],
    [-6.7, -1.4],
    [-8.4, -3.4],
    [-6.6, -3.5],
    [-4.7, -1.2],
    [-3, -1.1],
    [-2.6, -2.7],
    [1.4, -1.2],
    [1.3, -2.8],
  ]) {
    m.box([x, 0.72, z], [0.75, 0.05, 0.62], lit("#a98a5e", 0.42));
    m.box([x, 0.06, z], [0.07, 0.66, 0.07], BLACK);
    for (const s of [-1, 1]) {
      const seat = lit(x < -6 ? "#8c2522" : "#4b3d32", 0.32);
      m.box([x + s * 0.62, 0.42, z], [0.38, 0.06, 0.4], seat);
      m.box([x + s * 0.8, 0.46, z], [0.05, 0.42, 0.4], seat);
      m.box([x + s * 0.62, 0.06, z], [0.05, 0.36, 0.05], BLACK);
    }
  }
  m.fine = false;
}

/** Posts of the glass front between x0 and x1, a rail at half height. */
function mullions(m: Model, posts: number[], z: number, high: number) {
  for (const x of posts) m.box([x, 0.12, z], [0.07, high - 0.12, 0.1], FRAME);
  const [a, b] = [posts[0], posts[posts.length - 1]];
  const [mid, wide] = [(a + b) / 2, b - a];
  m.box([mid, 0, z], [wide + 0.07, 0.14, 0.14], FRAME);
  m.box([mid, high - 0.06, z], [wide + 0.07, 0.08, 0.1], FRAME);
}

export function mcDonalds(_ring?: Point[]) {
  const m = new Model(420);
  const at = (x0: number, x1: number, z0: number, z1: number) =>
    rect(x1 - x0, z1 - z0).map(
      ([a, b]): Point => [a + (x0 + x1) / 2, b + (z0 + z1) / 2],
    );
  const FOOT = -0.5;
  // Kitchen and stores behind the restaurant, and the roof with its rim.
  m.solid(at(-9, RIGHT, DEEP, -5.9), FOOT, 5.35, STONE, LID);
  m.solid(at(-9, 2.45, -5.9, -5.86), FOOT, 3, STONE, LID);
  // Left: a frame of pale stone, 6 m tall and 4.2 m deep, round brown slats.
  const [l0, l1] = [LEFT, -4.9];
  const front = 0.5;
  m.solid(at(l0, l0 + 0.52, -3.7, front), FOOT, 6, STONE, STONE);
  m.solid(at(l1 - 0.64, l1, -3.7, front), FOOT, 6, STONE, STONE);
  m.solid(at(l0 + 0.52, l1 - 0.64, -3.7, front), 5.6, 6, STONE, STONE);
  m.solid(at(l0 - 0.06, l1 + 0.06, -3.76, front + 0.05), 6, 6.07, LID, LID);
  m.box([(l0 + l1) / 2 - 0.06, 2.66, front - 0.35], [3.98, 2.95, 0.3], SLATS);
  m.solid(at(l0 + 0.5, l1 - 0.6, -3.6, front - 0.5), 2.66, 5.8, BLACK, LID);
  // Its side: a slit filled with the same slats.
  m.box([l0 + 0.02, 2.95, -1.4], [0.12, 2.5, 2.3], SLATS);
  // Dark wall with the name, slats, pale stone, and the dark corner beyond.
  const top = 5.38;
  m.solid(at(l1, 2.4, -5.9, 0), 2.98, top, paint(DARK, 0.08), LID);
  m.box([4, 2.98, -0.12], [3.2, top - 2.98, 0.3], SLATS);
  m.solid(at(2.4, 5.6, -5.9, -0.2), 2.98, top - 0.02, BLACK, LID);
  m.solid(at(5.6, 9.05, -5.9, 0.03), FOOT, top + 0.02, STONE, STONE);
  m.solid(at(9.05, RIGHT, -5.9, 0), FOOT, top - 0.02, paint(DARK, 0.05), LID);
  m.box([0.1, top, -2.9], [18.2, 0.05, 5.9], LID);
  m.fine = true;
  // Joints of the wall panels, and the slats' shadow at the stone.
  for (const y of [3.78, 4.58])
    m.box([-1.25, y, 0.004], [7.3, 0.014, 0.012], BLACK);
  for (const x of [-2.5, 0])
    m.box([x, 2.98, 0.004], [0.014, 2.4, 0.012], BLACK);
  for (const y of [1.2, 2.3, 3.4, 4.5]) {
    m.box([l0 + 0.26, y, front + 0.003], [0.53, 0.014, 0.012], LID);
    m.box([l1 - 0.32, y, front + 0.003], [0.65, 0.014, 0.012], LID);
    m.box([7.32, y, 0.034], [3.45, 0.014, 0.012], LID);
  }
  m.box([7.3, FOOT, 0.034], [0.014, 5.9, 0.012], LID);
  m.fine = false;
  // White canopy along the front, over the lane on the right, and on the left.
  const beam = (x0: number, x1: number, z0: number, z1: number) =>
    m.solid(at(x0, x1, z0, z1), 2.62, 3.02, WHITE, WHITE);
  beam(l1 + 0.02, 11.7, 0.02, 1.55);
  beam(-11.6, -9.02, -7.4, -3.72);
  for (const x of [11.4])
    m.box([x, FOOT, 1.2], [0.16, 3.2, 0.16], paint("#8f8d88"));
  // Tubes under the canopy and small lamps that wash the stone.
  for (const [x, z] of [
    [2.95, 1.1],
    [3.9, 0.55],
  ])
    m.box([x, 2.555, z], [1.45, 0.05, 0.12], lamp("#f7fbff", 1));
  for (const x of [6.4, 8.2, -7.5, -3, -0.5])
    m.box([x, 2.57, 0.9], [0.16, 0.05, 0.16], lamp("#ffd39a", 1));

  room(m);
  mullions(m, [l0 + 0.55, -8.2, -6.9, l1 - 0.67], front - 0.35, 2.66);
  mullions(m, [l1 + 0.04, -3.75, -2.7, -1.65, 0.05, 1.15, 2.42], -0.08, 2.62);
  // Blinds behind the glass, and the red frame of the door.
  m.fine = true;
  for (let i = 0; i < 17; i++)
    for (const [x, w] of [
      [-4.3, 0.95],
      [0.6, 0.95],
    ])
      m.box([x, 0.35 + i * 0.135, -0.3], [w, 0.035, 0.05], lit("#e4dfd2", 0.5));
  m.fine = false;
  for (const x of [l0 + 0.62, -8.12, -7.02])
    m.box([x, 0, front - 0.28], [0.09, 2.62, 0.12], RED);
  m.box([-7.57, 2.05, front - 0.28], [1.1, 0.1, 0.1], RED);
  m.box([l0 + 0.6, 0, front + 0.02], [0.1, 2.62, 0.08], RED);
  // The drive-through: slats behind, two red posts, menus, a post to order at.
  m.box([3.0, 0, -0.35], [1.1, 2.6, 0.12], SLATS);
  m.box([4.9, 0, -1.4], [1.4, 2.6, 0.12], BLACK);
  m.box([5.45, 0, -0.45], [0.3, 2.6, 0.9], SLATS);
  for (const x of [2.72, 5.02]) m.box([x, 0, 0.06], [0.09, 2.62, 0.1], RED);
  for (const x of [3.62, 4.42]) m.box([x, 0, 1.12], [0.78, 1.72, 0.14], BLACK);
  m.box([2.55, 0, 1.6], [0.34, 1.35, 0.22], BLACK);
  m.box([2.55, 0.8, 1.72], [0.24, 0.34, 0.02], lamp("#ff9d2e", 1));
  m.box([1.1, 0, 1.45], [0.6, 0.08, 0.4], BLACK);
  m.box([1.1, 0.08, 1.45], [0.58, 1.25, 0.09], BLACK);
  // Drive-through window on the side of the lane.
  m.box([RIGHT + 0.03, 1, -4], [0.12, 1.3, 1.6], lit("#ffdca6", 1.1));
  m.box([RIGHT + 0.06, 0.85, -4], [0.2, 0.1, 1.9], RED);
  m.box([RIGHT + 0.6, 2.62, -4], [1.4, 0.2, 3], WHITE);
  // Machines on the roof.
  for (const [x, z, w, h, d] of [
    [5, -7.4, 2.6, 1.15, 1.9],
    [1.4, -7.8, 2, 0.95, 1.7],
    [-3.6, -8, 3.2, 0.8, 1.5],
  ])
    m.box([x, 5.35, z], [w, h, d], louvres("#b3b2ae", 1.2, 0.12, 0.1));
  // The slim blade on the left: dark edges, red sides, arches on both.
  const [px, pz] = [-10.7, -6.5];
  m.box([px, FOOT, pz], [0.36, 8.3, 0.95], RED);
  for (const s of [-1, 1])
    m.box([px, FOOT, pz + s * 0.5], [0.42, 8.3, 0.1], paint("#4c474b"));
  const gold = lamp("#ffc21c", 1);
  for (const s of [-1, 1])
    m.at(px + s * 0.18, 5.35, pz, (s * Math.PI) / 2, () =>
      m.add(arches(1.35, s < 0 ? 0.14 : 0.04).scale(0.55, 1, 1), gold),
    );
  m.add(arches(1.32).translate((l0 + l1) / 2 - 0.06, 4.05, front - 0.19), gold);

  const group = m.build();
  const sign = boards();
  const part = (
    spot: [number, number, number, number],
    wide: number,
    high: number,
    [x, y, z]: Vec,
  ) => signPart(sign, spot, wide, high).translate(x, y, z);
  group.add(
    new THREE.Mesh(
      mergeGeometries([
        part([16, 34, 736, 138], 4.66, 0.874, [-1.24, 4.13, 0.016]),
        part([0, 200, 250, 300], 0.72, 0.9, [3.62, 1.2, 1.2]),
        part([260, 200, 250, 300], 0.72, 0.9, [4.42, 1.2, 1.2]),
        part([530, 200, 150, 300], 0.5, 1.05, [1.1, 0.72, 1.503]),
        part([700, 200, 300, 300], 0.86, 0.86, [0.1, 0.55, -1.44]),
      ]),
      sign,
    ),
    new THREE.Mesh(
      mergeGeometries([
        new THREE.PlaneGeometry(3.9, 2.5).translate(-7.51, 1.36, front - 0.35),
        new THREE.PlaneGeometry(7.2, 2.46).translate(-1.24, 1.34, -0.08),
      ]),
      pane(),
    ),
  );
  // Local +z looks south-east, to the plaza.
  group.rotation.y = PLAZA_TURN + Math.PI / 2;
  return group;
}
