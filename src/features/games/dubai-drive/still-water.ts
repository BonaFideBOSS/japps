// Sheltered water: the lakes, the Marina, the canal and the Creek lie almost
// flat and mirror the towers around them. A small second picture of the
// buildings, seen from below the surface, is drawn only while such water is near.
import * as THREE from "three";
import { isReversed, orient } from "./depth";
import { MIRRORED } from "./layers";
import { mirrorUniforms, shared } from "./shaders";

/**
 * Water that mirrors the towers around it. Middle lines as x, z, x, z, then half
 * the width in metres, stillness, and the height of water that a model brings.
 */
export const INLAND: readonly (readonly number[])[] = [
  [-13912, 14798, -12296, 12916, 240, 1], // Jumeirah Lakes Towers
  [170, 170, 171, 171, 330, 1], // below the Burj Khalifa
  [-15000, 13900, -14400, 14080, 200, 0.75], // Dubai Marina
  [-14400, 14080, -13700, 13350, 200, 0.75],
  [-13700, 13350, -12850, 12480, 200, 0.75],
  [-12850, 12480, -13800, 11500, 200, 0.75],
  [-4000, 100, -3000, 1000, 200, 0.75], // canal and Business Bay
  [-3000, 1000, -2000, 1200, 200, 0.75],
  [-2000, 1200, -500, 1700, 200, 0.75],
  [-500, 1700, 300, 1550, 200, 0.75],
  [300, 1550, 1400, 600, 240, 0.75],
  [1400, 600, 3000, 700, 200, 0.75],
  [1900, -9000, 1800, -8000, 420, 0.5], // the Creek
  [1800, -8000, 2500, -7600, 420, 0.5],
  [2500, -7600, 3600, -7000, 420, 0.5],
  [3600, -7000, 5300, -5800, 420, 0.5],
  [5300, -5800, 5900, -4800, 420, 0.5],
  [5900, -4800, 6500, -3800, 420, 0.5],
  [6500, -3800, 6900, -2800, 420, 0.5],
  [6900, -2800, 6500, -1800, 420, 0.5],
  [-7410, 8515, -7245, 8480, 70, 1, -1.4], // before the Mall of the Emirates
  [-7245, 8480, -7010, 8520, 70, 1, -1.4],
];

const number = (v: number) => (Number.isInteger(v) ? `${v}.` : `${v}`);

/** Worked out per corner of the ground: it changes over a hundred metres. */
export const inland = /* glsl */ `
const vec4 INLAND[${INLAND.length}] = vec4[${INLAND.length}](${INLAND.map(
  (s) => `vec4(${s.slice(0, 4).map(number).join()})`,
).join()});
const vec2 REACH[${INLAND.length}] = vec2[${INLAND.length}](${INLAND.map(
  (s) => `vec2(${s.slice(4, 6).map(number).join()})`,
).join()});
/** How still the water is here, 0 to 1, and whether it is a dark lake. */
vec2 inland(vec2 p) {
  float still = 0., lake = 0.;
  for (int i = 0; i < ${INLAND.length}; i++) {
    vec2 a = INLAND[i].xy, d = INLAND[i].zw - a;
    float r = distance(p, a + d * clamp(dot(p - a, d) / dot(d, d), 0., 1.));
    float here = REACH[i].y * smoothstep(REACH[i].x * 1.45, REACH[i].x, r);
    still = max(still, here);
    if (i == 0) lake = here;
  }
  return vec2(still, lake);
}
`;

