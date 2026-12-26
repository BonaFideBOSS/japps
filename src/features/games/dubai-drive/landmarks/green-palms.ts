// Date palms, washingtonia and royal palms with the leaves and photographs of
// the city's own, so that they fade into their pictures like all others.

import * as THREE from "three";
import { type Greenery, PLANTS, whenGrown } from "../foliage";
import { casts, fading } from "../layers";
import { ART, type Art, seeded } from "../leaf-atlas";
import { leaf, type Model, stone, type Vec } from "./coat";
import { once } from "./garden-sprays";
import { datePalm } from "./garden-trees";
import { blob, type Random, type Three, TURN } from "./green-leaves";
import { foot, wood } from "./green-trees";
import type { Point } from "./kit";
import { type Maker, type Placed, Street } from "./street-core";
import { dice, lathe } from "./street-shapes";

interface Palm {
  kind: "date" | "washingtonia" | "royal";
}

/** The city's name for each, height of its trunk and how the wind bends it. */
const PALMS = {
  date: { plant: "palm", trunk: 6.6, give: 0.17, tall: 7 },
  washingtonia: { plant: "washingtonia", trunk: 9.35, give: 0.36, tall: 10 },
  royal: { plant: "royal", trunk: 8.9, give: 0.28, tall: 10 },
} as const;

/**
 * The same palms that line the city's streets, with its leaves and photographs:
 * nothing new to load, and they fade into their pictures like all others.
 */
const palmed: Maker<Palm> = (list) => {
  const group = new THREE.Group();
  whenGrown((greenery) => {
    const mean = new THREE.Vector3();
    for (const { position: p } of list)
      mean.add(new THREE.Vector3(p[0], p[1], p[2]).divideScalar(list.length));
    const holder = new THREE.Group();
    const matrix = new THREE.Matrix4();
    const place = (mesh: THREE.InstancedMesh, some: Placed<Palm>[]) =>
      some.forEach(({ position: p }, i) => {
        const size = Math.hypot(p[3] - p[0], p[5] - p[2]);
        matrix
          .makeRotationY(Math.atan2(p[2] - p[5], p[3] - p[0]))
          .scale(new THREE.Vector3().setScalar(size))
          .setPosition(p[0] - mean.x, p[1] - mean.y, p[2] - mean.z);
        mesh.setMatrixAt(i, matrix);
      });
    for (const kind of Object.keys(PALMS) as Palm["kind"][]) {
      const some = list.filter(({ data }) => data.kind === kind);
      if (!some.length) continue;
      const mesh = new THREE.InstancedMesh(
        palmShape(kind),
        greenery.near,
        some.length,
      );
      place(mesh, some);
      mesh.receiveShadow = true;
      mesh.userData.ghost = true;
      casts(mesh, "leaves");
      holder.add(mesh);
    }
    const shown = fading(holder, 170);
    shown.position.copy(mean);
    group.add(shown, photographs(greenery, list, mean, place));
    group.updateMatrixWorld(true);
  });
  return group;
};

function photographs(
  { far, shadow, quad }: Greenery,
  list: Placed<Palm>[],
  mean: Three,
  place: (mesh: THREE.InstancedMesh, some: Placed<Palm>[]) => void,
) {
  const mesh = new THREE.InstancedMesh(quad, far, list.length);
  place(mesh, list);
  const slot = new THREE.Color();
  // The shader reads the number of the photograph from the colour.
  for (const [i, { data }] of list.entries())
    mesh.setColorAt(
      i,
      slot.setRGB(
        PLANTS.findIndex(([, name]) => name === PALMS[data.kind].plant),
        0,
        0,
      ),
    );
  mesh.computeBoundingSphere();
  // The quads grow to the size of each plant in the shader.
  if (mesh.boundingSphere) mesh.boundingSphere.radius += 14;
  mesh.receiveShadow = true;
  mesh.userData.ghost = true;
  mesh.customDepthMaterial = shadow;
  casts(mesh, "standIn");
  mesh.position.copy(mean);
  return mesh;
}

