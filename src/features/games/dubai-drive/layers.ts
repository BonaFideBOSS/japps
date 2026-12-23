// Which pictures of the city an object appears in. Layer 0 is the view itself;
// the others are small extra pictures that should stay cheap to draw.
import type * as THREE from "three";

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

/** How much each device shows of small things, set with the world. */
export const thrift = {
  /** Share of the distance at which fine parts disappear. */
  reach: 1,
  tinyShadows: true,
};

export function casts(object: THREE.Object3D, role: keyof typeof roles) {
  if (role === "tiny" && !thrift.tinyShadows) return;
  object.castShadow = true;
  for (const layer of roles[role]) object.layers.enable(layer);
}

/** What each of the three shadow maps looks at. */
export function shadowLayers(camera: THREE.Camera, map: number) {
  camera.layers.set([STREET, WIDE, CLOSE][map]);
}
