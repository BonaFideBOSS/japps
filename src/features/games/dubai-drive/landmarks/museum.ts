import * as THREE from "three";
import { mirror } from "../facade";
import { fileTexture } from "../pictures";
import { patch } from "../shaders";
import type { Point } from "./kit";
import { museumGarden } from "./museum-garden";
import { GLASS, GRASS, LAMP, METAL, STONE } from "./skin";
import { circle, Solid } from "./solid";

/** Metres covered by the script sheet, see scripts/dubai-map/calligraphy.py. */
const SHEET = [116, 86];
/** Height of the middle of the ring; its top is 77 m up. */
const MIDDLE = 45.5;

/** Section through the ring at angle `a`: centre, direction and half sizes. */
function section(a: number) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const turn = -0.12;
  const [u, v] = [c * 25, s * 15.2];
  const outer = [c * 46, s * 31.5];
  // The void sits off centre, so the ring is thin above and heavy at one end.
  const inner = [
    -4 + u * Math.cos(turn) - v * Math.sin(turn),
    2.5 + u * Math.sin(turn) + v * Math.cos(turn),
  ];
  const [dx, dy] = [outer[0] - inner[0], outer[1] - inner[1]];
  const thick = Math.hypot(dx, dy) / 2;
  return {
    x: (outer[0] + inner[0]) / 2,
    y: (outer[1] + inner[1]) / 2,
    dx: dx / thick / 2,
    dy: dy / thick / 2,
    thick,
    deep: 14.2 - s * 3.2 + c * 0.8,
  };
}

