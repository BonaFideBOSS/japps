// Small procedural models: street furniture, trees and the handful of
// landmarks whose shape cannot be described by extruding a footprint.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { loft, type Ring } from "./geometry";
import { patch } from "./shaders";

type Part = [THREE.BufferGeometry, string];

function merge(parts: Part[]) {
  const list = parts.map(([geometry, hex]) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    for (const name of Object.keys(g.attributes))
      if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    const color = new THREE.Color(hex);
    const count = g.getAttribute("position").count;
    const data = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) color.toArray(data, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(data, 3));
    return g;
  });
  const merged = mergeGeometries(list);
  for (const g of list) g.dispose();
  return merged;
}

const cylinder = (
  r0: number,
  r1: number,
  h: number,
  x = 0,
  y = 0,
  z = 0,
  sides = 6,
) => new THREE.CylinderGeometry(r1, r0, h, sides).translate(x, y + h / 2, z);
const block = (w: number, h: number, d: number, x = 0, y = 0, z = 0) =>
  new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);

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

/** One geometry per point kind used by the map tiles. */
export function propGeometries(): Record<number, THREE.BufferGeometry> {
  return {
    2: merge([
      [cylinder(0.12, 0.07, 10.5), "#a5a8aa"],
      [block(0.12, 0.12, 2.6, 0, 10.4, 1.2), "#a5a8aa"],
      [block(0.32, 0.14, 0.8, 0, 10.3, 2.4), "#f4e8cf"],
    ]),
    3: merge([
      [cylinder(0.1, 0.08, 5.6), "#3b3e40"],
      [block(0.38, 1.1, 0.3, 0, 4.4, 0.2), "#1d1f20"],
      [block(0.2, 0.2, 0.06, 0, 5.15, 0.36), "#e5483d"],
      [block(0.2, 0.2, 0.06, 0, 4.82, 0.36), "#5a4a1c"],
      [block(0.2, 0.2, 0.06, 0, 4.5, 0.36), "#1c4a2b"],
    ]),
    4: pylon(),
    5: merge([
      [block(5.4, 0.16, 2.1, 0, 2.7), "#d8dadb"],
      [block(5.2, 2.5, 0.08, 0, 0.15, -0.9), "#8fb2bd"],
      [block(0.08, 2.5, 1.7, -2.6, 0.15), "#8fb2bd"],
      [block(3.4, 0.1, 0.45, 0.4, 0.5, -0.5), "#7d8386"],
      [block(0.9, 0.5, 0.1, 3.4, 2.7), "#d6382f"],
      [cylinder(0.05, 0.05, 3, 3.4), "#7d8386"],
    ]),
    6: merge([
      [cylinder(0.9, 0.25, 42, 0, 0, 0, 4), "#b6b9bb"],
      [cylinder(0.9, 0.9, 2.4, 0, 36, 0, 8), "#e6e6e3"],
      [cylinder(0.8, 0.8, 2, 0, 31, 0, 8), "#e6e6e3"],
    ]),
    7: merge([
      [cylinder(3, 3.2, 0.7, 0, 0, 0, 16), "#d9cfbd"],
      [cylinder(2.7, 2.7, 0.08, 0, 0.62, 0, 16), "#7cc3d3"],
      [cylinder(0.2, 0.9, 2.6, 0, 0.6, 0, 8), "#dcecf0"],
    ]),
    8: merge([
      [cylinder(0.16, 0.11, 9.5), "#8b7a62"],
      [block(2, 0.12, 0.12, 0, 9), "#8b7a62"],
    ]),
    9: merge([
      [cylinder(0.32, 0.18, 26, 0, 0, 0, 6), "#a5a8aa"],
      [block(3.4, 1.8, 0.4, 0, 25), "#f1ead8"],
    ]),
    10: merge([
      [block(1.7, 0.08, 0.5, 0, 0.45), "#8a6a48"],
      [block(1.7, 0.4, 0.06, 0, 0.6, -0.24), "#8a6a48"],
      [block(0.08, 0.45, 0.45, -0.7), "#55585a"],
      [block(0.08, 0.45, 0.45, 0.7), "#55585a"],
    ]),
    11: merge([
      [cylinder(0.2, 0.2, 5, 0, 0, 0, 5), "#9da2a5"],
      [block(10, 7, 0.15, 0, 2.6).rotateX(-0.5), "#c9d8e2"],
    ]),
  };
}

