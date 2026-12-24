// Asphalt, car-park bays, red drop-off zones and arrows of a raised deck, drawn
// from above onto one picture that covers the deck and its ramp.
import * as THREE from "three";
import {
  type Deck,
  gatesAt,
  hallAt,
  hasLanes,
  island,
  LANE,
  laneAt,
  rampAt,
  WAY,
} from "../decks";
import { type Bay, deckBays, rearBays } from "../parking";
import { patch } from "../shaders";
import { hasCloseUp, plainTexture } from "./close-up";

/** The picture's corner and size in the deck's own metres. */
const sheetOf = (deck: Deck) => ({
  x: -84,
  z: -98,
  w: 168,
  d: Math.ceil(deck.end) + 106,
});

/** Coats of newer asphalt, by eye from pictures of 2021: blue-grey ones. */
const COATS: Record<string, { ring?: string; west?: string }> = {
  K: { ring: "#4f5a66" },
  T: { west: "#8b93a0" },
  U: { west: "#8b93a0" },
};

const ASPHALT = "#6d6861";
const ORANGE = "#b3682f";
const RED = "#8f4b40";
const YELLOW = "#cf9f4a";
const WHITE = "#d9d5ca";

type Ctx = CanvasRenderingContext2D;

function arrow(ctx: Ctx, x: number, z: number, turn: number, bend = 0) {
  ctx.save();
  ctx.translate(x, z);
  ctx.rotate(turn);
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  if (bend) {
    ctx.scale(bend, 1);
    for (const [u, v] of [
      [-0.1, 2],
      [0.12, 2],
      [0.12, -0.4],
      [0.9, -0.4],
      [0.9, 0.1],
      [1.9, -0.55],
      [0.9, -1.2],
      [0.9, -0.7],
      [-0.1, -0.7],
    ])
      ctx.lineTo(u, v);
  } else
    for (const [u, v] of [
      [-0.1, 2.2],
      [0.1, 2.2],
      [0.1, -0.6],
      [0.45, -0.6],
      [0, -2.2],
      [-0.45, -0.6],
      [-0.1, -0.6],
    ])
      ctx.lineTo(u, v);
  ctx.fill();
  ctx.restore();
}

/** Red ground with yellow stripes across it, as between two carriageways. */
function hatch(
  ctx: Ctx,
  corners: [number, number][],
  slope: number,
  ground: string,
) {
  const path = new Path2D();
  for (const [x, z] of corners) path.lineTo(x, z);
  path.closePath();
  ctx.fillStyle = ground;
  ctx.fill(path);
  ctx.save();
  ctx.clip(path);
  ctx.strokeStyle = YELLOW;
  ctx.lineWidth = 0.14;
  ctx.beginPath();
  for (let k = -25; k < 25; k++) {
    ctx.moveTo(corners[0][0] + k * 1.5 - 30, corners[0][1] - 30 * slope);
    ctx.lineTo(corners[0][0] + k * 1.5 + 30, corners[0][1] + 30 * slope);
  }
  ctx.stroke();
  ctx.restore();
  ctx.lineWidth = 0.2;
  ctx.strokeStyle = YELLOW;
  ctx.stroke(path);
}

