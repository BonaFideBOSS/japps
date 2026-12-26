// The basin in front of the Mall of the Emirates: a pond some 30,000 m² large
// between banks of grey concrete, with a railing, lit jets and a path round it.
// Heights are metres above the sea, the origin is the middle of the mall.
import * as THREE from "three";
import { fading } from "../layers";
import { patch } from "../shaders";
import { leaf, Model, metal, paint, paved, type Vec } from "./coat";
import { FOOT, LAWN, PATH, RIM } from "./emirates-around-data";
import type { Point } from "./kit";
import { basin } from "./marina-walk-water";

const WATER = -1.4;
/** The three jets, as they stand in a row along the pond. */
const JETS: Point[] = [
  [352, -281],
  [205, -311],
  [88, -293],
];

const at = <T>(list: T[], i: number) => list[(i + list.length) % list.length];

/** Water level with the ground cut open above it, see marina-walk-water.ts. */
function pond([ox, oz]: Point) {
  // The map paints a beach beside all water, so the walk is laid here as well.
  const ring = LAWN.map(([x, , z]): Point => [x - ox, z - oz]);
  const group = basin(ring, ring, 0);
  group.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const p = o.geometry.getAttribute("position");
    // The opening follows the ground, which is higher near the metro.
    const opening = o.renderOrder < 0;
    for (let i = 0; i < p.count; i++)
      p.setY(i, opening ? LAWN[i][1] - 0.02 : WATER);
    o.geometry.boundingSphere = null;
  });
  return group;
}

/** A shape of which each jet is a copy: foot in x and z, height, and a number. */
function copied(shape: THREE.BufferGeometry, [ox, oz]: Point) {
  const g = new THREE.InstancedBufferGeometry();
  g.setIndex(shape.getIndex());
  for (const name of ["position", "normal", "uv"])
    g.setAttribute(name, shape.getAttribute(name));
  const spots = JETS.flatMap(([x, z], i) => [
    ...[x - ox, z - oz, 13 - i * 1.4, i * 0.37 + 0.1],
  ]);
  g.setAttribute(
    "aSpout",
    new THREE.InstancedBufferAttribute(new Float32Array(spots), 4),
  );
  g.instanceCount = JETS.length;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 6, 0), 180);
  return g;
}

/**
 * A thin jet thrown up some 13 m. At the top it opens like a feather, and what
 * falls back drifts off with the wind and tears into drops.
 */