/** Points of a shape in the city's leaf material, see `Cards` in foliage.ts. */
class Fronds {
  private position: number[] = [];
  private normal: number[] = [];
  private uv: number[] = [];
  private color: number[] = [];
  private sway: number[] = [];
  private index: number[] = [];
  get count() {
    return this.position.length / 3;
  }
  /** `lever`: metres from where it is held; `loose`: 0 to 1; `leaf`: which one it is. */
  point(
    p: number[],
    n: number[],
    [u, v]: number[],
    c: number[],
    lever: number,
    leaf_: number,
    loose: number,
  ) {
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    this.position.push(...p);
    this.normal.push(n[0] / l, n[1] / l, n[2] / l);
    this.uv.push(u, v);
    this.color.push(...c);
    this.sway.push(
      0,
      Math.min(lever / 5, 1) * 255,
      leaf_ % 256,
      255 - loose * 255,
    );
  }
  face(...corners: number[]) {
    this.index.push(...corners);
  }
  limb(
    path: number[][],
    [u, v, w, h]: Art,
    tone: number[],
    sides: number,
    repeat: number,
  ) {
    const first = this.count;
    let rise = 0;
    path.forEach(([x, y, z, r], k) => {
      if (k)
        rise += Math.hypot(
          x - path[k - 1][0],
          y - path[k - 1][1],
          z - path[k - 1][2],
        );
      // Bark climbs up and down again inside its strip of the atlas.
      const t = (rise / repeat) % 2;
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * TURN;
        this.point(
          [x + Math.cos(a) * r, y, z + Math.sin(a) * r],
          [Math.cos(a), 0.1, Math.sin(a)],
          [
            u + w * (0.04 + (0.92 * i) / sides),
            v + h * (0.01 + 0.98 * (t > 1 ? 2 - t : t)),
          ],
          tone,
          0,
          0,
          0,
        );
        const q = first + k * (sides + 1) + i;
        const p = q - sides - 1;
        if (i && k) this.face(p - 1, q - 1, p, q - 1, q, p);
      }
    });
  }
  build(give: number, tall: number) {
    const g = new THREE.BufferGeometry();
    for (let i = 0; i < this.count; i++)
      this.sway[i * 4] =
        Math.min(
          (give * (Math.max(this.position[i * 3 + 1], 0) / tall) ** 2) / 0.6,
          1,
        ) * 255;
    g.setAttribute("aSway", new THREE.Uint8BufferAttribute(this.sway, 4, true));
    for (const [name, data, size] of [
      ["position", this.position, 3],
      ["normal", this.normal, 3],
      ["uv", this.uv, 2],
      ["color", this.color, 3],
    ] as [string, number[], number][])
      g.setAttribute(name, new THREE.Float32BufferAttribute(data, size));
    g.setIndex(this.index);
    return g;
  }
}