export function mosqueGeometries() {
  const dome = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, 1.75);
  dome.scale(1, 1.15, 1).translate(0, 0.35, 0);
  return {
    dome: merge([
      [dome, "#e9dfc6"],
      [cylinder(0.05, 0.01, 0.6, 0, 1.45, 0, 6), "#d8ab4e"],
      [cylinder(1, 1, 0.3, 0, 0, 0, 20), "#e4d9c0"],
    ]),
    minaret: merge([
      [block(2.6, 14, 2.6), "#ece2cd"],
      [cylinder(1.05, 0.95, 11, 0, 14, 0, 8), "#efe7d4"],
      [cylinder(1.7, 1.7, 0.6, 0, 14, 0, 8), "#dccfb3"],
      [cylinder(1.6, 1.6, 0.5, 0, 21, 0, 8), "#dccfb3"],
      [cylinder(1, 0.05, 3.4, 0, 25, 0, 8), "#d9c9a4"],
    ]),
  };
}

const standard = (options: THREE.MeshStandardMaterialParameters) =>
  patch(new THREE.MeshStandardMaterial(options), "dubai-landmark");
const white = () => standard({ color: "#f1f0ea", roughness: 0.5 });
const steel = () =>
  standard({
    color: "#d5d8d8",
    roughness: 0.35,
    metalness: 0.5,
  });
/** Self-lit glass: glows once `setLandmarkNight` raises the intensity. */
const glass = (color = "#3f6577", glow = "#ffca7a") =>
  standard({
    color,
    roughness: 0.12,
    metalness: 0.35,
    emissive: glow,
    emissiveIntensity: 0,
    side: THREE.DoubleSide,
  });

function surface(
  cols: number,
  rows: number,
  at: (u: number, v: number) => THREE.Vector3,
) {
  const g = new THREE.PlaneGeometry(1, 1, cols, rows);
  const p = g.getAttribute("position");
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const v = at(i / cols, j / rows);
      p.setXYZ(j * (cols + 1) + i, v.x, v.y, v.z);
    }
  g.computeVertexNormals();
  return g;
}

function beam(a: THREE.Vector3, b: THREE.Vector3, r: number, sides = 6) {
  const d = b.clone().sub(a);
  const g = new THREE.CylinderGeometry(r, r, d.length(), sides);
  g.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      d.clone().normalize(),
    ),
  );
  const m = a.clone().add(b).multiplyScalar(0.5);
  return g.translate(m.x, m.y, m.z);
}

/**
 * Burj Al Arab. The V of the two wings opens towards Jumeirah Beach, where the
 * white sail closes it; the mast stands on the seaward corner.
 */
