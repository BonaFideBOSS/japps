// Basins cut into the ground: harbours and ponds whose water lies deeper below
// the quays than the terrain could fall. A lid at the height of the quays marks
// the picture before the ground is drawn, which then leaves these pixels out.
import * as THREE from "three";

/** Marks the picture with `mark` wherever this is drawn, and shows nothing. */
function marker(mark: number, side: THREE.Side, position: string) {
  const material = new THREE.ShaderMaterial({
    side,
    colorWrite: false,
    depthWrite: false,
    depthTest: false,
    // Halfway into the picture: nothing is cut off, however close it lies.
    vertexShader: `void main() { gl_Position = ${position}; gl_Position.z = 0.; }`,
    fragmentShader: "void main() { gl_FragColor = vec4(0.); }",
  });
  material.stencilWrite = true;
  material.stencilRef = mark;
  material.stencilZPass = THREE.ReplaceStencilOp;
  return material;
}
const PLACED = "projectionMatrix * modelViewMatrix * vec4(position, 1.)";

let lid: THREE.ShaderMaterial | null = null;
/** For the lids themselves; the page and its workers know it as "opening". */
export function openingSkin() {
  lid ??= marker(1, THREE.FrontSide, PLACED);
  return lid;
}
/** Drawn before the ground and everything else. */
export const FIRST = -50;

interface Lid {
  mesh: THREE.Mesh;
  /** Corners of its triangles, kept because the card takes the originals. */
  corners: Float32Array;
}

const eye = new THREE.Vector3();
const seen = new THREE.Matrix4();

/** How far below a lid a point lies; negative above it, null beside it. */
export function depthBelow(
  corners: Float32Array,
  x: number,
  y: number,
  z: number,
) {
  for (let i = 0; i < corners.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = corners.subarray(i, i + 9);
    const det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(det) < 1e-9) continue;
    const s = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / det;
    const t = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / det;
    if (s < 0 || t < 0 || s + t > 1) continue;
    return ay * s + by * t + cy * (1 - s - t) - y;
  }
  return null;
}

/** The triangles of a shape, corner by corner. */
export function cornersOf(shape: THREE.BufferGeometry) {
  const position = shape.getAttribute("position");
  const index = shape.getIndex();
  const count = index?.count ?? position.count;
  const corners = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const k = index ? index.getX(i) : i;
    corners.set([position.getX(k), position.getY(k), position.getZ(k)], i * 3);
  }
  return corners;
}

/**
 * Low over the water the eye is below the lid, inside the basin. Then the ground
 * is left out everywhere but where one looks up and out through the lid.
 */
export class Openings {
  readonly group = new THREE.Group();
  private lids = new Map<THREE.Object3D, Lid[]>();
  private inside: THREE.Mesh;
  private out: THREE.Mesh;

  constructor() {
    const screen = new THREE.BufferGeometry();
    const corners = new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]);
    screen.setAttribute("position", new THREE.BufferAttribute(corners, 3));
    const all = marker(1, THREE.DoubleSide, "vec4(position.xy, 0., 1.)");
    this.inside = new THREE.Mesh(screen, all);
    this.inside.renderOrder = FIRST - 2;
    this.out = new THREE.Mesh(screen, marker(0, THREE.BackSide, PLACED));
    this.out.renderOrder = FIRST - 1;
    for (const mesh of [this.inside, this.out]) {
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      mesh.visible = false;
      this.group.add(mesh);
    }
  }

  /** Takes note of the lids in a model that has arrived. */
  add(root: THREE.Object3D) {
    const lids: Lid[] = [];
    root.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material === openingSkin())
        lids.push({ mesh: o, corners: cornersOf(o.geometry) });
    });
    if (lids.length) this.lids.set(root, lids);
  }

  remove(root: THREE.Object3D) {
    this.lids.delete(root);
  }

  /** Finds out whether the eye is inside a basin; asked for every picture. */
  look(position: THREE.Vector3) {
    let found: Lid | null = null;
    for (const [root, lids] of this.lids) {
      if (!root.visible || found) continue;
      for (const lid of lids) {
        const { x, y, z } = eye
          .copy(position)
          .applyMatrix4(seen.copy(lid.mesh.matrixWorld).invert());
        const depth = depthBelow(lid.corners, x, y, z);
        if (depth === null) continue;
        if (depth > 0) found = lid;
        break;
      }
    }
    this.inside.visible = this.out.visible = found !== null;
    if (!found) return;
    this.out.geometry = found.mesh.geometry;
    this.out.matrix.copy(found.mesh.matrixWorld);
    this.out.matrixWorld.copy(found.mesh.matrixWorld);
  }

  dispose() {
    this.lids.clear();
    for (const mesh of [this.inside, this.out])
      (mesh.material as THREE.Material).dispose();
    this.inside.geometry.dispose();
  }
}
