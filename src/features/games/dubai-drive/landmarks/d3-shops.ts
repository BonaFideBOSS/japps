// Shop fronts of Dubai Design District: names over doors, portals round them,
// strings of lights over the lane with the restaurants.
import { lamp, Model, metal, paint, type Vec } from "./coat";
import { line, walk } from "./d3-blocks";
import {
  FIVE,
  FOUR,
  SEVEN,
  SIX,
  TALL_STREET,
  TEN,
  THREE_,
  TWO,
} from "./d3-offices";
import { type Name, nameMesh } from "./d3-signs";
import type { Point } from "./kit";

const NORTH: Point[] = [
  [-448.4, -47.2],
  [-472, -53.9],
];

/** Wall, metres along it from the left, name, width, height, portal. */
const SHOPS: [Point[], number, Name["name"], number, number, string?][] = [
  [line(SEVEN, 4, 1), 34, "HOME BAKERY", 9, 4.1, "#ebe9e4"],
  [line(SEVEN, 4, 1), 52, "COFFEE", 5, 4.4],
  [line(SEVEN, 4, 1), 71, "FURNITURE", 6, 4.4],
  [line(SEVEN, 2, 3), 66, "AKIBA DORI", 6, 4.6, "#16181a"],
  [line(SEVEN, 3, 4), 12, "ART & DESIGN", 6, 4.4],
  [line(SIX, 2, 7), 7, "THE JUICE", 6.5, 4.4, "#241a26"],
  [line(SIX, 2, 7), 38, "FURNITURE", 6, 4.4],
  [line(SIX, 7, 8), 6, "THE LIGHTHOUSE", 7, 4.6],
  [line(SIX, 8, 9), 30, "ART & DESIGN", 6, 4.4],
  [line(TEN, 1, 9), 10, "DEBBAS", 7, 4.6],
  [line(TEN, 1, 9), 40, "CHEZ CHARLES", 7, 4.9],
  [line(FOUR, 4, 5), 28, "AMATO", 4.4, 4.4, "#f1f0ec"],
  [line(FOUR, 1, 2), 26, "VICOLO", 4, 4.7],
  [line(FIVE, 7, 8), 14, "COFFEE", 5, 4.4],
  [line(FIVE, 2, 6), 20, "FURNITURE", 6, 4.4],
  [line(THREE_, 3, 4), 12, "ART & DESIGN", 6, 4.4],
  [line(THREE_, 5, 1), 16, "COFFEE", 5, 4.4],
  [line(TWO, 3, 4), 24, "FURNITURE", 6, 4.4],
  [TALL_STREET, 5, "MAISON DES FLEURS", 6, 4.5, "#151413"],
  [TALL_STREET, 14, "MAISON DES FLEURS", 6, 4.5, "#151413"],
  [TALL_STREET, 28, "DUBAIPRINT.COM", 7, 4.5, "#e8f0ef"],
  [TALL_STREET, 46, "HOME BAKERY", 6, 4.4],
  [NORTH, 12, "BLOSSOM NURSERY", 8, 4.6, "#1d3d78"],
];

/** Low black walls with the name of the district. */
const STONES: [Vec, number][] = [
  [[-314, 0.22, -331], 0.95],
  [[-520, 0.22, -418], -0.2],
  [[-473, 0.22, 24], 0.75],
];

export function shopFronts() {
  const m = new Model(420);
  m.fine = true;
  const names: Name[] = [];
  for (const [path, s, name, w, y, portal] of SHOPS) {
    const [q, out] = walk(path, s);
    const turn = Math.atan2(out[0], out[1]);
    const at = (o: number): [number, number] => [
      q[0] + out[0] * o,
      q[1] + out[1] * o,
    ];
    if (portal) {
      // A frame of one colour round the doors, from the ground up.
      const [x, z] = at(-0.78);
      m.at(x, 0, z, turn, () => {
        const look = paint(portal, 0.25);
        const h = (w * 96) / 512;
        m.box([0, y - h / 2 - 0.1, 0], [w + 0.6, h + 0.2, 0.3], look);
        for (const e of [-1, 1])
          m.box([e * (w / 2 + 0.05), 0, 0], [0.5, y - h / 2, 0.3], look);
      });
    }
    const [x, z] = at(portal ? -0.58 : -0.82);
    names.push({ name, at: [x, y, z], turn, w });
  }
  for (const [[x, y, z], turn] of STONES) {
    m.box([x, y, z], [5.4, 1.9, 0.5], paint("#1b1c1e"), turn);
    for (const back of [0, Math.PI]) {
      const [c, s] = [Math.cos(turn + back), Math.sin(turn + back)];
      const put = (name: Name["name"], u: number, h: number, w: number) =>
        names.push({
          name,
          at: [x + c * u + s * 0.27, y + h, z - s * u + c * 0.27],
          turn: turn + back,
          w,
        });
      put("d3", 0, 1.25, 4.6);
      put("DUBAI DESIGN DISTRICT", 0, 0.5, 3);
    }
  }
  // Strings of small lights from wall to wall.
  const glow = lamp("#ffcf86", 1);
  const wire = metal("#4a4c4e");
  const [north, south] = [line(SEVEN, 2, 3), line(FIVE, 0, 1)];
  for (let i = 0; i < 16; i++) {
    const [a] = walk(north, 30 + i * 2.9);
    const [b] = walk(south, 47 - i * 2.9 + (i % 2 ? 2 : -2));
    const point = (t: number, up = 0): Vec => [
      a[0] + (b[0] - a[0]) * t,
      7 - 1.3 * Math.sin(t * Math.PI) + up,
      a[1] + (b[1] - a[1]) * t,
    ];
    m.sheet(8, 1, (u, v) => point(u, v * 0.03), wire);
    for (let k = 0; k < 14; k++) {
      const p = point((k + 0.5) / 14, -0.16);
      m.blade(p, 0.12, 0.14, 0.4, glow);
    }
  }
  const group = m.build();
  group.add(nameMesh(names));
  return group;
}
