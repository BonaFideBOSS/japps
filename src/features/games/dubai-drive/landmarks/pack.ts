// Takes a finished model apart in the worker, see parcel.ts.
import * as THREE from "three";
import { extent } from "../layers";
import { recipes } from "../shaders";
import { closeUpOf } from "./close-up";
import type {
  Column,
  Numbers,
  Paint,
  Parcel,
  PictureData,
  Ref,
  Shape,
  Thing,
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

/** Reads a picture as rows of pixels from the top of its texture coordinates. */
export type Read = (
  texture: THREE.Texture,
) => Promise<Pick<PictureData, "width" | "height" | "pixels">>;

/**
 * Whoever cannot be described by a parcel throws, and the page builds that model
 * itself; nothing is left out silently.
 */
export class Packer {
  /** What the page already has, by number or by name. */
  private known = new WeakMap<object, Ref>();
  private count = 0;
  private read: Read;
  /** Draws the ground of a close-up, by its number. */
  readonly drawings = new Map<number, (scale: number) => HTMLCanvasElement>();

  constructor(names: Record<string, object>, read: Read) {
    this.read = read;
    for (const [name, thing] of Object.entries(names))
      this.known.set(thing, name);
  }

  /** `passing` models are made anew each time, so nothing of them is kept. */
  async pack(group: THREE.Group, passing = false): Promise<Parcel> {
    const parcel: Parcel = {
      turn: group.quaternion.toArray(),
      y: group.position.y,
      things: [],
      columns: [],
      shapes: [],
      paints: [],
      pictures: [],
    };
    const box = new Box(parcel, this.known, () => ++this.count);
    parcel.things = group.children.map((o) => box.thing(o));
    for (const [texture, id] of box.textures) {
      const settings: PictureData["settings"] = {};
      for (const key of SETTINGS) settings[key] = texture[key];
      parcel.pictures.push({ id, settings, ...(await this.read(texture)) });
    }
    // Only now is it certain that the page will get to know all this.
    for (const [thing, id] of box.added)
      if (!passing || !(thing instanceof THREE.BufferGeometry))
        this.known.set(thing, id);
    for (const [id, draw] of box.drawings) this.drawings.set(id, draw);
    return parcel;
  }
}

/** One parcel while it is being filled. */
class Box {
  readonly added = new Map<object, number>();
  readonly textures = new Map<THREE.Texture, number>();
  readonly drawings = new Map<number, (scale: number) => HTMLCanvasElement>();
  private columns = new Map<object, number>();
  private parcel: Parcel;
  private known: WeakMap<object, Ref>;
  private next: () => number;

  constructor(parcel: Parcel, known: WeakMap<object, Ref>, next: () => number) {
    this.parcel = parcel;
    this.known = known;
    this.next = next;
  }

  /** The number of something shared; `describe` is called the first time. */
  private ref(thing: object, describe: (id: number) => void): Ref {
    const old = this.known.get(thing) ?? this.added.get(thing);
    if (old !== undefined) return old;
    const id = this.next();
    this.added.set(thing, id);
    describe(id);
    return id;
  }

  thing(o: THREE.Object3D): Thing {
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
      children: o.children.map((child) => this.thing(child)),
    };
    if (!o.matrixAutoUpdate) throw stuck("A fixed matrix");
    if (Object.values(o.userData).some((v) => Object(v) === v))
      throw stuck("A note that is no plain value");
    if (o instanceof THREE.LOD) {
      if (o.levels.some(({ object }, i) => object !== o.children[i]))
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
      const id = this.next();
      this.drawings.set(id, closeUp.draw);
      thing.closeUp = { id, plan: closeUp.plan };
    }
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
    return this.ref(g, (id) => {
      const { start, count } = g.drawRange;
      if (Object.keys(g.morphAttributes).length || start || count < Infinity)
        throw stuck("An unusual shape");
      if (!g.boundingSphere) g.computeBoundingSphere();
      const { center, radius } = g.boundingSphere as THREE.Sphere;
      const attributes: Shape["attributes"] = {};
      for (const [name, a] of Object.entries(g.attributes))
        attributes[name] = this.column(a);
      this.parcel.shapes.push({
        id,
        attributes,
        index: g.index && this.column(g.index),
        copies:
          g instanceof THREE.InstancedBufferGeometry ? g.instanceCount : null,
        sphere: [...center.toArray(), radius],
      });
    });
  }

  private paint(m: THREE.Material): Ref {
    return this.ref(m, (id) => {
      const type = m.type as Paint["type"];
      const plainest = fresh[type] as object as Record<string, unknown>;
      if (!plainest) throw stuck(m.type);
      const paint: Paint = {
        id,
        type,
        plain: {},
        colors: {},
        pictures: {},
        recipe: this.recipe(m),
      };
      for (const [key, value] of Object.entries(m)) {
        if (OWN.includes(key)) continue;
        // Behind some settings stands a hidden one with a line before its name.
        const name = key.replace(/^_/, "");
        if (value instanceof THREE.Color) paint.colors[name] = value.toArray();
        else if (value instanceof THREE.Texture)
          paint.pictures[name] = this.picture(value);
        else if (same(value, plainest[key])) continue;
        else if (typeof value === "function") {
          if (!paint.recipe) throw stuck(`${m.type}.${key}`);
        } else if (value === null || typeof value !== "object")
          paint.plain[name] = value;
        else throw stuck(`${m.type}.${key}`);
      }
      this.parcel.paints.push(paint);
    });
  }

  private recipe(m: THREE.Material): Paint["recipe"] {
    const recipe = recipes.get(m);
    if (!recipe) return null;
    const { uniforms = {}, ...edits } = recipe.edits;
    const pictures: Record<string, number> = {};
    const values: Record<string, number> = {};
    for (const [name, { value }] of Object.entries(uniforms))
      if (value instanceof THREE.Texture) pictures[name] = this.picture(value);
      else if (typeof value === "number") values[name] = value;
      else throw stuck(`The value of ${name}`);
    return { key: recipe.key, edits: { ...edits }, pictures, values };
  }

  private picture(texture: THREE.Texture): number {
    const { offset, repeat, rotation, premultiplyAlpha } = texture;
    if (
      premultiplyAlpha ||
      rotation ||
      [offset.x, offset.y, repeat.x - 1, repeat.y - 1].some(Boolean)
    )
      throw stuck("A shifted picture");
    return this.ref(texture, (id) => {
      this.textures.set(texture, id);
    }) as number;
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

/** The arrays of a parcel, to be handed over instead of copied. */
export function gifts(parcel: Parcel): ArrayBuffer[] {
  const list = [...parcel.columns.map((c) => c.array)];
  list.push(...parcel.pictures.map((p) => p.pixels));
  const look = ({ copies, children }: Thing) => {
    if (copies) list.push(copies.place.array);
    if (copies?.color) list.push(copies.color.array);
    children.forEach(look);
  };
  parcel.things.forEach(look);
  return [...new Set(list.map(({ buffer }) => buffer))];
}
