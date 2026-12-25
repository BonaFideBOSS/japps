// Two well-known photo spots of Downtown, shaped by eye from street level.
import * as THREE from "three";
import { mirror } from "../facade";
import { patch } from "../shaders";
import { surface } from "./kit";
import { type Finish, METAL, STONE } from "./skin";
import { rect, Solid } from "./solid";

const BRONZE: Finish = { kind: METAL, a: "#57493c" };
const DARK: Finish = { kind: METAL, a: "#33302d" };

/**
 * Mirror steel that shows the square round it: striped paving, the turquoise
 * lake, the golden fronts of the mall with their windows, and the sky. Worked
 * out along the ray, because the live view of the city is too coarse close by.
 */
function heartMirror() {
  const material = new THREE.MeshStandardMaterial({
    color: "#000000",
    metalness: 0,
    roughness: 1,
    side: THREE.DoubleSide,
  });
  return patch(material, "love-heart", {
    vertexHead: "varying vec3 vPlace, vFace;",
    vertexMain:
      "vPlace = (modelMatrix * vec4(transformed, 1.)).xyz; vFace = mat3(modelMatrix) * objectNormal;",
    fragmentHead: /* glsl */ `
varying vec3 vPlace, vFace;
${mirror}
// Sandstone front u metres along and y high: frames, windows, terraces.
vec3 goldFront(float u, float y) {
  vec3 stone_ = vec3(.72, .42, .14) * (uDay * (.75 + .5 * gSunny) + .02);
  vec2 q = vec2(fract(u / 8.25), y);
  float open_ = step(.14, q.x) * step(q.x, .86) * (step(1., y) * step(y, 13.) + step(21., y) * step(y, 29.));
  float frame_ = step(.08, q.x) * step(q.x, .92) * step(y, 14.) - open_ * step(y, 13.);
  stone_ = mix(stone_, vec3(.42, .46, .47) * uDay, max(frame_, 0.) * .8);
  stone_ = mix(stone_, vec3(.045, .055, .06) * uDay + vec3(1., .72, .4) * uNight * .55, open_);
  stone_ = mix(stone_, vec3(.5, .56, .55) * uDay, step(abs(y - 15.6), .7) + step(abs(y - 21.2), .7));
  // Golden light on both sides of every opening.
  return stone_ + vec3(1.2, .62, .1) * uNight * (.16 + 1.5 * exp(-abs(abs(q.x - .5) - .41) * 28.) * step(y, 29.));
}
vec3 square(vec3 R, vec3 P) {
  vec3 seen = mix(cityMirror(R, P), skyColor(R), smoothstep(.04, .16, R.y));
  float best = 1e6;
  // The two fronts of the mall and the round halls between and beside them.
  vec2 a = vec2(369., 149.), t = normalize(vec2(81., 51.)), n = vec2(-t.y, t.x);
  float along = dot(R.xz, n);
  if (along < -1e-3) {
    float k = dot(a - P.xz, n) / along; vec2 h = P.xz + R.xz * k; float u = dot(h - a, t), y = P.y + R.y * k;
    if (k > 0. && u > -2. && u < 84. && y < 32.) { seen = goldFront(u, y); best = k; }
  }
  for (int i = 0; i < 2; i++) {
    vec3 c = i == 0 ? vec3(487.2, 207.8, 38.) : vec3(339.2, 125.2, 34.);
    vec2 o = P.xz - c.xy; float A = dot(R.xz, R.xz), B = dot(o, R.xz), C = dot(o, o) - c.z * c.z, D = B * B - A * C;
    if (D > 0. && B < 0.) {
      float k = (-B - sqrt(D)) / A, y = P.y + R.y * k;
      if (k < best && y < 32.) {
        vec2 h = P.xz + R.xz * k - c.xy; float w = atan(h.y, h.x) * c.z;
        vec3 wall_ = vec3(.7, .41, .14) * (uDay * (.75 + .5 * gSunny) + uNight * .25);
        float glass_ = i == 0 ? step(7., y) * step(y, 25.) * step(-1., h.y / c.z) * step(h.x, -4.) : step(y, 20.);
        vec3 room = i == 0 ? mix(vec3(.05, .06, .065) * uDay + vec3(1., .75, .45) * uNight * .4, vec3(.6, .64, .65) * (uDay + uNight * .5), step(.82, fract(y / 6.3))) : vec3(.3, .29, .14) * uDay + vec3(1., .92, .7) * uNight * .5;
        seen = mix(wall_, room, glass_); best = k;
      }
    }
  }
  if (R.y < -1e-3) {
    float k = (P.y - ${GROUND.toFixed(1)}) / -R.y; vec2 h = P.xz + R.xz * k;
    if (k < best) {
      // Bands of pale stone run round the shore; beyond them lies the lake.
      float shore = length(h - vec2(368., 207.)) - 30.6 + 3. * smoothstep(20., 60., h.y - 190.);
      float band = step(fract((shore + .4) / 4.5), .26);
      vec3 floor_ = mix(vec3(.24, .125, .1), vec3(.5, .48, .41), band) * (uDay * (.5 + .75 * gSunny) + uNight * .22);
      floor_ *= .35 + .65 * smoothstep(.4, 3.4, length(h - vec2(406., 209.)));
      if (shore < 0.) floor_ = vec3(.03, .42, .43) * uDay + vec3(.01, .06, .09) * uNight;
      seen = mix(floor_, seen, smoothstep(120., 400., k));
    }
  }
  return seen;
}`,
    color: /* glsl */ `
vec3 V_ = normalize(vPlace - cameraPosition), N_ = normalize(vFace) * (gl_FrontFacing ? 1. : -1.);
vec3 R_ = reflect(V_, N_);
// The dish sees its own rim: light bounces once more in there.
gGlow = square(R_, vPlace) * mix(vec3(.86, .88, .9), vec3(1.), pow(1. + clamp(dot(V_, N_), -1., 0.), 3.));
gGlow += uSunColor * pow(max(dot(R_, uSun), 0.), 900.) * 14. * gSunny * uDay;
diffuseColor.rgb = vec3(0.);`,
  });
}
/** Height of the paving round the heart. */
const GROUND = 2.4;

