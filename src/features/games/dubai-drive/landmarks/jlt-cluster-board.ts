// The board on the wall beside every ramp of Jumeirah Lakes Towers: the letter
// of the cluster on navy, the names of its towers on bronze in both languages,
// and below it a frame with small signs of its shops, about half of it empty.
import * as THREE from "three";
import type { Deck } from "../decks";
import { type Model, paint } from "./coat";
import { LETTERS, signBoard } from "./lit-sign";

const BRONZE = "#a57f45";
const NAVY = "#1f2a4d";
const WHITE = "#e9e8e3";
/** Metres: the board, and the frame below it. */
const [LONG, HIGH] = [11, 2.1];
const FRAME = { x: 0.55, wide: 7.4, high: 2.25 };
const SCALE = 88;

/** Colours of the small signs as they hang there: ground and letters. */
const SIGNS = [
  ["#c2262a", "#ffffff"],
  ["#23458f", "#ffffff"],
  ["#d9b23a", "#3a2a18"],
  ["#2d3130", "#7fd04a"],
  ["#6a2b67", "#ffffff"],
  ["#8a5a3a", "#f3e6cf"],
];

/** Names of the shops of a cluster, those that sell food or goods first. */
const traders = (deck: Deck) =>
  [
    ...deck.shops.flatMap((s) => s.tenants),
    ...deck.fronts.map((f) => f.tenants),
  ]
    .flatMap((list) =>
      Array.from({ length: list.length / 2 }, (_, i) => ({
        name: String(list[i * 2]),
        trade: Number(list[i * 2 + 1]),
      })),
    )
    .filter(({ name }) => name && name.length < 20)
    .sort((a, b) => Number(a.trade > 5) - Number(b.trade > 5));

const RENEWED = { long: 15, wall: 8.4, grey: "#77787c", blue: "#1f2fc4" };
/**
 * Cluster M had its board renewed by December 2026: a grey band over the way in
 * with a heavy white M on blue, and plain framed panels where the shops were.
 */
function renewedBoard(m: Model, deck: Deck) {
  const { long, wall, grey, blue } = RENEWED;
  const pale = paint(deck.look.wall, 0.12);
  m.box([wall / 2, -6.4, -0.14], [wall + 0.6, 6.45, 0.72], pale);
  m.box([long / 2, -HIGH, 0.1], [long, HIGH, 0.44], paint(grey, 0.05));
  const line = paint("#a9a6a0");
  for (const y of [-2.45, -3.65, -4.85])
    m.box([wall / 2, y, 0.235], [wall - 0.6, 0.05, 0.03], line);
  for (let i = 0; i <= 3; i++)
    m.box(
      [0.3 + (i * (wall - 0.6)) / 3, -4.85, 0.235],
      [0.05, 2.45, 0.03],
      line,
    );
  const sharp = 60;
  const [w, h] = [Math.round(long * sharp), Math.round(HIGH * sharp)];
  const sign = signBoard(w, h, (ctx) => {
    ctx.fillStyle = grey;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = blue;
    ctx.fillRect(0, 0, h, h);
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "center";
    ctx.font = `900 ${h * 0.88}px ${LETTERS}`;
    ctx.fillText("M", h / 2, h * 0.81);
    const rows = [
      ["HDS Business Centre", "أيتش دي إس بزنيس سنتر"],
      ["M2", "أم 2"],
      ["Icon I", "ايقونة I"],
    ];
    rows.forEach(([english, arabic], i) => {
      const y = h * (0.3 + i * 0.27);
      ctx.font = `600 ${h * 0.2}px ${LETTERS}`;
      ctx.direction = "ltr";
      ctx.textAlign = "left";
      ctx.fillText(english, h * 1.2, y);
      ctx.direction = "rtl";
      ctx.textAlign = "right";
      ctx.fillText(arabic, w - h * 0.2, y);
    });
  });
  return new THREE.Mesh(
    new THREE.PlaneGeometry(long, HIGH).translate(long / 2, -HIGH / 2, 0.335),
    sign,
  );
}

/** The board stands in front of the wall z = 0, from x = 0 to the right. */
export function clusterBoard(m: Model, deck: Deck) {
  if (deck.name === "M") return renewedBoard(m, deck);
  // Cluster K only has its letter, on a plain white wall.
  const alone = deck.name === "K";
  const wide = alone ? HIGH : LONG;
  const high = alone ? HIGH : HIGH + 0.12 + FRAME.high;
  // Plain wall behind it, in front of the pillars of the car park.
  m.box(
    [wide / 2, -6.4, -0.14],
    [wide + 0.6, 6.45, 0.72],
    paint(deck.look.wall, 0.12),
  );
  m.box(
    [wide / 2, -HIGH, 0.27],
    [wide, HIGH, 0.1],
    paint(alone ? NAVY : BRONZE),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(wide * SCALE);
  canvas.height = Math.round(high * SCALE);
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const font = "'Helvetica Neue', Arial, sans-serif";
    ctx.fillStyle = deck.look.wall;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const side = HIGH * SCALE;
    ctx.fillStyle = BRONZE;
    ctx.fillRect(0, 0, canvas.width, side);
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, side, side);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${side * 0.78}px ${font}`;
    ctx.fillText(deck.name, side / 2, side * 0.54);
    if (!alone) {
      const step = side * 0.29;
      const line = (i: number, n: number) =>
        side / 2 + (i - (n - 1) / 2) * step;
      ctx.font = `500 ${side * 0.2}px ${font}`;
      ctx.textAlign = "left";
      deck.look.names.forEach((name, i, all) => {
        ctx.fillText(name.toUpperCase(), side * 1.18, line(i, all.length), 420);
      });
      ctx.textAlign = "right";
      deck.look.arabic.forEach((name, i, all) => {
        ctx.fillText(name, canvas.width - 14, line(i, all.length), 300);
      });
      // Three columns of four small signs.
      const [x0, y0] = [FRAME.x * SCALE, (HIGH + 0.12) * SCALE];
      const [w, h] = [(FRAME.wide * SCALE) / 3, (FRAME.high * SCALE) / 4];
      ctx.fillStyle = "#8a6d47";
      ctx.fillRect(x0 - 4, y0, w * 3 + 8, h * 4);
      const names = traders(deck);
      const seed = deck.name.charCodeAt(0);
      ctx.textAlign = "center";
      for (let i = 0; i < 12; i++) {
        const [x, y] = [x0 + (i % 3) * w, y0 + Math.floor(i / 3) * h];
        const taken = (seed * 5 + i * 7) % 11 < 6 ? names.shift() : undefined;
        const [ground, letters] = SIGNS[(seed + i * 5) % SIGNS.length];
        ctx.fillStyle = taken ? ground : WHITE;
        ctx.fillRect(x + 3, y + 4, w - 6, h - 8);
        if (!taken) continue;
        ctx.fillStyle = letters;
        ctx.font = `700 ${h * 0.46}px ${font}`;
        ctx.fillText(taken.name, x + w / 2, y + h * 0.53, w - 22);
      }
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(wide, high).translate(wide / 2, -high / 2, 0.335),
    new THREE.MeshStandardMaterial({
      map,
      emissive: "#ffffff",
      emissiveMap: map,
      emissiveIntensity: 0,
      roughness: 0.6,
    }),
  );
  return face;
}
