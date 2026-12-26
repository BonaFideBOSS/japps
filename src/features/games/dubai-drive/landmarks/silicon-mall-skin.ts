// The two skins of Silicon Central: cream expanded metal in large panels, open
// to the sky above the walls behind it, and the triangulated glass of the
// canopies. After dark floodlights colour the metal violet, blue and red.
import * as THREE from "three";
import { mirror } from "../facade";
import { patch } from "../shaders";

const varyings =
  "varying vec4 vSkin; varying vec3 vAtW; varying vec3 vNormalW;";
const vertexHead = `attribute vec4 aSkin; ${varyings}`;
const vertexMain =
  "vSkin = aSkin; vNormalW = mat3(modelMatrix) * objectNormal; vAtW = (modelMatrix * vec4(transformed, 1.)).xyz;";

// aSkin: metres along, metres up the slope, metres above the top of the wall
// behind the mesh, and how red the floodlight is.
const mesh = (open: boolean) => /* glsl */ `
float step_ = floor(vSkin.x / 5.4);
float above = vSkin.z - (hash12(vec2(step_, 4.)) - .5) * 1.5;
if (${open ? "above < 0." : "above >= 0."}) discard;
vec2 size = vec2(1.8, 3.3), q = vSkin.xy / size, aa = fwidth(vSkin.xy);
vec3 V = normalize(vAtW - cameraPosition), N = normalize(vNormalW) * (gl_FrontFacing ? 1. : -1.);
float slant = max(abs(dot(V, N)), .06);
vec2 cell = floor(q);
float seam = max(stripe(q.x + .012, .024, aa.x / size.x), stripe(q.y + .008, .016, aa.y / size.y));
// Diamonds 10 cm wide and 4 cm high.
vec2 w = vSkin.xy / vec2(.1, .08), f = abs(fract(vec2(w.x + w.y, w.x - w.y) * .5 + vec2(0., .5)) - .5);
float px = max(aa.x / .1, aa.y / .08), near = 1. - smoothstep(.25, .8, px);
float strand = mix(.6, 1. - smoothstep(.2, .28, .5 - max(f.x, f.y)), near);
vec4 g = noise4(vSkin.xy * vec2(.09, .16));
vec3 tone = pow(vec3(.86, .825, .755), vec3(2.2)) * (.93 + .1 * g.r + .06 * (hash12(cell + 3.) - .5));
// Rain streaks below the seams.
tone *= 1. - .1 * smoothstep(.55, .9, noise4(vSkin.xy * vec2(.9, .05)).g);
float h = clamp(vSkin.y / 24., 0., 1.);
float red_ = smoothstep(.35, 1., vSkin.w);
vec3 low = mix(vec3(.56, .1, .8), vec3(.95, .035, .08), red_), high = mix(vec3(.045, .05, .7), vec3(.16, .045, .6), red_);
vec3 wash = mix(low, high, smoothstep(.12, .72, h + (g.g - .5) * .25)) * (.8 + .35 * smoothstep(.5, .0, h) + .3 * (g.b - .5));
${
  open
    ? `// The strands lean like slats: dense from above, open from the street.
float a = 1. - pow(1. - mix(.52, strand, near), clamp(.8 / slant, .8, 4.));
a = mix(a, .97, smoothstep(.05, -.4, V.y));
a = max(a, .85 * seam);
diffuseColor = vec4(tone * mix(.88, 1., near) * (1. - .42 * seam), a);
gGlow += wash * uNight * .55;`
    : `float shade_ = mix(.86, mix(.42, 1.04, strand), near);
diffuseColor.rgb = tone * shade_ * (1. - .42 * seam);
gGlow += wash * uNight * .62 * shade_ * (1. - .3 * seam);`
}
gRough = .6; gMetal = .1;`;

