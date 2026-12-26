// What stands on the corner of Cluster M: the totem of its developer with the
// blue M, lamps with glowing lanterns, parking signs, skips and small walls.
import * as THREE from "three";
import {
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  rect,
  stone,
  type Vec,
} from "./coat";
import { level, type Spot, xz } from "./jlt-plaza-plan";
import { mergeGeometries, type Point } from "./kit";
import { LETTERS, signBoard, signPart } from "./lit-sign";

const ARABIC = "'Noto Sans Arabic', 'Geeza Pro', 'Segoe UI', Tahoma, Arial";
const PANEL = "#8d8884";
/** Points per metre of the picture on the totem, and its width. */
const [FINE, WIDE] = [208, 1.23];
const HIGH = 9.3;
/** All its measures were taken a little too small. */
const GROWN = 1.043;

/** The letter M of the cluster as its signs show it: square, with a deep notch. */
function bigM(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const p = [
    [0, 0],
    [0.27, 0],
    [0.5, 0.43],
    [0.73, 0],
    [1, 0],
    [1, 1],
    [0.74, 1],
    [0.74, 0.4],
    [0.5, 0.82],
    [0.26, 0.4],
    [0.26, 1],
    [0, 1],
  ];
  ctx.beginPath();
  p.forEach(([u, v], i) => {
    if (i) ctx.lineTo(x + u * s, y + v * s);
    else ctx.moveTo(x + u * s, y + v * s);
  });
  ctx.closePath();
  ctx.fill();
}

