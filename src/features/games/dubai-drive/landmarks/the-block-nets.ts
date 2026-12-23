// Camouflage nets that hang between palms and posts all over The Block: cloth
// full of holes, sagging, with light falling through.
import * as THREE from "three";
import { fading } from "../layers";
import { patch } from "../shaders";
import type { Vec } from "./coat";

let cloth: THREE.MeshStandardMaterial | null = null;
function material() {
  cloth ??= patch(
    new THREE.MeshStandardMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    "dubai-net",
    {
      vertexHead:
        "attribute vec3 aDye; attribute vec2 aSpot; varying vec3 vDye; varying vec2 vSpot;",
      vertexMain: "vDye = aDye; vSpot = aSpot;",
      fragmentHead: "varying vec3 vDye; varying vec2 vSpot;",
      color: /* glsl */ `
float px = max(length(dFdx(vSpot)), length(dFdy(vSpot)));
float near = smoothstep(.05, .014, px);
vec4 a = noise4(vSpot * 21.), b = noise4(vSpot * 43. + 3.);
// Cut leaves of cloth on a thin square mesh.
float leafy = smoothstep(.44, .5, a.r * .65 + b.g * .35);
vec2 q = vSpot / .12;
float cord = max(stripe(q.x, .1, px / .12), stripe(q.y, .1, px / .12));
diffuseColor = vec4(vDye * (.55 + .6 * mix(.5, b.r, near)), mix(.8, max(leafy, cord * .9), near));
gGlow += diffuseColor.rgb * (.12 * uDay + .05 * uNight);
gRough = .9;`,
    },
  );
  return cloth;
}

export const TEAL = [0.014, 0.17, 0.145];
export const PLUM = [0.17, 0.035, 0.1];
export const NIGHT = [0.02, 0.05, 0.12];

export class Nets {
  private position: number[] = [];
  private spot: number[] = [];
  private dye: number[] = [];
  private index: number[] = [];

  /** Cloth between four corners (repeat one for a triangle), hanging by `sag`. */
  hang([a, b, c, d]: Vec[], sag: number, dye: number[], n = 6) {
    const base = this.position.length / 3;
    const wide = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const deep = Math.hypot(d[0] - a[0], d[2] - a[2]);
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const [u, v] = [i / n, j / n];
        const at = [0, 1, 2].map(
          (k) =>
            (a[k] * (1 - u) + b[k] * u) * (1 - v) +
            (d[k] * (1 - u) + c[k] * u) * v,
        );
        // Edges sag a little too, the middle most.
        const dip =
          sag *
          (0.75 * 16 * u * (1 - u) * v * (1 - v) + u * (1 - u) + v * (1 - v));
        this.position.push(at[0], at[1] - dip, at[2]);
        this.spot.push(u * wide, v * deep);
        this.dye.push(...dye);
        const k = base + j * (n + 1) + i;
        if (i < n && j < n)
          this.index.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1);
      }
  }

  build() {
    const g = new THREE.BufferGeometry();
    const put = (name: string, v: number[], size: number) =>
      g.setAttribute(
        name,
        new THREE.BufferAttribute(new Float32Array(v), size),
      );
    put("position", this.position, 3);
    put("aSpot", this.spot, 2);
    put("aDye", this.dye, 3);
    g.setIndex(this.index);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, material());
    mesh.userData.ghost = true;
    return fading(mesh, 900);
  }
}
