// The signs at the ways into the clusters of Jumeirah Lakes Towers: the slab that
// stands by the street, and the material it shares with the boards on the walls.
// Measured on photographs of the slabs of Clusters D, E, J and M: one product in
// two finishes, dark with a louvre and pale, on some with a counter of free spaces.
import * as THREE from "three";
import { patch } from "../shaders";
import { louvres, type Model, paint, type Vec } from "./coat";
import { capitals } from "./jlt-gate-letters";
import { SIGN_NAMES } from "./jlt-gate-names";
import { mergeGeometries } from "./kit";
import { LETTERS, signPart } from "./lit-sign";

type Ctx = CanvasRenderingContext2D;
const ARABIC = "'Noto Sans Arabic', 'Geeza Pro', 'Segoe UI', Tahoma, Arial";
/** The blue behind the letter of a cluster. */
export const SIGN_BLUE = "#2a2f96";

/**
 * A picture for a sign. All that has not the colour of its `panel` is lit from
 * behind when it gets dark, the blue most of all; by day nothing shines.
 */
export function gateSign(
  width: number,
  height: number,
  panel: string,
  draw: (ctx: Ctx) => void,
) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [width, height];
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = panel;
    ctx.fillRect(0, 0, width, height);
    draw(ctx);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  // Only pictures and plain numbers can leave the worker, so no colour here.
  const { r, g, b } = new THREE.Color(panel);
  return patch(
    new THREE.MeshStandardMaterial({ map, roughness: 0.6 }),
    "dubai-gate-sign",
    {
      uniforms: {
        uPanelR: { value: r },
        uPanelG: { value: g },
        uPanelB: { value: b },
      },
      fragmentHead: "uniform float uPanelR, uPanelG, uPanelB;",
      color: /* glsl */ `
float lit_ = smoothstep(.05, .16, distance(diffuseColor.rgb, vec3(uPanelR, uPanelG, uPanelB)));
float blue_ = smoothstep(.1, .2, diffuseColor.b - diffuseColor.r);
gGlow += diffuseColor.rgb * lit_ * (1. + blue_ * 2.2) * (.4 * smoothstep(.02, .2, uNight) + .8 * uNight);
gRough = mix(.5, .7, lit_);`,
    },
  );
}

/** One line of either language, no wider than `wide`. */
export function signLine(
  ctx: Ctx,
  words: string,
  x: number,
  y: number,
  size: number,
  wide: number,
  align: CanvasTextAlign = "center",
) {
  const arabic = /[\u0600-\u06ff]/.test(words);
  ctx.font = `600 ${size}px ${arabic ? ARABIC : LETTERS}`;
  ctx.direction = arabic ? "rtl" : "ltr";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(words, x, y, wide);
}

export interface TotemLook {
  version?: "dark" | "pale";
  /** Free spaces on the green counter; the pale ones have it where cars turn in. */
  parking?: string;
}

/** Metres: width, height and depth of the slab; places from its top downwards. */
const [WIDE, HIGH, DEEP] = [1.4, 9.95, 0.5];
const CUBE = 1.28;
const RULES = [2.06, 3.19, 4.32, 5.45];
const FOOT = HIGH - 0.22;
/** Points per metre of its picture. */
const FINE = 177;
const W = Math.round(WIDE * FINE);

const FINISH = {
  dark: { panel: "#87837f", side: "#4c4a4b", words: "#f3f0e2" },
  pale: { panel: "#c0beb7", side: "#8d8c89", words: "#efeee8" },
};

/** Parts of the picture beside the names: x, y, width and height in points. */
const PARTS = {
  dmcc: [256, 0, 248, 104],
  parking: [256, 112, 248, 258],
  plain: [264, 400, 40, 40],
  blue: [4, 6, 16, 16],
} as const;
type Spot = [number, number, number, number];

