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

/** Foamy water thrown up some 14 m, falling back in the wind. */
function jets([ox, oz]: Point) {
  const card = new THREE.PlaneGeometry(1, 1, 1, 8).translate(0, 0.5, 0);
  const g = new THREE.InstancedBufferGeometry();
  g.setIndex(card.getIndex());
  for (const name of ["position", "normal", "uv"])
    g.setAttribute(name, card.getAttribute(name));
  g.setAttribute(
    "aSpout",
    new THREE.InstancedBufferAttribute(
      new Float32Array(
        JETS.flatMap(([x, z], i) => [x - ox, z - oz, 14 - i * 1.5, i * 0.37]),
      ),
      4,
    ),
  );
  g.instanceCount = JETS.length;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 6, 0), 180);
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
      vertexMain: /* glsl */ `
vec3 right = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0]));
float up = position.y, tall = aSpout.z * (1. + .05 * sin(uTime * 1.3 + aSpout.w * 9.));
transformed = vec3(aSpout.x, ${WATER.toFixed(2)}, aSpout.y) + right * (position.x * (1.3 + 4.2 * sin(3.1416 * pow(up, .8)) * (1. - .45 * up)) + up * up * .9 * sin(uTime * .5 + aSpout.w * 7.)) + vec3(0., up * tall, 0.);
vSpout = vec4(uv, tall, aSpout.w);`,
      vertexNormal: "objectNormal = vec3(0., 1., 0.);",
      fragmentHead: "varying vec4 vSpout;",
      color: /* glsl */ `
vec2 j = vSpout.xy;
float side_ = abs(j.x - .5) * 2.;
float rise_ = noise4(vec2(j.x * 7. + vSpout.w * 70., j.y * vSpout.z * .5 - uTime * 3.6)).r;
float fall_ = noise4(vec2(j.x * 11. + vSpout.w * 31., j.y * vSpout.z * .35 + uTime * 1.7)).g;
float core = smoothstep(.55, .05, side_ * (1.9 - j.y));
float veil = smoothstep(1., .25, side_ + (fall_ - .5) * .7) * smoothstep(.04, .3, j.y) * .55;
diffuseColor.rgb = vec3(.88, .92, .95);
diffuseColor.a = clamp(core * (.55 + rise_ * .5) + veil * (.35 + fall_), 0., .93) * smoothstep(1., .8, j.y + (rise_ - .5) * .3);
gGlow = vec3(1., .9, .74) * uNight * (.5 * core + .25) * (1.1 - j.y);`,
    },
  );
  const mesh = new THREE.Mesh(g, material);
  mesh.userData.ghost = true;
  return fading(mesh, 1600);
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
