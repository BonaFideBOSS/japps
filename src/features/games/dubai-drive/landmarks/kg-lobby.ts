// Lobby of the flats in KG Tower: a beige canopy on black pillars beside the
// supermarket, dark glass behind it. Same frame as the tower, see kg-kit.ts.
import { paint, paved } from "./coat";
import { opening, Skin, slabs } from "./kg-kit";
import { front } from "./kg-shop";
import type { Street } from "./street-kit";

const GRANITE = paved("#26282b", 1.1, 0.6);
const FLOOR = 0.46;

export function kgLobby(m: Street) {
  const beige = slabs("#d8cfbd", 0, 0.2);
  const plate = (d: number) => [
    front(14.9 + d, -2.3 + d),
    front(26.7 - d, -2.3 + d),
    front(26.7 - d, 0.6),
    front(14.9 + d, 0.6),
  ];
  m.tower(
    [
      { y: 4.2, p: plate(0.75) },
      { y: 4.62, p: plate(0) },
    ],
    paint("#d9d2c4", 0.25),
    paint("#e2d9c6"),
  );
  m.plate({ y: 4.2, p: plate(0.75) }, paint("#d9d2c4", 0.3));
  const wall = new Skin();
  wall.sides(
    [front(26.3, -1.5), front(16.4, -1.5), front(16.4, 2)],
    4.62,
    5.75,
  );
  wall.into(m, beige);
  for (const [s, d] of [
    [17.4, -0.9],
    [25.15, -1.3],
    [17.4, 2],
    [25.15, 2.4],
  ]) {
    const [x, z] = front(s, d);
    m.box([x, -0.6, z], [1.15, 4.86, 1.15], GRANITE, 0.406);
  }
  const s = new Skin();
  s.hole(
    front(26, 5.4),
    front(16.2, 5.4),
    [0, 9.8],
    [FLOOR, 4.2],
    1,
    [1.4, 3.74],
  );
  s.into(m, opening(1.4, 3.74, "#4c5450", 0.1));
}
