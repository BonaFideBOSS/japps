import * as THREE from "three";
import { beam, mergeGeometries, standard, steel } from "./kit";

/** Al Wasl Plaza at Expo City: a 67.5 m steel trellis dome. */
export function alWaslDome() {
  const geo = new THREE.IcosahedronGeometry(65, 5);
  const edges = new THREE.EdgesGeometry(geo, 0);
  const p = edges.getAttribute("position");
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < p.count; i += 2) {
    const a = new THREE.Vector3().fromBufferAttribute(p, i);
    const b = new THREE.Vector3().fromBufferAttribute(p, i + 1);
    if (a.y < -1 || b.y < -1) continue;
    parts.push(beam(a, b, 0.42, 3));
  }
  const group = new THREE.Group();
  const material = steel();
  material.color.set("#e2c583");
  material.emissive.set("#b98cff");
  material.emissiveIntensity = 0;
  group.add(new THREE.Mesh(mergeGeometries(parts), material));
  const screen = new THREE.Mesh(
    new THREE.SphereGeometry(63.5, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    standard({
      color: "#f4efe2",
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  group.add(screen);
  return group;
}
