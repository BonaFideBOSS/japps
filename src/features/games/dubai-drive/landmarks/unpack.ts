// Puts models from the worker together again on the page, see parcel.ts. Only
// objects are made here; no number is touched and nothing is measured.
import * as THREE from "three";
import { patch } from "../shaders";
import type { CloseUp } from "./close-up";
import type { Column, Paint, Parcel, Ref, Shape, Thing } from "./parcel";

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

/** Keeps what several models share for as long as the world stands. */
export class Shelf {
  private stock = new Map<
    Ref,
    THREE.BufferGeometry | THREE.Material | THREE.Texture
  >();
  private closeUp: (mesh: THREE.Mesh, id: number, plan: CloseUp) => void;

  constructor(
    /** What the page has of its own, by the names the worker was told. */
    names: Record<string, THREE.BufferGeometry | THREE.Material>,
    /** Called for ground of which there is a sharper picture. */
    closeUp: (mesh: THREE.Mesh, id: number, plan: CloseUp) => void,
  ) {
    for (const [name, thing] of Object.entries(names))
      this.stock.set(name, thing);
    this.closeUp = closeUp;
  }

  private take<T>(ref: Ref | undefined, kind: abstract new () => T): T {
    const thing = ref !== undefined && this.stock.get(ref);
    if (thing instanceof kind) return thing;
    throw new Error(`A parcel lacks its part ${ref}`);
  }

  /** `passing` models take their shapes along when they are taken down. */
  open(parcel: Parcel, passing = false): THREE.Object3D[] {
    for (const { id, width, height, pixels, settings } of parcel.pictures) {
      const texture = new THREE.DataTexture(pixels, width, height);
      this.stock.set(id, Object.assign(texture, settings));
      texture.needsUpdate = true;
    }
    for (const paint of parcel.paints)
      this.stock.set(paint.id, this.mix(paint));
    const columns = parcel.columns.map(attribute);
    for (const shape of parcel.shapes)
      this.stock.set(shape.id, form(shape, columns));
    const things = parcel.things.map((thing) => this.stand(thing));
    if (passing) for (const { id } of parcel.shapes) this.stock.delete(id);
    return things;
  }

  private mix({ type, plain, colors, pictures, recipe }: Paint) {
    const material =
      type === "MeshBasicMaterial"
        ? new THREE.MeshBasicMaterial(plain)
        : new THREE.MeshStandardMaterial(plain);
    const own = material as unknown as Record<string, unknown>;
    for (const [name, rgb] of Object.entries(colors))
      own[name] = new THREE.Color().fromArray(rgb);
    for (const [name, id] of Object.entries(pictures))
      own[name] = this.take(id, THREE.Texture);
    if (!recipe || !(material instanceof THREE.MeshStandardMaterial))
      return material;
    const uniforms: Record<string, THREE.IUniform> = {};
    for (const [name, value] of Object.entries(recipe.values))
      uniforms[name] = { value };
    for (const [name, id] of Object.entries(recipe.pictures))
      uniforms[name] = { value: this.take(id, THREE.Texture) };
    return patch(material, recipe.key, { ...recipe.edits, uniforms });
  }

  private stand(thing: Thing): THREE.Object3D {
    const { type, at, flags, layers, notes, children, levels } = thing;
    const o =
      type === "Mesh" || type === "InstancedMesh"
        ? this.mesh(thing)
        : make[type]();
    if (at) {
      o.position.fromArray(at);
      o.quaternion.fromArray(at, 3);
      o.scale.fromArray(at, 7);
    }
    Object.assign(o, flags);
    o.layers.mask = layers;
    Object.assign(o.userData, notes);
    const parts = children.map((child) => this.stand(child));
    if (o instanceof THREE.LOD)
      levels?.forEach((level, i) => {
        o.addLevel(parts[i], ...level);
      });
    else if (parts.length) o.add(...parts);
    return o;
  }

  private mesh({ shape, paint, shadow, copies, closeUp }: Thing) {
    const geometry = this.take(shape, THREE.BufferGeometry);
    const material = this.take(paint, THREE.Material);
    let mesh: THREE.Mesh;
    if (copies) {
      const many = new THREE.InstancedMesh(geometry, material, 0);
      many.instanceMatrix = attribute(
        copies.place,
      ) as THREE.InstancedBufferAttribute;
      many.count = many.instanceMatrix.count;
      if (copies.color)
        many.instanceColor = attribute(
          copies.color,
        ) as THREE.InstancedBufferAttribute;
      many.boundingSphere = ball(copies.sphere);
      mesh = many;
    } else mesh = new THREE.Mesh(geometry, material);
    if (shadow !== undefined)
      mesh.customDepthMaterial = this.take(shadow, THREE.Material);
    if (closeUp) this.closeUp(mesh, closeUp.id, closeUp.plan);
    return mesh;
  }

  /** Shapes go with the scene they stand in. */
  dispose() {
    for (const [ref, thing] of this.stock)
      if (typeof ref === "number" && !(thing instanceof THREE.BufferGeometry))
        thing.dispose();
    this.stock.clear();
  }
}

function form(
  { attributes, index, copies, sphere }: Shape,
  columns: THREE.BufferAttribute[],
) {
  const g =
    copies === null
      ? new THREE.BufferGeometry()
      : new THREE.InstancedBufferGeometry();
  for (const [name, k] of Object.entries(attributes))
    g.setAttribute(name, columns[k]);
  if (index !== null) g.setIndex(columns[index]);
  if (g instanceof THREE.InstancedBufferGeometry && copies !== null)
    g.instanceCount = copies;
  g.boundingSphere = ball(sphere);
  return g;
}
