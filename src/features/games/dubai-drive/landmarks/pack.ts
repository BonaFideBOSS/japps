// Takes a finished model apart in the worker, see parcel.ts.
import * as THREE from "three";
import { extent } from "../layers";
import { recipes } from "../shaders";
import { closeUpOf } from "./close-up";
import { pickOut } from "./finishes";
import {
  type Column,
  JOINED,
  type Numbers,
  type Paint,
  type Parcel,
  type PictureData,
  type Ref,
  type Step,
  type Thing,
} from "./parcel";

/** What an object may have of its own besides its place. */
const FLAGS = [
  "name",
  "visible",
  "castShadow",
  "receiveShadow",
  "frustumCulled",
  "renderOrder",
] as const;
const SETTINGS = [
  "mapping",
  "channel",
  "wrapS",
  "wrapT",
  "magFilter",
  "minFilter",
  "anisotropy",
  "generateMipmaps",
  "colorSpace",
] as const;

const blank = new THREE.Object3D();
const fresh = {
  MeshStandardMaterial: new THREE.MeshStandardMaterial(),
  MeshBasicMaterial: new THREE.MeshBasicMaterial(),
};
/** Settings of a material that belong to it alone or follow from the rest. */
const OWN = ["uuid", "type", "version", "userData", "_listeners"];

const same = (a: unknown, b: unknown) =>
  a === b ||
  (typeof a === "object" &&
    typeof b === "object" &&
    JSON.stringify(a) === JSON.stringify(b));
const stuck = (what: string) => new Error(`${what} cannot leave the worker`);

/**
 * Reads a picture as rows of pixels from the top of its texture coordinates. An
 * `opaque` one may come packed.
 */
export type Read = (
  texture: THREE.Texture,
  opaque: boolean,
) => Promise<Pick<PictureData, "width" | "height" | "pixels">>;
/** Draws the ground of a close-up in so many points per metre. */
export type Draw = (scale: number) => HTMLCanvasElement;

/**
 * Whoever cannot be described by a parcel throws; nothing is left out silently.
 * `names` are the things that the page has as well.
 */
export async function pack(
  group: THREE.Group,
  step: Step,
  names: Map<object, string>,
  read: Read,
): Promise<{ parcel: Parcel; drawings: Draw[] }> {
  const box = new Box(names, step);
  const { parcel, drawings } = box;
  parcel.turn = group.quaternion.toArray();
  parcel.y = group.position.y;
  const start = new THREE.Matrix4();
  for (const child of group.children) {
    const thing = box.thing(child, start, 0);
    if (thing) parcel.things.push(thing);
  }
  const { pictures, paints } = parcel;
  let nth = 0;
  for (const [texture, { opaque }] of box.textures) {
    const settings: PictureData["settings"] = {};
    for (const key of SETTINGS) settings[key] = texture[key];
    const picture = { settings, ...(await read(texture, opaque)) };
    pictures[nth++] = { key: keyOf(picture), ...picture };
  }
  // Two materials are the same if all is, down to the pixels of their pictures.
  const named = (list: Record<string, number> = {}) =>
    Object.entries(list).map(([name, k]) => [name, pictures[k].key]);
  for (const paint of paints) {
    const { recipe } = paint;
    const all = [
      { ...paint, pictures: named(paint.pictures) },
      { ...recipe, pictures: named(recipe?.pictures) },
    ];
    const text = new TextEncoder().encode(JSON.stringify(all));
    paint.key = `${recipe?.key ?? paint.type},${digest([text])}`;
  }
  return { parcel, drawings };
}

/** A number for each picture or text, so that equal ones are found. */
function digest(parts: Uint8Array[]) {
  let [a, b] = [2166136261, 5381];
  const mix = (v: number) => {
    a = Math.imul(a ^ v, 16777619);
    b = (Math.imul(b, 33) + v) | 0;
  };
  for (const { buffer, byteOffset, byteLength } of parts) {
    const words = new Uint32Array(buffer, byteOffset, byteLength >> 2);
    for (let i = 0; i < words.length; i++) mix(words[i]);
    mix(byteLength);
  }
  return `${a},${b}`;
}
function keyOf({ width, height, pixels, settings }: Omit<PictureData, "key">) {
  const parts =
    pixels instanceof Uint8Array ? [pixels] : pixels.levels.map((l) => l.data);
  return [width, height, digest(parts), JSON.stringify(settings)].join();
}

