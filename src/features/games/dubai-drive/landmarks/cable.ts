import * as THREE from "three";
import type { Finish, Model, Vec } from "./coat";

/** A three-sided rod for cables: cheap, and never seen up close. */
export function beamPath(
  model: Model,
  [a, b]: Vec[],
  r: number,
  finish: Finish,
) {
  const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
  const d = q.clone().sub(p);
  const g = new THREE.CylinderGeometry(r, r, d.length(), 3, 1, true);
  g.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      d.normalize(),
    ),
  );
  const m = p.add(q).multiplyScalar(0.5);
  model.add(g.translate(m.x, m.y, m.z), finish);
}