function steelRing(texture: THREE.Texture) {
  const material = patch(
    new THREE.MeshStandardMaterial({ side: THREE.FrontSide }),
    "dubai-museum",
    {
      uniforms: { uScript: { value: texture } },
      vertexHead: `attribute vec2 aSkin; varying vec2 vScript, vSkin; varying vec3 vWorldP, vNormalW;`,
      vertexMain: `vScript = uv; vSkin = aSkin; vNormalW = mat3(modelMatrix) * objectNormal;
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: `varying vec2 vScript, vSkin; varying vec3 vWorldP, vNormalW; uniform sampler2D uScript;\n${mirror}
vec3 brushed(vec3 R, vec3 P) {
  // Satin steel blurs the skyline into soft bands, lawn green from below.
  vec3 T = normalize(vec3(-R.z, 0., R.x) + 1e-4);
  vec3 c = cityMirror(R, P) * .4 + cityMirror(normalize(R + T * .12 + vec3(0., .06, 0.)), P) * .3 + cityMirror(normalize(R - T * .12 - vec3(0., .06, 0.)), P) * .3;
  vec3 lawn = vec3(.16, .2, .1) * uDay;
  return mix(c, lawn, smoothstep(-.15, -.75, R.y) * smoothstep(40., 18., P.y));
}`,
      color: /* glsl */ `
vec3 V = normalize(vWorldP - cameraPosition), N = normalize(vNormalW);
vec2 sheet = vScript * vec2(${SHEET[0]}., ${SHEET[1]}.);
float px = max(fwidth(sheet.x), fwidth(sheet.y));
// Distance to the edge of the nearest stroke, in metres; positive inside.
float edge = (texture2D(uScript, vScript).r - .5) * 2.4;
float line = smoothstep(.06, .5, min(vSkin.y, 1.));
float cut = smoothstep(-px * .6 - .02, px * .6 + .02, edge - (1. - line) * 1.4);
// Panels follow the ring; their joints are hairlines.
vec2 q = vSkin * vec2(1., 1.) ;
vec2 panel = vec2(2.6, 2.6);
vec2 grid_ = vec2(q.x / panel.x, sheet.y / panel.y);
vec2 gw = fwidth(grid_);
float row = floor(grid_.y);
grid_.x += .5 * mod(row, 2.);
float seam = max(stripe(grid_.x, .014, gw.x), stripe(grid_.y, .014, gw.y));
vec2 id = floor(grid_);
float near = smoothstep(.5, .1, px);
vec3 T = normalize(vec3(-N.z, 0., N.x) + 1e-4);
vec3 n2 = normalize(N + (T * (hash12(id) - .5) + vec3(0., hash12(id + 5.) - .5, 0.)) * .03 * near);
float grain = noise4(vec2(sheet.x * .6, sheet.y * 17.)).r;
vec3 steel = vec3(.8, .82, .84) * (.94 + .1 * grain * near) * (1. - .35 * seam);
float fr = .62 + .38 * pow(1. + clamp(dot(V, n2), -1., 0.), 5.);
gGlow = steel * brushed(reflect(V, n2), vWorldP) * fr * .72 * (1. - cut);
diffuseColor.rgb = steel * .42;
// Windows sit behind the steel: a bright lip, then dark glass.
float lip = smoothstep(.0, .05, edge) * smoothstep(.2, .1, edge) * near;
vec3 glass_ = vec3(.012, .017, .022);
float gf = .06 + .94 * pow(1. + clamp(dot(V, N), -1., 0.), 5.);
diffuseColor.rgb = mix(diffuseColor.rgb, glass_ + lip * vec3(.12), cut);
gGlow += cut * gf * cityMirror(reflect(V, N), vWorldP) * (1. - uNight);
// After dark the strokes glow from edge to edge, brightest at their rims; the steel
// between them stays dark and catches only a breath of it, or the script is lost.
gGlow += cut * vec3(1., .9, .74) * uNight * (.4 + .17 * smoothstep(.5, 0., edge));
gGlow += (1. - cut) * vec3(.9, .86, .8) * exp(min(edge, 0.) * 3.6) * uNight * .035;
gRough = mix(.38, .1, cut); gMetal = .5 * (1. - cut);`,
    },
  );
  const [cols, rows] = [160, 48];
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const skin: number[] = [];
  const index: number[] = [];
  const at = (a: number, b: number) => {
    const s = section(a);
    const r = Math.cos(b) * s.thick;
    return new THREE.Vector3(
      s.x + s.dx * r,
      MIDDLE + s.y + s.dy * r,
      Math.sin(b) * s.deep,
    );
  };
  // The script is laid flat over each face and stops short of both edges.
  for (const face of [-1, 1])
    for (let i = 0; i <= cols; i++) {
      const a = (i / cols) * Math.PI * 2;
      const s = section(a);
      const length: number[] = [0];
      const beta = (j: number) => face * (j / rows) * Math.PI;
      for (let j = 1; j <= rows; j++)
        length.push(
          length[j - 1] + at(a, beta(j)).distanceTo(at(a, beta(j - 1))),
        );
      const half = length[rows] / 2;
      for (let j = 0; j <= rows; j++) {
        const b = beta(j);
        const p = at(a, b);
        const n = at(a + 1e-3, b)
          .sub(at(a - 1e-3, b))
          .cross(at(a, b + 1e-3).sub(at(a, b - 1e-3)))
          .normalize();
        const d = half - length[j];
        const [x, y] = [s.x + s.dx * d, s.y + s.dy * d];
        // Read from the road (looking along +z) left is +x.
        const u = 0.5 + (face * x) / SHEET[0];
        position.push(p.x, p.y, p.z);
        normal.push(n.x, n.y, n.z);
        uv.push(face < 0 ? u : 1 - (1 - u), 0.5 + (y - 0) / SHEET[1]);
        skin.push(
          (a * 180) / Math.PI,
          Math.min(length[j], length[rows] - length[j]),
        );
        if (!i || !j) continue;
        const q = position.length / 3 - 1;
        const w = rows + 1;
        const quad = [q - w - 1, q - 1, q, q - w];
        if (face < 0) quad.reverse();
        const [e, f, g, h] = quad;
        index.push(e, f, g, e, g, h);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aSkin", new THREE.Float32BufferAttribute(skin, 2));
  g.setIndex(index);
  return new THREE.Mesh(g, material);
}

/**
 * Half sizes and height of the hill. OpenStreetMap draws the house as a band of 139 by
 * 39 m; the lawn round it ends before the pavement of the road below.
 */
const [long, wide, high] = [66, 29, 15.5];
/** Compass bearing of the long side in OpenStreetMap, along Sheikh Zayed Road. */
const BEARING = 39.7;
/** Point of the hill at angle `a`, from its foot (0) to its crown (1). */
const at = (a: number, t: number) => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  // Superelliptic plan: full at the ends, with a crown wide enough for the ring.
  const r = (Math.abs(c) ** 2.4 + Math.abs(s) ** 2.4) ** (-1 / 2.4);
  const lift = Math.sin(t * Math.PI * 0.5) ** 1.25;
  return new THREE.Vector3(
    c * r * long * (1 - t * 0.62),
    lift * high,
    s * r * wide * (1 - t * 0.49),
  );
};

/** Planted hill over the three-storey podium, terraced and cut by the entry. */
function hill(skin: THREE.Material) {
  const solid = new Solid();
  solid.finish({ kind: GRASS, a: "#5f7040" });
  solid.sheet(
    96,
    14,
    (u, v) => at(-u * Math.PI * 2, v),
    (u, v) => [u * 300, v * 40],
    true,
  );
  const crown = Array.from({ length: 96 }, (_, i): Point => {
    const p = at((-i / 96) * Math.PI * 2, 1);
    return [p.x, p.z];
  });
  solid.finish({ kind: STONE, a: "#d9d6cf", w: 1.2, h: 1.2 });
  solid.cap(crown, high);
  // Low white wall around the foot.
  const foot = (d: number) =>
    Array.from({ length: 96 }, (_, i): Point => {
      const p = at((-i / 96) * Math.PI * 2, 0);
      const l = Math.hypot(p.x, p.z);
      return [p.x * (1 + d / l), p.z * (1 + d / l)];
    });
  solid.finish({ kind: STONE, a: "#e4e2dc", w: 2.4, h: 1.2 });
  solid.wall(foot(0.5), -1.5, 0.75).cap(foot(0.5), 0.75, false, [foot(-0.6)]);
  // Paths wind up the slopes.
  for (const [from, to, low, top] of [
    [0.5, 2.9, 0.06, 0.55],
    [3.5, 5.9, 0.1, 0.62],
  ])
    for (const [w, y, paint] of [
      [1.5, 0.16, { kind: STONE, a: "#cfc9bd", w: 1.2, h: 1.2 }],
    ] as const) {
      solid.finish(paint);
      solid.sheet(
        70,
        1,
        (u, v) => {
          const a = from + (to - from) * u;
          const p = at(a, low + (top - low) * u);
          const l = Math.hypot(p.x, p.z);
          const k = 1 + ((v - 0.5) * 2 * w) / l;
          return new THREE.Vector3(p.x * k, p.y + y + (v - 0.5) * 0.5, p.z * k);
        },
        (u, v) => [u * 90, v * 3],
      );
    }
  // Glazed entrance under a steel canopy, facing the road and facing south.
  for (const side of [-1, 1]) {
    const arc = (r: number, k: number): Point[] => {
      const list: Point[] = [];
      for (let i = 0; i <= 16; i++) {
        const u = -0.42 + (0.84 * i) / 16;
        list.push([
          Math.sin(u) * r,
          side * (wide - 8 + (Math.cos(u) - 1) * r * 0.55 + k),
        ]);
      }
      return list;
    };
    const plan = [
      ...arc(48, 8.4),
      [17, side * 12],
      [-17, side * 12],
    ] as Point[];
    solid.finish({
      kind: GLASS,
      a: "#54707c",
      b: "#c9cdce",
      w: 1.8,
      h: 2.9,
      fw: 0.05,
      fh: 0.05,
    });
    solid.wall(plan, -1, 5.8);
    const lid = [
      ...arc(50, 10.4),
      [18, side * 11],
      [-18, side * 11],
    ] as Point[];
    solid.finish({ kind: METAL, a: "#d7dadb", w: 2.4, h: 2.4 });
    solid.wall(lid, 5.8, 6.5).cap(lid, 5.8, true);
    solid.finish({ kind: GRASS, a: "#5f7040" });
    solid.cap(lid, 6.5);
    solid.finish({ kind: LAMP, a: "#dfe2e2", b: "#ffe2b0" });
    solid.wall(arc(48.6, 9.4).concat(arc(48.4, 9.2).reverse()), 5.55, 5.8);
  }
  // Drum of glass that carries the ring up out of the hill.
  solid.finish({
    kind: GLASS,
    a: "#3c535c",
    b: "#d2d6d7",
    w: 2,
    h: 3.4,
    fw: 0.05,
    fh: 0.06,
  });
  solid.wall(
    circle(1, 64).map(([x, z]): Point => [x * 27 + 3, z * 14.5]),
    high - 0.5,
    high + 3.6,
  );
  return solid.build(skin);
}

/** Museum of the Future: a silver ring on a green hill, wrapped in script. */
export function museumOfTheFuture(skin: THREE.Material) {
  const group = new THREE.Group();
  const texture = fileTexture("/dubai/museum.webp");
  texture.anisotropy = 8;
  texture.generateMipmaps = true;
  group.add(steelRing(texture), hill(skin), ...museumGarden(at, wide).children);
  // The long side follows Sheikh Zayed Road; its front (-z) faces the road.
  group.rotation.y = ((90 - BEARING) * Math.PI) / 180;
  return group;
}
