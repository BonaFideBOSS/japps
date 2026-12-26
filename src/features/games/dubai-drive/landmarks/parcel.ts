// A hand-made model on its way from the worker that built it to the page: plain
// numbers and names, of which the large arrays change hands without a copy.
// Every parcel is complete, so it does not matter which worker packed it.
import type { PackedPicture } from "../compress";
import type { CloseUp } from "./close-up";

export type Numbers =
  | Float32Array<ArrayBuffer>
  | Uint32Array<ArrayBuffer>
  | Uint16Array<ArrayBuffer>
  | Uint8Array<ArrayBuffer>
  | Int8Array<ArrayBuffer>
  | Int16Array<ArrayBuffer>;

/** Models come in two steps, see `stage` in layers.ts. */
export type Step = "early" | "late";

/**
 * A place in one of the lists of the parcel. A name stands for something the
 * page has of its own.
 */
export type Ref = number | string;

export interface Column {
  array: Numbers;
  size: number;
  normalized: boolean;
  /** One entry for each copy of the shape instead of one for each corner. */
  each: boolean;
}
export interface Shape {
  /** Places in `Parcel.columns`, by the name of the attribute. */
  attributes: Record<string, number>;
  index: number | null;
  /** How many copies are drawn of a shape that places itself. */
  copies: number | null;
  /** Middle and radius. */
  sphere: number[];
  /** What the numbers in `aPick` stand for, see finishes.ts. */
  surfaces: Uint32Array<ArrayBuffer> | null;
}
export interface PictureData {
  /** The same for the same picture, whichever worker drew it. */
  key: string;
  width: number;
  height: number;
  /** Large opaque ones are packed on the way, see compress.ts. */
  pixels: Uint8Array<ArrayBuffer> | PackedPicture;
  settings: Record<string, string | number | boolean>;
}
export interface Paint {
  /** The same for the same material, whichever worker made it. */
  key: string;
  type: "MeshStandardMaterial" | "MeshBasicMaterial";
  /** Only what differs from a new material. */
  plain: Record<string, unknown>;
  colors: Record<string, number[]>;
  pictures: Record<string, number>;
  /** Changes to the shader, see `patch` in shaders.ts. */
  recipe: {
    key: string;
    edits: Record<string, string>;
    /** Pictures among its uniforms, and plain values. */
    pictures: Record<string, number>;
    values: Record<string, number>;
  } | null;
}

/** One object of the scene with all that hangs on it. */
export interface Thing {
  type: "Object3D" | "Group" | "LOD" | "Mesh" | "InstancedMesh";
  /** Place, turn as a quaternion, and scale, if any is out of the ordinary. */
  at: number[] | null;
  flags: Record<string, string | number | boolean>;
  layers: number;
  notes: Record<string, unknown>;
  children: Thing[];
  /** Distance and hysteresis of each level, whose objects are the children. */
  levels?: [number, number][];
  shape?: Ref;
  paint?: Ref;
  /** Material for the shadow maps. */
  shadow?: Ref;
  copies?: { place: Column; color: Column | null; sphere: number[] };
  /** Number of the sharper picture among those of this parcel. */
  closeUp?: { nth: number; plan: CloseUp };
}

/** Part of a model that is drawn together with its neighbours, see quarter.ts. */
export interface Block {
  shape: number;
  /** One of `JOINED`. */
  paint: string;
  /** Matrix in the coordinates of the model. */
  at: number[];
  /** Metres up to which it shows, 0 for always; see `fading`. */
  reach: number;
}
/** Names of the materials whose meshes are drawn together. */
export const JOINED = ["coat", "walk"];

export interface Parcel {
  /** Turn of the whole model, and its height if it was surveyed. */
  turn: number[];
  y: number;
  things: Thing[];
  blocks: Block[];
  columns: Column[];
  shapes: Shape[];
  paints: Paint[];
  pictures: PictureData[];
}
