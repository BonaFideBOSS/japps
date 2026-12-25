// Every tower crane and hoist of the city in three draw calls: solid pieces, the
// lattices of those nearby bar by bar, and all others as few wide bars; after dark
// one more for their lamps. Nothing is
// worked out for them in a frame; only when the viewer has moved on, the machines
// that are close enough are written into the buffers anew.
import * as THREE from "three";
import { thrift } from "../layers";
import { craneLamps } from "./crane-lamps";
import { machineBars, machineBlocks } from "./crane-shape";
import { barSkin, blockSkin, pixel } from "./crane-skin";

export const KIND = { level: 0, flat: 1, luffer: 2, hoist: 3 } as const;

/** A machine on its site; heights are metres above the street. */
export interface Machine {
  kind: keyof typeof KIND;
  /** Middle of the mast: x east, z south. */
  at: readonly [x: number, z: number];
  /** Foot of the mast and turntable of a crane, or top of a hoist. */
  foot: number;
  high: number;
  jib: number;
  /** Compass bearing in degrees to the yard; a hoist looks away from its wall. */
  heading: number;
  /** Floor that is being built, and the yard. */
  roof: number;
  yard: number;
  /** Colours of mast, turntable and jib. */
  look: readonly [string, string, string];
  /** Width of the mast in metres. */
  wide: number;
}

/** Beyond this nothing of a crane is left to see in the dust. */
const FAR = 7000;
/** Most machines drawn at once, with solid pieces, and bar by bar. */
const [MOST, SOLID, FULL] = [72, 14, 4];
/** Metres up to which solid pieces and single bars can be told apart. */
const [BODIES, NEAR] = [1000, 210];

const names = ["aPlace", "aShape", "aWork", "aMast", "aHead", "aArm"] as const;
const sizes = [4, 4, 4, 3, 3, 3];

/** Numbers of so many machines, shared by the meshes that draw them. */
function numbers(count: number) {
  return names.map((name, i) => {
    const attribute = new THREE.InstancedBufferAttribute(
      new Float32Array(count * sizes[i]),
      sizes[i],
    );
    attribute.setUsage(THREE.DynamicDrawUsage);
    return [name, attribute] as const;
  });
}
const hex = (v: string) =>
  [1, 3, 5].map((i) => Number.parseInt(v.slice(i, i + 2), 16) / 255);