export const stillWater = /* glsl */ `
${mirrorUniforms}
/**
 * The towers in the water; the waves of normal n pull the picture about. It was
 * taken for one height of water: elsewhere what stands 120 m away is right.
 */
vec4 towers(vec3 P, vec3 V, vec3 n) {
  vec4 q = uMirrorView * vec4(P + vec3(V.x, abs(V.y), V.z) * 120., 1.);
  vec2 side = normalize(vec2(-V.z, V.x) + 1e-5);
  vec2 uv = q.xy / q.w + vec2(dot(n.xz, side) * .22, dot(n.xz, vec2(side.y, -side.x)) * .4);
  // What a wave pulls in from beyond the picture is like its edge.
  vec2 rim = smoothstep(vec2(-.1), vec2(-.02), uv) * smoothstep(vec2(1.1), vec2(1.02), uv);
  vec3 seen = texture2D(uMirror, clamp(uv, .002, .998), .8).rgb;
  if (LATE > 0.) {
    // Every ripple catches the lamps at another height. Nearby one sees the single
    // ripples flash; further out they run together into long lines of light.
    vec2 lean = vec2(dot(n.xz, side) * .3, dot(n.xz, vec2(side.y, -side.x)));
    vec2 torn = q.xy / q.w + lean;
    vec3 flash_ = texture2D(uMirror, clamp(torn, .002, .998), .4).rgb;
    flash_ *= .25 + .75 * smoothstep(.02, .25, max(flash_.r, max(flash_.g, flash_.b)));
    vec3 line_ = texture2D(uStreaks, clamp(q.xy / q.w + lean * vec2(.5, .2), .002, .998)).rgb;
    // Ripples that lean towards the shore show the lights, those behind them the sky.
    line_ *= clamp(1. + lean.y * 14., .2, 2.1);
    seen = mix(flash_, line_, mix(.45, .9, smoothstep(12., 140., length(P - cameraPosition))));
  }
  // In the rain the mirror lies in the street instead, see soak in shaders.ts.
  return vec4(seen, (uMirrorOn > 1.5 ? 0. : uMirrorOn) * rim.x * rim.y);
}
// At night every lamp on the far bank draws a long trembling line on the water.
vec3 streaks(vec3 V, float up, vec3 n, vec2 p) {
  float a = atan(V.z, V.x) * 70. + n.x * 1.3;
  vec3 sum = vec3(0.);
  for (float o = 0.; o < 2.; o++) {
    float at = a * (1. + o * .37), i = floor(at);
    vec4 h = vec4(hash12(vec2(i, 3. + o)), hash12(vec2(i, 11. + o)), hash12(vec2(i, 23. + o)), hash12(vec2(i, 31. + o)));
    float line_ = smoothstep(.05 + .16 * h.y, 0., abs(at - i - .3 - .4 * h.z)) * step(.42, h.x);
    float low = exp(-abs(up - .015 - .1 * h.z * h.z) * mix(9., 22., h.w));
    vec3 hue = h.w < .56 ? vec3(1., .55, .18) : h.w < .8 ? vec3(1., .82, .55) : h.w < .93 ? vec3(.85, .93, 1.) : h.w < .97 ? vec3(1., .12, .1) : vec3(.15, .4, 1.);
    sum += hue * line_ * low * (.35 + h.y);
  }
  return sum * (.45 + 1.1 * noise4(p * .55).g);
}
`;

/** Lets an object show in the water. */
export function mirrored(object: THREE.Object3D) {
  // Parts that only show from nearby are lost in the ripples.
  if (object instanceof THREE.LOD) return;
  object.layers.enable(MIRRORED);
  for (const child of object.children) mirrored(child);
}

const frustum = new THREE.Frustum();
const seen = new THREE.Matrix4();
const pond = new THREE.Sphere();
/** Whether sheltered water within `reach` metres can be in the picture. */
export function waterInView(eye: THREE.PerspectiveCamera, reach: number) {
  frustum.setFromProjectionMatrix(
    seen.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse),
    eye.coordinateSystem,
    eye.reversedDepth,
  );
  const { x, y, z } = eye.position;
  for (const [ax, az, bx, bz, half] of INLAND) {
    const steps = Math.ceil(Math.hypot(bx - ax, bz - az) / half);
    for (let i = 0; i <= steps; i++) {
      const t = i / Math.max(steps, 1);
      const [px, pz] = [ax + (bx - ax) * t, az + (bz - az) * t];
      if (Math.hypot(px - x, pz - z) > reach + half) continue;
      pond.center.set(px, Math.min(y, 5), pz);
      pond.radius = half * 1.1;
      if (frustum.intersectsSphere(pond)) return true;
    }
  }
  return false;
}

/** Distance from a point to the nearest sheltered water, and where that is. */
export function nearestInland(x: number, z: number) {
  let best = {
    d: Number.POSITIVE_INFINITY,
    x,
    z,
    own: undefined as number | undefined,
  };
  for (const [ax, az, bx, bz, half, , own] of INLAND) {
    const [dx, dz] = [bx - ax, bz - az];
    const t = THREE.MathUtils.clamp(
      ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz),
      0,
      1,
    );
    const [qx, qz] = [ax + dx * t, az + dz * t];
    const d = Math.max(Math.hypot(x - qx, z - qz) - half, 0);
    if (d < best.d) best = { d, x: qx, z: qz, own };
  }
  return best;
}

export class StillWater {
  private target = new THREE.WebGLRenderTarget(8, 8, {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  });
  /** The same picture drawn out upwards and downwards, half as wide. */
  private streaks = [0, 1].map(
    () =>
      new THREE.WebGLRenderTarget(4, 4, {
        type: THREE.HalfFloatType,
        depthBuffer: false,
      }),
  );
  private smear = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uImage: { value: null },
      uStep: { value: 0 },
      uFirst: { value: 1 },
    },
    vertexShader:
      "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: /* glsl */ `
