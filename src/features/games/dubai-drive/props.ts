// Masts, lamps and mosque parts, one geometry per kind. The furniture close to
// the camera is built in street.ts.
import * as THREE from "three";
import { block, cylinder, merge, type Part } from "./landmarks/kit";
import { boulderGeometry } from "./rock";
import { patch } from "./shaders";
import { Solid } from "./solid";
import { sprayShader } from "./spray";
import { lamp, lampHeads } from "./street";
import { windShader } from "./wind";

function pylon() {
  const parts: Part[] = [];
  for (const [x, z] of [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ]) {
    const leg = new THREE.CylinderGeometry(0.12, 0.18, 34, 3);
    leg.applyMatrix4(
      new THREE.Matrix4().makeShear(0, -z * 0.075, -x * 0.075, 0, 0, 0),
    );
    const p = leg.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const t = (p.getY(i) + 17) / 34;
      p.setX(i, x * (3.2 - 2.6 * t) + (p.getX(i) % 0.2));
      p.setZ(i, z * (3.2 - 2.6 * t) + (p.getZ(i) % 0.2));
      p.setY(i, t * 36);
    }
    leg.computeVertexNormals();
    parts.push([leg, "#8f9498"]);
  }
  for (const y of [8, 16, 23])
    parts.push([block(6.2 - y * 0.16, 0.18, 6.2 - y * 0.16, 0, y), "#8f9498"]);
  parts.push([block(13, 0.5, 0.5, 0, 27), "#8f9498"]);
  parts.push([block(9.6, 0.5, 0.5, 0, 33), "#8f9498"]);
  return merge(parts);
}

/** Matt paint in the colours of the vertices; cloth trembles, water falls. */
export function propMaterial() {
  return patch(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 0.9,
      side: THREE.DoubleSide,
    }),
    "dubai-prop",
    {
      vertexHead: `attribute float aLive; varying vec4 vLive;\n${windShader}`,
      vertexMain: /* glsl */ `vLive = vec4(position, aLive);
#ifdef USE_INSTANCING
if (aLive > 0. && aLive < 1.5 && uWind.w > 0.) {
  vec2 at = (modelMatrix * instanceMatrix * vec4(position, 1.)).xz;
  // Along the side that faces up or forward, so that both faces keep together.
  vec3 out_ = objectNormal * sign(dot(objectNormal, vec3(.31, 1., .53)));
  transformed += out_ * aLive * gustAt(at) * (.035 * sin(uGust.w * 6.1 + dot(at, vec2(1.7, 1.1))) + .02 * sin(uGust.w * 9.7 + at.x * 3.1));
}
#endif`,
      fragmentHead: `varying vec4 vLive;\n${sprayShader}`,
      color: /* glsl */ `if (vLive.w > 1.5) {
  float wet_ = spray(vec2(atan(vLive.z, vLive.x), vLive.y), 3.7 - vLive.y);
  if (wet_ < .02) discard;
  gRough = .3; gGlow = diffuseColor.rgb * (.25 * uDay + .22 * uNight) * wet_;
}`,
    },
  );
}

/** One geometry per point kind used by the map tiles. */
export function propGeometries(): Record<number, THREE.BufferGeometry> {
  return {
    4: pylon(),
    6: merge([
      [cylinder(0.9, 0.25, 42, 0, 0, 0, 4), "#b6b9bb"],
      [cylinder(0.9, 0.9, 2.4, 0, 36, 0, 8), "#e6e6e3"],
      [cylinder(0.8, 0.8, 2, 0, 31, 0, 8), "#e6e6e3"],
    ]),
    7: merge([
      [cylinder(3, 3.2, 0.7, 0, 0, 0, 16), "#d9cfbd"],
      [cylinder(2.7, 2.7, 0.08, 0, 0.62, 0, 16), "#7cc3d3"],
      // Falling water: a tall jet inside a crown that spreads.
      [cylinder(0.1, 0.34, 3.1, 0, 0.6, 0, 8), "#eef6f8", 2],
      [cylinder(0.5, 1.5, 1.5, 0, 0.6, 0, 12), "#e4eff2", 2],
    ]),
    8: merge([
      [cylinder(0.16, 0.11, 9.5), "#8b7a62"],
      [block(2, 0.12, 0.12, 0, 9), "#8b7a62"],
    ]),
    9: merge([
      [cylinder(0.32, 0.18, 26, 0, 0, 0, 6), "#a5a8aa"],
      [block(3.4, 1.8, 0.4, 0, 25), "#f1ead8"],
    ]),
    11: merge([
      [cylinder(0.2, 0.2, 5, 0, 0, 0, 5), "#9da2a5"],
      [block(10, 7, 0.15, 0, 2.6).rotateX(-0.5), "#c9d8e2"],
    ]),
  };
}

