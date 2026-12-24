// Which pictures of the city an object appears in. Layer 0 is the view itself;
// the others are small extra pictures that should stay cheap to draw.
import * as THREE from "three";

/** Seen upside down in still water, see still-water.ts. */
export const MIRRORED = 1;
/** Seen in glass, see reflections.ts. */
export const REFLECTED = 2;
/** Light on the ground from above, see lamp-light.ts. */
export const LIT = 3;
/** Shadow maps: the whole district, the street, the metres around the viewer. */
const WIDE = 4;
const STREET = 5;
const CLOSE = 6;

/**
 * Large things throw shadows over the whole district; furniture is lost in so
 * coarse a map and only throws them nearby. Leaves up close have shadows of
 * their own, so the flat stand-ins of plants are left out of the closest map.
 */
const roles = {
  large: [WIDE, STREET, CLOSE],
  small: [STREET, CLOSE],
  /** Hedges, railings and bins: weak devices spare themselves these. */
  tiny: [STREET, CLOSE],
  standIn: [WIDE, STREET],
  leaves: [CLOSE],
};

/**
 * How large a mesh is, in its own coordinates. Things drawn many times over
 * count as a whole: a fountain is 275 m wide, however thin its jets are.
 */
export function extent(mesh: THREE.Mesh): THREE.Sphere {
  if (mesh instanceof THREE.InstancedMesh) {
    if (!mesh.boundingSphere) mesh.computeBoundingSphere();
    return mesh.boundingSphere as THREE.Sphere;
  }
  const { geometry } = mesh;
  // Shapes that place themselves bring their own size.
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  return geometry.boundingSphere as THREE.Sphere;
}

/** Details meant to be seen from afar gain little from showing even further. */
export const shownTo = (reach: number) =>
  reach * Math.min(thrift.reach, 1 + 300 / reach);

/**
 * What is being built: at first only what always shows, so that a model stands
 * early. Its close-up parts, all that `fading` wraps, follow when somebody comes
 * near; then the whole model is built again.
 */
export const stage = { early: false };
/** The name under which a finished part is kept, as it differs by stage. */
export const keptAs = (key: string) => (stage.early ? `${key} early` : key);

/** Shows an object up to `reach` metres, more or less with the quality. */
export function fading(object: THREE.Object3D, reach: number) {
  const lod = new THREE.LOD();
  lod.userData.reach = reach;
  lod.addLevel(object, 0);
  lod.addLevel(new THREE.Object3D(), shownTo(reach));
  return lod;
}
/** Applies a new quality to everything made by `fading`. */
export function refade(root: THREE.Object3D) {
  root.traverse((o) => {
    if (o instanceof THREE.LOD && o.userData.reach)
      o.levels[1].distance = shownTo(o.userData.reach);
  });
}

/** How much each device shows of small things, set with the world. */
export const thrift = {
  /** Multiplies the distance at which fine parts disappear. */
  reach: 1,
  tinyShadows: true,
};

/** Layers of something drawn with its neighbours, which casts no matter what. */
export const maskOf = (role: keyof typeof roles, ...more: number[]) =>
  [0, ...roles[role], ...more].reduce((mask, layer) => mask | (1 << layer), 0);

export function casts(object: THREE.Object3D, role: keyof typeof roles) {
  if (role === "tiny" && !thrift.tinyShadows) return;
  object.castShadow = true;
  for (const layer of roles[role]) object.layers.enable(layer);
}

/** What each of the three shadow maps looks at. */
export function shadowLayers(camera: THREE.Camera, map: number) {
  camera.layers.set([STREET, WIDE, CLOSE][map]);
}
