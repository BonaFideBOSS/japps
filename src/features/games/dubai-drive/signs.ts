// Shop boards and building names near the camera, drawn into one shared atlas.
// Names are real businesses; the boards are plain typography, never logos.
import * as THREE from "three";
import { BLADE, boardColor, painted, textHash } from "./boards";
import type { TileData } from "./geometry";
import { patch } from "./shaders";

const SIZE = 2048;
const [WIDE, HIGH] = [512, 64];
const COLUMNS = SIZE / WIDE;
const SLOTS = COLUMNS * (SIZE / HIGH);
/** Slots kept for the names of buildings, which show from further away. */
const LARGE = 20;
const REACH = 170;
const FAR_REACH = 450;
/** Numbers per sign and the trade of free letters, as in boards.ts. */
const SIGN = 7;
const LETTERS = 100;

/** Arabic for a trade, added only when the English name says the same. */
const SAME: [string, RegExp][] = [
  ["مطعم", /restaurant|kitchen|grill|biryani/i],
  ["كافتيريا", /cafeteria/i],
  ["مخبز", /bakery|bakers/i],
  ["مقهى", /\bcaf[eé]\b|coffee/i],
  ["صيدلية", /pharmacy/i],
  ["سوبرماركت", /super ?market|grocery|minimart/i],
  ["صالون", /salon|saloon|barber/i],
  ["صرافة", /exchange/i],
  ["سيارات", /\bcars?\b|\bauto\b|motors/i],
  ["إلكترونيات", /electronics|mobile phones/i],
  ["خياط", /tailor/i],
  ["عيادة", /clinic|medical cent/i],
  ["مغسلة", /laundry/i],
  ["سفريات", /travel|touris/i],
  ["مجوهرات", /jewell?ery/i],
  ["زهور", /flowers|florist/i],
];
const FONTS = [
  "700 %px Arial, Helvetica, sans-serif",
  "700 %px 'Trebuchet MS', 'Segoe UI', sans-serif",
  "700 %px Georgia, 'Times New Roman', serif",
  "800 %px 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif",
  "600 %px Verdana, 'DejaVu Sans', sans-serif",
];

interface Sign {
  at: Float32Array;
  k: number;
  x: number;
  z: number;
  name: string;
  slot: number;
  distance: number;
}

/** Boards glow softly by day and brightly at night; letters have no board. */
export function signMaterial(atlas: THREE.Texture) {
  return patch(new THREE.MeshStandardMaterial(), "dubai-sign", {
    uniforms: { uAtlas: { value: atlas } },
    vertexHead: `attribute vec4 aSlot; varying vec4 vSlot; varying vec3 vBox;`,
    vertexMain: `vSlot = aSlot; vBox = vec3(uv, step(.5, aSlot.w < -.5 ? abs(normal.z) : normal.z));`,
    fragmentHead: `uniform sampler2D uAtlas; varying vec4 vSlot; varying vec3 vBox;`,
    color: /* glsl */ `
vec2 at = vSlot.xy + vec2(.004 + vBox.x * (vSlot.z - .008), 1. - vBox.y) * vec2(${WIDE / SIZE}, ${HIGH / SIZE});
vec4 ink = texture2D(uAtlas, at);
if (vSlot.w > .5 && (vBox.z < .5 || ink.a < .5)) discard;
vec3 tone = vBox.z > .5 ? ink.rgb / max(ink.a, .01) : vec3(.08);
diffuseColor.rgb = tone * .9;
gRough = .45;
gGlow = tone * (vBox.z * uNight * (vSlot.w > .5 ? 1.5 : .95) + .04);
// Dark letters are lit from behind at night.
if (vSlot.w > 1.5) gGlow = mix(tone * .04, vec3(1.1, .85, .55), uNight);`,
  });
}

export class SignLayer {
  mesh: THREE.InstancedMesh;
  private atlas: THREE.DataTexture;
  private pen: CanvasRenderingContext2D | null;
  private brush: THREE.CanvasTexture;
  private slots: (Sign | null)[] = Array(SLOTS).fill(null);
  private queue: Sign[] = [];
  private signs = new Map<string, Sign[]>();
  private slot: THREE.InstancedBufferAttribute;
  private spot = new THREE.Vector2();
  private material: THREE.MeshStandardMaterial;

