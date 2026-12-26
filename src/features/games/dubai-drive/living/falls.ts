// The waterfall at the canal bridge, see falls-data.ts: strands that tear as they fall,
// foam where they strike, and mist above it. One mesh; the graphics card moves the
// water. A drop is as fast as gravity makes it: the pattern runs with the time since it
// left the pipe, not with the metres.
import * as THREE from "three";
import { MIRRORED } from "../layers";
import { patch } from "../shaders";
import { windShader } from "../wind";
import { BANK, BELOW, DROP, FALLS, LAMPS } from "./falls-data";
import { runs } from "./rest";

/** Parts of the mesh, as the shader knows them. */
const [CURTAIN, FOAM, MIST] = [0, 1, 2];

function shape() {
  const [place, fall, out, index]: number[][] = [[], [], [], []];
  /** A sheet of so many columns and rows; `at` gives metres outwards and upwards. */
  const sheet = (
    k: number,
    kind: number,
    rows: number,
    at: (t: number) => [out: number, up: number],
  ) => {
    const [x0, z0, x1, z1] = FALLS[k];
    const long = Math.hypot(x1 - x0, z1 - z0);
    const [u, v] = [(x1 - x0) / long, (z1 - z0) / long];
    const cols = Math.round(long / 2);
    const first = place.length / 3;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const s = (i / cols) * long;
        const [o, y] = at(j / rows);
        // Outwards is to the right of the way from bank to bank.
        place.push(x0 + u * s - v * o, y, z0 + v * s + u * o);
        fall.push(s, j / rows, kind, long);
        out.push(-v, u);
        if (i === cols || j === rows) continue;
        const a = first + j * (cols + 1) + i;
        index.push(a, a + cols + 1, a + 1, a + 1, a + cols + 1, a + cols + 2);
      }
  };
  FALLS.forEach((_, k) => {
    sheet(k, FOAM, 10, (t) => [-2.5 + 26.5 * t, 0.05]);
    sheet(k, CURTAIN, 8, (t) => [0.1 + 0.55 * t, DROP * (1 - t)]);
    sheet(k, MIST, 3, (t) => [1.1, 2.6 * (1 - t)]);
  });
  const g = new THREE.BufferGeometry();
  const lay = (name: string, list: number[], size: number) =>
    g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
  lay("position", place, 3);
  lay("aFall", fall, 4);
  lay("aOut", out, 2);
  lay(
    "normal",
    out.flatMap((v, i) => (i % 2 ? [v] : [v, 0])),
    3,
  );
  g.setIndex(index);
  return g;
}

function skin() {
  const material = new THREE.MeshStandardMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return patch(material, "dubai-falls", {
    uniforms: { uRuns: runs },
    vertexHead: `attribute vec4 aFall; attribute vec2 aOut; varying vec4 vFall; varying float vOut;\n${windShader}`,
    vertexNormal: "vFall = aFall; vOut = aFall.y;",
    vertexMain: /* glsl */ `
if (aFall.z < .5 && uWind.w > .5) {
  // The wind takes hold of the water the longer it has been falling.
  float gust = gustAt(position.xz), t = aFall.y * aFall.y;
  transformed.xz += (uWind.xy * gust * .7 + aOut * .22 * sin(aFall.x * .8 + uGust.w * 2.1) * gust) * t;
}`,
    fragmentHead:
      "varying vec4 vFall; varying float vOut; uniform float uRuns;",
    color: /* glsl */ `
float s_ = vFall.x, t_ = vFall.y, clock_ = uTime * uRuns;
float px_ = max(fwidth(s_), 1e-3), ends_ = smoothstep(0., .8, s_) * smoothstep(0., .8, vFall.w - s_);
// Violet lamps along the edge shine down into the water: a beam below each.
float off_ = (fract(s_ / ${LAMPS.toFixed(1)}) - .5) * ${LAMPS.toFixed(1)}, beam_ = exp(-pow(off_ / (.55 + 1.1 * t_), 2.));
vec3 violet_ = vec3(.13, .045, 1.), lilac_ = vec3(.42, .27, 1.), light_ = vec3(0.);
float cover_ = 0.;
if (vFall.z < .5) {
  float down = t_ * ${DROP.toFixed(1)}, since = (sqrt(1.44 + 19.6 * down) - 1.2) / 9.81, tear = clamp(down * .15, 0., 1.);
  vec4 a = noise4(vec2(s_ * 5.3, (since - clock_) * 8.)), b = noise4(vec2(s_ * 16. + 5., (since - clock_) * 21.));
  // Jets of the single pipes run together, then tear into strands and drops.
  float jet = .5 + .5 * cos(s_ * 6.283), near_ = smoothstep(.5, .12, px_);
  cover_ = mix(.55, smoothstep(.22 + .17 * tear, .56 + .11 * tear, a.r * .6 + b.g * .4), near_) * mix(smoothstep(.1, .75, jet), 1., smoothstep(0., 1.6, down) + (1. - near_) * .6);
  cover_ *= .96 - .26 * t_;
  light_ = mix(violet_, lilac_, .35 * beam_ + .3 * t_ * a.b) * (.5 + 2.1 * beam_) * mix(1.25, .75, t_);
} else if (vFall.z < 1.5) {
  // Foam boils where the strands strike and drifts off in patches.
  float away = -2.5 + 26.5 * t_, beat = 1. - smoothstep(.2, 1.7, abs(away - .5));
  vec4 a = noise4(vec2(s_ * 2.6 + sin(clock_ * .7 + away) * .6, away * 2.6 - clock_ * 1.9)), b = noise4(vec2(s_ * 8., away * 8. - clock_ * 3.1));
  float patch_ = smoothstep(.42 + .055 * away, .7 + .05 * away, a.g * .6 + b.r * .4) * smoothstep(8., 1., away);
  cover_ = max(beat * (.45 + .55 * b.g), patch_ * .75) * smoothstep(-2.4, -1., away);
  // After dark the light lies on the water far beyond the foam.
  float shine = exp(-max(away - .5, 0.) * .13) * smoothstep(24., 12., away) * (.35 + .65 * a.r) * uNight;
  light_ = mix(violet_, lilac_, beat) * (.6 + 1.3 * beat + .5 * patch_);
  cover_ = max(cover_, shine * .7);
} else {
  vec4 a = noise4(vec2(s_ * .9 - clock_ * .8, t_ * 2.2 + clock_ * .5));
  cover_ = .42 * t_ * t_ * smoothstep(.2, .75, a.r * .7 + a.b * .3);
  light_ = lilac_ * .8;
}
diffuseColor = vec4(vec3(.86, .92, .95), cover_ * ends_);
gRough = .6;
// Water that is lit from behind shines as well.
gGlow += vec3(.86, .92, .95) * .42 * uDay * mix(.6, 1., gSunny) + light_ * uNight * .62;`,
  });
}

export class Falls {
  readonly mesh = new THREE.Mesh(shape(), skin());
  private known = false;

  constructor() {
    this.mesh.name = "Waterfall at the canal bridge";
    this.mesh.visible = false;
    this.mesh.renderOrder = 3;
    this.mesh.layers.enable(MIRRORED);
  }

  settle(ground: (x: number, z: number) => number | null) {
    const base = ground(BANK[0], BANK[1]);
    if (base === null) return;
    this.mesh.position.y = base - BELOW;
    this.known = true;
  }

  /** From further away it is less than a line under the bridge. */
  look(eye: THREE.Vector3) {
    this.mesh.visible =
      this.known && Math.hypot(BANK[0] - eye.x, eye.y, BANK[1] - eye.z) < 4500;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
