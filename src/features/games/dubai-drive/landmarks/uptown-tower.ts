import {
  every,
  type Finish,
  facade,
  lamp,
  louvres,
  Model,
  paint,
  panels,
  type Vec,
} from "./coat";
import { DECK, face, p3, TURN } from "./uptown-kit";
import { signs } from "./uptown-signs";

// Measured on seven photographs whose cameras were solved together with the
// tower: CTBUH gives the top, 333.4 m; the map gives the foot, 40 by 66 m.
/** The office side is higher than the hotel side: the crown slants. */
const TOP = [323.3, 333.4];
/** Every facet folds at this height, where the ridges of both ends cross. */
const WAIST = 115;
const STOREY = 4.1;
/** Three panes to a room, which is lit as one. */
const PANE = 1.4;
const HALF = { top: 16.5, waist: 16.4, foot: 31.6 };
const OUT = { top: 14.2, waist: 19.6, foot: 22 };
/** The ridge at the waist and where its two legs meet the deck. */
const RIDGE = 30.4;
const LEG = { u: 18.4, v: 33.7 };
/** Glass between the legs and under the crown sits this far inside. */
const IN = { u: 8.3, v: 13.2, low: 15.6, lowV: 30.2 };

const grid = { pane: PANE * 3, storey: STOREY, band: 0.035, pier: 0.02 };
const GLASS = facade("#6d777d", "#a6bccb", { ...grid, depth: 0.06 });
const DEEP = facade("#5c6a74", "#7fa3be", { ...grid, depth: 0.06 });
const CROWN = facade("#5a6663", "#86aeb0", {
  pane: 1.35,
  storey: 3.2,
  band: 0.08,
  pier: 0.1,
  depth: 0.1,
});
/** The sides of the open ends are glass as well, mostly in shade. */
const REVEAL = facade("#59646b", "#8aa2b1", { ...grid, depth: 0.06 });
const EDGE = lamp("#cddae0", 1);
const GRILLE = louvres("#2f2c2a", PANE, 0.16);
const JOINT = paint("#6f7a80");

/** Half the depth of the shaft at a height, on one side. */
const reach = (y: number, side: number) => {
  const top = TOP[side > 0 ? 1 : 0];
  return y > WAIST
    ? OUT.waist + ((OUT.top - OUT.waist) * (y - WAIST)) / (top - WAIST)
    : OUT.waist + ((OUT.foot - OUT.waist) * (WAIST - y)) / (WAIST - DECK);
};
const half = (y: number) =>
  y > WAIST
    ? HALF.waist + ((HALF.top - HALF.waist) * (y - WAIST)) / (TOP[1] - WAIST)
    : HALF.waist + ((HALF.foot - HALF.waist) * (WAIST - y)) / (WAIST - DECK);

/** A rectangle standing `out` of a broad side. */
const onFace = (
  m: Model,
  side: number,
  [v0, v1]: number[],
  [y0, y1]: number[],
  out: number,
  finish: Finish,
) =>
  face(
    m,
    [
      [v0, y0],
      [v1, y0],
      [v1, y1],
      [v0, y1],
    ].map(([v, y]) => p3(side * (reach(y, side) + out), v, y)),
    finish,
  );

