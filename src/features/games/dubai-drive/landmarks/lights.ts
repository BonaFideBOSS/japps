// Every lamp of a hand-made model gives light. `scripts/dubai-map/bodies.mjs` finds
// all surfaces that shine and writes public/dubai/lamps.bin; the page lets them light
// the ground, walls and trees around them (see lamp-light.ts), glow, and draw their
// lines on still water, long before the model itself is built.
import * as THREE from "three";
import { LIT, MIRRORED } from "../layers";

/** Numbers of one lamp: place, colour, strength, and 1 if it is a small body. */
const LAMP = 8;
/** Surfaces closer together than this, in metres, count as one lamp. */
const CELL = 4;
/** The mark of the finish `lamp` in coat.ts. */
const SHINES = 4;
/** So many lamps of one part at most, the strongest. */
const MOST = 700;

interface Heap {
  at: THREE.Vector3;
  color: THREE.Color;
  /** Square metres times brightness. */
  power: number;
  low: THREE.Vector3;
  high: THREE.Vector3;
}

const [a, b, c] = [0, 1, 2].map(() => new THREE.Vector3());
const [u, v] = [new THREE.Vector3(), new THREE.Vector3()];
const hue = new THREE.Color();

/** Adds the shining triangles of a mesh, which stands at `place`. */
function heapUp(
  mesh: THREE.Mesh,
  place: THREE.Matrix4,
  heaps: Map<string, Heap>,
) {
  const { geometry } = mesh;
  const position = geometry.getAttribute("position");
  const coat = geometry.getAttribute("aCoat");
  const tint = geometry.getAttribute("aTint");
  if (!position || !coat || !tint) return;
  const { index } = geometry;
  const corners = index ? index.count : position.count;
  for (let i = 0; i < corners; i += 3) {
    const k = index ? index.getX(i) : i;
    if (Math.round(coat.getW(k) * 255) !== SHINES) continue;
    const glow = tint.getW(k);
    if (glow < 0.05) continue;
    [a, b, c].forEach((p, n) => {
      p.fromBufferAttribute(position, index ? index.getX(i + n) : i + n);
      p.applyMatrix4(place);
    });
    const size = u.subVectors(b, a).cross(v.subVectors(c, a)).length() / 2;
    // Both sides of a body are counted, but only one is seen.
    const power = size * glow * 0.5;
    if (!(power > 0)) continue;
    hue.setRGB(coat.getX(k), coat.getY(k), coat.getZ(k), THREE.SRGBColorSpace);
    // A long strip shines from all of its length.
    const long = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a));
    const steps = Math.min(Math.ceil(long / (CELL * 1.5)), 40);
    for (let s = 0; s < steps; s++) {
      const t = steps > 1 ? (s + 0.5) / steps : 1 / 3;
      if (steps > 1) {
        // From the shortest side along the two long ones.
        const [ab, bc, ca] = [
          a.distanceTo(b),
          b.distanceTo(c),
          c.distanceTo(a),
        ];
        const [p, q, r] =
          ab <= bc && ab <= ca ? [a, b, c] : bc <= ca ? [b, c, a] : [c, a, b];
        u.addVectors(p, q)
          .multiplyScalar(0.5 * (1 - t))
          .addScaledVector(r, t);
      } else
        u.copy(a)
          .add(b)
          .add(c)
          .multiplyScalar(1 / 3);
      const key = `${Math.round(u.x / CELL)},${Math.round(u.y / CELL)},${Math.round(u.z / CELL)}`;
      let heap = heaps.get(key);
      if (!heap) {
        heap = {
          at: new THREE.Vector3(),
          color: new THREE.Color(0),
          power: 0,
          low: u.clone(),
          high: u.clone(),
        };
        heaps.set(key, heap);
      }
      const share = power / steps;
      heap.at.addScaledVector(u, share);
      heap.color.r += hue.r * share;
      heap.color.g += hue.g * share;
      heap.color.b += hue.b * share;
      heap.power += share;
      heap.low.min(u);
      heap.high.max(u);
    }
  }
}