// aSkin: two directions of the lattice in metres, how far the glass closes
// up, and the light of the lamps below.
const glass = /* glsl */ `
vec2 q = vSkin.xy / 2.2, aa = fwidth(q);
float w = mix(.075, .05, step(0., vNormalW.y * (gl_FrontFacing ? 1. : -1.)));
float bars = max(max(stripe(q.x + w * .5, w, aa.x), stripe(q.y + w * .5, w, aa.y)), stripe(q.x + q.y + w * .5, w, fwidth(q.x + q.y)));
vec3 V = normalize(vAtW - cameraPosition), N = normalize(vNormalW) * (gl_FrontFacing ? 1. : -1.);
float fr = .09 + .91 * pow(1. + clamp(dot(V, N), -1., 0.), 5.);
float up = step(0., N.y);
vec2 tri = floor(q) + step(1., fract(q.x) + fract(q.y)) * 31.;
float h1 = hash12(tri + 5.);
vec3 pane = mix(vec3(.1, .27, .25), vec3(.17, .36, .43), up) * (.8 + .4 * h1);
diffuseColor = vec4(mix(pane, mix(vec3(.68, .66, .6), vec3(.42, .47, .48), up), bars), mix(mix(.62, .74, up) + .24 * vSkin.z, 1., bars));
gGlow += (1. - bars) * fr * cityMirror(reflect(V, normalize(N + .02 * vec3(h1 - .5, 0., .5 - h1))), vAtW) * 1.2;
gGlow += mix(vec3(.05, .042, .03), vec3(.8, .62, .42), bars) * uNight * vSkin.w * mix(1.1, .25, up);
gRough = mix(.15, .5, bars);`;

const made = new Map<string, THREE.MeshStandardMaterial>();
function material(kind: "wall" | "open" | "glass") {
  let m = made.get(kind);
  if (!m) {
    const clear = kind !== "wall";
    m = patch(
      new THREE.MeshStandardMaterial({
        side: THREE.DoubleSide,
        transparent: clear,
        // Glass behind the mesh must not show through it from above.
        depthWrite: kind !== "glass",
      }),
      `dubai-silicon-${kind}`,
      {
        vertexHead,
        vertexMain,
        fragmentHead: `${varyings}${mirror}`,
        color: kind === "glass" ? glass : mesh(clear),
      },
    );
    made.set(kind, m);
  }
  return m;
}

export type Quad = [number, number, number, number];
export type Knot = { at: [number, number, number]; skin: Quad };

/** Sheets of one of the skins, gathered into as few meshes as possible. */
export class Skin {
  private position: number[] = [];
  private skin: number[] = [];
  private solid: number[] = [];
  private clear: number[] = [];

  /** `rows` of knots, each as long as the others. */
  sheet(rows: Knot[][], glazed = false) {
    const base = this.position.length / 3;
    const n = rows[0].length;
    for (const row of rows)
      for (const { at, skin } of row) {
        this.position.push(...at);
        this.skin.push(...skin);
      }
    for (let j = 1; j < rows.length; j++)
      for (let i = 1; i < n; i++) {
        const k = base + j * n + i;
        const quad = [k - n - 1, k - n, k, k - n - 1, k, k - 1];
        const above = [k, k - 1, k - n, k - n - 1].map(
          (v) => this.skin[v * 4 + 2],
        );
        // Near the top of the wall behind, both kinds are drawn and cut.
        if (glazed || Math.max(...above) > -0.8) this.clear.push(...quad);
        if (!glazed && Math.min(...above) < 0.8) this.solid.push(...quad);
      }
  }

  build(glazed = false) {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.position, 3),
    );
    g.setAttribute("aSkin", new THREE.Float32BufferAttribute(this.skin, 4));
    g.setIndex([...this.solid, ...this.clear]);
    g.computeVertexNormals();
    const part = (index: number[], kind: "wall" | "open" | "glass") => {
      const own = new THREE.BufferGeometry();
      for (const [name, a] of Object.entries(g.attributes))
        own.setAttribute(name, a);
      own.setIndex(index);
      const out = new THREE.Mesh(own, material(kind));
      if (kind !== "wall") {
        out.renderOrder = kind === "glass" ? 2 : 1;
        // Mesh against the sky throws only the shadow of its frame.
        out.userData.ghost = kind === "open";
      }
      return out;
    };
    return glazed
      ? [part(this.clear, "glass")]
      : [part(this.solid, "wall"), part(this.clear, "open")];
  }
}
