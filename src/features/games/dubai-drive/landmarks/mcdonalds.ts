// The drive-through McDonald's in front of JLT's Cluster M.
import * as THREE from "three";
import { facade, lamp, Model, metal, paint, rect } from "./coat";
import type { Point } from "./kit";

/** The golden arches as a flat, extruded letter `high` metres tall. */
function arches(high: number) {
  const outer = new THREE.Shape();
  // Two tall, narrow bows that share their inner foot.
  outer.moveTo(-1, 0);
  outer.bezierCurveTo(-0.98, 1.1, -0.78, 1.8, -0.5, 1.8);
  outer.bezierCurveTo(-0.3, 1.8, -0.1, 1.45, 0, 0.95);
  outer.bezierCurveTo(0.1, 1.45, 0.3, 1.8, 0.5, 1.8);
  outer.bezierCurveTo(0.78, 1.8, 0.98, 1.1, 1, 0);
  outer.lineTo(0.76, 0);
  outer.bezierCurveTo(0.74, 0.9, 0.64, 1.62, 0.49, 1.62);
  outer.bezierCurveTo(0.3, 1.62, 0.13, 1, 0.12, 0.2);
  outer.lineTo(-0.12, 0.2);
  outer.bezierCurveTo(-0.13, 1, -0.3, 1.62, -0.49, 1.62);
  outer.bezierCurveTo(-0.64, 1.62, -0.74, 0.9, -0.76, 0);
  outer.closePath();
  const g = new THREE.ExtrudeGeometry(outer, {
    depth: 0.06,
    bevelEnabled: false,
    curveSegments: 10,
  });
  const k = high / 1.8;
  return g.scale(k, k, 1);
}

function name(width: number) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [512, 112];
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#fff";
    ctx.font = "800 92px 'Helvetica Neue', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("McDonald's", 256, 60, 500);
  }
  const alphaMap = new THREE.CanvasTexture(canvas);
  alphaMap.anisotropy = 4;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, (width * 112) / 512),
    new THREE.MeshStandardMaterial({
      color: "#f7f5ef",
      alphaMap,
      alphaTest: 0.4,
      emissive: "#fff4dc",
      emissiveIntensity: 0,
    }),
  );
}

export function mcDonalds(_ring: Point[]) {
  const m = new Model(500);
  const [w, d] = [19.1, 11.3];
  const front = d / 2;
  const grey = paint("#b9b5ac", 0.25);
  const wood = paint("#4f3226", 0.2);
  const black = paint("#33312f", 0.1);
  const gold = lamp("#ffc21c", 1);
  const glass = facade("#2a2826", "#2f3b40", {
    pane: 1.6,
    storey: 3.1,
    band: 0.06,
    pier: 0.06,
    depth: 0.12,
  });
  const at = (x: number, z: number, wide: number, deep: number) =>
    rect(wide, deep).map(([a, b]): Point => [a + x, b + z]);
  // Shop floor behind glass, then the dark band above the canopy.
  m.solid(rect(w, d), -0.6, 3.1, glass, black);
  m.solid(rect(w, d), 3.3, 5.3, black, paint("#8b8780"));
  m.solid(
    at(1, 1.0, w + 0.2, d + 0.9),
    2.98,
    3.32,
    paint("#ece9e2", 0.4),
    paint("#ece9e2"),
  );
  // Left: brown boards in a pale frame, taller than the rest.
  const left = -w / 2 + 2.9;
  m.solid(at(left, 0.35, 6.4, d + 1), -0.6, 5.9, grey, paint("#a5a198"));
  m.box([left + 0.15, 3.2, front + 0.86], [5, 2.45, 0.1], wood);
  m.box([left + 0.15, -0.1, front + 0.86], [5, 3.1, 0.08], paint("#201f1e"));
  // Right: boards, a pale stone wall and the red drive-through window.
  m.box([5.1, 3.36, front + 0.03], [4, 1.92, 0.12], wood);
  m.box([7.6, -0.6, front + 0.05], [3.4, 5.9, 0.2], grey);
  m.box([w / 2 + 0.02, 0, 1.5], [0.12, 2.9, 5], paint("#a32a22", 0.3));
  m.box([w / 2 + 1.2, 2.9, 1.5], [2.6, 0.22, 6], paint("#ece9e2"));
  for (const z of [-0.9, 3.9])
    m.box([w / 2 + 2.2, -0.6, z], [0.18, 3.5, 0.18], metal("#8d8a84"));
  m.box([2, 5.3, -1.5], [5, 1.1, 3], metal("#9b9890"));
  m.box([-3, 5.3, -2.4], [2.2, 0.8, 2], metal("#a7a49c"));
  m.fine = true;
  for (let i = 0; i < 12; i++)
    m.box(
      [left + 0.15, 3.28 + i * 0.2, front + 0.915],
      [5, 0.02, 0.02],
      paint("#2e1c14"),
    );
  for (const x of [-1.6, 0.4, 2.4])
    m.box([x, 2.93, front + 0.7], [0.3, 0.05, 0.3], lamp("#fff3d8", 1));
  m.fine = false;
  m.add(arches(1.65).translate(left + 0.15, 3.65, front + 0.93), gold);
  // Red pylon with the arches by the drive-through lane.
  const [px, pz] = [-w / 2 - 4.5, front + 5];
  m.box([px, -0.6, pz], [0.5, 8.2, 0.3], paint("#55514b"));
  m.box([px, 5.4, pz], [2.5, 2.5, 0.5], lamp("#b3201b", 0.55));
  m.box([px, 4.2, pz], [2.5, 1.1, 0.46], paint("#2c2a29"));
  for (const s of [0, Math.PI])
    m.at(px, 5.75, pz, s, () =>
      m.add(arches(1.75).translate(0, 0, 0.27), gold),
    );
  const group = m.build();
  const sign = name(4.9);
  sign.position.set(0.9, 4.3, front + 0.08);
  group.add(sign);
  // Local +z looks south-east, to the street.
  group.rotation.y = 0.87;
  return group;
}
