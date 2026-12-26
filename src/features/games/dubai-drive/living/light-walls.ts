// What carries the walls of light of screens-data.ts that no other model brings: the
// golden harp of Dubai Jawhara, the tower of light at the canal bridge, the long board
// north of the Museum of the Future, and the black crown of V Hotel. Shapes after the
// pictures named there; the pictures on them are drawn in screens.ts.
import * as THREE from "three";
import { Model, metal, paint, rect, type Vec } from "../landmarks/coat";
import type { Point } from "../landmarks/kit";
import { Street } from "../landmarks/street-kit";
import { letters, picture } from "../landmarks/street-signs";
import {
  CANAL_FACES,
  CANAL_LIGHT,
  HARP_LOOK,
  JAWHARA,
  TO_ROAD,
  V_CORNER,
} from "./screens-data";

/** Long board beside the slip road north of the Museum of the Future, and its bearing. */
const LONG_BOARD: Point = [815.6, -2566.5];
const BOARD_FACES = 255;

const BLACK = paint("#17181b", 0.12);
const GOLD = metal("#c0944a", 0.3);
const BRONZE = metal("#6d5230", 0.3);

/** Turn of a model whose front, or whose right side, looks to a bearing. */
const front = (bearing: number) => ((180 - bearing) * Math.PI) / 180;
const along = (bearing: number) => ((90 - bearing) * Math.PI) / 180;

/** A flat body of any outline, as deep as told, round the middle. */
function slab(m: Model, outline: Point[], deep: number) {
  const shape = new THREE.Shape(
    outline.map(([x, y]) => new THREE.Vector2(x, y)),
  );
  m.add(
    new THREE.ExtrudeGeometry(shape, {
      depth: deep,
      bevelEnabled: false,
    }).translate(0, 0, -deep / 2),
    BLACK,
  );
}

/** A mast that leans to the road, and the screens in the bow that it spans. */
function jawhara() {
  const m = new Model(1500);
  m.at(0, 0, 0, along(TO_ROAD), () => {
    const at = (x: number, w: number, d: number) =>
      rect(w, d).map(([u, v]): Point => [u + x, v]);
    m.box([0.3, 0, 0], [4.2, 0.45, 2.8], paint("#8d8a83"));
    m.tower(
      [
        { y: 0.4, p: at(0, 1.9, 1.5) },
        { y: 13, p: at(1.65, 1.6, 1.3) },
        { y: 24, p: at(3.2, 1.2, 1) },
      ],
      GOLD,
      GOLD,
    );
    const { low, high, middle, wide, lean, half } = HARP_LOOK;
    const [l, r, y0, y1] = [
      middle - wide / 2 - 0.25,
      middle + wide / 2 + 0.25,
      low - 0.25,
      low + high + 0.25,
    ];
    slab(
      m,
      [
        [l, y0],
        [r, y0],
        [r, y1],
        [l + lean, y1],
      ],
      half * 2 - 0.04,
    );
    // Straps from the head of the mast and from its foot hold the bow.
    const bow = (points: [number, number][], r0: number, r1: number) =>
      m.bar(
        points.map(([x, y]): Vec => [x, y, 0]),
        r0,
        BRONZE,
        6,
        r1,
      );
    bow(
      [
        [3.1, 23.6],
        [4.6, 22.6],
        [5.7, 21],
        [6.2, 19.4],
        [6.3, 18.1],
      ],
      0.62,
      0.42,
    );
    bow(
      [
        [0.4, 2.6],
        [2, 3.1],
        [3.5, 4.2],
        [4.4, 5.5],
      ],
      0.55,
      0.42,
    );
    // Boxes with the power for so much light.
    m.box([-4.3, 0, 0], [3.4, 1.5, 2.2], BLACK);
    m.fine = true;
    for (const x of [-5.4, -4.3, -3.2])
      m.box([x, 0.15, 1.12], [0.9, 1.2, 0.03], paint("#2a2c30", 0.2));
    m.fine = false;
  });
  return m.build();
}

/** A slab of light on a stem that widens upwards. */
function canalLight() {
  const m = new Model(1800);
  m.at(0, 0, 0, front(CANAL_FACES), () => {
    m.box([0, 0, 0], [5.4, 0.5, 3], paint("#8d8a83"));
    m.tower(
      [
        { y: 0.4, p: rect(4.4, 1.8) },
        { y: 15.3, p: rect(8.8, 2.3) },
      ],
      BLACK,
      null,
    );
    const [w, r] = [4.75, 1.3];
    const [y0, y1] = [15.3, 33.2];
    const corner = (cx: number, cy: number, from: number) =>
      Array.from({ length: 6 }, (_, i): Point => {
        const a = from + (i / 5) * (Math.PI / 2);
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      });
    slab(
      m,
      [
        [-w, y0],
        [w, y0],
        ...corner(w - r, y1 - r, 0),
        ...corner(-w + r, y1 - r, Math.PI / 2),
      ],
      2.6,
    );
  });
  return m.build();
}

/**
 * A long board on a wall of its own, with braces behind. Nothing shows that it is a
 * wall of diodes, so it carries one lit picture, of our own.
 */
function longBoard() {
  const m = new Street(300, 1200);
  m.at(0, 0, 0, front(BOARD_FACES), () => {
    m.box([0, 0, 0], [45, 1.6, 0.9], paint("#5b5d60"));
    m.box([0, 1.6, 0], [45, 8.1, 0.9], BLACK);
    picture(m, [0, 5.6, 0.47], 0, {
      w: 44,
      h: 7.4,
      seed: 4,
      colors: ["#0d6f8f", "#d9b06a"],
      glow: 0.85,
    });
    for (let x = -21; x <= 21; x += 6) {
      m.box([x, 0, -1.9], [0.3, 9.2, 0.3], paint("#77797b", 0.1));
      m.box([x, 8.6, -1.1], [0.2, 0.2, 1.4], paint("#77797b", 0.1));
      m.box([x, 0, -1.9], [1, 0.5, 1.2], paint("#8d8a83"));
    }
  });
  return m.build();
}

/** Black glass round the top of V Hotel, a screen to the road and a letter. */
function crown() {
  const m = new Street(300, 2600);
  const [low, high] = [125, 149.2];
  m.at(34, 0, -39.3, front(310.9), () => {
    m.box([26, low, 0.2], [49.4, high - low, 0.4], BLACK);
    m.box([26, low - 0.5, 0.3], [50, 0.5, 0.6], paint("#cfc0a2"));
    m.box([36.05 - 0.65, 134.9, 0.42], [31, 12.2, 0.1], paint("#0c0d0f"));
  });
  m.at(0, 0, 0, front(220.1), () => {
    m.box([15, low, 0.2], [27.4, high - low, 0.4], BLACK);
    m.box([15, low - 0.5, 0.3], [28, 0.5, 0.6], paint("#cfc0a2"));
    letters(m, "V", [10.6, 139.5, 0.44], 0, {
      high: 8,
      color: "#f3f5f7",
      light: "front",
    });
  });
  return m.build();
}

export const lightWalls = [
  { name: "Dubai Jawhara", at: JAWHARA, build: jawhara },
  { name: "Tower of light at the canal", at: CANAL_LIGHT, build: canalLight },
  { name: "Long board by the museum", at: LONG_BOARD, build: longBoard },
  { name: "V Hotel, crown", at: V_CORNER, build: crown },
];
