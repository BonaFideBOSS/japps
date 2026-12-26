// From the lit scene to the screen. The city is drawn into a picture with far
// more brightness steps than a screen has. Corners and contact points then get
// their soft shadows, bright things a faint glow, and only the last step turns
// it all into screen colours.
//
// The alpha of the picture says how much of a pixel's light is ambient, so the
// soft shadows darken shade and leave sunlit walls alone (see `graded`).
import * as THREE from "three";
import { isReversed, orient } from "./depth";
import type { Quality } from "./quality";
import { grade } from "./shaders";

/** Halvings of the picture that make up the glow. */
const GLOWS = 5;
/** Beyond this many metres corners are too small to need soft shadows. */
const REACH = 900;

const full = /* glsl */ `
out vec2 vUv;
void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;

/** Distance along the view axis, from the depth buffer. */
const depths = /* glsl */ `
uniform highp sampler2D uDepth; uniform vec2 uRange;
float eyeDepth(vec2 uv) {
  float d = textureLod(uDepth, uv, 0.).r;
#ifdef USE_REVERSED_DEPTH_BUFFER
  return uRange.x * uRange.y / (uRange.x + d * (uRange.y - uRange.x));
#else
  return uRange.x * uRange.y / (uRange.y - d * (uRange.y - uRange.x));
#endif
}
vec2 packed(float z) {
  float k = clamp(z / ${REACH}., 0., 1.) * 255.;
  return vec2(floor(k) / 255., fract(k));
}
float unpacked(vec2 v) { return (v.x * 255. + v.y) / 255. * ${REACH}.; }
`;

/**
 * Obscurance: rays of points on a spiral around each pixel; whatever rises
 * above its surface nearby takes some of its sky away.
 */
const cornerShader = /* glsl */ `
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform vec2 uLens, uPart, uTexel; uniform float uPixels;
${depths}
vec3 place(vec2 uv, float z) { return vec3((uv / uPart * 2. - 1.) * uLens * z, -z); }
// This picture is half as large, so its points lie on the border between texels of
// the depth, which gives the depth of a neighbour: flat ground would get stripes.
vec2 centre(vec2 uv) { return (floor(uv / uTexel) + .5) * uTexel; }
void main() {
  vec2 uv = centre(vUv * uPart);
  float z = eyeDepth(uv);
  if (z > ${REACH}.) { outColor = vec4(1., 1., 1., 1.); return; }
  vec3 P = place(uv, z);
  // The flatter neighbour on each side tells how the surface lies.
  vec2 dx = vec2(uTexel.x, 0.), dy = vec2(0., uTexel.y);
  vec3 r = place(uv + dx, eyeDepth(uv + dx)) - P, l = P - place(uv - dx, eyeDepth(uv - dx));
  vec3 t = place(uv + dy, eyeDepth(uv + dy)) - P, b = P - place(uv - dy, eyeDepth(uv - dy));
  vec3 N = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
  // Near things need the shadow at their foot, far ones the shade of the street.
  float radius = 1.1 + z * .022, r2 = radius * radius;
  float reach = clamp(radius / z * uPixels, 3., 110.);
  float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.28318;
  float sum = 0.;
  for (int i = 0; i < RAYS; i++) {
    float k = (float(i) + .5) / float(RAYS), a = float(i) * 2.39996 + turn;
    vec2 at = uv + vec2(cos(a), sin(a)) * k * reach * uTexel;
    // Beyond the rim nothing is known, so nothing there takes light away.
    if (min(at.x, at.y) < 0. || at.x > uPart.x || at.y > uPart.y) continue;
    at = centre(at);
    vec3 v = place(at, eyeDepth(at)) - P;
    float vv = dot(v, v), vn = dot(v, N) - .006 - z * .0006;
    float f = max(r2 - vv, 0.) / r2;
    sum += f * f * f * max(vn / (sqrt(vv) * radius * .5 + vv + .002), 0.) * radius;
  }
  float open = max(.06, 1. - sum * 4.4 / float(RAYS));
  open = mix(open, 1., smoothstep(${REACH}. * .55, ${REACH}., z));
  outColor = vec4(open, packed(z), 1.);
}`;

const softenShader = /* glsl */ `
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform sampler2D uImage; uniform vec2 uStep;
${depths}
void main() {
  vec4 mid = textureLod(uImage, vUv, 0.);
  float z = unpacked(mid.gb), sum = mid.r * .3, all = .3;
  for (int i = 1; i < 4; i++) for (float s = -1.; s < 2.; s += 2.) {
    vec4 t = textureLod(uImage, vUv + uStep * float(i) * s, 0.);
    float w = (.26 - .055 * float(i)) * max(0., 1. - abs(unpacked(t.gb) - z) / (.12 + z * .02));
    sum += t.r * w; all += w;
  }
  outColor = vec4(sum / all, mid.gb, 1.);
}`;

/** Thirteen samples per halving keep small lights from flickering. */
const shrinkShader = /* glsl */ `
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform sampler2D uImage; uniform vec2 uTexel, uPart; uniform float uFirst;
vec3 tap(float x, float y) {
  vec3 c = textureLod(uImage, min((vUv + vec2(x, y) * uTexel) * uPart, uPart - uTexel), 0.).rgb;
  c = min(max(c, 0.), 60.);
  // Single blinding pixels count less than calm bright areas.
  return uFirst > .5 ? c / (1. + max(c.r, max(c.g, c.b)) * .35) : c;
}
void main() {
  vec3 a = tap(-1., -1.) + tap(1., -1.) + tap(-1., 1.) + tap(1., 1.);
  vec3 b = tap(-2., -2.) + tap(2., -2.) + tap(-2., 2.) + tap(2., 2.);
  vec3 c = tap(0., -2.) + tap(-2., 0.) + tap(2., 0.) + tap(0., 2.);
  outColor = vec4(a * .125 + b * .03125 + c * .0625 + tap(0., 0.) * .125, 1.);
}`;

const growShader = /* glsl */ `
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform sampler2D uImage; uniform vec2 uTexel; uniform float uShare;
void main() {
  vec4 d = uTexel.xyxy * vec4(1., 1., -1., 0.);
  vec3 s = texture(uImage, vUv).rgb * 4.;
  s += (texture(uImage, vUv + d.xw).rgb + texture(uImage, vUv + d.zw).rgb + texture(uImage, vUv + d.wy).rgb + texture(uImage, vUv - d.wy).rgb) * 2.;
  s += texture(uImage, vUv + d.xy).rgb + texture(uImage, vUv + d.zy).rgb + texture(uImage, vUv - d.xy).rgb + texture(uImage, vUv - d.zy).rgb;
  outColor = vec4(s / 16., uShare);
}`;

const finishShader = /* glsl */ `
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform sampler2D uImage, uCorners, uGlow;
uniform vec2 uPart, uTexel, uCornerTexel; uniform float uGlowing, uSharp, uShaded, toneMappingExposure;
#define TONE_MAPPING
${depths}${grade}
vec4 seen(vec2 uv) { return textureLod(uImage, clamp(uv, uTexel * .5, uPart - uTexel * .5), 0.); }
float openness(vec2 uv) {
  float z = eyeDepth(uv);
  if (z > ${REACH}.) return 1.;
  // The corner picture is half as large: take the texels at the same distance.
  vec2 g = uv / uPart / uCornerTexel - .5, i = floor(g), f = g - i;
  float sum = 0., all = 0.;
  for (int k = 0; k < 4; k++) {
    vec2 o = vec2(k & 1, k >> 1);
    vec4 t = textureLod(uCorners, (i + o + .5) * uCornerTexel, 0.);
    vec2 b = mix(1. - f, f, o);
    float w = (b.x * b.y + .02) / (.03 + abs(unpacked(t.gb) - z) / (.05 + z * .02));
    sum += t.r * w; all += w;
  }
  return sum / all;
}
void main() {
  vec2 uv = vUv * uPart;
  vec4 c = seen(uv);
  // Even in the sun things sit in a little shade where they touch the ground.
  float shade = uShaded > .5 ? mix(1., openness(uv), max(c.a, .3)) : 1.;
  // Light bounced between close surfaces warms their corners a little.
  vec3 dim = mix(vec3(1.), vec3(shade) * mix(vec3(1.06, .99, .93), vec3(1.), shade), step(.0, shade));
  vec3 glow = texture(uGlow, vUv).rgb;
  vec3 col = grade(c.rgb * dim + glow * uGlowing);
  // Undo the softness of the average over a pixel, without rims around edges.
  vec3 n = grade(seen(uv + vec2(0., uTexel.y)).rgb * dim), s = grade(seen(uv - vec2(0., uTexel.y)).rgb * dim);
  vec3 e = grade(seen(uv + vec2(uTexel.x, 0.)).rgb * dim), w = grade(seen(uv - vec2(uTexel.x, 0.)).rgb * dim);
  vec3 low = min(col, min(min(n, s), min(e, w))), high = max(col, max(max(n, s), max(e, w)));
  vec3 crisp = col + (col * 4. - n - s - e - w) * uSharp * sqrt(clamp(min(low, 1. - high) / max(high, 1e-3), 0., 1.));
  col = clamp(crisp, low * .92, high * 1.06);
  vec2 q = vUv - .5;
  col *= 1. - dot(q, q) * .16;
  col = mix(12.92 * col, 1.055 * pow(max(col, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, col));
  // A grain finer than one colour step hides bands in the sky.
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  outColor = vec4(col + (grain - .5) / 255., 1.);
}`;

type Uniforms = Record<string, THREE.IUniform>;

export class Pipeline {
  /** Share of the full width and height that is drawn, set by the governor. */
  scale = 1;
  /** Soft corner shadows can be given up to save time. */
  corners = true;
  private target: THREE.WebGLRenderTarget;
  private corner: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget];
  private glows: THREE.WebGLRenderTarget[];
  private width = 0;
  private height = 0;
  private plane = new THREE.PlaneGeometry(2, 2);
  private quad = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(
    this.plane,
  );
  private camera = new THREE.Camera();
  private part = new THREE.Vector2(1, 1);
  private range = new THREE.Vector2();
  private passes: Record<
    "corner" | "soften" | "shrink" | "grow" | "finish",
    THREE.ShaderMaterial
  >;

  /** Whether this graphics card can draw into pictures of that kind. */
  static fits(renderer: THREE.WebGLRenderer) {
    return (
      renderer.extensions.has("EXT_color_buffer_float") ||
      renderer.extensions.has("EXT_color_buffer_half_float")
    );
  }

  constructor(
    private renderer: THREE.WebGLRenderer,
    private quality: Quality,
  ) {
    const picture = {
      type: THREE.HalfFloatType,
      depthBuffer: false,
      generateMipmaps: false,
    };
    orient(this.camera, isReversed(renderer));
    const depthTexture = new THREE.DepthTexture(
      1,
      1,
      isReversed(renderer) ? THREE.FloatType : THREE.UnsignedInt248Type,
    );
    depthTexture.format = THREE.DepthStencilFormat;
    this.target = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      samples: quality.samples,
      stencilBuffer: true,
      resolveStencilBuffer: false,
      depthTexture,
      generateMipmaps: false,
    });
    this.target.scissorTest = true;
    const corner = () =>
      new THREE.WebGLRenderTarget(1, 1, {
        depthBuffer: false,
        generateMipmaps: false,
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
      });
    this.corner = [corner(), corner()];
    this.glows = Array.from(
      { length: GLOWS },
      () => new THREE.WebGLRenderTarget(1, 1, picture),
    );
    const depth: Uniforms = {
      uDepth: { value: depthTexture },
      uRange: { value: this.range },
    };
    const pass = (
      fragmentShader: string,
      uniforms: Uniforms,
      defines: Record<string, number> = {},
    ) => {
      const material = new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: full,
        fragmentShader,
        uniforms,
        defines,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      });
      return material;
    };
    const vec = () => ({ value: new THREE.Vector2() });
    this.passes = {
      corner: pass(
        cornerShader,
        {
          ...depth,
          uLens: vec(),
          uPart: { value: this.part },
          uTexel: vec(),
          uPixels: { value: 1 },
        },
        { RAYS: Math.max(quality.occlusion, 1) },
      ),
      soften: pass(softenShader, {
        ...depth,
        uImage: { value: null },
        uStep: vec(),
      }),
      shrink: pass(shrinkShader, {
        uImage: { value: null },
        uTexel: vec(),
        uPart: vec(),
        uFirst: { value: 0 },
      }),
      grow: pass(growShader, {
        uImage: { value: null },
        uTexel: vec(),
        uShare: { value: 0.5 },
      }),
      finish: pass(finishShader, {
        ...depth,
        uImage: { value: this.target.texture },
        uCorners: { value: this.corner[0].texture },
        uGlow: { value: this.glows[0].texture },
        uPart: { value: this.part },
        uTexel: vec(),
        uCornerTexel: vec(),
        uGlowing: { value: 0.05 },
        uSharp: { value: 0.12 },
        uShaded: { value: 1 },
        toneMappingExposure: { value: 1 },
      }),
    };
    // Each larger picture keeps part of its own light below the wider glow.
    this.passes.grow.blending = THREE.CustomBlending;
    this.passes.grow.blendSrc = THREE.SrcAlphaFactor;
    this.passes.grow.blendDst = THREE.OneMinusSrcAlphaFactor;
    this.passes.grow.transparent = true;
    this.quad.frustumCulled = false;
  }

  /** Takes on a new quality; `resize` follows it. */
  adapt(quality: Quality) {
    const { passes } = this;
    this.quality = quality;
    const rays = Math.max(quality.occlusion, 1);
    if (passes.corner.defines.RAYS !== rays) {
      passes.corner.defines.RAYS = rays;
      passes.corner.needsUpdate = true;
    }
  }

  /** Materials compiled while this is bound fit the picture. */
  get picture() {
    return this.target;
  }

  resize(width: number, height: number, samples: number) {
    if (this.target.samples !== samples) {
      this.target.samples = samples;
      this.target.dispose();
    }
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.target.setSize(width, height);
    const [w, h] = [Math.ceil(width / 2), Math.ceil(height / 2)];
    for (const t of this.corner) t.setSize(w, h);
    this.glows.forEach((t, k) => {
      t.setSize(Math.max(w >> k, 1), Math.max(h >> k, 1));
    });
    this.passes.finish.uniforms.uCornerTexel.value.set(1 / w, 1 / h);
  }

  private run(
    material: THREE.ShaderMaterial,
    target: THREE.WebGLRenderTarget | null,
  ) {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quad, this.camera);
  }

  /** `night` runs from 0 to 1: lights glow more against a dark sky. */
  render(scene: THREE.Scene, eye: THREE.PerspectiveCamera, night: number) {
    const { renderer, target, width, height, part, passes } = this;
    const w = Math.max(Math.round(width * this.scale), 2);
    const h = Math.max(Math.round(height * this.scale), 2);
    part.set(w / width, h / height);
    target.viewport.set(0, 0, w, h);
    target.scissor.set(0, 0, w, h);
    renderer.setRenderTarget(target);
    renderer.render(scene, eye);

    const auto = renderer.autoClear;
    const shadows = renderer.shadowMap.autoUpdate;
    renderer.autoClear = false;
    renderer.shadowMap.autoUpdate = false;
    this.range.set(eye.near, eye.far);
    const texel = passes.finish.uniforms.uTexel.value.set(
      1 / width,
      1 / height,
    );
    const shaded = this.corners && this.quality.occlusion > 0;
    if (shaded) {
      const { uniforms } = passes.corner;
      const tan = Math.tan(THREE.MathUtils.degToRad(eye.fov / 2));
      uniforms.uLens.value.set(tan * eye.aspect, tan);
      uniforms.uTexel.value.copy(texel);
      uniforms.uPixels.value = h / (2 * tan);
      this.run(passes.corner, this.corner[0]);
      const [a, b] = this.corner;
      for (const [from, to, x, y] of [
        [a, b, 1 / a.width, 0],
        [b, a, 0, 1 / a.height],
      ] as const) {
        passes.soften.uniforms.uImage.value = from.texture;
        passes.soften.uniforms.uStep.value.set(x, y);
        this.run(passes.soften, to);
      }
    }
    // Down through ever smaller pictures, and back up again.
    for (let k = 0; k < GLOWS; k++) {
      const { uniforms } = passes.shrink;
      uniforms.uImage.value = k ? this.glows[k - 1].texture : target.texture;
      uniforms.uFirst.value = k ? 0 : 1;
      if (k) uniforms.uPart.value.set(1, 1);
      else uniforms.uPart.value.copy(part);
      uniforms.uTexel.value.set(
        1 / (k ? this.glows[k - 1].width : w),
        1 / (k ? this.glows[k - 1].height : h),
      );
      this.run(passes.shrink, this.glows[k]);
    }
    for (let k = GLOWS - 1; k > 0; k--) {
      const { uniforms } = passes.grow;
      const from = this.glows[k];
      uniforms.uImage.value = from.texture;
      uniforms.uTexel.value.set(1 / from.width, 1 / from.height);
      uniforms.uShare.value = 0.62;
      this.run(passes.grow, this.glows[k - 1]);
    }
    const { uniforms } = passes.finish;
    uniforms.uShaded.value = shaded ? 1 : 0;
    uniforms.uGlowing.value = 0.035 + night * 0.11;
    uniforms.uSharp.value = 0.1 + (1 - this.scale) * 0.3;
    uniforms.toneMappingExposure.value = renderer.toneMappingExposure;
    this.run(passes.finish, null);
    renderer.autoClear = auto;
    renderer.shadowMap.autoUpdate = shadows;
  }

  dispose() {
    this.target.depthTexture?.dispose();
    for (const t of [this.target, ...this.corner, ...this.glows]) t.dispose();
    for (const m of Object.values(this.passes)) m.dispose();
    this.plane.dispose();
  }
}