function burjAlArab() {
  const group = new THREE.Group();
  // Mapped footprint corners relative to its centre (x east, z south).
  const mast = new THREE.Vector3(-46, 0, -34);
  const endA = new THREE.Vector3(43, 0, -14);
  const endB = new THREE.Vector3(-3, 0, 45);
  const H = 285;
  // The outer edge of the wings curves in like a full spinnaker.
  const reach = (t: number) => (1 - t ** 2.3) ** 0.85 * 0.97 + 0.03;
  const point = (end: THREE.Vector3, t: number) =>
    mast
      .clone()
      .lerp(end, reach(t))
      .setY(t * H);
  for (const end of [endA, endB]) {
    const wing = new THREE.Mesh(
      surface(1, 28, (u, v) =>
        mast
          .clone()
          .setY(v * H)
          .lerp(point(end, v), u),
      ),
      glass("#4b7388"),
    );
    group.add(wing);
    const slabs: THREE.BufferGeometry[] = [];
    for (let f = 1; f < 27; f++) {
      const t = f / 28;
      slabs.push(beam(mast.clone().setY(t * H), point(end, t), 0.75, 4));
    }
    for (let i = 0; i < 28; i++)
      slabs.push(beam(point(end, i / 28), point(end, (i + 1) / 28), 2.3, 6));
    group.add(new THREE.Mesh(mergeGeometries(slabs), white()));
  }
  const inward = endA
    .clone()
    .add(endB)
    .multiplyScalar(0.5)
    .sub(mast)
    .setY(0)
    .normalize();
  const sail = new THREE.Mesh(
    surface(18, 36, (u, v) => {
      const p = point(endA, v).lerp(point(endB, v), u);
      const ribs = Math.abs(Math.sin(v * Math.PI * 6)) * 0.8;
      const belly = Math.sin(u * Math.PI) * (13 * reach(v) + ribs);
      return p.addScaledVector(inward, belly);
    }),
    patch(
      new THREE.MeshStandardMaterial({
        color: "#f7f5ee",
        roughness: 0.7,
        side: THREE.DoubleSide,
        emissive: "#8fb6ff",
        emissiveIntensity: 0,
      }),
      "dubai-sail",
      {
        vertexHead: "varying vec3 vSail;",
        vertexMain: "vSail = position;",
        fragmentHead: "varying vec3 vSail;",
        // Fabric panels between the trusses, with dust along each seam.
        color: `float rib = fract(vSail.y / 23.7), seam = abs(rib - .5) * 2.;
diffuseColor.rgb *= .9 + .1 * smoothstep(1., .86, seam);
diffuseColor.rgb *= 1. - .3 * stripe(vSail.y / 23.7, .022, fwidth(vSail.y) / 23.7);
diffuseColor.rgb *= 1. - .1 * stripe(vSail.y / 5.93, .03, fwidth(vSail.y) / 5.93);
diffuseColor.rgb *= .93 + .14 * noise4(vSail.xy * .3).r;`,
      },
    ),
  );
  group.add(sail);
  const tip = mast.clone().setY(321);
  group.add(new THREE.Mesh(beam(mast.clone(), tip, 2.4, 8), white()));
  // Diagonal trusses on the wings.
  const braces: THREE.BufferGeometry[] = [];
  for (const end of [endA, endB])
    for (let i = 0; i < 3; i++) {
      const [a, b] = [i * 0.28 + 0.02, i * 0.28 + 0.28];
      braces.push(beam(mast.clone().setY(a * H), point(end, b), 1.5));
      braces.push(beam(point(end, a), mast.clone().setY(b * H), 1.5));
    }
  group.add(new THREE.Mesh(mergeGeometries(braces), white()));
  const side = new THREE.Vector3(-inward.z, 0, inward.x);
  // Al Muntaha restaurant straddles the mast; the helipad sits landward.
  const bar = new THREE.Mesh(new THREE.BoxGeometry(56, 7, 13), glass());
  bar.position.copy(mast).addScaledVector(inward, 6).setY(200);
  bar.rotation.y = Math.atan2(-side.z, side.x);
  group.add(bar);
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(12, 9, 2, 32),
    standard({ color: "#5f8b66", roughness: 0.8 }),
  );
  pad.position.copy(mast).addScaledVector(inward, 42).setY(212);
  group.add(pad);
  return group;
}