function pictures() {
  return signBoard(
    512,
    1024,
    (ctx) => {
      const w = Math.round(WIDE * FINE);
      const at = (metres: number) => metres * FINE;
      ctx.fillStyle = PANEL;
      ctx.fillRect(0, 0, 512, 1024);
      ctx.fillStyle = "#1a1ae0";
      ctx.fillRect(0, 0, w, at(1.17));
      ctx.fillStyle = "#fdf9e6";
      bigM(ctx, w * 0.155, at(0.17), w * 0.69);
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      const text = (words: string, y: number, size: number, bold = 600) => {
        const arabic = /[\u0600-\u06ff]/.test(words);
        ctx.font = `${bold} ${size}px ${arabic ? ARABIC : LETTERS}`;
        ctx.direction = arabic ? "rtl" : "ltr";
        ctx.fillText(words, w / 2, at(y), w * 0.88);
      };
      text("JLT", 1.72, 88, 900);
      for (const y of [1.9, 2.94, 3.96, 4.86]) ctx.fillRect(0, at(y) - 2, w, 5);
      text("أيتش دي إس", 2.2, 34);
      text("بزنيس سنتر", 2.39, 34);
      text("HDS Business", 2.62, 33);
      text("Centre", 2.79, 33);
      text("أم 2", 3.42, 34);
      text("M2", 3.62, 33);
      text("ايقونة I", 4.36, 34);
      text("Icon I", 4.57, 33);
      // DMCC, low on the panel.
      ctx.save();
      ctx.translate(256, 0);
      ctx.fillStyle = PANEL;
      ctx.fillRect(0, 0, 256, 100);
      ctx.fillStyle = "#fdf9e6";
      ctx.font = `900 66px ${LETTERS}`;
      ctx.direction = "ltr";
      ctx.fillText("DMCC", 128, 74, 196);
      ctx.restore();
      // Board of the car park: two hours for guests.
      ctx.save();
      ctx.translate(270, 120);
      ctx.fillStyle = "#e9e8e4";
      ctx.fillRect(0, 0, 220, 380);
      ctx.fillStyle = "#e2b32c";
      ctx.fillRect(14, 14, 84, 96);
      ctx.fillStyle = "#1c1a16";
      ctx.font = `900 92px ${LETTERS}`;
      ctx.fillText("2", 56, 95);
      ctx.fillStyle = "#77736c";
      ctx.font = `600 22px ${LETTERS}`;
      ctx.textAlign = "left";
      ctx.fillText("HOURS", 110, 40, 96);
      ctx.fillText("FREE", 110, 68, 96);
      ctx.fillText("PARKING", 110, 96, 96);
      for (const y of [132, 146]) ctx.fillRect(18, y, 184, 5);
      ctx.textAlign = "center";
      ctx.fillStyle = "#5c5954";
      ctx.font = `600 32px ${LETTERS}`;
      ctx.fillText("CUSTOMER", 110, 196, 186);
      ctx.fillText("PARKING", 110, 232, 186);
      ctx.fillStyle = "#1d1c1a";
      ctx.font = `900 62px ${LETTERS}`;
      ctx.fillText("ONLY", 110, 296, 186);
      ctx.fillStyle = "#b3232b";
      ctx.fillRect(92, 320, 36, 36);
      ctx.restore();
      // Parking, no entry, and the blue P with its small print.
      ctx.save();
      ctx.translate(270, 520);
      ctx.fillStyle = "#e9e8e4";
      ctx.fillRect(0, 0, 220, 300);
      ctx.fillStyle = "#1c4fa3";
      ctx.fillRect(24, 16, 172, 150);
      ctx.fillStyle = "#ffffff";
      ctx.font = `800 140px ${LETTERS}`;
      ctx.fillText("P", 110, 142);
      ctx.fillStyle = "#4a4a48";
      for (let i = 0; i < 6; i++)
        ctx.fillRect(28, 184 + i * 17, 164 - (i % 3) * 22, 7);
      ctx.restore();
      ctx.save();
      ctx.translate(380, 925);
      ctx.fillStyle = "#c8c6c0";
      ctx.fillRect(-124, -99, 256, 198);
      ctx.fillStyle = "#c21f26";
      ctx.beginPath();
      ctx.arc(0, 0, 92, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#f4f2ee";
      ctx.fillRect(-62, -15, 124, 30);
      ctx.restore();
    },
    [0.62, 1.2],
  );
}

const SIDE = paint("#4c4a4b", 0.08);
const FACE = paint("#8f8b87", 0.06);
const POST = metal("#6e6d69");
const GALVANISED = metal("#8b9093");
const BACK = paint("#5f6366");

/** Middle of the totem on the lattice. */
const TOTEM: Spot = [2.74, 21.6];

function totem(m: Model): THREE.BufferGeometry[] {
  const [x, z] = xz(TOTEM);
  const y = level(...TOTEM) - 0.02;
  const deep = 0.46;
  const k = GROWN;
  const parts: THREE.BufferGeometry[] = [];
  m.at(x, y, z, 0, () => {
    const box = (
      [u, v, w]: Vec,
      [wide, high, thick]: Vec,
      finish: Parameters<Model["box"]>[2],
    ) => m.box([u * k, v * k, w * k], [wide * k, high * k, thick * k], finish);
    box([0, -0.2, 0], [WIDE - 0.05, 0.42, deep - 0.05], paint("#77736f"));
    box([0, 0.22, 0], [WIDE, HIGH - 0.22 - 1.17, deep], SIDE);
    for (const s of [-1, 1]) {
      box([0, 0.22, (s * deep) / 2], [WIDE - 0.012, HIGH - 1.41, 0.014], FACE);
      // Louvre, and the door for its fuses.
      box(
        [0, HIGH - 5.8, s * (deep / 2 + 0.012)],
        [WIDE * 0.84, 0.28, 0.02],
        louvres("#6f6b68", 0.12, 0.035),
      );
      box([0, 0.32, s * (deep / 2 + 0.01)], [WIDE * 0.86, 0.62, 0.012], FACE);
      for (const v of [0.312, 0.94])
        box([0, v, s * (deep / 2 + 0.01)], [WIDE * 0.87, 0.008, 0.013], SIDE);
      for (const u of [-0.435, 0.435])
        box(
          [WIDE * u, 0.32, s * (deep / 2 + 0.01)],
          [0.008, 0.62, 0.013],
          SIDE,
        );
    }
    // The blue box stands a little proud and shines on its sides as well.
    box(
      [0, HIGH - 1.18, 0],
      [WIDE + 0.04, 1.2, deep + 0.04],
      lamp("#1616d6", 0.9),
    );
    box([0, HIGH + 0.02, 0], [WIDE + 0.05, 0.03, deep + 0.05], SIDE);
    for (const s of [-1, 1])
      for (const down of [1.9, 2.94, 3.96, 4.86])
        box(
          [0, HIGH - down - 0.012, s * (deep / 2 + 0.016)],
          [WIDE, 0.024, 0.02],
          lamp("#f4f8ff", 1),
        );
  });
  for (const s of [-1, 1]) {
    const add = (
      spot: [number, number, number, number],
      high: number,
      up: number,
      out: number,
    ) => {
      const g = signPart(SIGNS(), spot, (spot[2] / FINE) * k, high * k);
      if (s < 0) g.rotateY(Math.PI);
      parts.push(g.translate(x, y + up * k, z + s * out * k));
    };
    const w = Math.round(WIDE * FINE);
    add([0, 0, w, 1.18 * FINE], 1.18, HIGH - 0.58, deep / 2 + 0.034);
    add([0, 1.2 * FINE, w, 3.7 * FINE], 3.7, HIGH - 3.05, deep / 2 + 0.02);
    add([256, 0, 256, 100], 0.48, HIGH - 7.55, deep / 2 + 0.02);
  }
  return parts;
}

let drawn: THREE.MeshStandardMaterial | null = null;
const SIGNS = () => {
  drawn ??= pictures();
  return drawn;
};

/** Slim grey post with a lantern of four glowing bars under a round lid. */
function lantern(m: Model, [b, a]: Spot, up = 0) {
  const [x, z] = xz([b, a]);
  const y = level(b, a) + up;
  const glow = lamp("#ffd76e", 0.9);
  m.bar(
    [
      [x, y, z],
      [x, y + 3.12, z],
    ],
    0.07,
    POST,
    10,
  );
  m.bar(
    [
      [x, y + 3.1, z],
      [x, y + 3.24, z],
    ],
    0.075,
    POST,
    10,
    0.105,
  );
  m.bar(
    [
      [x, y, z],
      [x, y + 0.05, z],
    ],
    0.12,
    POST,
    10,
  );
  for (let i = 0; i < 4; i++) {
    const t = (i / 4) * Math.PI * 2 + 0.6;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    m.bar(
      [
        [x + c * 0.105, y + 3.24, z + s * 0.105],
        [x + c * 0.23, y + 3.6, z + s * 0.23],
      ],
      0.012,
      glow,
      4,
    );
  }
  m.bar(
    [
      [x, y + 3.235, z],
      [x, y + 3.25, z],
    ],
    0.1,
    glow,
    10,
  );
  m.bar(
    [
      [x, y + 3.585, z],
      [x, y + 3.6, z],
    ],
    0.21,
    lamp("#ffe9a8", 1),
    12,
  );
  m.bar(
    [
      [x, y + 3.6, z],
      [x, y + 3.64, z],
    ],
    0.275,
    POST,
    14,
    0.24,
  );
}

/** A waste skip of galvanised steel with a slanting lid. */
function skip(m: Model, [b, a]: Spot, turn: number) {
  const [x, z] = xz([b, a]);
  m.at(x, level(b, a), z, turn, () => {
    m.box([0, 0.16, 0], [1.9, 0.95, 1], GALVANISED);
    m.box([0, 1.1, -0.2], [1.98, 0.05, 0.75], GALVANISED, 0, 0.12);
    m.box([0, 1.06, 0.3], [1.98, 0.05, 0.6], metal("#6f7578"), 0, 0.5);
    for (const u of [-0.75, -0.25, 0.25, 0.75])
      m.box([u, 0.2, 0.51], [0.06, 0.85, 0.05], GALVANISED);
    for (const u of [-0.8, 0.8])
      for (const w of [-0.4, 0.4])
        m.box([u, 0, w], [0.07, 0.17, 0.18], paint("#1e1e1e"));
    m.box([0, 0.9, 0.55], [1.7, 0.06, 0.08], paint("#22262a"));
  });
}

export function plazaSigns(m: Model): THREE.Object3D[] {
  const parts = totem(m);
  /** A board of the picture on a post, facing `turn` (0 looks at the plaza). */
  const board = (
    [b, a]: Spot,
    spot: [number, number, number, number],
    wide: number,
    high: number,
    foot: number,
    turn: number,
    [side, out]: [number, number] = [0, 0.06],
  ) => {
    const [x, z] = xz([b, a]);
    const y = level(b, a);
    const face = Math.PI / 2 + turn;
    const [c, s] = [Math.cos(face), Math.sin(face)];
    const [u, w] = [x + side * c + out * s, z - side * s + out * c];
    m.box([u, y + foot, w], [wide + 0.02, high + 0.02, 0.025], BACK, face);
    parts.push(
      signPart(SIGNS(), spot, wide, high)
        .rotateY(face)
        .translate(u + s * 0.027, y + foot + high / 2 + 0.01, w + c * 0.027),
    );
  };
  for (const s of [
    [-13.9, -1.15],
    [-32.5, 0.95],
    [-33, 9.65],
    [-19.6, -14],
    [-35.6, -8.2],
    [-37.2, -4.6],
    [-37.4, -21.6],
    [-34.6, 18.4],
    [-35.5, 26.4],
    [-38.4, 26.5],
    [-22, 34.4],
    [-35.7, 35.4],
    [-14.4, 45.5],
    [-19.8, 48.6],
    [-46, -13.2],
    [-55, 14],
  ] as Spot[])
    lantern(m, s, s[0] < -21.5 && s[1] > -10 ? 0.12 : 0);
  const only: [number, number, number, number] = [270, 120, 220, 380];
  board([-32.5, 0.95], only, 0.56, 0.97, 1.75, 0, [0.4, 0.04]);
  board([-33, 9.65], only, 0.56, 0.97, 1.75, 0, [-0.4, 0.04]);
  board([-34.6, 18.4], only, 0.56, 0.97, 1.75, 0.5, [-0.4, 0.04]);
  m.fine = true;
  const pole = ([b, a]: Spot, high: number) => {
    const [x, z] = xz([b, a]);
    const y = level(b, a);
    m.bar(
      [
        [x, y - 0.05, z],
        [x, y + high, z],
      ],
      0.04,
      GALVANISED,
      8,
    );
  };
  // Seen from the plaza both boards of the car park show their backs.
  pole([-14.35, 1.7], 3.5);
  board([-14.35, 1.7], [270, 520, 220, 300], 0.84, 1.06, 2.42, Math.PI);
  board([-14.35, 1.7], [270, 690, 220, 100], 0.84, 0.38, 2, Math.PI);
  {
    // Clamps and rails on their backs.
    const [x, z] = xz([-14.35, 1.7]);
    const y = level(-14.35, 1.7);
    for (const up of [2.1, 2.28, 2.6, 3.2])
      m.box([x + 0.055, y + up, z], [0.02, 0.035, 0.7], GALVANISED);
  }
  m.fine = true;
  pole([-4.6, 27.95], 3.5);
  {
    // Give way, for those who leave.
    const [x, z] = xz([-4.6, 27.95]);
    const y = level(-4.6, 27.95) + 2.62;
    const shape = new THREE.Shape();
    shape.moveTo(-0.45, 0.78);
    shape.lineTo(0.45, 0.78);
    shape.lineTo(0, 0);
    shape.closePath();
    const plate = new THREE.ExtrudeGeometry(shape, {
      depth: 0.02,
      bevelEnabled: false,
    });
    m.add(plate.rotateY(-Math.PI / 2).translate(x - 0.05, y, z), GALVANISED);
  }
  pole([-20.15, 28.2], 2.7);
  board([-20.15, 28.2], [288, 833, 184, 184], 0.6, 0.6, 2.1, -0.4);
  // A round sign at the crossing of the slip road, seen from behind.
  pole([-1.3, -21.95], 3.05);
  {
    const [x, z] = xz([-1.3, -21.95]);
    const y = level(-1.3, -21.95) + 2.72;
    m.add(
      new THREE.CylinderGeometry(0.3, 0.3, 0.02, 20)
        .rotateX(Math.PI / 2)
        .rotateY(0.25)
        .translate(x, y, z + 0.05),
      BACK,
    );
  }
  pole([4.5, 20.8], 3);
  {
    // Stop, beside the totem: one sees it from its edge.
    const [x, z] = xz([4.5, 20.8]);
    const y = level(4.5, 20.8);
    const plate = (r: number, thick: number) =>
      new THREE.CylinderGeometry(r, r, thick, 8)
        .rotateY(Math.PI / 8)
        .rotateX(Math.PI / 2)
        .rotateY(-Math.PI / 2 - 0.31);
    const out: Point = [-Math.cos(0.31), -Math.sin(0.31)];
    const place = (g: THREE.BufferGeometry, away: number) =>
      g.translate(x + out[0] * away, y + 2.66, z + out[1] * away);
    m.add(place(plate(0.33, 0.016), 0.05), paint("#e8e6e2"));
    m.add(place(plate(0.3, 0.016), 0.06), paint("#b3242a"));
  }
  m.fine = false;
  skip(m, [-38.2, 31], 0.35);
  skip(m, [-38.6, 28.9], 0.42);

  // Substation of the car park: beige, with louvred doors.
  const [x, z] = xz([-56.6, -21.9]);
  const y = level(-56.6, -21.9);
  const beige = stone("#d2bd8e");
  const box: Point[] = rect(5.9, 3.1);
  m.at(x, y, z, 0, () => {
    m.solid(box, -0.2, 2.45, beige, beige);
    m.solid(rect(6.3, 3.5), 2.45, 2.66, beige, paint("#b9ab8a"));
    for (const [u, w, turn] of [
      [2.96, 0.7, Math.PI / 2],
      [2.96, -0.7, Math.PI / 2],
      [-1.6, 1.56, 0],
      [0, 1.56, 0],
      [1.6, 1.56, 0],
    ])
      m.box(
        [u, 0.15, w],
        [1.05, 1.95, 0.04],
        louvres("#c7b182", 1.05, 0.09),
        turn,
      );
  });
  // Beige wall and a fence of flat bars towards the podium of Me Do Re.
  const wall = (b0: number, b1: number, a: number) => {
    const [u, w] = xz([(b0 + b1) / 2, a]);
    const foot = level((b0 + b1) / 2, 36) - 0.3;
    m.box([u, foot, w], [b1 - b0, 3.1, 0.25], beige);
    m.box([u, foot + 3.1, w], [b1 - b0 + 0.06, 0.07, 0.32], paint("#c3b28a"));
    m.fine = true;
    for (let b = b0 + 2.4; b < b1; b += 2.4)
      m.box([b, foot, w + 0.128], [0.02, 3.1, 0.012], paint("#a8966c"));
    m.fine = false;
  };
  wall(-61.5, -43.4, 42.4);
  // Stones at the foot of the totem.
  m.fine = true;
  const [tx, tz] = xz(TOTEM);
  for (let i = 0; i < 150; i++) {
    // Round the foot, two or three stones deep.
    const t = (i * 0.61803) % 1;
    const out = 0.03 + ((i * 0.37) % 1) * 0.15;
    const [w, d] = [WIDE / 2 + out, 0.23 + out];
    const way = t * (w + d) * 4;
    const [u, v] =
      way < w * 2
        ? [way - w, d]
        : way < w * 2 + d * 2
          ? [w, d - (way - w * 2)]
          : way < w * 4 + d * 2
            ? [w - (way - w * 2 - d * 2), -d]
            : [-w, way - w * 4 - d * 2 - d];
    const s = 0.028 + ((i * 0.77) % 1) * 0.03;
    m.box(
      [tx + u, level(tx + u, -tz - v) - 0.004, tz + v],
      [s * 1.4, s * 0.8, s],
      paint(i % 3 ? "#cdbb9c" : "#b09a7c"),
      i * 2.4,
    );
  }
  m.fine = false;
  return [new THREE.Mesh(mergeGeometries(parts), SIGNS())];
}
