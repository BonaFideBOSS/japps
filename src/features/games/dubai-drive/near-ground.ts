// Blades of grass and loose stones around the camera. Both are laid out in
// the vertex shader on a grid that follows the view, so nothing is ever built
// or uploaded while moving.
import * as THREE from "three";
import { BLOCK, heightAt, STEP, TILE } from "./grid";
import type { GroundUniforms } from "./materials";
import { patch } from "./shaders";
import { windShader } from "./wind";

/** Terrain nodes along one side of the patch handed to the shader. */
const NODES = 3;

interface Layer {
  mesh: THREE.Mesh;
  side: number;
  cell: number;
}

const placing = /* glsl */ `
uniform sampler2D uPhoto, uSurface, uShore; uniform float uWet;
uniform vec4 uTileBox; // tile corner and block corner in the world
uniform vec4 uPatch;   // first node of the height patch, cell size, cells per side
uniform vec2 uSnap;
uniform float uNodes[${NODES * NODES}];
varying float vShade; varying vec2 vRoot;
float hashAt(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float nodeAt(int i, int j) { return uNodes[min(j, ${NODES - 1}) * ${NODES} + min(i, ${NODES - 1})]; }
// The same two triangles per square as the terrain mesh.
float groundAt(vec2 p) {
  vec2 g = clamp((p - uPatch.xy) / ${STEP}., 0., ${NODES - 1}.); vec2 c = min(floor(g), ${NODES - 2}.), f = g - c;
  int i = int(c.x), j = int(c.y);
  float a = nodeAt(i, j), d = nodeAt(i + 1, j + 1);
  return f.x > f.y ? a + f.x * (nodeAt(i + 1, j) - a) + f.y * (d - nodeAt(i + 1, j))
                   : a + f.y * (nodeAt(i, j + 1) - a) + f.x * (d - nodeAt(i, j + 1));
}
// Lawn in x, bare ground in y.
vec2 coverAt(vec2 p) {
  vec2 t = (p - uTileBox.xy) / ${TILE}.;
  if (t.x < 0. || t.y < 0. || t.x > 1. || t.y > 1.) return vec2(0.);
  // Nothing grows in the sea, however green the satellite saw it.
  if (uWet > .5) {
    float shore = uWet > 1.5 ? (textureLod(uShore, (p - uTileBox.zw) / ${BLOCK}., 0.).r - .502) * 80.5 : 40.;
    if (shore > -18.) return vec2(0.);
  }
  vec4 cover = textureLod(uSurface, t, 0.);
  vec3 photo = pow(textureLod(uPhoto, (p - uTileBox.zw) / ${BLOCK}., 0.).rgb, vec3(2.2));
  float leafy = smoothstep(.0, .02, photo.g - photo.r);
  float lawn = max(cover.r * (.72 + .28 * leafy), leafy * (.8 - cover.g));
  return vec2(step(.52, lawn) * step(cover.g, .4), step(lawn, .3) * step(cover.g, .25) * step(cover.b, .3));
}`;

const place = (body: string, after: string) => /* glsl */ `
{
  int n = int(uPatch.w);
  vec2 c = vec2(gl_InstanceID % n, gl_InstanceID / n) - floor(uPatch.w * .5), id = uSnap + c;
  float r0 = hashAt(id), r1 = hashAt(id + 517.), r2 = hashAt(id + 1093.);
  vec2 root = (c + vec2(r0, r1)) * uPatch.z, spot = root + uSnap * uPatch.z;
  float fade = 1. - smoothstep(.62, .98, length(spot - cameraPosition.xz) / (uPatch.z * uPatch.w * .5));
  vec2 cover = coverAt(spot);
  float a = r2 * 6.283, ca = cos(a), sa = sin(a);
  vShade = r1; vRoot = spot;
  ${body}
  transformed.xz = mat2(ca, sa, -sa, ca) * transformed.xz + root;
  ${after}
  transformed.y += groundAt(spot);
}`;

/** A tuft of seven bent blades, one unit tall. */
function grassGeometry() {
  const position: number[] = [];
  for (let k = 0; k < 7; k++) {
    const [a, b] = [k * 2.4 + 0.3, k * 1.7];
    const reach = 0.02 + 0.05 * ((k * 0.618) % 1);
    const [x, z] = [Math.cos(a) * reach, Math.sin(a) * reach];
    const [u, w] = [Math.cos(b) * 0.0045, Math.sin(b) * 0.0045];
    const lean = 0.012 + 0.02 * ((k * 0.37) % 1);
    const tall = 0.6 + 0.4 * ((k * 0.754) % 1);
    position.push(x - u, 0, z - w, x + u, 0, z + w);
    position.push(x - w * (lean / 0.0045), tall, z + u * (lean / 0.0045));
  }
  const count = position.length / 3;
  return finish(
    position,
    new Array(count * 2).fill(0),
    Array.from({ length: count }, (_, k) => k),
  );
}

function stoneGeometry() {
  // Two uneven rings under a flat cap read as a worn pebble.
  const position: number[] = [];
  const index: number[] = [];
  const n = 6;
  for (const [y, r] of [
    [-0.1, 1],
    [0.55, 0.72],
  ])
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      const q = r * (0.85 + 0.25 * ((k * 0.618 + y) % 1));
      position.push(
        Math.cos(a) * q,
        y + 0.12 * ((k * 0.38) % 1),
        Math.sin(a) * q,
      );
    }
  position.push(0.05, 0.78, 0);
  for (let k = 0; k < n; k++) {
    const next = (k + 1) % n;
    index.push(k, n + k, next, next, n + k, n + next, n + k, 2 * n, n + next);
  }
  return finish(position, new Array(4 * n + 2).fill(0), index);
}