/** The facade's windows are quotes by Sheikh Mohammed in Arabic script. */
function calligraphy() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, 2048, 1024);
    ctx.fillStyle = ctx.strokeStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = "rtl";
    ctx.lineJoin = "round";
    ctx.lineWidth = 5;
    const lines = [
      "لن نعيش مئات السنين",
      "ولكن يمكن أن نبدع شيئا يستمر لمئات السنين",
      "المستقبل سيكون لمن يستطيع تخيله وتصميمه وتنفيذه",
      "المستقبل لا ينتظر",
      "المستقبل يمكن تصميمه وبناؤه اليوم",
    ];
    lines.forEach((text, i) => {
      ctx.font =
        "700 190px 'Noto Naskh Arabic', 'Geeza Pro', 'Traditional Arabic', serif";
      const fit = 1990 / Math.max(ctx.measureText(text).width, 1);
      ctx.save();
      ctx.translate(1024, 102 + i * 205);
      ctx.scale(fit, 1.12);
      ctx.fillText(text, 0, 0);
      ctx.strokeText(text, 0, 0);
      ctx.restore();
    });
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

/** Museum of the Future: a silver ring on a green hill, wrapped in script. */
function museumOfTheFuture() {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: "#c5ccd0",
    metalness: 0.85,
    roughness: 0.22,
  });
  const script = calligraphy();
  patch(material, "dubai-museum", {
    uniforms: { uScript: { value: script } },
    vertexHead: "varying vec2 vRing;",
    vertexMain: "vRing = uv;",
    fragmentHead: "varying vec2 vRing; uniform sampler2D uScript;",
    color: `float cut = texture2D(uScript, vRing * 2.).r;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.035, .05, .065), cut);
gGlow = cut * vec3(1., .9, .72) * uNight * .7;`,
  });
  // Elliptical ring, thicker at the base, with its void off centre.
  const ring = surface(96, 28, (u, v) => {
    const a = u * Math.PI * 2;
    const b = v * Math.PI * 2;
    const low = (1 - Math.sin(a)) / 2;
    const thick = 10.5 + low * 3 + Math.cos(a) * 2.2;
    const cx = Math.cos(a) * 43;
    const cy = Math.sin(a) * 26.5;
    return new THREE.Vector3(
      cx + Math.cos(a) * Math.cos(b) * thick,
      46 + cy + Math.sin(a) * Math.cos(b) * thick * 0.86,
      Math.sin(b) * (15 + low * 3),
    );
  });
  group.add(new THREE.Mesh(ring, material));
  const hill = new THREE.Mesh(
    new THREE.SphereGeometry(1, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    standard({ color: "#6f8f4a", roughness: 1 }),
  );
  hill.scale.set(68, 15, 40);
  group.add(hill);
  group.rotation.y = Math.atan2(90, 100);
  return group;
}