/** Bent ribbons with leaflets on both sides of a rib, in a spiral round the top. */
function crownOf(
  f: Fronds,
  [x0, y0]: Point,
  {
    count,
    long,
    half,
    art: [u, v, w, h],
    color,
    rise,
    bend,
    fold,
    dead,
    planes = 1,
  }: {
    count: number;
    long: number;
    half: number;
    art: Art;
    color: number[];
    rise: Point;
    bend: number;
    fold: number;
    dead: number;
    planes?: number;
  },
  next: Random,
) {
  for (let i = 0; i < count; i++) {
    const [a, t] = [i * 2.39996, i / (count - 1)];
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    const length = long * (0.86 + next() * 0.22 - (1 - t) * 0.12);
    const tone = (0.55 + 0.45 * (1 - t)) * (0.84 + next() * 0.32);
    const own = (t > dead ? [0.42, 0.33, 0.19] : color).map((k) => k * tone);
    const twist = (next() - 0.5) * 0.9;
    for (let plane = 0; plane < planes; plane++) {
      let [x, y, z] = [x0 + dx * 0.14, y0 - 0.1 + (1 - t) * 0.35, dz * 0.14];
      let pitch = rise[0] + (rise[1] - rise[0]) * t ** 0.85;
      const steps = 5;
      for (let s = 0; s <= steps; s++) {
        const k = s / steps;
        const first = f.count;
        // The second plane stands upright on the rib.
        const roll = plane * 1.25 + twist * k * 0.5;
        const wide = half * (plane ? 0.7 : 1);
        for (const e of [-1, 0, 1]) {
          const lift = e ? fold * wide * (1 - 0.4 * k) : 0;
          f.point(
            [
              x - dz * wide * e * Math.cos(roll),
              y + lift + wide * e * Math.sin(roll),
              z + dx * wide * e * Math.cos(roll),
            ],
            [
              dx * 0.45 + dz * e * 0.5,
              0.95 - t * 0.45,
              dz * 0.45 - dx * e * 0.5,
            ],
            [u + w * (0.5 + 0.485 * e), v + h * (0.998 - 0.99 * k)],
            // The heart of the crown is dark.
            own.map((q) => q * (0.5 + 0.5 * Math.min(k * 1.8, 1))),
            length * k ** 1.4,
            (i % 16) * 16 + ((s * 5 + plane) % 16),
            e ? 0.35 + 0.5 * k : 0.2 * k,
          );
        }
        if (s)
          for (const o of [first - 3, first - 2])
            f.face(o, o + 1, o + 3, o + 1, o + 4, o + 3);
        x += dx * Math.cos(pitch) * (length / steps);
        z += dz * Math.cos(pitch) * (length / steps);
        y += Math.sin(pitch) * (length / steps);
        pitch -= bend * (0.7 + 0.5 * t) * (0.5 + k);
      }
    }
  }
}

const palmShape = (kind: Palm["kind"]) =>
  once(`street palm ${kind}`, () => {
    const f = new Fronds();
    const { give, tall } = PALMS[kind];
    if (kind === "date") {
      f.limb(
        [
          [0, -0.3, 0, 0.34],
          [0, 0.3, 0, 0.25],
          [0.05, 3, 0.02, 0.23],
          [0.1, 5.5, 0.03, 0.23],
          [0.11, 6, 0.02, 0.31],
          [0.12, 6.5, 0, 0.34],
          [0.12, 6.95, 0, 0.16],
        ],
        ART.boots,
        [0.6, 0.58, 0.55],
        12,
        1.9,
      );
      crownOf(
        f,
        [0.12, 6.7],
        {
          count: 46,
          long: 3.5,
          half: 0.44,
          art: ART.frond,
          color: [0.34, 0.38, 0.21],
          rise: [1.42, -0.55],
          bend: 0.2,
          fold: 0.5,
          dead: 0.94,
        },
        seeded(31),
      );
    } else if (kind === "royal") {
      f.limb(
        [
          [0, -0.3, 0, 0.36],
          [0, 0.4, 0, 0.27],
          [0, 4, 0, 0.25],
          [0.02, 7.4, 0, 0.18],
        ],
        ART.ringed,
        [0.85, 0.84, 0.82],
        12,
        3,
      );
      f.limb(
        [
          [0.02, 7.4, 0, 0.18],
          [0.02, 7.6, 0, 0.21],
          [0.03, 9, 0, 0.11],
        ],
        ART.ringed,
        [0.24, 0.36, 0.12],
        10,
        9,
      );
      crownOf(
        f,
        [0.03, 8.9],
        {
          count: 19,
          long: 3.7,
          half: 0.66,
          art: ART.plume,
          color: [0.29, 0.38, 0.13],
          rise: [1.3, -0.1],
          bend: 0.31,
          fold: -0.12,
          dead: 2,
          planes: 2,
        },
        seeded(43),
      );
    } else fans(f);
    return f.build(give, tall);
  });