function jets(origin: Point) {
  const material = patch(
    new THREE.MeshStandardMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      roughness: 1,
    }),
    "emirates-jets",
    {
      vertexHead:
        "uniform float uTime; attribute vec4 aSpout; varying vec4 vSpout;",
      // The card is 8 m wide and turns to the viewer; the shape is drawn on it.
      vertexMain: /* glsl */ `
vec3 right = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0]));
float tall = aSpout.z * (1. + .035 * sin(uTime * 1.7 + aSpout.w * 9.) + .02 * sin(uTime * 4.1 + aSpout.w * 23.));
transformed = vec3(aSpout.x, ${WATER.toFixed(2)}, aSpout.y) + right * (position.x * 8.) + vec3(0., position.y * tall * 1.06, 0.);
vSpout = vec4(position.x * 8., position.y * 1.06, tall, aSpout.w);`,
      vertexNormal: "objectNormal = vec3(0., 1., 0.);",
      fragmentHead: "varying vec4 vSpout;",
      color: /* glsl */ `
float x = vSpout.x, up = vSpout.y, tall_ = vSpout.z, own = vSpout.w * 57.;
// Gusts bend the falling part, hardly the jet itself.
float gust = .55 + .45 * sin(uTime * .37 + own), soft = fwidth(x) * .7 + .015;
// Thin threads that shoot up, and drops that come down faster and faster.
float rise_ = noise4(vec2(x * 3.1 + own, up * tall_ * .33 - uTime * 2.6)).r * .6 + noise4(vec2(x * 9.7 + own, up * tall_ * .8 - uTime * 4.3)).g * .4;
float reach_ = 1. - up, bend = gust * (.25 + 1.9 * reach_) * step(up, 1.);
float drops = noise4(vec2(x * 4.3 + own * 2., up * tall_ * .42 + uTime * (1.4 + 1.1 * reach_))).b * .55 + noise4(vec2(x * 13. - own, up * tall_ * 1.7 + uTime * (3. + 2. * reach_))).a * .45;
float wr = .07 + .3 * up * up + soft, core = exp(-pow(x / wr, 2.) * 1.3) * smoothstep(1.02, .93, up + (rise_ - .5) * .2);
// The feather: widest a little below the top, gone where it meets the water.
float wf = (.34 + 1.25 * pow(max(1. - up, 0.), .55)) * smoothstep(1.04, .86, up), off = (x - bend * .55) / max(wf, .05);
float veil = exp(-off * off * 1.5) * smoothstep(1.03, .9, up) * smoothstep(-.02, .12, up);
veil *= smoothstep(.3 + .34 * abs(off), .62 + .2 * abs(off), drops + .16 * up);
float mist = exp(-off * off * .7) * smoothstep(1., .5, up) * .1;
diffuseColor.rgb = vec3(.9, .94, .97) * (.86 + .28 * rise_);
diffuseColor.a = clamp(core * (.6 + .5 * rise_) + veil * .62 + mist, 0., .95) * smoothstep(4., 3.4, abs(x));
gGlow = vec3(1., .72, .4) * uNight * (.55 * core + .4 * veil + .2 * mist) * (1.15 - .8 * up);`,
    },
  );
  const card = new THREE.PlaneGeometry(1, 1, 2, 6).translate(0, 0.5, 0);
  const water = new THREE.Mesh(copied(card, origin), material);
  // Where it comes down the water is white and rings run outwards.
  const foam = patch(
    new THREE.MeshStandardMaterial({
      transparent: true,
      depthWrite: false,
      roughness: 1,
    }),
    "emirates-foam",
    {
      vertexHead: "attribute vec4 aSpout; varying vec3 vSpot;",
      vertexMain: /* glsl */ `
transformed = vec3(aSpout.x + position.x * 5.5, ${(WATER + 0.03).toFixed(2)}, aSpout.y + position.z * 5.5);
vSpot = vec3(position.xz * 5.5, aSpout.w);`,
      vertexNormal: "objectNormal = vec3(0., 1., 0.);",
      fragmentHead: "varying vec3 vSpot;",
      color: /* glsl */ `
float r = length(vSpot.xy), torn_ = noise4(vSpot.xy * 1.7 + vec2(uTime * .9, -uTime * .7) + vSpot.z * 40.).r * .55 + noise4(vSpot.xy * 5.1 - uTime * 1.6).g * .45;
float ring_ = .5 + .5 * sin(r * 5.2 - uTime * 5.5 + torn_ * 2.);
diffuseColor.rgb = vec3(.84, .89, .91);
diffuseColor.a = smoothstep(.42, .78, torn_ + .55 * exp(-r * r * .35)) * smoothstep(5.2, 1., r) * .8 + ring_ * .07 * smoothstep(5.4, 3., r) * smoothstep(.8, 2., r);
gGlow = vec3(1., .72, .4) * uNight * .22 * diffuseColor.a;`,
    },
  );
  const disc = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);
  const pool = new THREE.Mesh(copied(disc, origin), foam);
  const group = new THREE.Group();
  for (const [mesh, reach] of [
    [water, 1800],
    [pool, 500],
  ] as const) {
    mesh.userData.ghost = true;
    group.add(fading(mesh, reach));
  }
  return group;
}

const CONCRETE = paved("#8c877b", 6, 3);
const WET = paint("#5d5b50");
const PAVING = paved("#a39a8a", 0.6, 0.4, 0.15);
const RAIL = metal("#8d9293");