  constructor(private renderer: THREE.WebGLRenderer) {
    this.atlas = new THREE.DataTexture(
      new Uint8Array(SIZE * SIZE * 4),
      SIZE,
      SIZE,
    );
    // The blank picture is only needed to reserve the texture.
    this.atlas.onUpdate = () => {
      this.atlas.image.data = null as unknown as Uint8Array<ArrayBuffer>;
      this.atlas.onUpdate = null;
    };
    this.atlas.colorSpace = THREE.SRGBColorSpace;
    this.atlas.minFilter = THREE.LinearMipmapLinearFilter;
    this.atlas.magFilter = THREE.LinearFilter;
    this.atlas.generateMipmaps = true;
    this.atlas.anisotropy = 8;
    this.atlas.needsUpdate = true;
    const canvas = document.createElement("canvas");
    canvas.width = WIDE;
    canvas.height = HIGH;
    this.pen = canvas.getContext("2d", { willReadFrequently: true });
    this.brush = new THREE.CanvasTexture(canvas);
    this.material = signMaterial(this.atlas);
    const board = new THREE.BoxGeometry(1, 1, 1);
    this.slot = new THREE.InstancedBufferAttribute(
      new Float32Array(SLOTS * 4),
      4,
    );
    board.setAttribute("aSlot", this.slot);
    this.mesh = new THREE.InstancedMesh(board, this.material, SLOTS);
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    const none = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < SLOTS; i++) this.mesh.setMatrixAt(i, none);
  }

  add(key: string, x: number, z: number, tile: TileData) {
    const list = tile.signNames.map((name, k) => ({
      at: tile.signs,
      k: k * SIGN,
      x: x + tile.signs[k * SIGN],
      z: z + tile.signs[k * SIGN + 2],
      name,
      slot: -1,
      distance: 0,
    }));
    if (list.length) this.signs.set(key, list);
  }

  remove(key: string) {
    for (const sign of this.signs.get(key) ?? []) this.release(sign);
    this.signs.delete(key);
  }

  private release(sign: Sign) {
    if (sign.slot < 0) return;
    this.slots[sign.slot] = null;
    this.mesh.setMatrixAt(sign.slot, new THREE.Matrix4().makeScale(0, 0, 0));
    this.mesh.instanceMatrix.needsUpdate = true;
    sign.slot = -1;
  }

  /** Choose the nearest signs; called a few times per second. */
  choose(x: number, z: number, altitude: number) {
    const near: Sign[] = [];
    const large: Sign[] = [];
    for (const list of this.signs.values())
      for (const sign of list) {
        const d = Math.hypot(sign.x - x, sign.z - z, altitude * 0.7);
        sign.distance = d;
        const letters = sign.at[sign.k + 6] >= LETTERS;
        if (d < (letters ? FAR_REACH : REACH))
          (letters ? large : near).push(sign);
        else if (sign.slot >= 0) this.release(sign);
      }
    const pick = (list: Sign[], from: number, to: number) => {
      list.sort((a, b) => a.distance - b.distance);
      for (const sign of list.splice(to - from)) this.release(sign);
      let free = from;
      for (const sign of list) {
        if (sign.slot >= 0) continue;
        while (free < to && this.slots[free]) free++;
        if (free >= to) break;
        sign.slot = free;
        this.slots[free] = sign;
        this.queue.push(sign);
      }
    };
    pick(large, 0, LARGE);
    pick(near, LARGE, SLOTS);
  }

  /** Paint one or two waiting boards; called every frame. */
  paint() {
    for (let n = 0; n < 2 && this.queue.length; ) {
      const sign = this.queue.shift();
      if (!sign || sign.slot < 0 || this.slots[sign.slot] !== sign) continue;
      this.draw(sign);
      n++;
    }
  }

  private draw(sign: Sign) {
    const { pen } = this;
    if (!pen) return;
    const { at, k, slot } = sign;
    const { name, letters: known } = painted(sign.name);
    const [y, turn, w, h, code] = [
      at[k + 1],
      at[k + 3],
      at[k + 4],
      at[k + 5],
      at[k + 6],
    ];
    const seed = textHash(name);
    const used = Math.min((w / h) * HIGH, WIDE);
    const letters = code >= LETTERS;
    // Blades stand across the wall and read upwards on both faces.
    const blade = !letters && code >= BLADE;
    const trade = blade ? code - BLADE : code;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, WIDE, HIGH);
    pen.textBaseline = "middle";
    pen.textAlign = "center";
    const font = (px: number) =>
      FONTS[letters ? 0 : seed % FONTS.length].replace("%", String(px));
    const fit = (text: string, room: number, most: number) => {
      pen.font = font(most);
      const px = Math.min(most, (most * room) / pen.measureText(text).width);
      pen.font = font(px);
      return px;
    };
    if (letters) {
      fit(name, used - 8, 58);
      pen.fillStyle = known ?? (trade > LETTERS ? "#2b2f36" : "#f6f4ec");
      pen.fillText(name, used / 2, HIGH / 2 + 2);
    } else {
      const arabic = SAME.find(([, e]) => e.test(name))?.[0];
      const back = boardColor(sign.name, trade);
      const c = Number.parseInt(back.slice(1), 16);
      const light = (c >> 16) + ((c >> 8) & 255) + (c & 255) > 520;
      const ink =
        known ??
        (light
          ? ["#1c1c1c", "#a01d1a", "#14532d", "#143d73"][(seed >>> 3) % 4]
          : ["#ffffff", "#ffffff", "#ffe9a8", "#f7f3e8"][(seed >>> 3) % 4]);
      pen.fillStyle = back;
      pen.fillRect(0, 0, WIDE, HIGH);
      if (!known && (seed >>> 5) % 3 === 0) {
        pen.fillStyle = ink;
        pen.fillRect(0, HIGH - 7, used, 3);
      }
      pen.fillStyle = ink;
      const native = /[\u0600-\u06ff]/.test(name);
      const text =
        (seed >>> 7) % 3 === 0 && !native && !known ? name.toUpperCase() : name;
      const both = !native && arabic && used > 260 && (seed >>> 9) % 4 > 0;
      const room = used - 24 - (both ? 118 : 0);
      fit(text, room, 40);
      pen.fillText(text, 12 + room / 2, HIGH / 2);
      if (both) {
        pen.font =
          "700 28px 'Segoe UI', Tahoma, 'Geeza Pro', 'Noto Naskh Arabic', 'DejaVu Sans', sans-serif";
        const px = Math.min(28, (28 * 104) / pen.measureText(arabic).width);
        pen.font = pen.font.replace(/[\d.]+px/, `${px}px`);
        pen.fillText(arabic, used - 64, HIGH / 2);
      }
    }
    const [u, v] = [(slot % COLUMNS) * WIDE, Math.floor(slot / COLUMNS) * HIGH];
    this.renderer.copyTextureToTexture(
      this.brush,
      this.atlas,
      null,
      this.spot.set(u, v),
    );
    this.slot.setXYZW(
      slot,
      u / SIZE,
      v / SIZE,
      used / WIDE,
      letters ? 1 + trade - LETTERS : blade ? -1 : 0,
    );
    this.slot.needsUpdate = true;
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(sign.x, y, sign.z),
      new THREE.Quaternion().setFromEuler(
        new THREE.Euler(0, turn, blade ? Math.PI / 2 : 0, "YXZ"),
      ),
      new THREE.Vector3(w, h, letters ? 0.02 : 0.14),
    );
    this.mesh.setMatrixAt(slot, matrix);
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  /** Letters that wait to be painted keep the picture from resting. */
  get idle() {
    return !this.queue.length;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.dispose();
    this.material.dispose();
    this.atlas.dispose();
    this.brush.dispose();
  }
}