/** All lamps of a model in its own measures, LAMP numbers each. */
export function lightsOf(root: THREE.Object3D): Float32Array<ArrayBuffer> {
  const heaps = new Map<string, Heap>();
  const place = new THREE.Matrix4();
  const one = new THREE.Matrix4();
  const look = (o: THREE.Object3D, parent: THREE.Matrix4) => {
    o.updateMatrix();
    const here = parent.clone().multiply(o.matrix);
    if (o instanceof THREE.InstancedMesh) {
      const alone = new Map<string, Heap>();
      heapUp(o, one.identity(), alone);
      if (alone.size)
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, place);
          place.premultiply(here);
          for (const [key, heap] of alone) {
            const at = heap.at
              .clone()
              .multiplyScalar(1 / heap.power)
              .applyMatrix4(place);
            heaps.set(`${o.id},${i},${key}`, {
              ...heap,
              at: at.multiplyScalar(heap.power),
            });
          }
        }
    } else if (o instanceof THREE.Mesh) heapUp(o, here, heaps);
    // Of several versions of a thing only the nearest one counts.
    const parts = o instanceof THREE.LOD ? o.children.slice(0, 1) : o.children;
    for (const child of parts) look(child, here);
  };
  // The turn of the whole model counts, and its height if it was surveyed.
  root.updateMatrix();
  for (const child of root.children) look(child, root.matrix);
  const list = [...heaps.values()].filter(({ power }) => power > 0.004);
  list.sort((p, q) => q.power - p.power);
  const out = new Float32Array(Math.min(list.length, MOST) * LAMP);
  for (let i = 0; i < out.length / LAMP; i++) {
    const { at, color, power, low, high } = list[i];
    const small = high.distanceTo(low) < 1.5 && power < 2;
    out.set(
      [
        at.x / power,
        at.y / power,
        at.z / power,
        color.r / power,
        color.g / power,
        color.b / power,
        power,
        small ? 1 : 0,
      ],
      i * LAMP,
    );
  }
  return out;
}

/** Bytes of one lamp in the file: three places in decimetres, colour, strength. */
const BYTES = 10;

/** Writes the lamps of all models into one file, see scripts/dubai-map/bodies.mjs. */
export function packLamps(models: Float32Array[]) {
  const head = 4 + models.length * 2 + (models.length % 2) * 2;
  const total = models.reduce((s, m) => s + m.length / LAMP, 0);
  const data = new DataView(new ArrayBuffer(head + total * BYTES));
  data.setUint32(0, models.length, true);
  let at = head;
  const srgb = (v: number) => Math.round(Math.max(v, 0) ** (1 / 2.2) * 255);
  models.forEach((m, i) => {
    data.setUint16(4 + i * 2, m.length / LAMP, true);
    for (let k = 0; k < m.length; k += LAMP, at += BYTES) {
      for (let n = 0; n < 3; n++)
        data.setInt16(at + n * 2, Math.round(m[k + n] * 10), true);
      for (let n = 0; n < 3; n++) data.setUint8(at + 6 + n, srgb(m[k + 3 + n]));
      const strong = Math.round(11 * Math.log2(m[k + 6] / 0.004));
      const small = m[k + 7] ? 128 : 0;
      data.setUint8(at + 9, Math.min(Math.max(strong, 0), 127) + small);
    }
  });
  return new Uint8Array(data.buffer);
}

/** Lamps of each model of such a file, LAMP numbers each. */
export function readLamps(buffer: ArrayBuffer) {
  const data = new DataView(buffer);
  const count = data.getUint32(0, true);
  let at = 4 + count * 2 + (count % 2) * 2;
  return Array.from({ length: count }, (_, i) => {
    const list = new Float32Array(data.getUint16(4 + i * 2, true) * LAMP);
    for (let k = 0; k < list.length; k += LAMP, at += BYTES) {
      for (let n = 0; n < 3; n++) {
        list[k + n] = data.getInt16(at + n * 2, true) / 10;
        list[k + 3 + n] = (data.getUint8(at + 6 + n) / 255) ** 2.2;
      }
      const strong = data.getUint8(at + 9);
      list[k + 6] = 0.004 * 2 ** ((strong & 127) / 11);
      list[k + 7] = strong >> 7;
    }
    return list;
  });
}

/** Metres from the eye up to which lamps light the ground, and glow. */
const [LIGHTS, GLOWS] = [950, 2600];
/** They are gathered anew after this many metres. */
const STEP = 60;

interface Owner {
  /** Where the model stands; its height changes as the ground becomes known. */
  at: THREE.Vector3;
  /** Heights count from the sea. */
  placed: boolean;
  radius: number;
  list: Float32Array;
}

/** The lamps of all hand-made models near the eye, drawn together. */
export class ModelLamps {
  readonly group = new THREE.Group();
  private owners: Owner[] = [];
  private pools: THREE.InstancedMesh;
  private glows: THREE.Points<THREE.BufferGeometry, THREE.Material>;
  private stale = true;
  private last = 0;
  private eye = new THREE.Vector3(1e9, 0, 0);

