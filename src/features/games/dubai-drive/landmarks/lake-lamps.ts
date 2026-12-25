// Lamp columns of the promenade round Burj Lake: two steel tubes with boxes of
// cut metal between them, whose petals join to flowers and to cubes, a cube of
// lit glass on top, and bulbs strung from one column to the next.
import * as THREE from "three";
import { Model, metal, type Vec } from "./coat";
import { mergeGeometries, type Point } from "./kit";
import { garland } from "./lake-iron";
import { groundAt, pool, shine } from "./lake-kit";
import { LANDING, LIFT, SHORE, shoreAt, U } from "./lake-shore";
import { signBoard, signPart } from "./lit-sign";
import { dress } from "./marina-walk-skin";

const TUBE = metal("#a9a59c", 0.3);
const LID = metal("#8d8574", 0.2);

/** Heights above the paving. */
const [FOOT, KNEE] = [0.1, 1.2];
const [LOW, HIGH] = [3.6, 6.4];
const [HEAD, TOP] = [6.85, 7.55];
const WIDE = 0.66;

/** The columns stand in the line of the railing, about 17 m apart. */
function spots() {
  const list: number[] = [];
  const by = (from: number, to: number) => {
    const n = Math.round((to - from) / 17);
    for (let k = 0; k <= n; k++) list.push(from + ((to - from) * k) / n);
  };
  by(6, LANDING[0] - 1.5);
  // One stands at each end of the white letters on the square.
  const [a, b] = [shoreAt([385.4, 191.8]), shoreAt([397.4, 203.4])];
  by(LANDING[1] + 2, a);
  by(b, U.cove - 1);
  return list;
}

/** Side of a box with a flower of six petals round every point of a net. */
function petals(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = "#4b3f33";
  c.fillRect(0, 0, w, h);
  const step = w / 4;
  const rows = Math.round(h / (step / Math.cos(Math.PI / 6)));
  const r = h / rows;
  const petal = (x: number, y: number, a: number) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(r / 2, r * 0.36, r, 0);
    c.quadraticCurveTo(r / 2, -r * 0.36, 0, 0);
    c.fill();
    c.restore();
  };
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  for (let i = -1; i <= 5; i++)
    for (let j = -1; j <= rows + 1; j++)
      for (const a of [Math.PI / 2, Math.PI / 6, -Math.PI / 6]) {
        c.fillStyle = "#94886f";
        petal(i * step, (j + (i & 1 ? 0.5 : 0)) * r, a);
      }
  c.restore();
  c.strokeStyle = "#8b7f68";
  c.lineWidth = 12;
  c.strokeRect(0, 0, w, h);
}

function picture(c: CanvasRenderingContext2D) {
  // Left: the tall box. Right: the lit cube, the lamp under the box.
  petals(c, 256, 1024);
  c.save();
  c.translate(256, 0);
  c.fillStyle = "#fdfdf4";
  c.fillRect(0, 0, 256, 256);
  c.strokeStyle = "#c9cdb9";
  c.lineWidth = 5;
  for (let i = -4; i < 9; i++)
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(i * 64, 0);
      c.lineTo(i * 64 + s * 150, 256);
      c.stroke();
    }
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.moveTo(i * 64, 0);
    c.lineTo(i * 64, 256);
    c.stroke();
  }
  c.strokeStyle = "#8f9a84";
  c.lineWidth = 12;
  c.strokeRect(0, 0, 256, 256);
  c.translate(0, 256);
  c.fillStyle = "#3a352d";
  c.fillRect(0, 0, 256, 256);
  c.fillStyle = "#fffbe8";
  c.fillRect(56, 56, 144, 144);
  c.restore();
}