varying vec2 vUv; uniform sampler2D uImage; uniform float uStep, uFirst;
vec3 light(vec2 at) {
  vec3 c = min(texture2D(uImage, clamp(at, .001, .999)).rgb, 40.);
  // Lamps and signs draw lines; of dim walls the ripples leave next to nothing.
  float strong = max(c.r, max(c.g, c.b));
  if (uFirst > .5) c = max(mix(vec3(dot(c, vec3(.27, .62, .11))), c, 1.35), 0.);
  return uFirst > .5 ? c * (.12 + .88 * smoothstep(.03, .3, strong) + 5. * smoothstep(.3, 1.5, strong)) : c;
}
void main() {
  vec3 sum = vec3(0.); float all = 0.;
  for (float i = -6.; i < 7.; i++) {
    float w = exp(-abs(i) * .3);
    sum += light(vUv + vec2(0., i * uStep)) * w; all += w;
  }
  gl_FragColor = vec4(sum / all, 1.);
}`,
  });
  private sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.smear);
  private flat = new THREE.Camera();
  private camera = new THREE.PerspectiveCamera();
  private view = new THREE.Matrix4();
  private look = new THREE.Vector3();
  private size = new THREE.Vector2();
  constructor() {
    this.camera.layers.set(MIRRORED);
    shared.uMirror.value = this.target.texture;
    shared.uMirrorView.value = this.view;
    shared.uStreaks.value = this.streaks[1].texture;
    this.sheet.frustumCulled = false;
  }

  /**
   * Compiles the materials for the small picture in the background: it has no
   * tone mapping, so they need a second program. False until they are ready.
   */
  ready(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
    if (this.warm === "cold") {
      this.warm = "warming";
      const jobs: Promise<unknown>[] = [];
      const known = new Set<THREE.Material>();
      renderer.setRenderTarget(this.target);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh) || !o.layers.isEnabled(MIRRORED)) return;
        if (Array.isArray(o.material) || known.has(o.material)) return;
        known.add(o.material);
        jobs.push(renderer.compileAsync(o, this.camera, scene));
      });
      renderer.setRenderTarget(null);
      void Promise.allSettled(jobs).then(() => {
        this.warm = "ready";
      });
    }
    return this.warm === "ready";
  }
  private warm: "cold" | "warming" | "ready" = "cold";

  /**
   * Leaves out what lies below the water, such as the walls of a pool: it stands
   * between this camera and all that is mirrored. The nearest plane it can see is
   * laid into the surface itself.
   */
  private cut(level: number) {
    const { projectionMatrix: p, matrixWorldInverse } = this.camera;
    const { normal, constant } = this.surface
      .set(this.up, -level - 0.005)
      .applyMatrix4(matrixWorldInverse);
    const e = p.elements;
    const [x, y] = [
      (Math.sign(normal.x) + e[8]) / e[0],
      (Math.sign(normal.y) + e[9]) / e[5],
    ];
    const far = normal.x * x + normal.y * y - normal.z;
    if (this.camera.reversedDepth) {
      const k = -1 / (far + constant / this.camera.far);
      e[2] = normal.x * k;
      e[6] = normal.y * k;
      e[10] = normal.z * k - 1;
      e[14] = constant * k;
      return;
    }
    const k = 2 / (far + (constant * (1 + e[10])) / e[14]);
    e[2] = normal.x * k;
    e[6] = normal.y * k;
    e[10] = normal.z * k + 1;
    e[14] = constant * k;
  }
  private surface = new THREE.Plane();
  private up = new THREE.Vector3(0, 1, 0);

  /** Draws the city upside down as the water at height `level` shows it. */
  draw(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    eye: THREE.PerspectiveCamera,
    level: number,
    /** The mirror is a wet street. */
    street = false,
  ) {
    const { camera, view, look, size } = this;
    renderer.getDrawingBufferSize(size);
    const width = Math.min(Math.round(size.x * 0.4), 720);
    const height = Math.max(Math.round((width * size.y) / size.x), 2);
    if (this.target.width !== width || this.target.height !== height)
      this.target.setSize(width, height);
    camera.position.copy(eye.position);
    camera.position.y = 2 * level - eye.position.y;
    eye.getWorldDirection(look);
    look.y *= -1;
    camera.up.set(0, 1, 0);
    camera.lookAt(look.add(camera.position));
    camera.fov = eye.fov;
    camera.aspect = eye.aspect;
    camera.near = eye.near;
    camera.far = 3200;
    orient(camera, isReversed(renderer));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    this.cut(level);
    const { shadowMap } = renderer;
    const shadows = shadowMap.autoUpdate;
    shadowMap.autoUpdate = false;
    // Every material can read this picture, but none while it is being drawn.
    shared.uMirror.value = shared.uStreaks.value = null;
    renderer.setRenderTarget(this.target);
    renderer.render(scene, camera);
    shared.uMirror.value = this.target.texture;
    shared.uStreaks.value = this.streaks[1].texture;
    if (street || shared.uNight.value === 1) {
      orient(this.flat, isReversed(renderer));
      const wide = Math.max(width >> 1, 2);
      const [first, second] = this.streaks;
      for (const [from, to, step] of [
        [this.target, first, 2.2],
        [first, second, 21],
      ] as const) {
        if (to.width !== wide || to.height !== height) to.setSize(wide, height);
        this.smear.uniforms.uImage.value = from.texture;
        this.smear.uniforms.uStep.value = step / 450;
        this.smear.uniforms.uFirst.value = to === first ? 1 : 0;
        renderer.setRenderTarget(to);
        renderer.render(this.sheet, this.flat);
      }
    }
    renderer.setRenderTarget(null);
    shadowMap.autoUpdate = shadows;
    view
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse);
    shared.uMirrorOn.value = street ? 2 : 1;
  }

  dispose() {
    for (const t of this.streaks) t.dispose();
    this.smear.dispose();
    this.sheet.geometry.dispose();
    this.target.dispose();
  }
}