/** Ain Dubai, the 250 m observation wheel on Bluewaters Island. */
function ainDubai(footprint: [number, number][]) {
  const group = new THREE.Group();
  const R = 123;
  const hub = 126;
  const ring = (r: number, tube: number, z: number) =>
    new THREE.TorusGeometry(r, tube, 6, 96).translate(0, hub, z);
  const parts: THREE.BufferGeometry[] = [
    ring(R - 5, 1.5, -4),
    ring(R - 5, 1.5, 4),
    ring(R, 1.3, 0),
    new THREE.CylinderGeometry(6.5, 6.5, 34, 20)
      .rotateX(Math.PI / 2)
      .translate(0, hub, 0),
  ];
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const b = ((i + 0.5) / 96) * Math.PI * 2;
    parts.push(
      beam(
        new THREE.Vector3(
          Math.cos(a) * (R - 5),
          hub + Math.sin(a) * (R - 5),
          i % 2 ? -4 : 4,
        ),
        new THREE.Vector3(Math.cos(b) * R, hub + Math.sin(b) * R, 0),
        0.45,
        4,
      ),
    );
    if (i % 4 === 0)
      for (const z of [-12, 12])
        parts.push(
          beam(
            new THREE.Vector3(Math.cos(a) * 6, hub + Math.sin(a) * 6, z),
            new THREE.Vector3(
              Math.cos(a) * (R - 5),
              hub + Math.sin(a) * (R - 5),
              Math.sign(z) * 4,
            ),
            0.22,
            4,
          ),
        );
  }
  for (const x of [-52, 52])
    for (const z of [-1, 1])
      parts.push(
        beam(
          new THREE.Vector3(x, 0, z * 34),
          new THREE.Vector3(x * 0.04, hub, z * 15),
          4,
          12,
        ),
      );
  group.add(
    new THREE.Mesh(
      mergeGeometries(parts.map((g) => g.toNonIndexed())),
      white(),
    ),
  );
  const cabins: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    cabins.push(
      new THREE.CapsuleGeometry(2.4, 5, 3, 8)
        .rotateX(Math.PI / 2)
        .translate(Math.cos(a) * (R + 4), hub + Math.sin(a) * (R + 4), 0),
    );
  }
  group.add(
    new THREE.Mesh(mergeGeometries(cabins), glass("#35505e", "#9fd0ff")),
  );
  // The wheel stands along the long axis of its mapped footprint.
  let best = [0, 1, 0];
  for (const [ax, az] of footprint)
    for (const [bx, bz] of footprint) {
      const d = Math.hypot(bx - ax, bz - az);
      if (d > best[2]) best = [bx - ax, bz - az, d];
    }
  group.rotation.y = Math.atan2(-best[1], best[0]);
  return group;
}

/** Al Wasl Plaza at Expo City: a 67.5 m steel trellis dome. */
function alWaslDome() {
  const geo = new THREE.IcosahedronGeometry(65, 5);
  const edges = new THREE.EdgesGeometry(geo, 0);
  const p = edges.getAttribute("position");
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < p.count; i += 2) {
    const a = new THREE.Vector3().fromBufferAttribute(p, i);
    const b = new THREE.Vector3().fromBufferAttribute(p, i + 1);
    if (a.y < -1 || b.y < -1) continue;
    parts.push(beam(a, b, 0.42, 3));
  }
  const group = new THREE.Group();
  const material = steel();
  material.color.set("#e2c583");
  material.emissive.set("#b98cff");
  material.emissiveIntensity = 0;
  group.add(new THREE.Mesh(mergeGeometries(parts), material));
  const screen = new THREE.Mesh(
    new THREE.SphereGeometry(63.5, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    standard({
      color: "#f4efe2",
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  group.add(screen);
  return group;
}

/** Cayan Tower: 306 m, turning ninety degrees from base to crown. */
function cayanTower(footprint: [number, number][], cx: number, cz: number) {
  const ring = footprint.slice(0, -1).map(([x, z]) => [x - cx, z - cz]);
  const floors = 73;
  const H = 306;
  const at = (i: number, f: number) => {
    const a = -(f / floors) * (Math.PI / 2);
    const [x, z] = ring[i % ring.length];
    return new THREE.Vector3(
      x * Math.cos(a) - z * Math.sin(a),
      (f / floors) * H,
      x * Math.sin(a) + z * Math.cos(a),
    );
  };
  const wall: number[] = [];
  const slab: number[] = [];
  const push = (list: number[], ...v: THREE.Vector3[]) => {
    for (const q of v) list.push(q.x, q.y, q.z);
  };
  for (let f = 0; f < floors; f++)
    for (let i = 0; i < ring.length; i++) {
      const a = at(i, f);
      const b = at(i + 1, f);
      const c = at(i + 1, f + 1);
      const d = at(i, f + 1);
      const m = a.clone().lerp(d, 0.42);
      const n = b.clone().lerp(c, 0.42);
      push(slab, a, b, n, a, n, m);
      push(wall, m, n, c, m, c, d);
    }
  const top = new THREE.Vector3(0, H, 0);
  for (let i = 0; i < ring.length; i++)
    push(slab, at(i, floors), at(i + 1, floors), top);
  const group = new THREE.Group();
  for (const [list, material] of [
    [slab, white()],
    [wall, glass("#33505d")],
  ] as const) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(list, 3));
    g.computeVertexNormals();
    material.side = THREE.DoubleSide;
    group.add(new THREE.Mesh(g, material));
  }
  return group;
}

const centre = (ring: [number, number][]): [number, number] => {
  const n = ring.length - 1;
  let x = 0;
  let z = 0;
  for (let i = 0; i < n; i++) {
    x += ring[i][0] / n;
    z += ring[i][1] / n;
  }
  return [x, z];
};

type Point = [number, number];

/** Footprint around its own centre, wound the way walls expect. */
function outline(footprint: Point[], cx: number, cz: number): Point[] {
  const ring = footprint.slice(0, -1).map(([x, z]): Point => [x - cx, z - cz]);
  let area = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    area += x * v - u * z;
  });
  return area < 0 ? ring : ring.reverse();
}