/** Washingtonia: fans on stalks over a skirt of dead leaves. */
function fans(f: Fronds) {
  const next = seeded(47);
  f.limb(
    [
      [0, -0.3, 0, 0.36],
      [0, 0.5, 0, 0.22],
      [0.06, 5, 0.02, 0.17],
      [0.16, 9.2, 0.04, 0.14],
    ],
    ART.ringed,
    [0.62, 0.55, 0.47],
    10,
    3,
  );
  f.limb(
    [
      [0.14, 7.7, 0.04, 0.18],
      [0.15, 8.15, 0.04, 0.4],
      [0.15, 8.9, 0.04, 0.34],
      [0.16, 9.6, 0.04, 0.12],
    ],
    ART.thatch,
    [0.62, 0.55, 0.45],
    9,
    2,
  );
  const [u, v, w, h] = ART.fan;
  const count = 40;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const a = i * 2.39996 + next() * 0.4;
    const rise = 1.4 - t * 2.15;
    const dir = new THREE.Vector3(
      Math.cos(a) * Math.cos(rise),
      Math.sin(rise),
      Math.sin(a) * Math.cos(rise),
    );
    const side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
    const face = side.clone().cross(dir);
    const length = 1.75 + next() * 0.35;
    const tone = (0.55 + 0.45 * (1 - t)) * (0.82 + next() * 0.36);
    const color = t > 0.88 ? [0.42, 0.33, 0.18] : [0.31, 0.38, 0.16];
    const first = f.count;
    // Fans are cupped along the middle and their tips hang.
    for (const q of [0, 0.5, 1])
      for (const p of [-1, 0, 1]) {
        const cup = (p ? 0.12 : -0.1) * q;
        const sag = -0.5 * Math.max(q - 0.4, 0) ** 1.4;
        f.point(
          [
            0.16 + dir.x * q * length + side.x * p * 0.8 + face.x * cup,
            9.35 + dir.y * q * length + sag + face.y * cup,
            0.04 + dir.z * q * length + side.z * p * 0.8 + face.z * cup,
          ],
          [
            dir.x * 0.8 + side.x * p * 0.5,
            0.75 + dir.y * 0.5,
            dir.z * 0.8 + side.z * p * 0.5,
          ],
          [u + w * (0.5 + 0.49 * p), v + h * (1 - 0.99 * q)],
          color.map((k) => k * tone * (0.45 + 0.55 * q)),
          q * length * 1.3,
          (i % 16) * 16 + ((i + p * 3 + 3) % 16),
          q * (p ? 0.9 : 0.6),
        );
      }
    for (const row of [0, 3])
      for (const col of [0, 1])
        f.face(
          first + row + col,
          first + row + col + 1,
          first + row + col + 3,
          first + row + col + 1,
          first + row + col + 4,
          first + row + col + 3,
        );
  }
}

/**
 * A palm of `high` metres from the ground to its crown. Date palms carry the
 * stubs of their cut fronds; below 4.8 m they are young ones on stout trunks.
 */
export function palm(
  m: Model,
  at: Vec,
  kind: Palm["kind"] = "date",
  {
    high = PALMS[kind].trunk as number,
    turn = dice(at[0], at[2]) * TURN,
    lit = "",
  } = {},
) {
  if (kind === "date" && high < 4.8) {
    const top = Math.max(Math.round(high * 2) / 2, 1);
    lathe(
      m,
      at,
      [0.24, 0, 0.19, 0.4, 0.17, high * 0.8, 0.22, high],
      stone("#7d6b55", 0.5),
      9,
    );
    blob(
      m,
      [at[0], at[1] + high + 0.35, at[2]],
      [0.9, 0.5, 0.9],
      leaf("#5a5f3a"),
      3,
      0.3,
    );
    wood(m, `date ${top}`, datePalm(top), at, turn, 1, high / top, [1, 1, 1]);
  } else if (m instanceof Street) {
    const size = high / PALMS[kind].trunk;
    const [c, s] = [Math.cos(turn) * size, Math.sin(turn) * size];
    m.own(
      palmed,
      [at[0], at[1], at[2], at[0] + c, at[1], at[2] - s],
      [0, 1, 0, 0, 1, 0],
      { kind },
      true,
    );
  }
  foot(m, at, 0.8, lit);
}