const pictures = new Map<string, THREE.MeshStandardMaterial>();
function picture(letter: string, { version = "pale", parking }: TotemLook) {
  const key = `${letter} ${version} ${parking ?? ""}`;
  const known = pictures.get(key);
  if (known) return known;
  const { panel, words } = FINISH[version];
  const at = (metres: number) => metres * FINE;
  const drawn = gateSign(512, 1024, panel, (ctx) => {
    ctx.fillStyle = SIGN_BLUE;
    ctx.fillRect(0, 0, W, at(CUBE));
    capitals(ctx, letter, W / 2, at(0.17), at(0.94), words);
    capitals(ctx, "JLT", W / 2, at(1.47), at(0.4), words);
    ctx.fillStyle = words;
    for (const y of RULES) ctx.fillRect(0, at(y) - 2, W, 4);
    SIGN_NAMES[letter].forEach(([english, arabic], i) => {
      const above = arabic.split("|");
      const lines = [...above, ...english.split("|")];
      // Half a line of air parts the languages.
      const step = 0.193;
      const middle = (RULES[i] + RULES[i + 1]) / 2 + 0.02;
      const top = middle - ((lines.length - 1) * step + 0.03) / 2;
      ctx.fillStyle = words;
      lines.forEach((line, k) => {
        const y = top + k * step + (k >= above.length ? 0.03 : 0);
        signLine(ctx, line, W / 2, at(y), at(0.168), W * 0.9);
      });
    });
    const [dx, , dw] = PARTS.dmcc;
    capitals(ctx, "DMCC", dx + dw / 2, 22, at(0.33), words, -0.02, at(0.95));
    if (!parking) return;
    const [px, py, pw] = PARTS.parking;
    ctx.fillStyle = "#2a2723";
    ctx.fillRect(px, py, pw, at(0.34));
    ctx.fillStyle = "#35d06a";
    signLine(ctx, parking, px + pw * 0.4, py + at(0.18), at(0.27), pw * 0.4);
    const [ax, ay] = [px + pw * 0.66, py + at(0.17)];
    ctx.fillRect(ax - 22, ay - 5, 30, 10);
    ctx.beginPath();
    for (const [u, v] of [
      [2, -19],
      [22, 0],
      [2, 19],
    ])
      ctx.lineTo(ax + u, ay + v);
    ctx.fill();
    ctx.fillStyle = words;
    signLine(ctx, "مواقف", px + pw / 2, py + at(0.92), at(0.168), pw);
    signLine(ctx, "Parking", px + pw / 2, py + at(1.12), at(0.168), pw);
  });
  pictures.set(key, drawn);
  return drawn;
}

/**
 * The slab with the letter of a cluster and the names of its towers. `at` is its
 * foot on the paving; its broad sides look towards `turn` and back. It draws the
 * body into `m` and returns the faces, which belong into the same group.
 */
export function totem(
  m: Model,
  at: Vec,
  turn: number,
  letter: string,
  look: TotemLook = {},
): THREE.Mesh {
  const { version = "pale", parking } = look;
  const { panel, side } = FINISH[version];
  const body = paint(side, 0.08);
  const face = paint(panel, 0.06);
  const half = DEEP / 2;
  m.at(at[0], at[1], at[2], turn, () => {
    m.box([0, -0.65, 0], [WIDE - 0.05, 0.88, DEEP - 0.05], face);
    m.box([0, 0.22, 0], [WIDE, FOOT - CUBE, DEEP], body);
    m.box([0, HIGH - CUBE, 0], [WIDE + 0.04, CUBE, DEEP + 0.04], body);
    const fine = m.fine;
    m.fine = true;
    for (const s of [-1, 1]) {
      if (version === "dark")
        m.box(
          [0, HIGH - 6.6, s * (half + 0.012)],
          [WIDE * 0.84, 0.3, 0.03],
          louvres(side, 0.12, 0.035),
        );
      // The door for its fuses.
      for (const y of [0.32, 0.95])
        m.box([0, y, s * (half + 0.012)], [WIDE * 0.86, 0.008, 0.012], body);
      for (const x of [-0.43, 0.43])
        m.box([WIDE * x, 0.32, s * (half + 0.012)], [0.008, 0.63, 0.012], body);
    }
    m.fine = fine;
  });
  const signs = picture(letter, look);
  const quads: THREE.BufferGeometry[] = [];
  const put = (
    [x, y, w, h]: readonly number[],
    wide: number,
    from: number,
    to: number,
    out: number,
    way: number,
  ) => {
    const g = signPart(signs, [x, y, w, h] as Spot, wide, to - from);
    quads.push(g.translate(0, HIGH - (from + to) / 2, out).rotateY(way));
  };
  const low = parking ? 7.32 : 5.52;
  for (const way of [0, Math.PI]) {
    const flat = half + 0.013;
    put([0, 0, W, CUBE * FINE], WIDE + 0.04, 0, CUBE, half + 0.033, way);
    put([0, CUBE * FINE, W, 4.24 * FINE], WIDE, CUBE, 5.52, flat, way);
    if (parking) {
      put(PARTS.plain, WIDE, 5.52, 5.92, flat, way);
      put(PARTS.parking, WIDE, 5.92, low, flat, way);
    }
    put(PARTS.plain, WIDE, low, 8.08, flat, way);
    put(PARTS.dmcc, WIDE, 8.08, 8.645, flat, way);
    put(PARTS.plain, WIDE, 8.645, FOOT, flat, way);
  }
  for (const s of [-1, 1])
    put(PARTS.blue, DEEP + 0.04, 0, CUBE, WIDE / 2 + 0.033, (s * Math.PI) / 2);
  const faces = mergeGeometries(quads)
    .rotateY(turn)
    .translate(...at);
  const mesh = new THREE.Mesh(faces, signs);
  mesh.receiveShadow = true;
  return mesh;
}