function skinned(
  rings: Ring[],
  color: number[],
  roof: number[],
  seed: number,
  skin: THREE.Material,
) {
  const data = loft(rings, color, roof, seed);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(data.position, 3));
  for (const [name, [array, size]] of Object.entries(data.extra))
    g.setAttribute(
      name,
      new THREE.BufferAttribute(array, size, !(array instanceof Float32Array)),
    );
  g.setIndex(new THREE.BufferAttribute(data.index, 1));
  return new THREE.Mesh(g, skin);
}

const scaled = (ring: Point[], s: number, dx = 0, dz = 0) =>
  ring.map(([x, z]): Point => [x * s + dx, z * s + dz]);

/** Unit vector along the longest diagonal of a ring. */
function longAxis(ring: Point[]): Point {
  let best = [1, 0, 0];
  for (const a of ring)
    for (const b of ring) {
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d > best[2]) best = [(a[0] - b[0]) / d, (a[1] - b[1]) / d, d];
    }
  return [best[0], best[1]];
}

/** Address Downtown: a stepped shaft leaning into a curved crown and masts. */
function addressDowntown(ring: Point[], skin: THREE.Material) {
  const group = new THREE.Group();
  const [ax, az] = longAxis(ring);
  const steps = [
    [0, 1],
    [18, 1],
    [18.1, 0.94],
    [30, 0.94],
    [30.1, 0.88],
    [42, 0.88],
    [42.1, 0.76],
    [120, 0.73],
    [120.1, 0.69],
    [178, 0.66],
    [178.1, 0.61],
    [214, 0.57],
    [214.1, 0.5],
    [240, 0.42],
    [240.1, 0.35],
    [266, 0.2],
  ];
  const lean = (y: number) => 13 * (y / 262) ** 2.4;
  group.add(
    skinned(
      steps.map(([y, s]) => ({
        y,
        p: scaled(ring, s, ax * lean(y), az * lean(y)),
      })),
      [222, 220, 212, 1],
      [170, 168, 162, 129],
      16,
      skin,
    ),
  );
  // Two blades follow the curve and close over the top.
  const parts: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    const at = (t: number) => {
      const y = 60 + t * 226;
      const reach = 27 * (1 - t ** 2.2 * 0.92) + lean(Math.min(y, 262));
      return new THREE.Vector3(
        ax * reach - az * side * (7 - t * 4.6),
        y,
        az * reach + ax * side * (7 - t * 4.6),
      );
    };
    for (let i = 0; i < 22; i++)
      parts.push(beam(at(i / 22), at((i + 1) / 22), 1.5 - (i / 22) * 0.6, 5));
    const tip = at(1);
    parts.push(
      beam(tip.clone().setY(250), tip.clone().setY(302 + side * 3), 0.55, 6),
    );
  }
  group.add(new THREE.Mesh(mergeGeometries(parts), white()));
  return group;
}