/** One parcel while it is being filled. */
class Box {
  readonly parcel: Parcel = {
    turn: [],
    y: 0,
    things: [],
    blocks: [],
    columns: [],
    shapes: [],
    paints: [],
    pictures: [],
  };
  readonly drawings: Draw[] = [];
  readonly textures = new Map<
    THREE.Texture,
    { nth: number; opaque: boolean }
  >();
  private columns = new Map<object, number>();
  private shapes = new Map<object, number>();
  private slims = new Map<object, number>();
  private paints = new Map<object, number>();
  private names: Map<object, string>;
  private step: Step;

  constructor(names: Map<object, string>, step: Step) {
    this.names = names;
    this.step = step;
  }

  /** The place of something in a list; `describe` adds it the first time. */
  private ref(
    thing: object,
    list: Map<object, number>,
    places: unknown[],
    describe: () => void,
  ): Ref {
    const old = this.names.get(thing) ?? list.get(thing);
    if (old !== undefined) return old;
    list.set(thing, places.length);
    const nth = places.length;
    describe();
    return nth;
  }

  /**
   * Describes an object, or puts it among the blocks that are drawn with their
   * neighbours. Null if nothing of it belongs to this step.
   */
  thing(
    o: THREE.Object3D,
    outer: THREE.Matrix4,
    /** Metres up to which it shows, 0 for always. */
    reach: number,
  ): Thing | null {
    const fades = o instanceof THREE.LOD && Boolean(o.userData.reach);
    if (fades && this.step === "early") return null;
    if (!o.matrixAutoUpdate) throw stuck("A fixed matrix");
    if (Object.values(o.userData).some((v) => Object(v) === v))
      throw stuck("A note that is no plain value");
    o.updateMatrix();
    const inner = new THREE.Matrix4().multiplyMatrices(outer, o.matrix);
    if (fades) reach = o.userData.reach;
    const due = this.step === "early" || reach > 0;
    if (o instanceof THREE.Mesh) {
      if (!due) return null;
      if (this.join(o, inner, reach)) return null;
    }
    const children = o.children.map((child) => this.thing(child, inner, reach));
    // The far level of a part that fades is always empty.
    const [near] = children;
    if (fades ? !near : !(o instanceof THREE.Mesh) && !children.some(Boolean))
      return null;
    return this.describe(
      o,
      fades
        ? [near as Thing, blankThing()]
        : children.filter((c) => c !== null),
    );
  }

  /** Whether a mesh can be drawn in one go with others of its material. */
  private join(o: THREE.Mesh, at: THREE.Matrix4, reach: number) {
    const paint = this.names.get(o.material as THREE.Material);
    const plain =
      o.type === "Mesh" &&
      !(o instanceof THREE.InstancedMesh) &&
      !(o.geometry instanceof THREE.InstancedBufferGeometry) &&
      !o.children.length &&
      !Object.keys(o.userData).length &&
      o.layers.mask === 1 &&
      !o.customDepthMaterial &&
      o.geometry.index &&
      !closeUpOf(o) &&
      FLAGS.every((key) => key === "name" || o[key] === blank[key]);
    if (!paint || !JOINED.includes(paint) || !plain) return false;
    const shape = this.slim(o.geometry);
    if (shape === null) return false;
    this.parcel.blocks.push({ shape, paint, at: at.toArray(), reach });
    return true;
  }

