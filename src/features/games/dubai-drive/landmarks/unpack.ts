// Puts models from the worker together again on the page, see parcel.ts. Only
// objects are made here; no number is touched and nothing is measured.
import * as THREE from "three";
import { toTexture } from "../pictures";
import { patch, recipes } from "../shaders";
import type { CloseUp } from "./close-up";
import type { Finishes } from "./finishes";
import type {
  Block,
  Column,
  Paint,
  Parcel,
  PictureData,
  Ref,
  Shape,
  Thing,
} from "./parcel";

const nothing = new Float32Array(0);
/** The numbers live on the graphics card now; the page need not keep them. */
function letGo(this: THREE.BufferAttribute) {
  this.array = nothing;
}
function attribute({ array, size, normalized, each }: Column) {
  const a = each
    ? new THREE.InstancedBufferAttribute(array, size, normalized)
    : new THREE.BufferAttribute(array, size, normalized);
  return a.onUpload(letGo);
}
const ball = ([x, y, z, r]: number[]) =>
  new THREE.Sphere(new THREE.Vector3(x, y, z), r);
const make = {
  Object3D: () => new THREE.Object3D(),
  Group: () => new THREE.Group(),
  LOD: () => new THREE.LOD(),
};

/** A shape that goes to the graphics card together with its neighbours. */
export interface Load extends Pick<Block, "paint" | "reach"> {
  columns: Record<string, Column>;
  index: Uint32Array | Uint16Array;
  sphere: THREE.Sphere;
  at: THREE.Matrix4;
}

/** What came out of a parcel. */
export interface Delivery {
  things: THREE.Object3D[];
  loads: Load[];
  /** Memory of the shapes and pictures in `things`. */
  bytes: number;
  /** Lets go of everything but `things` themselves. */
  close: () => void;
}

export type CloseUpOf = (mesh: THREE.Mesh, nth: number, plan: CloseUp) => void;

/** Something that several models may share. */
interface Shared<T> {
  thing: T;
  users: number;
}

/** Keeps the materials and pictures of the models that stand. */
export class Shelf {
  private own: Record<string, THREE.BufferGeometry | THREE.Material>;
  private finishes: Finishes;
  private paints = new Map<string, Shared<THREE.Material>>();
  private pictures = new Map<string, Shared<THREE.Texture>>();
  /**
   * One material of every kind stays for good: with the last of them its shader
   * would go, and have to be compiled again for the next.
   */
  private samples = new Map<string, THREE.Material>();
  private done: (material: THREE.Material) => void;

  constructor(
    /** What the page has of its own, by the names the workers use. */
    own: Record<string, THREE.BufferGeometry | THREE.Material>,
    finishes: Finishes,
    /** Called with each material that has left. */
    done: (material: THREE.Material) => void = () => {},
  ) {
    this.own = own;
    this.finishes = finishes;
    this.done = done;
  }

  open(
    parcel: Parcel,
    /** Called for ground of which there is a sharper picture. */
    closeUp: CloseUpOf,
  ): Delivery {
    const { columns, shapes, blocks, paints, pictures } = parcel;
    const slims = new Map<number, Pick<Load, "columns" | "index">>();
    const slim = (nth: number) => {
      const old = slims.get(nth);
      if (old) return old;
      const { attributes, index, surfaces } = shapes[nth];
      if (index === null || !surfaces) throw new Error("A block lacks numbers");
      const { aPick, ...rest } = attributes;
      const list = Object.entries(rest).map(([name, k]) => [name, columns[k]]);
      const pick = columns[aPick].array as Uint16Array<ArrayBuffer>;
      const load = {
        columns: {
          ...Object.fromEntries(list),
          aPick: this.finishes.enter({ pick, surfaces }),
        },
        index: columns[index].array as Uint32Array,
      };
      slims.set(nth, load);
      return load;
    };
    const loads = blocks.map(
      ({ shape, paint, at, reach }): Load => ({
        ...slim(shape),
        paint,
        reach,
        sphere: ball(shapes[shape].sphere),
        at: new THREE.Matrix4().fromArray(at),
      }),
    );
    const images = pictures.map((p) =>
      take(this.pictures, p.key, () => hang(p)),
    );
    const mixed = paints.map((p) =>
      take(this.paints, p.key, () => mix(p, images)),
    );
    const made = new Map<number, THREE.BufferGeometry>();
    const attributes = new Map<number, THREE.BufferAttribute>();
    const crowds: THREE.InstancedMesh[] = [];
    let bytes = pictures.reduce((sum, p) => sum + weight(p), 0);
    const column = (k: number) => {
      const a = attributes.get(k) ?? attribute(columns[k]);
      if (!attributes.has(k)) bytes += a.array.byteLength;
      attributes.set(k, a);
      return a;
    };
    const find = <T>(
      ref: Ref | undefined,
      kind: abstract new () => T,
      list: (k: number) => unknown,
    ) => {
      const thing = typeof ref === "string" ? this.own[ref] : list(ref ?? -1);
      if (thing instanceof kind) return thing;
      throw new Error(`A parcel lacks its part ${ref}`);
    };
    const shape = (ref: Ref | undefined) =>
      find(ref, THREE.BufferGeometry, (k) => {
        const g = made.get(k) ?? form(shapes[k], column);
        made.set(k, g);
        return g;
      });
    const paint = (ref: Ref | undefined) =>
      find(ref, THREE.Material, (k) => mixed[k]);

    const mesh = (thing: Thing) => {
      const { copies } = thing;
      const [geometry, material] = [shape(thing.shape), paint(thing.paint)];
      let made: THREE.Mesh;
      if (copies) {
        const many = new THREE.InstancedMesh(geometry, material, 0);
        many.instanceMatrix = attribute(
          copies.place,
        ) as THREE.InstancedBufferAttribute;
        bytes += copies.place.array.byteLength;
        many.count = many.instanceMatrix.count;
        if (copies.color)
          many.instanceColor = attribute(
            copies.color,
          ) as THREE.InstancedBufferAttribute;
        many.boundingSphere = ball(copies.sphere);
        crowds.push(many);
        made = many;
      } else made = new THREE.Mesh(geometry, material);
      if (thing.shadow !== undefined)
        made.customDepthMaterial = paint(thing.shadow);
      if (thing.closeUp) closeUp(made, thing.closeUp.nth, thing.closeUp.plan);
      return made;
    };
    const stand = (thing: Thing): THREE.Object3D => {
      const { type, at, flags, layers, notes, children, levels } = thing;
      const o =
        type === "Mesh" || type === "InstancedMesh"
          ? mesh(thing)
          : make[type]();
      if (at) {
        o.position.fromArray(at);
        o.quaternion.fromArray(at, 3);
        o.scale.fromArray(at, 7);
      }
      Object.assign(o, flags);
      o.layers.mask = layers;
      Object.assign(o.userData, notes);
      const parts = children.map(stand);
      if (o instanceof THREE.LOD)
        levels?.forEach((level, i) => {
          o.addLevel(parts[i], ...level);
        });
      else if (parts.length) o.add(...parts);
      return o;
    };
    const close = () => {
      for (const g of made.values()) g.dispose();
      for (const many of crowds) many.dispose();
      for (const { key } of paints)
        give(this.paints, key, (m) => this.retire(m));
      for (const { key } of pictures)
        give(this.pictures, key, (t) => t.dispose());
    };
    try {
      return { things: parcel.things.map(stand), loads, bytes, close };
    } catch (error) {
      close();
      throw error;
    }
  }