/** A number between 0 and 1 that belongs to a place. */
export const seedOf = ([x, z]: readonly [number, number]) => {
  const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

export class Machines {
  readonly group = new THREE.Group();
  /** Height of the street under each machine, unknown at first. */
  private ground: (number | null)[];
  private all = numbers(MOST);
  private some = numbers(SOLID);
  private few = numbers(FULL);
  private meshes: THREE.Mesh<
    THREE.InstancedBufferGeometry,
    THREE.MeshStandardMaterial
  >[];
  private lamps = craneLamps();
  private last = new THREE.Vector3(1e9, 0, 0);
  /** The nearest machines, for whoever wants to hear them. */
  close: Machine[] = [];

  readonly machines: readonly Machine[];

  constructor(machines: readonly Machine[]) {
    this.machines = machines;
    this.ground = machines.map(() => null);
    const [blocks, bars] = [blockSkin(), barSkin()];
    const mesh = (
      geometry: THREE.InstancedBufferGeometry,
      material: THREE.MeshStandardMaterial,
      list: ReturnType<typeof numbers>,
    ) => {
      for (const [name, attribute] of list)
        geometry.setAttribute(name, attribute);
      geometry.instanceCount = 0;
      const m = new THREE.Mesh(geometry, material);
      m.frustumCulled = false;
      m.receiveShadow = true;
      m.visible = false;
      this.group.add(m);
      return m;
    };
    this.meshes = [
      mesh(machineBlocks().build(), blocks, this.some),
      mesh(machineBars(true).build(), bars, this.all),
      mesh(machineBars(false).build(), bars, this.few),
    ];
    for (const [name, attribute] of this.all)
      this.lamps.geometry.setAttribute(name, attribute);
    this.lamps.geometry.instanceCount = 0;
    this.lamps.frustumCulled = false;
    this.group.add(this.lamps);
    // Bars are never thinner than a pixel, whichever picture they are drawn into.
    const size = new THREE.Vector2();
    for (const m of [...this.meshes.slice(1), this.lamps])
      m.onBeforeRender = (renderer: THREE.WebGLRenderer) => {
        const target = renderer.getRenderTarget();
        pixel.value =
          2 / (target?.height ?? renderer.getDrawingBufferSize(size).y);
      };
  }

  /** Puts the masts on the ground, as far as that is known by now. */
  settle(ground: (x: number, z: number) => number | null) {
    this.machines.forEach(({ at }, i) => {
      this.ground[i] = ground(...at) ?? this.ground[i];
    });
    this.last.x = 1e9;
  }

  /** Metres from the eye to the nearest point of a machine. */
  private away(i: number, eye: THREE.Vector3) {
    const { at, foot, high, jib } = this.machines[i];
    const base = this.ground[i] ?? 0;
    const flat = Math.hypot(at[0] - eye.x, at[1] - eye.z);
    const up = Math.max(
      base + foot - eye.y,
      eye.y - base - high - jib * 0.5,
      0,
    );
    return Math.hypot(flat, up);
  }

  /** Chooses what is drawn from here; cheap, and only after some way. */
  look(eye: THREE.Vector3) {
    if (this.last.distanceTo(eye) < Math.max(4, this.last.y * 0.05)) return;
    this.last.copy(eye);
    const reach = FAR * Math.min(Math.max(thrift.reach, 0.6), 1.3);
    const seen = this.machines
      .map((_, i) => [i, this.away(i, eye)])
      .filter(([i, d]) => d < reach && this.ground[i] !== null)
      .sort((a, b) => a[1] - b[1])
      .slice(0, MOST);
    const near = NEAR * Math.min(Math.max(thrift.reach, 0.5), 1.6);
    // Hoists have nothing that asks for a closer look at their masts.
    const full = seen
      .filter(([i, d]) => d < near && this.machines[i].kind !== "hoist")
      .slice(0, FULL);
    const rest = seen.filter((s) => !full.includes(s));
    const solid = seen
      .filter(([, d]) => d < BODIES * Math.max(thrift.reach, 0.5))
      .slice(0, SOLID);
    this.close = seen.slice(0, 6).map(([i]) => this.machines[i]);
    // Those bar by bar come last, so that the wide bars can leave them out.
    this.write(this.all, [...rest, ...full], solid);
    this.write(this.some, solid, solid);
    this.write(this.few, full, solid);
    const counts = [solid.length, rest.length, full.length];
    this.meshes.forEach((mesh, k) => {
      mesh.geometry.instanceCount = counts[k];
      mesh.visible = counts[k] > 0;
    });
    this.lamps.geometry.instanceCount = seen.length;
  }

  private write(
    list: ReturnType<typeof numbers>,
    seen: number[][],
    solid: number[][],
  ) {
    seen.forEach((entry, k) => {
      const [i] = entry;
      const m = this.machines[i];
      const base = (this.ground[i] ?? 0) + m.foot;
      const rows = [
        [m.at[0], base, m.at[1], m.high - m.foot],
        [m.jib, (m.heading * Math.PI) / 180, seedOf(m.at), KIND[m.kind]],
        // The last number says that bars stand for the solid pieces as well.
        [m.roof - m.foot, m.yard - m.foot, m.wide, +!solid.includes(entry)],
        ...m.look.map(hex),
      ];
      list.forEach(([, attribute], n) => {
        attribute.set(rows[n], k * sizes[n]);
      });
    });
    for (const [, attribute] of list) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, seen.length * attribute.itemSize);
      attribute.needsUpdate = seen.length > 0;
    }
  }

  dispose() {
    for (const { geometry, material } of [...this.meshes, this.lamps]) {
      geometry.dispose();
      material.dispose();
    }
  }
}