/**
 * Heart of mirror steel, 4.6 m high, blown up like a balloon. It stands on its
 * tip; a dish of the same shape lies in its front, the back bulges closed.
 */
export function loveHeart(_skin?: THREE.Material) {
  const [wide, high] = [2.3, 2.45];
  /** Outline from the notch round, seen from the front. */
  const outline = (t: number): [number, number] => {
    const a = t * Math.PI * 2;
    const y =
      13 * Math.cos(a) -
      5 * Math.cos(2 * a) -
      2 * Math.cos(3 * a) -
      Math.cos(4 * a);
    return [Math.sin(a) ** 3 * wide, ((y + 2.6) / 14.6) * high];
  };
  // How far out of the middle and how far to the front the skin lies, from the
  // floor of the dish over its soft lip and the edge to the middle of the back.
  const profile = new THREE.CatmullRomCurve3(
    [
      [0, 0.42],
      [0.2, 0.46],
      [0.36, 0.68],
      [0.46, 1.02],
      [0.56, 1.2],
      [0.7, 1.16],
      [0.86, 0.86],
      [0.97, 0.4],
      [1, 0],
      [0.97, -0.4],
      [0.86, -0.82],
      [0.68, -1.08],
      [0.4, -1.2],
      [0, -1.24],
    ].map(([r, z]) => new THREE.Vector3(r, z, 0)),
  );
  const skin = surface(96, 44, (u, v) => {
    const p = profile.getPoint(v);
    const [x, y] = outline(u);
    return new THREE.Vector3(
      x * p.x,
      // The heart rests on its tip, which the round edge blunts a little.
      high * 1 - 0.02 + y * p.x,
      p.y,
    );
  });
  const group = new THREE.Group();
  group.add(new THREE.Mesh(skin, heartMirror()));
  // Turned to the square, its back to the Burj Khalifa.
  group.rotation.y = 1.09;
  return group;
}