  private retire(material: THREE.Material) {
    const kind = kindOf(material);
    if (this.samples.has(kind)) material.dispose();
    else this.samples.set(kind, material);
    this.done(material);
  }

  dispose() {
    for (const { thing } of [
      ...this.paints.values(),
      ...this.pictures.values(),
    ])
      thing.dispose();
    for (const m of this.samples.values()) m.dispose();
    this.paints.clear();
    this.pictures.clear();
    this.samples.clear();
  }
}

/** The same for materials that need the same shader. */
export function kindOf(material: THREE.Material) {
  const { type, transparent, side, alphaTest, vertexColors } = material;
  const maps = Object.entries(material).filter(([, v]) => v?.isTexture);
  return [
    ...[recipes.get(material)?.key, type, transparent, side, alphaTest > 0],
    ...[vertexColors, maps.map(([name]) => name).sort()],
  ].join();
}

function take<T>(list: Map<string, Shared<T>>, key: string, make: () => T) {
  const shared = list.get(key) ?? { thing: make(), users: 0 };
  shared.users++;
  list.set(key, shared);
  return shared.thing;
}
function give<T>(
  list: Map<string, Shared<T>>,
  key: string,
  last: (thing: T) => void,
) {
  const shared = list.get(key);
  if (!shared || --shared.users) return;
  list.delete(key);
  last(shared.thing);
}

/** Bytes on the graphics card, with the smaller versions of a picture. */
const weight = ({ pixels, width, height, settings }: PictureData) =>
  pixels instanceof Uint8Array
    ? width * height * 4 * (settings.generateMipmaps ? 4 / 3 : 1)
    : pixels.levels.reduce((sum, { data }) => sum + data.byteLength, 0);

function hang({ pixels, width, height, settings }: PictureData) {
  if (pixels instanceof Uint8Array) {
    const texture = new THREE.DataTexture(pixels, width, height);
    Object.assign(texture, settings).needsUpdate = true;
    return texture;
  }
  const { generateMipmaps: _, ...rest } = settings;
  return Object.assign(toTexture(pixels), rest);
}

function mix(paint: Paint, images: THREE.Texture[]) {
  const { type, plain, colors, pictures, recipe } = paint;
  const material =
    type === "MeshBasicMaterial"
      ? new THREE.MeshBasicMaterial(plain)
      : new THREE.MeshStandardMaterial(plain);
  const own = material as unknown as Record<string, unknown>;
  for (const [name, rgb] of Object.entries(colors))
    own[name] = new THREE.Color().fromArray(rgb);
  for (const [name, k] of Object.entries(pictures)) own[name] = images[k];
  if (!recipe || !(material instanceof THREE.MeshStandardMaterial))
    return material;
  const uniforms: Record<string, THREE.IUniform> = {};
  for (const [name, value] of Object.entries(recipe.values))
    uniforms[name] = { value };
  for (const [name, k] of Object.entries(recipe.pictures))
    uniforms[name] = { value: images[k] };
  return patch(material, recipe.key, { ...recipe.edits, uniforms });
}

function form(
  { attributes, index, copies, sphere }: Shape,
  column: (k: number) => THREE.BufferAttribute,
) {
  const g =
    copies === null
      ? new THREE.BufferGeometry()
      : new THREE.InstancedBufferGeometry();
  for (const [name, k] of Object.entries(attributes))
    g.setAttribute(name, column(k));
  if (index !== null) g.setIndex(column(index));
  if (g instanceof THREE.InstancedBufferGeometry && copies !== null)
    g.instanceCount = copies;
  g.boundingSphere = ball(sphere);
  return g;
}
