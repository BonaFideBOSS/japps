// Ground of the park in Dubai International Academic City: painted courts,
// rubber playgrounds, artificial grass, sand and slabs. The paint is drawn from
// above onto one picture per place, sharp only while the viewer is close.
import * as THREE from "three";
import { packed } from "../pictures";
import { patch } from "../shaders";
import type { Vec } from "./coat";
import type { Point } from "./kit";

export type Ctx = CanvasRenderingContext2D;

export interface Plan {
  /** Corner and size of the picture in the metres of its model. */
  x: number;
  z: number;
  w: number;
  d: number;
  /** Picture points per metre close by; phones get half. */
  sharp: number;
  draw: (ctx: Ctx) => void;
}

/** What a painted surface is made of. */
export const LAY = { rubber: 0, turf: 1, sand: 2, slabs: 3, wall: 4 } as const;

function material(map: THREE.Texture) {
  return patch(
    new THREE.MeshStandardMaterial({
      map,
      roughness: 0.85,
      side: THREE.DoubleSide,
    }),
    "dubai-play",
    {
      vertexHead:
        "attribute float aKind; varying float vKind; varying vec2 vSpot;",
      vertexMain: "vKind = aKind; vSpot = position.xz + position.y * .7;",
      fragmentHead: "varying float vKind; varying vec2 vSpot;",
      color: /* glsl */ `
float px = max(length(dFdx(vSpot)), length(dFdy(vSpot)));
vec4 broad = noise4(vSpot * .11), mid = noise4(vSpot * 1.3);
vec4 fine = noise4(vSpot * 70.);
float n1 = smoothstep(.025, .004, px);
vec3 c = diffuseColor.rgb;
gRough = .8;
if (vKind < .5) {
  // Acrylic paint and rubber crumbs, a little dusty.
  c = mix(vec3(dot(c, vec3(.3, .55, .15))), c, .88) * .72;
  c *= (.93 + .09 * broad.r + .05 * mid.g) * (1. + (fine.r - .5) * .34 * n1);
  gGlow += c * uNight * .16;
} else if (vKind < 1.5) {
  float blades = mix(.5, noise4(vSpot * 34.).g * .6 + fine.g * .4, smoothstep(.05, .008, px));
  c *= .8 * (.8 + .22 * broad.r + .16 * mid.r) * (.55 + .9 * blades);
  gRough = 1.;
  gGlow += c * uNight * .12;
} else if (vKind < 2.5) {
  // Raked sand with footprints.
  float dents = noise4(vSpot * 5.).r * .6 + noise4(vSpot * 11.).g * .4;
  c *= (.86 + .16 * broad.r) * mix(1., .78 + .44 * dents, smoothstep(.2, .03, px)) * (1. + (fine.r - .5) * .2 * n1);
  gRough = 1.;
} else if (vKind < 3.5) {
  vec2 q = vSpot / vec2(.6, .3); q.x += .5 * step(.5, fract(q.y * .5));
  vec2 aa = vec2(px) / vec2(.6, .3);
  float joint = max(stripe(q.x, .02, aa.x), stripe(q.y, .04, aa.y));
  c *= .82 * (.88 + .1 * broad.r + .16 * (hash12(floor(q)) - .5) * smoothstep(.3, .06, px)) * (1. - .3 * joint);
} else {
  c *= .74 + .08 * mid.r;
  gGlow += c * uNight * .3;
}
diffuseColor.rgb = c;`,
    },
  );
}

/** Ground and walls that share one picture. */
export class Painted {
  private position: number[] = [];
  private uv: number[] = [];
  private kind: number[] = [];
  private index: number[] = [];

  private plan: Plan;
  constructor(plan: Plan) {
    this.plan = plan;
  }

  private corner([x, y, z]: Vec, u: number, v: number, kind: number) {
    const { plan } = this;
    this.position.push(x, y, z);
    this.uv.push((u - plan.x) / plan.w, (v - plan.z) / plan.d);
    this.kind.push(kind);
  }