/** Promenade and lawn between the railing and the ground of the map. */
function walk(m: Model) {
  const n = RIM.length;
  const strip =
    (inner: Vec[], outer: Vec[], drop: number) =>
    (u: number, v: number): Vec => {
      const [x, y, z] = at(v ? outer : inner, Math.round(u * n));
      return [x, y - drop, z];
    };
  m.sheet(n, 1, strip(RIM, PATH, 0.03), PAVING);
  // Below the footbridge the paving runs on to the street.
  const paving = LAWN.map(([x, , z]) => x < 66 && z > -274);
  for (const paved_ of [true, false]) {
    for (let i = 0; i < n; ) {
      let j = i;
      while (j < n && paving[j] === paved_) j++;
      const from = i;
      if (j > i)
        m.sheet(
          j - i,
          1,
          (u, v): Vec => at(v ? LAWN : PATH, from + Math.round(u * (j - from))),
          paved_ ? PAVING : leaf("#5f7440"),
        );
      i = j + 1;
    }
  }
}

/** Banks that fall from the path to the water, and the kerb on top of them. */
function banks(m: Model) {
  const n = RIM.length;
  const down = (i: number, t: number): Vec => {
    const [x, y, z] = at(RIM, i);
    const [u, w] = at(FOOT, i);
    return [x + (u - x) * t, y + (WATER - y) * t, z + (w - z) * t];
  };
  const strip = (t0: number, t1: number) => (u: number, v: number) =>
    down(Math.round(u * n), t0 + (t1 - t0) * v);
  m.sheet(n, 1, strip(0.89, 0), CONCRETE);
  m.sheet(n, 1, strip(1.12, 0.89), WET);
  m.run(
    Array.from({ length: n + 1 }, (_, i): Vec => at(RIM, i)),
    [
      [-0.35, -0.4],
      [0.3, -0.2],
      [0.3, 0.12],
      [-0.35, 0.12],
      [-0.35, -0.4],
    ],
    paint("#a5a094"),
    [at(RIM, -1), at(RIM, 1)],
  );
}

/** Steel panels three metres long with rails that rise and fall in waves. */
function railing(m: Model) {
  const n = RIM.length;
  const reach = [0];
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(RIM, i), at(RIM, i + 1)];
    reach.push(reach[i] + Math.hypot(b[0] - a[0], b[2] - a[2]));
  }
  const long = reach[n];
  let k = 0;
  const spot = (s: number): Vec => {
    if (s < reach[k]) k = 0;
    while (k < n - 1 && s > reach[k + 1]) k++;
    const t = (s - reach[k]) / (reach[k + 1] - reach[k]);
    const [a, b] = [at(RIM, k), at(RIM, k + 1)];
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t + 0.12,
      a[2] + (b[2] - a[2]) * t,
    ];
  };
  const posts = Math.round(long / 3);
  m.fine = true;
  for (let i = 0; i < posts; i++)
    m.blade(spot((i / posts) * long), 0.07, 1.12, 0, RAIL);
  const rail = (y: number, thick: number, step: number, wave: number) => {
    const cols = Math.round(long / step);
    m.sheet(
      cols,
      1,
      (u, v) => {
        const s = Math.min(u * long, long - 0.001);
        const [x, h, z] = spot(s);
        const lift = wave * Math.sin((s / long) * posts * Math.PI * 2);
        return [x, h + y + lift + (0.5 - v) * thick, z];
      },
      RAIL,
    );
  };
  rail(1.08, 0.07, 8, 0);
  rail(0.14, 0.05, 8, 0);
  for (const y of [0.38, 0.62, 0.86]) rail(y, 0.035, 0.75, 0.05);
  m.fine = false;
}

/** Everything of the pond, built round `origin` in metres of the mall. */
export function emiratesBasin(origin: Point) {
  const m = new Model(170);
  m.at(-origin[0], 0, -origin[1], 0, () => {
    walk(m);
    banks(m);
    railing(m);
  });
  const group = m.build();
  group.add(pond(origin), jets(origin));
  return group;
}
