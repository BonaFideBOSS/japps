// Surfaces of the models that are drawn together, each kept once in a table: a
// corner then carries a number instead of twelve bytes.
import * as THREE from "three";
import type { Edits } from "../shaders";
import type { Column } from "./parcel";

/** Attributes of coat.ts that make up a surface, four bytes each. */
const PARTS = ["aCoat", "aTint", "aGrid"] as const;
/** Surfaces beside each other, and rows of them. All of the city needs half. */
const [ACROSS, ROWS] = [64, 256];

/** A number for each corner, and the surfaces by these numbers. */
export interface Picks {
  /** Pairs, of which only the first counts: cards read four bytes at a time. */
  pick: Uint16Array<ArrayBuffer>;
  surfaces: Uint32Array<ArrayBuffer>;
}

/** Tells the surfaces of a shape apart; null if it has none. */
export function pickOut(
  attributes: Record<string, { array: ArrayLike<number> } | undefined>,
): Picks | null {
  const lists = PARTS.map((name) => attributes[name]?.array);
  if (!lists.every((list) => list instanceof Uint8Array)) return null;
  const [a, b, c] = lists.map(
    (list) => new Uint32Array(list.buffer, list.byteOffset, list.length / 4),
  );
  const pick = new Uint16Array(a.length * 2);
  const known = new Map<string, number>();
  const surfaces: number[] = [];
  let last = -1;
  for (let i = 0; i < a.length; i++) {
    // Corners come in long rows of one surface.
    if (!i || a[i] !== a[i - 1] || b[i] !== b[i - 1] || c[i] !== c[i - 1]) {
      const key = `${a[i]},${b[i]},${c[i]}`;
      last = known.get(key) ?? known.size;
      if (last === known.size) {
        known.set(key, last);
        surfaces.push(a[i], b[i], c[i]);
      }
    }
    pick[i * 2] = last;
  }
  return { pick, surfaces: new Uint32Array(surfaces) };
}

/** The table of all surfaces that were ever needed. */
export class Finishes {
  readonly texture: THREE.DataTexture;
  private words = new Uint32Array(ACROSS * 3 * ROWS);
  private known = new Map<string, number>();

  constructor() {
    const bytes = new Uint8Array(this.words.buffer);
    this.texture = new THREE.DataTexture(bytes, ACROSS * 3, ROWS);
  }

  get size() {
    return this.known.size;
  }

  /** Turns the numbers of one shape into those of the table. */
  enter({ pick, surfaces }: Picks): Column {
    const numbers = new Uint16Array(surfaces.length / 3);
    for (let k = 0; k < numbers.length; k++) {
      const three = surfaces.subarray(k * 3, k * 3 + 3);
      const key = three.join();
      let n = this.known.get(key);
      if (n === undefined) {
        // Beyond its end the table repeats the last one, rather than fail.
        n = Math.min(this.known.size, ACROSS * ROWS - 1);
        this.known.set(key, n);
        this.words.set(three, n * 3);
        this.texture.needsUpdate = true;
      }
      numbers[k] = n;
    }
    for (let i = 0; i < pick.length; i += 2) pick[i] = numbers[pick[i]];
    return { array: pick, size: 2, normalized: false, each: false };
  }

  /** Changes to a material so that it reads its surfaces from the table. */
  read(edits: Edits): Edits {
    const head = PARTS.reduce(
      (code, name) => code.replace(`attribute vec4 ${name};`, ""),
      edits.vertexHead ?? "",
    );
    const rows = PARTS.map(
      (name, k) =>
        `${name} = texelFetch(uFinishes, ivec2(int(aPick.x) % ${ACROSS} * 3 + ${k}, int(aPick.x) / ${ACROSS}), 0)`,
    );
    return {
      ...edits,
      vertexHead: `attribute vec2 aPick; uniform sampler2D uFinishes;${head}`,
      vertexNormal: `vec4 ${rows.join(", ")};\n${edits.vertexNormal ?? ""}`,
      uniforms: { ...edits.uniforms, uFinishes: { value: this.texture } },
    };
  }

  dispose() {
    this.texture.dispose();
  }
}