/** Slim street lights for the far view, one per type of street_tiles.py. */
export function lampGeometries() {
  return lampHeads.map((_, type) => {
    const solid = new Solid();
    lamp(solid, type, true);
    const data = solid.build();
    const g = new THREE.BufferGeometry();
    if (!data) return g;
    g.setAttribute("position", new THREE.BufferAttribute(data.position, 3));
    for (const [name, [array, size]] of Object.entries(data.extra))
      g.setAttribute(
        name,
        new THREE.BufferAttribute(
          array,
          size,
          !(array instanceof Float32Array),
        ),
      );
    g.setIndex(new THREE.BufferAttribute(data.index, 1));
    return g;
  });
}

export function mosqueGeometries() {
  // Slightly bulbous dome on a drum with small arched windows.
  const profile = [
    [1.0, 0.42],
    [1.05, 0.58],
    [1.04, 0.78],
    [0.95, 1.02],
    [0.78, 1.24],
    [0.55, 1.42],
    [0.3, 1.55],
    [0.1, 1.64],
    [0.03, 1.72],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const dome = new THREE.LatheGeometry(profile, 28);
  const slits: Part[] = Array.from({ length: 12 }, (_, i) => [
    block(0.13, 0.22, 0.05, 0, 0.12, 0.985).rotateY((i / 12) * Math.PI * 2),
    "#3a3c3c",
  ]);
  const flutes: Part[] = Array.from({ length: 8 }, (_, i) => [
    block(0.16, 8.4, 0.1, 0, 15.4, 0.92).rotateY((i / 8) * Math.PI * 2),
    "#e2d6bd",
  ]);
  const windows: Part[] = [0, 1, 2, 3].map((i) => [
    block(0.5, 2, 0.06, 0, 9, 1.12).rotateY((i * Math.PI) / 2),
    "#4a4238",
  ]);
  return {
    dome: merge([
      [dome, "#e9dfc6"],
      ...slits,
      [cylinder(0.05, 0.015, 0.42, 0, 1.68, 0, 6), "#d8ab4e"],
      [
        new THREE.TorusGeometry(0.09, 0.016, 5, 12, 5).translate(0, 2.18, 0),
        "#d8ab4e",
      ],
      [cylinder(1, 1, 0.42, 0, 0, 0, 28), "#e4d9c0"],
      [cylinder(1.06, 1.06, 0.05, 0, 0.4, 0, 28), "#d8c9a8"],
    ]),
    // A slender shaft: square foot, fluted octagon, two balconies, lantern.
    minaret: merge([
      [block(2.5, 1.2, 2.5), "#d8caac"],
      [block(2.2, 11.8, 2.2, 0, 1.2), "#ece2cd"],
      ...windows,
      [cylinder(1.35, 1.7, 0.9, 0, 13, 0, 12), "#dccfb3"],
      [cylinder(1.75, 1.75, 0.9, 0, 13.9, 0, 12), "#e6dbc2"],
      [cylinder(0.92, 0.84, 10.4, 0, 14, 0, 16), "#efe7d4"],
      ...flutes,
      [cylinder(0.95, 1.4, 0.8, 0, 24, 0, 12), "#dccfb3"],
      [cylinder(1.45, 1.45, 0.85, 0, 24.8, 0, 12), "#e6dbc2"],
      [cylinder(0.6, 0.56, 5.2, 0, 24.8, 0, 12), "#efe7d4"],
      [cylinder(0.85, 0.85, 0.25, 0, 29.9, 0, 12), "#dccfb3"],
      [cylinder(0.72, 0.05, 2.6, 0, 30.1, 0, 12), "#d9c9a4"],
      [cylinder(0.04, 0.02, 1.4, 0, 32.6, 0, 6), "#d8ab4e"],
    ]),
    ...plainMosque(),
  };
}

/**
 * The same with a quarter of the triangles, for the distance. They always stand,
 * and the fine ones around them, so every face lies a little further inside.
 */
function plainMosque() {
  const tube = (r0: number, r1: number, y: number, top: number, sides = 8) =>
    new THREE.CylinderGeometry(r1, r0, top - y, sides, 1, true).translate(
      0,
      (y + top) / 2,
      0,
    );
  const profile = [
    [1.0, 0.42],
    [1.05, 0.68],
    [0.95, 1.02],
    [0.78, 1.24],
    [0.42, 1.49],
    [0, 1.72],
  ].map(([x, y]) => new THREE.Vector2(x, y).multiplyScalar(0.95));
  const slits: Part[] = Array.from({ length: 12 }, (_, i) => [
    new THREE.PlaneGeometry(0.13, 0.21)
      .translate(0, 0.22, 0.96)
      .rotateY((i / 12) * Math.PI * 2),
    "#3a3c3c",
  ]);
  const windows: Part[] = [0, 1, 2, 3].map((i) => [
    new THREE.PlaneGeometry(0.5, 2)
      .translate(0, 10, 1.07)
      .rotateY((i * Math.PI) / 2),
    "#4a4238",
  ]);
  // A gallery with its floor of light on top.
  const gallery = (r: number, y: number, top: number): Part[] => [
    [tube(r, r, y, top), "#e6dbc2"],
    [
      new THREE.CircleGeometry(r, 8)
        .rotateX(-Math.PI / 2)
        .rotateY(Math.PI / 2)
        .translate(0, top, 0),
      "#e6dbc2",
    ],
  ];
  return {
    plainDome: merge([
      [new THREE.LatheGeometry(profile, 16), "#e9dfc6"],
      [tube(0.95, 0.95, 0, 0.4, 16), "#e4d9c0"],
      ...slits,
      [tube(0.036, 0.01, 1.55, 2.08, 4), "#d8ab4e"],
      [
        new THREE.RingGeometry(0.082, 0.098, 6).translate(0, 2.18, 0),
        "#d8ab4e",
      ],
    ]),
    plainMinaret: merge([
      [block(2.38, 1.17, 2.38), "#d8caac"],
      [block(2.09, 11.8, 2.09, 0, 1.17), "#ece2cd"],
      ...windows,
      [tube(1.26, 1.58, 13, 13.9), "#dccfb3"],
      ...gallery(1.63, 13.9, 14.77),
      // The colour of the shaft with its flutes.
      [tube(0.86, 0.78, 14, 24.4), "#ece3cf"],
      [tube(0.88, 1.3, 24, 24.8), "#dccfb3"],
      ...gallery(1.35, 24.8, 25.62),
      [tube(0.56, 0.52, 25, 30), "#efe7d4"],
      [tube(0.79, 0.79, 29.93, 30.12), "#dccfb3"],
      [tube(0.67, 0.02, 30.12, 32.6), "#d9c9a4"],
      [tube(0.025, 0.012, 32.5, 33.97, 3), "#d8ab4e"],
    ]),
  };
}

/** The pool of light under a lamp: eight sides that just hold its round glow. */
export function poolGeometry() {
  const b = 0.5 * Math.tan(Math.PI / 8);
  const rim = [
    [0.5, b],
    [b, 0.5],
    [-b, 0.5],
    [-0.5, b],
    [-0.5, -b],
    [-b, -0.5],
    [b, -0.5],
    [0.5, -b],
  ];
  const g = new THREE.BufferGeometry();
  const put = (
    name: string,
    size: number,
    of: (x: number, z: number) => number[],
  ) =>
    g.setAttribute(
      name,
      new THREE.Float32BufferAttribute(
        rim.flatMap(([x, z]) => of(x, z)),
        size,
      ),
    );
  put("position", 3, (x, z) => [x, 0, z]);
  put("normal", 3, () => [0, 1, 0]);
  put("uv", 2, (x, z) => [x + 0.5, 0.5 - z]);
  g.setIndex([1, 2, 3, 4, 5, 6].flatMap((k) => [0, k + 1, k]));
  return g;
}

/** A boulder with a quarter of the facets, for those further away. */
export function stoneGeometry() {
  const fine = boulderGeometry();
  const from = fine.getAttribute("position");
  const p: number[] = [];
  // Every side has four squares of two triangles: only its corners are kept.
  for (let side = 0; side < from.count; side += 24)
    // Without the bulge in the middle it would look smaller.
    for (const k of [0, 13, 8, 13, 22, 8])
      for (const v of [
        from.getX(side + k),
        from.getY(side + k),
        from.getZ(side + k),
      ])
        p.push(v * 1.07);
  fine.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p), 3));
  g.computeVertexNormals();
  return g;
}