export const LAMPS_AT: Point = [230, 150];
export function lampColumns() {
  const group = new THREE.Group();
  const lit = signBoard(512, 1024, picture, [0.1, 1.5]);
  const sides: THREE.BufferGeometry[] = [];
  const m = new Model(120);
  const tops: Vec[][] = [[]];
  const origin = groundAt(...LAMPS_AT);
  let before = 0;
  for (const u of spots()) {
    const [x, z] = SHORE.at(u, -0.45);
    const [tx, tz] = SHORE.along(u);
    const y = groundAt(x, z) + LIFT;
    const turn = Math.atan2(-tz, tx);
    m.at(x, y, z, turn, () => {
      for (const s of [-1, 1])
        m.bar(
          [
            [s * 0.4, 0, s * 0.12],
            [s * 0.4, TOP, s * 0.12],
          ],
          0.07,
          TUBE,
          8,
        );
      const lid = (h: number, w = WIDE) => m.box([0, h, 0], [w, 0.03, w], LID);
      lid(KNEE);
      lid(HIGH);
      lid(TOP, WIDE + 0.1);
      m.fine = true;
      lid(FOOT - 0.03);
      m.box([0, 0, 0], [0.3, 0.08, 0.3], LID);
      m.fine = false;
      pool(m, [0, 0.03, 0.9], 1.9, "#ffe9c4", 0.16, false);
    });
    const place = new THREE.Matrix4()
      .makeRotationY(turn)
      .setPosition(x - LAMPS_AT[0], y - origin, z - LAMPS_AT[1]);
    const face = (
      part: Parameters<typeof signPart>[1],
      [w, h]: Point,
      middle: number,
      a: number,
    ) => {
      const g = signPart(lit, part, w, h);
      g.translate(0, middle, w / 2).rotateY(a);
      sides.push(g.applyMatrix4(place));
    };
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      const tall = HIGH - LOW;
      face([0, 0, 256, 1024], [WIDE, tall], (LOW + HIGH) / 2, a);
      face(
        [0, 0, 256, 1024 * ((KNEE - FOOT) / tall)],
        [WIDE + 0.02, KNEE - FOOT],
        (FOOT + KNEE) / 2,
        a,
      );
      face([256, 0, 256, 256], [WIDE, TOP - HEAD], (HEAD + TOP) / 2, a);
    }
    // The undersides of the cube and of the box shine as well.
    for (const [h, part] of [
      [LOW, [256, 256, 256, 256]],
      [HEAD, [256, 0, 256, 256]],
    ] as [number, Parameters<typeof signPart>[1]][]) {
      const g = signPart(lit, part, WIDE, WIDE);
      g.rotateX(Math.PI / 2).translate(0, h, 0);
      sides.push(g.applyMatrix4(place));
    }
    // The bulbs do not cross the bridge.
    if (before < LANDING[0] && u > LANDING[1]) tops.push([]);
    before = u;
    tops[tops.length - 1].push([x, y + TOP - 0.1, z]);
    // Glow round the cube, for the view across the water.
    const e = 0.5;
    const h = y + (HEAD + TOP) / 2;
    shine(
      m,
      [
        [x - tx * e, h - e, z - tz * e],
        [x + tx * e, h - e, z + tz * e],
        [x + tx * e, h + e, z + tz * e],
        [x - tx * e, h + e, z - tz * e],
      ],
      "#fff4d8",
      0.05,
    );
  }
  for (const line of tops) garland(m, line, 1.15, 0.045);
  const built = dress(m.build());
  built.position.set(-LAMPS_AT[0], -origin, -LAMPS_AT[1]);
  built.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.translate(-LAMPS_AT[0], -origin, -LAMPS_AT[1]);
    o.geometry.computeBoundingSphere();
  });
  built.position.set(0, 0, 0);
  for (const child of [...built.children]) {
    // The bulbs and other small parts cast no shadows.
    if (child instanceof THREE.LOD)
      child.traverse((o) => {
        o.userData.ghost = true;
      });
    group.add(child);
  }
  group.add(new THREE.Mesh(mergeGeometries(sides), lit));
  return group;
}