  private describe(o: THREE.Object3D, children: Thing[]): Thing {
    const type = o.type as Thing["type"];
    const flags: Thing["flags"] = {};
    for (const key of FLAGS) if (o[key] !== blank[key]) flags[key] = o[key];
    const at = [
      ...o.position.toArray(),
      ...o.quaternion.toArray(),
      ...o.scale.toArray(),
    ];
    const thing: Thing = {
      type,
      at: same(at, [0, 0, 0, 0, 0, 0, 1, 1, 1, 1]) ? null : at,
      flags,
      layers: o.layers.mask,
      notes: o.userData,
      children,
    };
    if (o instanceof THREE.LOD) {
      if (
        o.levels.length !== children.length ||
        o.levels.some(({ object }, i) => object !== o.children[i])
      )
        throw stuck("An unusual level of detail");
      thing.levels = o.levels.map((l) => [l.distance, l.hysteresis]);
    } else if (o instanceof THREE.Mesh) this.mesh(o, thing);
    else if (type !== "Group" && type !== "Object3D") throw stuck(o.type);
    return thing;
  }

  private mesh(o: THREE.Mesh, thing: Thing) {
    if (Array.isArray(o.material)) throw stuck("A mesh of many materials");
    if (o.customDistanceMaterial || o.onBeforeRender !== blank.onBeforeRender)
      throw stuck("A mesh with code of its own");
    thing.paint = this.paint(o.material);
    thing.shape = this.shape(o.geometry);
    if (o.customDepthMaterial) thing.shadow = this.paint(o.customDepthMaterial);
    if (o instanceof THREE.InstancedMesh) {
      if (o.count !== o.instanceMatrix.count) throw stuck("A shortened list");
      const { center, radius } = extent(o);
      thing.copies = {
        place: column(o.instanceMatrix),
        color: o.instanceColor && column(o.instanceColor),
        sphere: [...center.toArray(), radius],
      };
    } else if (o.type !== "Mesh") throw stuck(o.type);
    const closeUp = closeUpOf(o);
    if (closeUp) {
      const nth = this.drawings.push(closeUp.draw) - 1;
      thing.closeUp = { nth, plan: closeUp.plan };
    }
  }

  /** A shape with a number for the surface of each corner, see finishes.ts. */
  private slim(g: THREE.BufferGeometry): number | null {
    const old = this.slims.get(g);
    if (old !== undefined) return old;
    const { aCoat, aTint, aGrid, ...rest } = g.attributes;
    const picks = pickOut({ aCoat, aTint, aGrid } as Record<
      string,
      THREE.BufferAttribute
    >);
    if (!picks) return null;
    const attributes: Record<string, number> = {};
    for (const [name, a] of Object.entries(rest))
      attributes[name] = this.column(a);
    const { columns, shapes } = this.parcel;
    const pick = { size: 2, normalized: false, each: false };
    attributes.aPick = columns.push({ array: picks.pick, ...pick }) - 1;
    if (!g.boundingSphere) g.computeBoundingSphere();
    const { center, radius } = g.boundingSphere as THREE.Sphere;
    const nth = shapes.push({
      attributes,
      index: g.index && this.column(g.index),
      copies: null,
      sphere: [...center.toArray(), radius],
      surfaces: picks.surfaces,
    });
    this.slims.set(g, nth - 1);
    return nth - 1;
  }

  private column(a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) {
    let place = this.columns.get(a);
    if (place === undefined) {
      place = this.parcel.columns.push(column(a)) - 1;
      this.columns.set(a, place);
    }
    return place;
  }

  private shape(g: THREE.BufferGeometry): Ref {
    return this.ref(g, this.shapes, this.parcel.shapes, () => {
      const { start, count } = g.drawRange;
      if (Object.keys(g.morphAttributes).length || start || count < Infinity)
        throw stuck("An unusual shape");
      if (!g.boundingSphere) g.computeBoundingSphere();
      const { center, radius } = g.boundingSphere as THREE.Sphere;
      const attributes: Record<string, number> = {};
      for (const [name, a] of Object.entries(g.attributes))
        attributes[name] = this.column(a);
      this.parcel.shapes.push({
        attributes,
        index: g.index && this.column(g.index),
        copies:
          g instanceof THREE.InstancedBufferGeometry ? g.instanceCount : null,
        sphere: [...center.toArray(), radius],
        surfaces: null,
      });
    });
  }