/** Uptown Tower: broad sides that flare to the foot, folded ends that cross. */
export function uptownTower() {
  const m = new Model(1500);
  const name = signs(undefined, paint("#4a5359"));
  const sides = [-1, 1];
  for (const side of sides) {
    const top = TOP[side > 0 ? 1 : 0];
    const [w, f, t] = [OUT.waist, OUT.foot, OUT.top].map((u) => u * side);
    const line = (y: number, u: number, v: number): Vec[] => [
      p3(u, -v, y),
      p3(u, v, y),
    ];
    const [a, b] = line(DECK, f, HALF.foot);
    const [c, d] = line(WAIST, w, HALF.waist);
    const [g, h] = line(top, t, HALF.top);
    face(m, [a, b, d, c], GLASS);
    face(m, [c, d, h, g], GLASS);
    // Slats of the plant floors: three, four, five and three over the canopy.
    for (const [y, n, step] of [
      [311.3, 3, 1.3],
      [208.7, 4, 1.17],
      [148.2, 5, 1.49],
      ...(side > 0 ? [[39.9, 3, 1.17]] : []),
    ])
      for (let i = 0; i < n; i++)
        onFace(
          m,
          side,
          [-PANE * 10, PANE * 10],
          [y - i * step - 0.34, y - i * step + 0.34],
          0.07,
          GRILLE,
        );
    // The name stands high on the office side and close to the slats opposite.
    const y = side > 0 ? 322.4 : 312.9;
    name.write(
      m,
      "DMCC",
      p3(side * (reach(y, side) + 0.25), 0, y),
      TURN + (side * Math.PI) / 2,
      5.4,
      Math.atan2(OUT.waist - OUT.top, top - WAIST),
    );
    m.bar([g, h], 0.22, EDGE, 4);
  }
  for (const end of sides) {
    const x: Vec = p3(0, end * RIDGE, WAIST);
    const crown = sides.map((s) =>
      p3(s * OUT.top, end * HALF.top, TOP[s > 0 ? 1 : 0]),
    );
    const inner = sides.map((s) =>
      p3(s * IN.u, end * IN.v, s > 0 ? 321.8 : 318.4),
    );
    // The glass starts a little above and below the crossing.
    const up: Vec = p3(0, end * (RIDGE - 0.6), WAIST + 5);
    const down: Vec = p3(0, end * (RIDGE - 0.5), WAIST - 6);
    const legs = sides.map((s) => p3(s * LEG.u, end * LEG.v, DECK));
    const feet = sides.map((s) => p3(s * IN.low, end * IN.lowV, DECK));
    face(m, [up, inner[0], inner[1]], DEEP);
    face(m, [down, feet[0], feet[1]], DEEP);
    face(m, [crown[0], crown[1], inner[1], inner[0]], CROWN, p3(0, 0, 300));
    for (const [i, s] of sides.entries()) {
      const waist = p3(s * OUT.waist, end * HALF.waist, WAIST);
      const foot = p3(s * OUT.foot, end * HALF.foot, DECK);
      face(m, [waist, x, crown[i]], GLASS);
      face(m, [waist, x, legs[i], foot], GLASS);
      const axis = p3(-s * 60, end * 60, 200);
      face(m, [x, crown[i], inner[i], up], REVEAL, p3(s * 60, 0, 200));
      face(m, [x, legs[i], feet[i], down], REVEAL, axis);
      // Light follows the ridges, and a pale frame the glass behind them.
      m.bar([legs[i], x, crown[i]], 0.24, EDGE, 5);
      m.bar([feet[i], down], 0.2, EDGE, 4);
      m.bar([up, inner[i]], 0.16, EDGE, 4);
    }
    m.bar(crown, 0.24, EDGE, 5);
    m.bar(inner, 0.16, EDGE, 4);
  }
  // The roof lies between the four edges, just below them.
  const lid = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([s, e]) =>
    p3(s * (OUT.top - 0.3), e * (HALF.top - 0.3), TOP[s > 0 ? 1 : 0] - 0.7),
  );
  face(m, lid, panels("#4d5558", 1.35, 2.7), [0, 300, 0]);
  m.box(p3(14, 0, 333.5), [0.7, 0.7, 0.7], lamp("#ff3b2a", 1));

  // Every floor has a second joint, between its window and the panel below.
  m.fine = true;
  for (const y of every(36, TOP[0] - 9, STOREY)) {
    const [y0, y1] = [y - 0.05, y + 0.05];
    for (const s of sides)
      onFace(m, s, [-half(y), half(y)], [y0, y1], 0.03, JOINT);
  }
  m.fine = false;
  return m.build();
}