/** "Wings of Mexico": bronze wings before a tall frame, steps between them. */
export function wingsOfMexico(skin: THREE.Material) {
  const solid = new Solid();
  solid.finish({ kind: STONE, a: "#a9acad", w: 1.1, h: 1.1 });
  solid.prism(rect(3.6, 3), -0.2, 0.22);
  const steps: Finish = { kind: STONE, a: "#dcdcd8" };
  for (const [k, h] of [0.36, 0.72, 1.08].entries()) {
    const z = 1.2 - k * 0.34;
    solid.finish(steps).box(1.3, h, 0.34, 0, 0.22, z);
    solid.finish(DARK).box(1.34, 0.05, 0.36, 0, 0.22 + h, z);
  }
  solid.finish(steps).box(1.3, 1.08, 0.6, 0, 0.22, 0.05);
  solid.finish(DARK).box(1.34, 0.05, 0.62, 0, 1.3, 0.05);
  // Frame of square tube.
  const [w, top] = [2.6, 5.3];
  for (const s of [-1, 1]) solid.box(0.16, top, 0.16, (s * w) / 2, 0.2, -0.5);
  solid.box(w + 0.16, 0.16, 0.16, 0, 0.2 + top - 0.16, -0.5);
  for (const s of [-1, 1]) {
    // Three rows of feathers fan out from the shoulder; tips turn upwards.
    for (const [row, [count, long, wide]] of [
      [13, 2.75, 0.34],
      [10, 1.75, 0.32],
      [8, 1, 0.3],
    ].entries())
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        // From the leading edge, high and long, down to the short lower ones.
        const a = 1.02 - t * 2.05;
        const l = long * (1 - 0.52 * t ** 1.3);
        const root = [0.3 + 0.62 * (1 - t), 2.35 + 0.7 * (1 - t)];
        const z = -0.3 + row * 0.06 + i * 0.006;
        const dir = [Math.cos(a), Math.sin(a)];
        const at = (along: number, side: number, lift = 0) =>
          new THREE.Vector3(
            s * (root[0] + dir[0] * along - dir[1] * side),
            root[1] + dir[1] * along + dir[0] * side + 0.1 * (along / l) ** 2,
            z + 0.28 * (along / long) ** 2 + lift,
          );
        const half = (wide * (1 - 0.35 * t)) / 2;
        const shape = [
          at(0, -half * 0.5),
          at(l * 0.55, -half),
          at(l * 0.92, -half * 0.7),
          at(l, 0),
          at(l * 0.93, half * 0.75),
          at(l * 0.55, half),
          at(0, half * 0.5),
        ];
        solid.finish(BRONZE).polygon(s > 0 ? shape : shape.reverse());
        solid.beam(at(0, 0, 0.012), at(l * 0.95, 0, 0.012), 0.016, 3);
      }
    // Leading edge and the bar that ties the wing to the frame.
    solid.tube(
      [
        [0.2, 2.05],
        [0.5, 2.6],
        [0.95, 3.2],
        [1.6, 4],
        [2.35, 5.15],
      ].map(([x, y]) => new THREE.Vector3(s * x, y, -0.2 + x * 0.08)),
      (t) => 0.1 - 0.07 * t,
      6,
    );
    solid.beam(
      new THREE.Vector3(s * 1.3, 2.9, -0.5),
      new THREE.Vector3(s * 0.7, 2.7, -0.24),
      0.05,
    );
  }
  const group = new THREE.Group();
  group.add(solid.build(skin));
  // Seen from the south with the tower behind.
  group.rotation.y = 0.17;
  return group;
}