/** Emirates Towers: triangular prisms sliced at a slope, each with a mast. */
function emiratesTower(
  ring: Point[],
  towards: Point,
  low: number,
  high: number,
  tip: number,
  skin: THREE.Material,
) {
  const group = new THREE.Group();
  const l = Math.hypot(...towards);
  const [dx, dz] = [towards[0] / l, towards[1] / l];
  const spread = ring.map(([x, z]) => x * dx + z * dz);
  const [near, far] = [Math.min(...spread), Math.max(...spread)];
  const slope = (x: number, z: number) =>
    low + ((x * dx + z * dz - near) / (far - near)) * (high - low);
  group.add(
    skinned(
      [
        { y: 0, p: ring },
        { y: 57, p: ring },
        { y: slope, p: ring },
      ],
      [172, 182, 188, 2],
      [150, 156, 160, 137],
      28,
      skin,
    ),
  );
  const peak = new THREE.Vector3(dx * far * 0.72, 0, dz * far * 0.72);
  group.add(
    new THREE.Mesh(
      mergeGeometries([
        beam(peak.clone().setY(high - 40), peak.clone().setY(high + 12), 3, 12),
        beam(peak.clone().setY(high + 12), peak.clone().setY(tip), 0.8, 8),
      ]),
      steel(),
    ),
  );
  return group;
}

/** Dubai Opera: a glass dhow, bow and stern rising from the lakeside. */
function dubaiOpera(ring: Point[], skin: THREE.Material) {
  const group = new THREE.Group();
  const [ax, az] = longAxis(ring);
  const reach = Math.max(...ring.map(([x, z]) => Math.abs(x * ax + z * az)));
  const sheer = (base: number, rise: number) => (x: number, z: number) =>
    base + rise * (Math.abs(x * ax + z * az) / reach) ** 2;
  group.add(
    skinned(
      [
        { y: 0, p: scaled(ring, 0.86) },
        { y: sheer(14, 3), p: scaled(ring, 0.93) },
        { y: sheer(29, 12), p: ring },
      ],
      [120, 116, 106, 2],
      [176, 168, 152, 143],
      201,
      skin,
    ),
    skinned(
      [
        { y: sheer(29, 12), p: scaled(ring, 1.035) },
        { y: sheer(30.6, 12.6), p: scaled(ring, 1.045) },
      ],
      [226, 222, 212, 40],
      [206, 200, 186, 129],
      9,
      skin,
    ),
  );
  return group;
}

export function buildLandmarks(
  footprints: Record<string, [number, number][]>,
  skin: THREE.Material,
): THREE.Group[] {
  const wheel = footprints["1951ad83"];
  const cayan = footprints["3a897338"];
  const list: [THREE.Group, number, number][] = [
    [burjAlArab(), -8986, 6175],
    [museumOfTheFuture(), 748, -2433],
    [alWaslDome(), -12486, 26170],
  ];
  if (wheel) list.push([ainDubai(wheel), ...centre(wheel)]);
  if (cayan) {
    const [x, z] = centre(cayan);
    list.push([cayanTower(cayan, x, z), x, z]);
  }
  const add = (id: string, build: (ring: Point[]) => THREE.Group) => {
    const footprint = footprints[id];
    if (!footprint) return;
    const [x, z] = centre(footprint);
    list.push([build(outline(footprint, x, z)), x, z]);
  };
  add("80107933", (ring) => addressDowntown(ring, skin));
  add("8af10775", (ring) => dubaiOpera(ring, skin));
  add("c770cbb0", (ring) => emiratesTower(ring, [1, 0], 230, 292, 355, skin));
  add("35ce9f81", (ring) => emiratesTower(ring, [-1, 0], 200, 250, 309, skin));
  return list.map(([group, x, z]) => {
    group.position.set(x, 3, z);
    group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return group;
  });
}

export function setLandmarkNight(groups: THREE.Group[], night: number) {
  for (const group of groups)
    group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        const m = o.material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = night * 0.5;
      }
    });
}