  /** A level shape one metre wide. */
  private square: THREE.BufferGeometry;
  /** Draws a pool of light into the maps of lamp-light.ts. */
  private pool: THREE.Material;
  private glow: THREE.Material;

  constructor(
    square: THREE.BufferGeometry,
    pool: THREE.Material,
    glow: THREE.Material,
  ) {
    [this.square, this.pool, this.glow] = [square, pool, glow];
    this.pools = new THREE.InstancedMesh(square, pool, 0);
    this.glows = new THREE.Points(new THREE.BufferGeometry(), glow);
    this.group.visible = false;
  }

  add(owner: Owner) {
    if (!owner.list.length) return;
    this.owners.push(owner);
    this.stale = true;
  }

  /** The ground below some models became known. */
  moved() {
    this.stale = true;
  }

  /** Gathers them anew where needed; true if anything changed. */
  update(
    night: boolean,
    eye: THREE.Vector3,
    ground: (x: number, z: number) => number | null,
  ) {
    this.group.visible = night;
    const now = performance.now();
    if (!night || now - this.last < 700) return false;
    const far = Math.hypot(eye.x - this.eye.x, eye.z - this.eye.z) > STEP;
    if (!far && !this.stale) return false;
    this.stale = false;
    this.last = now;
    this.eye.copy(eye);
    const rows: number[] = [];
    const tints: number[] = [];
    const places: number[] = [];
    const colors: number[] = [];
    for (const { at, placed, radius, list } of this.owners) {
      const away = Math.hypot(at.x - eye.x, at.z - eye.z) - radius;
      if (away > GLOWS) continue;
      for (let i = 0; i < list.length; i += LAMP) {
        const [x, z] = [at.x + list[i], at.z + list[i + 2]];
        const y = (placed ? 0 : at.y) + list[i + 1];
        const [r, g, b] = [list[i + 3], list[i + 4], list[i + 5]];
        const power = list[i + 6];
        const strength = Math.min(1.25 * Math.sqrt(power / 0.3), 1.1);
        if (list[i + 7] && power > 0.012) {
          const bright = Math.min(0.35 + strength, 1);
          places.push(x, y, z);
          colors.push(r * bright, g * bright, b * bright);
        }
        if (Math.hypot(x - eye.x, z - eye.z) > LIGHTS) continue;
        const low = ground(x, z);
        const high = low === null ? 4.5 : y - low;
        // What shines far above the street does not light it.
        if (high > 19) continue;
        const wide = 9 + Math.min(Math.max(high, 1), 9) * 1.3;
        // Lamps on decks stand above the streets below them.
        const foot = high < 7 && low !== null ? low : y - 4.6;
        rows.push(wide, 0, 0, 0, 0, 1, 0, 0, 0, 0, wide, 0, x, foot, z, 1);
        const fade = 0.7 * strength * (1 - Math.max(high - 12, 0) / 7);
        // Even coloured signs throw much white light around them.
        const pale = (r * 0.3 + g * 0.6 + b * 0.1) * 0.4;
        for (const v of [r, g, b]) tints.push((v * 0.6 + pale) * fade);
      }
    }
    this.clear();
    this.pools = new THREE.InstancedMesh(this.square, this.pool, 0);
    this.pools.instanceMatrix = new THREE.InstancedBufferAttribute(
      new Float32Array(rows),
      16,
    );
    this.pools.instanceColor = new THREE.InstancedBufferAttribute(
      new Float32Array(tints),
      3,
    );
    this.pools.count = tints.length / 3;
    this.pools.frustumCulled = false;
    this.pools.layers.set(LIT);
    const spots = new THREE.BufferGeometry();
    const lay = (name: string, values: number[]) =>
      spots.setAttribute(
        name,
        new THREE.BufferAttribute(new Float32Array(values), 3),
      );
    lay("position", places);
    lay("color", colors);
    this.glows = new THREE.Points(spots, this.glow);
    this.glows.frustumCulled = false;
    this.glows.visible = places.length > 0;
    this.glows.layers.enable(MIRRORED);
    this.group.add(this.pools, this.glows);
    return true;
  }

  private clear() {
    this.pools.removeFromParent();
    this.pools.dispose();
    this.glows.removeFromParent();
    this.glows.geometry.dispose();
  }

  dispose() {
    this.clear();
    this.glow.dispose();
    this.owners = [];
  }
}