function finish(position: number[], uv: number[], index: number[]) {
  const g = new THREE.InstancedBufferGeometry();
  const normal = position.map((_, i) => (i % 3 === 1 ? 1 : 0));
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
}

export class NearGround {
  readonly group = new THREE.Group();
  private layers: Layer[];
  private uniforms = {
    uPhoto: { value: null as THREE.Texture | null },
    uSurface: { value: null as THREE.Texture | null },
    uShore: { value: null as THREE.Texture | null },
    uWet: { value: 0 },
    uTileBox: { value: new THREE.Vector4() },
    uNodes: { value: new Float32Array(NODES * NODES) },
  };

  constructor() {
    const layer = (
      geometry: THREE.InstancedBufferGeometry,
      material: THREE.MeshStandardMaterial,
      side: number,
      cell: number,
      name: string,
      body: string,
      color: string,
      normal: string,
      after = "",
    ): Layer => {
      geometry.instanceCount = side * side;
      const own = {
        uPatch: { value: new THREE.Vector4(0, 0, cell, side) },
        uSnap: { value: new THREE.Vector2() },
      };
      patch(material, `dubai-near-${name}`, {
        uniforms: { ...this.uniforms, ...own },
        vertexHead: `${windShader}${placing}`,
        vertexMain: place(body, after),
        fragmentHead: "varying float vShade; varying vec2 vRoot;",
        color,
        normal,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData = own;
      mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      this.group.add(mesh);
      return { mesh, side, cell };
    };
    this.layers = [
      layer(
        grassGeometry(),
        new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }),
        120,
        0.14,
        "grass",
        `float near_ = 1. - smoothstep(.2, .95, length(spot - cameraPosition.xz) / (uPatch.z * uPatch.w * .5));
  // Tufts thin out with distance, where the lawn's texture takes over.
  float tall = (.028 + .03 * r0) * cover.x * smoothstep(.0, .2, near_ - r2 * .8);
  transformed.y *= tall;
  transformed.xz *= step(.001, tall) * (.9 + .5 * r1);
  vShade = position.y;`,
        `{
  float g = noise4(vRoot * .045).r * .7 + noise4(vRoot * .21).g * .6 - .25;
  vec3 grass = mix(vec3(.085, .118, .034), vec3(.165, .185, .07), clamp(g, 0., 1.));
  diffuseColor.rgb = grass * mix(.55, 1.3, vShade) * (.8 + .4 * hash12(floor(vRoot * 60.)));
}`,
        "normal = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);",
        // Blades bow before a gust and tremble, one after the other downwind.
        `if (uWind.w > 0. && tall > .001) {
    float gust = gustAt(spot) * uWind.w, wave = (spot.x + spot.y) * 1.8 - uGust.w * 5.2;
    transformed.xz += uWind.xy * position.y * position.y * tall * gust * (.32 + .26 * sin(wave + r0 * 2.) + .12 * sin(uGust.w * 17. + r1 * 40.));
  }`,
      ),
      layer(
        stoneGeometry(),
        new THREE.MeshStandardMaterial({ flatShading: true }),
        64,
        0.42,
        "stones",
        `float size = (r2 * r2 * r2 * .034 + .006) * cover.y * fade * step(r0, .45 + .5 * step(.8, hashAt(floor(id / 9.))));
  transformed *= vec3(size, size * (.5 + .5 * r1), size * (.6 + .5 * r0));
  transformed.y -= size * .1;`,
        `diffuseColor.rgb = mix(vec3(.17, .15, .13), vec3(.48, .42, .34), vShade) * (.8 + .4 * hash12(floor(vRoot * 50.)));`,
        "",
      ),
    ];
  }

  /** Follow the camera; `shape` is the terrain and look of the tile below it. */
  update(
    camera: THREE.Vector3,
    altitude: number,
    corner: { x: number; z: number },
    heights: Float32Array | null,
    look: GroundUniforms | null,
    sculpted: boolean,
  ) {
    this.group.visible =
      altitude < 9 && !sculpted && !!heights && !!look?.uSurface.value;
    if (!this.group.visible || !heights || !look) return;
    const { uPhoto, uSurface, uShore, uWet, uTileBox, uNodes } = this.uniforms;
    uShore.value = look.uShore.value;
    uWet.value = look.uWet.value;
    uPhoto.value = look.uPhoto.value;
    uSurface.value = look.uSurface.value;
    const box = look.uCorner.value;
    uTileBox.value.set(corner.x + box.x, corner.z + box.y, corner.x, corner.z);
    // The two squares of terrain nearest to the camera on each axis.
    const i = Math.floor((camera.x - corner.x) / STEP - 0.5);
    const j = Math.floor((camera.z - corner.z) / STEP - 0.5);
    for (let v = 0; v < NODES; v++)
      for (let u = 0; u < NODES; u++)
        uNodes.value[v * NODES + u] = heightAt(
          heights,
          (i + u) * STEP,
          (j + v) * STEP,
        );
    for (const { mesh, cell } of this.layers) {
      const { uPatch, uSnap } = mesh.userData;
      uPatch.value.x = corner.x + i * STEP;
      uPatch.value.y = corner.z + j * STEP;
      uSnap.value.set(Math.round(camera.x / cell), Math.round(camera.z / cell));
      mesh.position.set(uSnap.value.x * cell, 0, uSnap.value.y * cell);
      mesh.updateMatrixWorld();
    }
  }

  dispose() {
    for (const { mesh } of this.layers) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
  }
}
