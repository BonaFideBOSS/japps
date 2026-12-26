// The board on the wall beside every ramp of Jumeirah Lakes Towers: the letter of
// the cluster on blue, a grey panel with the names of its towers in both languages,
// and below it a frame for the signs of its shops, nearly all of it empty. Sizes
// from photographs of Clusters D and J, December 2026; that of M is the same.
import * as THREE from "three";
import type { Deck } from "../decks";
import { type Model, paint } from "./coat";
import { capitals } from "./jlt-gate-letters";
import { inOneLine, SIGN_NAMES } from "./jlt-gate-names";
import { gateSign, SIGN_BLUE, signLine } from "./jlt-gate-totem";
import { mergeGeometries } from "./kit";
import { signPart } from "./lit-sign";

/** Metres: the board, its blue field, and where it begins on the wall. */
const [LONG, HIGH, FIELD, FROM] = [13.1, 1.9, 1.95, -0.5];
const FRAME = { x: 0.1, y: -2.12, wide: 7.75, high: 1.9 };
/** The wall is closed behind the frame; after that the car park opens. */
const CLOSED = 9.65;
const FINE = 78;
const PANEL = "#7f8285";
const WHITE = "#f2f2ee";
/** Where a pink sign offers the places in the frame. */
const OFFERED = "DJ";

function picture(letter: string) {
  const at = (metres: number) => metres * FINE;
  return gateSign(1024, 224, PANEL, (ctx) => {
    ctx.fillStyle = SIGN_BLUE;
    ctx.fillRect(0, 0, at(FIELD), at(HIGH));
    capitals(ctx, letter, at(FIELD / 2), at(0.23), at(1.44), WHITE);
    const [left, right] = [at(FIELD) + 8 + at(0.32), at(LONG) - at(0.3)];
    ctx.fillStyle = WHITE;
    SIGN_NAMES[letter].forEach(([english, arabic], i) => {
      const y = at(0.36 + i * 0.6);
      const half = at(5);
      signLine(ctx, inOneLine(english), left, y, at(0.45), half, "left");
      signLine(ctx, inOneLine(arabic), right, y, at(0.4), half, "right");
    });
    ctx.fillStyle = "#c878a2";
    ctx.fillRect(0, 160, at(2.5), 64);
    ctx.fillStyle = "#f6e9f0";
    signLine(ctx, "To advertise here", at(1.25), 177, at(0.27), at(2.2));
  });
}

/** The board stands in front of the wall z = 0, from x = 0 to the right. */
export function clusterBoard(m: Model, { name, look }: Deck) {
  const wall = paint(look.wall, 0.12);
  m.box([FROM + CLOSED / 2, -6.4, -0.14], [CLOSED, 6.45, 0.72], wall);
  const steel = paint("#5f6265");
  const middle = FROM + LONG / 2;
  m.box([middle, -HIGH - 0.04, 0.27], [LONG + 0.08, HIGH + 0.08, 0.1], steel);
  m.box([FROM + FIELD / 2, -HIGH, 0.35], [FIELD, HIGH, 0.12], steel);

  // Bars of the frame, white plates between them.
  const { x, y, wide, high } = FRAME;
  const bronze = paint("#85705a");
  m.box([x + wide / 2, y - high, 0.225], [wide, high, 0.04], paint("#dcdfda"));
  const bar = (u: number, v: number, w: number, h: number, out: number) =>
    m.box([x + u, y - v, 0.23], [w, h, out], bronze);
  bar(wide / 2, 0.035, wide + 0.07, 0.07, 0.1);
  bar(wide / 2, high + 0.035, wide + 0.07, 0.07, 0.1);
  for (let i = 0; i < 4; i++) bar((i * wide) / 3, high, 0.08, high, 0.09);
  for (let i = 1; i < 4; i++)
    bar(wide / 2, (i * high) / 4 + 0.018, wide, 0.036, 0.07);

  const signs = picture(name);
  const quads: THREE.BufferGeometry[] = [];
  const put = (
    spot: [number, number, number, number],
    [w, h]: [number, number],
    u: number,
    v: number,
    out: number,
  ) => quads.push(signPart(signs, spot, w, h).translate(u, v, out));
  const blue = FIELD * FINE;
  const tall = HIGH * FINE;
  put([0, 0, blue, tall], [FIELD, HIGH], FROM + FIELD / 2, -HIGH / 2, 0.423);
  const rest = LONG - FIELD - 0.1;
  put(
    [blue + 8, 0, rest * FINE, tall],
    [rest, HIGH],
    FROM + LONG - rest / 2,
    -HIGH / 2,
    0.333,
  );
  if (OFFERED.includes(name)) {
    const [w, h] = [wide / 3 - 0.09, high / 4 - 0.045];
    const row = (i: number) => y - ((i + 0.5) * high) / 4;
    put([0, 162, 2.5 * FINE, 32], [w, h], x + wide / 6, row(0), 0.26);
    put([4, 200, 40, 16], [w, h], x + wide / 6, row(1), 0.26);
  }
  return new THREE.Mesh(mergeGeometries(quads), signs);
}