  private paint(m: THREE.Material): Ref {
    return this.ref(m, this.paints, this.parcel.paints, () => {
      const type = m.type as Paint["type"];
      const plainest = fresh[type] as object as Record<string, unknown>;
      if (!plainest) throw stuck(m.type);
      const opaque = !m.transparent && !m.alphaTest;
      const paint: Paint = {
        key: "",
        type,
        plain: {},
        colors: {},
        pictures: {},
        recipe: null,
      };
      this.parcel.paints.push(paint);
      paint.recipe = this.recipe(m);
      for (const [key, value] of Object.entries(m)) {
        if (OWN.includes(key)) continue;
        // Behind some settings stands a hidden one with a line before its name.
        const name = key.replace(/^_/, "");
        if (value instanceof THREE.Color) paint.colors[name] = value.toArray();
        else if (value instanceof THREE.Texture)
          paint.pictures[name] = this.picture(value, opaque);
        else if (same(value, plainest[key])) continue;
        else if (typeof value === "function") {
          if (!paint.recipe) throw stuck(`${m.type}.${key}`);
        } else if (value === null || typeof value !== "object")
          paint.plain[name] = value;
        else throw stuck(`${m.type}.${key}`);
      }
    });
  }

  private recipe(m: THREE.Material): Paint["recipe"] {
    const recipe = recipes.get(m);
    if (!recipe) return null;
    const { uniforms = {}, ...edits } = recipe.edits;
    const pictures: Record<string, number> = {};
    const values: Record<string, number> = {};
    for (const [name, { value }] of Object.entries(uniforms))
      if (value instanceof THREE.Texture)
        pictures[name] = this.picture(value, false);
      else if (typeof value === "number") values[name] = value;
      else throw stuck(`The value of ${name}`);
    return { key: recipe.key, edits: { ...edits }, pictures, values };
  }

  private picture(texture: THREE.Texture, opaque: boolean): number {
    const { offset, repeat, rotation, premultiplyAlpha } = texture;
    if (
      premultiplyAlpha ||
      rotation ||
      [offset.x, offset.y, repeat.x - 1, repeat.y - 1].some(Boolean)
    )
      throw stuck("A shifted picture");
    const old = this.textures.get(texture);
    if (old) {
      old.opaque &&= opaque;
      return old.nth;
    }
    const nth = this.textures.size;
    this.textures.set(texture, { nth, opaque });
    return nth;
  }
}

/** A copy that may be given away: the worker might build with the original again. */
function column(
  a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
): Column {
  if (a instanceof THREE.InterleavedBufferAttribute)
    throw stuck("An interleaved shape");
  return {
    array: a.array.slice() as Numbers,
    size: a.itemSize,
    normalized: a.normalized,
    each: a instanceof THREE.InstancedBufferAttribute,
  };
}

const blankThing = (): Thing => ({
  type: "Object3D",
  at: null,
  flags: {},
  layers: 1,
  notes: {},
  children: [],
});

/** The arrays of a parcel, to be handed over instead of copied. */
export function gifts(parcel: Parcel): ArrayBuffer[] {
  const list: ArrayBufferLike[] = parcel.columns.map((c) => c.array.buffer);
  for (const { surfaces } of parcel.shapes)
    if (surfaces) list.push(surfaces.buffer);
  for (const { pixels } of parcel.pictures)
    if (pixels instanceof Uint8Array) list.push(pixels.buffer);
    else list.push(...pixels.levels.map((l) => l.data.buffer));
  const look = ({ copies, children }: Thing) => {
    if (copies) list.push(copies.place.array.buffer);
    if (copies?.color) list.push(copies.color.array.buffer);
    children.forEach(look);
  };
  parcel.things.forEach(look);
  return [...new Set(list)] as ArrayBuffer[];
}