function words(
  ctx: Ctx,
  text: string,
  x: number,
  z: number,
  turn: number,
  length: number,
  high: number,
) {
  ctx.save();
  ctx.translate(x, z);
  ctx.rotate(turn);
  ctx.font = "600 10px 'Helvetica Neue', Arial, sans-serif";
  ctx.scale(length / ctx.measureText(text).width, high / 7.2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = YELLOW;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/** Spaces where cars will stand: red with yellow lines, or white on asphalt. */
function bays(ctx: Ctx, list: Bay[], red: boolean) {
  ctx.lineWidth = 0.1;
  for (const { x, z, turn, width: w, length: l } of list) {
    ctx.save();
    ctx.translate(x, z);
    ctx.rotate(-turn);
    ctx.fillStyle = red ? RED : "rgba(84,82,79,.55)";
    ctx.fillRect(-w / 2, -l / 2, w, l);
    ctx.strokeStyle = red ? YELLOW : WHITE;
    ctx.beginPath();
    for (const e of [-w / 2, w / 2]) {
      ctx.moveTo(e, -l / 2);
      ctx.lineTo(e, l / 2);
    }
    ctx.moveTo(-w / 2, l / 2);
    ctx.lineTo(w / 2, l / 2);
    ctx.stroke();
    // Wheel stop.
    ctx.fillStyle = "#b9b2a5";
    ctx.fillRect(-0.85, l / 2 - 0.75, 1.7, 0.16);
    ctx.restore();
  }
}

/** The one-way lane at street level beside the ramp: in on +x, out on -x. */
function lane(ctx: Ctx, deck: Deck, s: number) {
  const { foot } = deck;
  const half = hallAt(deck, s);
  const [x0, x1] = [Math.min(s * WAY, s * half), Math.max(s * WAY, s * half)];
  ctx.fillStyle = "#857e73";
  ctx.fillRect(x0 - 2.6, LANE - 5, x1 - x0 + 5.2, foot - LANE + 5);
  // Old paint and laitance worn away by tyres.
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, LANE, x1 - x0, foot - LANE + 5);
  ctx.clip();
  const seed = (i: number) => {
    const v = Math.sin(i * 127.1) * 43758.5453;
    return v - Math.floor(v);
  };
  for (let i = 0; i < 420; i++) {
    const [a, b, c] = [seed(i), seed(i + 700), seed(i + 1400)];
    ctx.fillStyle = i % 4 ? "rgba(190,183,170,.26)" : "rgba(80,75,68,.13)";
    ctx.fillRect(
      s * (WAY + 0.9 + b * 4) - 0.1 - c * 0.7,
      LANE + a * (foot - LANE),
      0.2 + c * 1.4,
      0.03 + 0.1 * b * c,
    );
  }
  // Raised crossing where the lane meets the street.
  for (let k = 0; k * 0.55 < half - WAY - 0.3; k++) {
    ctx.fillStyle = k % 2 ? YELLOW : WHITE;
    ctx.fillRect(s * (WAY + 0.45 + k * 0.55) - 0.2, foot - 3, 0.4, 5.6);
  }
  ctx.restore();
  const middle = laneAt(deck, s) - s * 0.8;
  const ahead = s > 0 ? 0 : Math.PI;
  for (const z of [LANE + 5, ...gatesAt(deck, s).map((g) => g + 6)])
    if (z < foot - 6) arrow(ctx, middle, z, ahead);
}

function draw(canvas: HTMLCanvasElement, deck: Deck, scale: number) {
  const sheet = sheetOf(deck);
  canvas.width = Math.round(sheet.w * scale);
  canvas.height = Math.round(sheet.d * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(scale, 0, 0, scale, -sheet.x * scale, -sheet.z * scale);
  ctx.fillStyle = ASPHALT;
  ctx.fillRect(sheet.x, sheet.z, sheet.w, sheet.d);
  // Joints of the concrete bays below show through the asphalt.
  ctx.strokeStyle = "rgba(60,56,50,.35)";
  ctx.lineWidth = 0.07;
  ctx.beginPath();
  for (let u = -80; u <= 80; u += 16) {
    ctx.moveTo(u, sheet.z);
    ctx.lineTo(u, sheet.z + sheet.d);
    ctx.moveTo(sheet.x, u);
    ctx.lineTo(sheet.x + sheet.w, u);
  }
  ctx.stroke();
  const coat = COATS[deck.name] ?? {};
  if (coat.ring) {
    // The roundabout, the ramp and the lanes beside it.
    ctx.fillStyle = coat.ring;
    ctx.beginPath();
    ctx.arc(0, 0, deck.ring + 4.1, 0, 7);
    ctx.fill();
    ctx.fillRect(-WAY, 18, WAY * 2, deck.foot - 18);
  }
  // Worn patches and oil.
  for (let i = 0; i < 90; i++) {
    const [x, z] = [((i * 73) % 160) - 80, ((i * 47) % 170) - 86];
    ctx.fillStyle = i % 3 ? "rgba(70,66,60,.10)" : "rgba(170,162,150,.13)";
    ctx.beginPath();
    ctx.ellipse(x, z, 1 + (i % 5), 0.6 + (i % 3), i, 0, 7);
    ctx.fill();
  }
  const kerb = deck.ring + 4.1;
  // Drop-off zones: between the ring road and each tower.
  for (const turn of [0, Math.PI / 2, Math.PI]) {
    ctx.save();
    ctx.rotate(turn);
    ctx.beginPath();
    ctx.arc(0, 0, kerb, -0.62, 0.62);
    ctx.lineTo(kerb + 6.2, 11);
    ctx.lineTo(kerb + 6.2, -11);
    ctx.closePath();
    ctx.fillStyle = RED;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, kerb, -0.62, 0.62);
    ctx.lineWidth = 0.2;
    ctx.strokeStyle = YELLOW;
    ctx.stroke();
    ctx.restore();
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    words(
      ctx,
      "DROP OFF ZONE",
      c * (kerb + 2.4),
      s * (kerb + 2.4),
      turn + Math.PI / 2,
      12,
      1.5,
    );
  }
  // The ring itself: a white edge line and arrows, anticlockwise from above.
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = 0.1;
  ctx.beginPath();
  ctx.arc(0, 0, island(deck) + 0.55, 0, 7);
  ctx.stroke();
  for (const a of [0.35, 1.15, 2.4, 3.6, 5.6]) {
    const r = deck.ring;
    arrow(ctx, Math.cos(a) * r, Math.sin(a) * r, a);
  }
  // Ways in to the small car parks by the lake: give-way line and arrows.
  for (const box of deck.lots) {
    const s = Math.sign(box[0] + box[2]);
    const near = Math.max(Math.min(Math.abs(box[0]), Math.abs(box[2])), 18);
    const [x, z] = [s * (near + 6.4), Math.max(box[3] - 1.5, -26)];
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 0.22;
    ctx.beginPath();
    ctx.moveTo(x - 3.1, z);
    ctx.lineTo(x + 3.1, z);
    ctx.stroke();
    arrow(ctx, x - s * 1.6, z - 3.6, 0);
    arrow(ctx, x + s * 1.6, z - 4.6, Math.PI);
  }
  // Between the two halves of the ramp, where they meet the ring, and on both
  // sides, where the lanes to the car parks part from them.
  hatch(
    ctx,
    [
      [-5.6, kerb - 0.6],
      [0, kerb + 0.5],
      [5.6, kerb - 0.6],
      [1.7, 34],
      [-1.7, 34],
    ],
    0.6,
    ORANGE,
  );
  for (const s of [-1, 1])
    hatch(
      ctx,
      [
        [s * 8.6, kerb - 0.2],
        [s * 12.2, kerb - 3.4],
        [s * 18.4, 25.4],
        [s * 9.4, 27.2],
      ],
      0.6 * s,
      ORANGE,
    );
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  for (const s of [-1, 1]) {
    ctx.moveTo(s * 13.2, kerb - 3.4);
    ctx.lineTo(s * 19.4, kerb - 5.4);
  }
  ctx.stroke();
  const from = rampAt(deck);
  for (const z of [from + 8, from + 24, from + 38])
    for (const s of [1, -1])
      if (z < deck.foot - 3) arrow(ctx, s * 2.95, z, s > 0 ? 0 : Math.PI);
  if (!hasLanes(deck))
    for (const z of [34, 52, 70])
      for (const s of [1, -1]) arrow(ctx, s * 2.95, z, s > 0 ? 0 : Math.PI);
  // Where the ramp and its lanes come out: worn in from the colour of the street.
  const apron = ctx.createLinearGradient(0, deck.foot - 6, 0, deck.end);
  apron.addColorStop(0, "rgba(82,79,76,0)");
  apron.addColorStop(1, "rgba(82,79,76,1)");
  if (hasLanes(deck)) for (const s of [-1, 1]) lane(ctx, deck, s);
  ctx.fillStyle = apron;
  ctx.fillRect(-20, deck.foot - 6, 40, deck.end - deck.foot + 7);
  // Car parks over the two halls: pale worn concrete between the red spaces.
  for (const [x0, , x1, z1] of deck.halls) {
    ctx.fillStyle =
      x0 + x1 < 0 && coat.west ? coat.west : "rgba(176,168,153,.5)";
    ctx.fillRect(Math.min(x0, x1) - 1, 28.8, Math.abs(x1 - x0) + 1.4, z1 - 28);
  }
  const rear = rearBays(deck);
  bays(ctx, deckBays(deck).slice(0, -rear.length || undefined), true);
  bays(ctx, rear, deck.look.rear === "red");
  for (const box of deck.halls) {
    const s = Math.sign(box[0] + box[2]);
    const outer = Math.max(Math.abs(box[0]), Math.abs(box[2]));
    const aisle = deck.aisles[s < 0 ? 0 : 1];
    const lanes = hasLanes(deck) ? [26, 43.6, 62.4] : [31, 48.6, 65.8, 82.8];
    lanes.forEach((z, i) => {
      for (const u of [outer * 0.45, outer * 0.75])
        arrow(ctx, s * u, z, ((i % 2 ? -s : s) * Math.PI) / 2);
    });
    if (!hasLanes(deck)) continue;
    // Red bays end in strips of pink blocks.
    ctx.fillStyle = "#9a7266";
    for (const z of [34.75, 52.9])
      ctx.fillRect(s * (aisle + 4.5) - 0.9, z - 5, 1.8, 10);
    ctx.fillRect(s * (aisle - 2.6) - 3.2, box[3] - 7.4, 6.4, 5.4);
    arrow(ctx, s * (aisle + 1.3), 40, Math.PI, 0);
    arrow(ctx, s * (aisle - 1.4), 50, 0, 0);
  }
}

/** Ground seen from above: the picture, brick paving or gravel. */
function material(map: THREE.Texture) {
  return patch(
    new THREE.MeshStandardMaterial({ map, roughness: 0.9 }),
    "dubai-deck",
    {
      vertexHead:
        "attribute float aKind; varying float vKind; varying vec2 vSpot;",
      vertexMain: "vKind = aKind; vSpot = position.xz;",
      fragmentHead: "varying float vKind; varying vec2 vSpot;",
      color: /* glsl */ `
float px = max(length(dFdx(vSpot)), length(dFdy(vSpot)));
vec4 broad = noise4(vSpot * .09), mid = noise4(vSpot * 1.1);
vec4 fine = noise4(vSpot * 60.), dust = noise4(vSpot * 170.);
float n1 = smoothstep(.03, .006, px), n2 = smoothstep(.012, .003, px);
vec3 c = diffuseColor.rgb;
gRough = .88;
if (vKind < .5) {
  c *= (.84 + .2 * broad.r + .12 * mid.g) * (1. + (fine.r - .5) * .4 * n1 + (dust.g - .5) * .4 * n2);
} else if (vKind < 1.5) {
  // Pink concrete blocks, 20 x 10 cm, laid at right angles in pairs.
  vec2 q = vSpot / .2, cell = floor(q), f = fract(q);
  if (mod(cell.x + cell.y, 2.) > .5) f = f.yx;
  float row = floor(f.y * 2.), e = min(min(f.x, 1. - f.x) * .2, min(fract(f.y * 2.), 1. - fract(f.y * 2.)) * .1);
  float tone = hash12(cell * 2. + row * vec2(.7, 1.3));
  c = mix(vec3(.33, .205, .175), vec3(.45, .315, .275), mix(.5, tone, smoothstep(.12, .03, px)));
  c *= (.8 + .24 * broad.r + .14 * mid.r) * (1. + (fine.r - .5) * .25 * n1);
  c *= 1. - .5 * smoothstep(.006, .002, e) * smoothstep(.03, .008, px);
} else if (vKind > 2.5) {
  // The storey below: the same plan in the shade, smoothed by tyres.
  c *= .34 + .1 * broad.r;
  gRough = .6;
} else {
  // Loose pinkish gravel.
  float a = noise4(vSpot * 21.).r, b = noise4(vSpot * 47. + 5.).g;
  float stones = mix(.5, a * .55 + b * .45, smoothstep(.12, .015, px));
  c = mix(vec3(.22, .15, .11), vec3(.66, .52, .42), smoothstep(.18, .82, stones));
  c *= .86 + .22 * broad.g;
  gRough = 1.;
}
diffuseColor.rgb = c;`,
    },
  );
}

/** Kinds of ground `DeckTop` can show. */
export const TOP = { asphalt: 0, brick: 1, gravel: 2, under: 3 } as const;

/** Collects level or sloping ground and shows the picture on it. */
export class DeckTop {
  private position: number[] = [];
  private kind: number[] = [];
  private index: number[] = [];

  add(
    ring: [number, number][],
    height: (x: number, z: number) => number,
    kind: number,
    holes: [number, number][][] = [],
  ) {
    const flat = (r: [number, number][]) =>
      r.map(([x, z]) => new THREE.Vector2(x, z));
    const base = this.position.length / 3;
    const all = [ring, ...holes].flat();
    for (const [x, z] of all) {
      this.position.push(x, height(x, z), z);
      this.kind.push(kind);
    }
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

  build(deck: Deck) {
    const g = new THREE.BufferGeometry();
    const sheet = sheetOf(deck);
    const p = new Float32Array(this.position);
    const uv = new Float32Array((p.length / 3) * 2);
    for (let i = 0; i < uv.length / 2; i++) {
      uv[i * 2] = (p[i * 3] - sheet.x) / sheet.w;
      uv[i * 2 + 1] = (p[i * 3 + 2] - sheet.z) / sheet.d;
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setAttribute(
      "aKind",
      new THREE.BufferAttribute(new Uint8Array(this.kind), 1),
    );
    g.setIndex(this.index);
    g.computeVertexNormals();
    const drawn = (scale: number) => {
      const canvas = document.createElement("canvas");
      draw(canvas, deck, scale);
      return canvas;
    };
    const mesh = new THREE.Mesh(g, material(plainTexture(drawn(2))));
    // The sharp picture only exists for the deck or two next to the camera.
    hasCloseUp(
      mesh,
      { spot: [0, 0, 0], near: 190, far: 260, sharp: [14, 6] },
      drawn,
    );
    return mesh;
  }
}