  /** Level ground that shows the picture right below it. */
  flat(ring: Point[], y: number, kind: number, holes: Point[][] = []) {
    const flat = (r: Point[]) => r.map(([x, z]) => new THREE.Vector2(x, z));
    const base = this.position.length / 3;
    const all = [ring, ...holes].flat();
    for (const [x, z] of all) this.corner([x, y, z], x, z, kind);
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(
      flat(ring),
      holes.map(flat),
    )) {
      const [p, q, r] = [all[a], all[b], all[c]];
      const up =
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) < 0;
      this.index.push(base + a, base + (up ? b : c), base + (up ? c : b));
    }
  }

  /** An upright panel from a to b that shows the part [u, v, w, h]. */
  wall(
    a: Vec,
    b: Vec,
    high: number,
    [u, v, w, h]: number[],
    kind: number = LAY.wall,
  ) {
    const base = this.position.length / 3;
    this.corner(a, u, v + h, kind);
    this.corner(b, u + w, v + h, kind);
    this.corner([b[0], b[1] + high, b[2]], u + w, v, kind);
    this.corner([a[0], a[1] + high, a[2]], u, v, kind);
    this.index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  build() {
    const { plan } = this;
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(this.position), 3),
    );
    g.setAttribute(
      "uv",
      new THREE.BufferAttribute(new Float32Array(this.uv), 2),
    );
    g.setAttribute(
      "aKind",
      new THREE.BufferAttribute(new Uint8Array(this.kind), 1),
    );
    g.setIndex(this.index);
    g.computeVertexNormals();
    const drawn = (scale: number) => {
      const canvas = document.createElement("canvas");
      // Packed pictures come in blocks of four.
      canvas.width = Math.ceil((plan.w * scale) / 4) * 4;
      canvas.height = Math.ceil((plan.d * scale) / 4) * 4;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(canvas.width / plan.w, canvas.height / plan.d);
        ctx.translate(-plan.x, -plan.z);
        plan.draw(ctx);
      }
      return canvas;
    };
    const plain = (canvas: HTMLCanvasElement) => {
      const map: THREE.Texture = new THREE.CanvasTexture(canvas);
      map.flipY = false;
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      return map;
    };
    const small = plain(drawn(5));
    const m = material(small);
    const mesh = new THREE.Mesh(g, m);
    let sharp: THREE.Texture | null = null;
    let near = false;
    const middle = new THREE.Vector3();
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const sharpen = async () => {
      const canvas = drawn(plan.sharp / (coarse ? 2 : 1));
      const next = (await packed(canvas, false)) ?? plain(canvas);
      // The viewer may have driven on meanwhile.
      if (!near || sharp) next.dispose();
      else m.map = sharp = next;
    };
    const reach = 90 + Math.hypot(plan.w, plan.d) / 2;
    g.computeBoundingSphere();
    mesh.onBeforeRender = (_renderer, _scene, camera) => {
      const { center } = g.boundingSphere as THREE.Sphere;
      const d = middle
        .copy(center)
        .applyMatrix4(mesh.matrixWorld)
        .distanceTo(camera.position);
      if (!near && d < reach) {
        near = true;
        void sharpen();
      } else if (near && d > reach + 60) {
        near = false;
        sharp?.dispose();
        sharp = null;
        m.map = small;
      }
    };
    return mesh;
  }
}

export const area = (ctx: Ctx, color: string, ring: Point[]) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, z] of ring) ctx.lineTo(x, z);
  ctx.closePath();
  ctx.fill();
};
export const block = (
  ctx: Ctx,
  color: string,
  x: number,
  z: number,
  w: number,
  d: number,
) => {
  ctx.fillStyle = color;
  ctx.fillRect(x, z, w, d);
};
export const line = (
  ctx: Ctx,
  color: string,
  wide: number,
  points: Point[],
  dash: number[] = [],
) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = wide;
  ctx.setLineDash(dash);
  ctx.beginPath();
  for (const [x, z] of points) ctx.lineTo(x, z);
  ctx.stroke();
  ctx.setLineDash([]);
};
export const frame = (
  ctx: Ctx,
  color: string,
  wide: number,
  x: number,
  z: number,
  w: number,
  d: number,
) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = wide;
  ctx.strokeRect(x, z, w, d);
};
export const disc = (
  ctx: Ctx,
  color: string,
  x: number,
  z: number,
  r: number,
) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, z, r, 0, 7);
  ctx.fill();
};
export const arc = (
  ctx: Ctx,
  color: string,
  wide: number,
  x: number,
  z: number,
  r: number,
  from = 0,
  to = Math.PI * 2,
  dash: number[] = [],
) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = wide;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.arc(x, z, r, from, to);
  ctx.stroke();
  ctx.setLineDash([]);
};
/** Capitals `high` metres tall around (x, z), squeezed to `length`. */
export const words = (
  ctx: Ctx,
  color: string,
  text: string,
  x: number,
  z: number,
  turn: number,
  length: number,
  high: number,
  weight = 800,
) => {
  ctx.save();
  ctx.translate(x, z);
  ctx.rotate(turn);
  ctx.font = `${weight} 100px 'Helvetica Neue', Arial, sans-serif`;
  ctx.scale(length / ctx.measureText(text).width, high / 72);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 36);
  ctx.restore();
};
/** Colour with an edge along a curve through points. */
export const ribbon = (
  ctx: Ctx,
  color: string,
  wide: number,
  points: Point[],
  edge = "",
) => {
  const pass = (c: string, w: number) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.lineJoin = "round";
    ctx.beginPath();
    points.forEach(([x, z], i) => {
      const next = points[i + 1];
      if (!i) ctx.moveTo(x, z);
      else if (!next) ctx.lineTo(x, z);
      else ctx.quadraticCurveTo(x, z, (x + next[0]) / 2, (z + next[1]) / 2);
    });
    ctx.stroke();
  };
  if (edge) pass(edge, wide + 0.24);
  pass(color, wide);
};
