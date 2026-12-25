// The trunk road of Palm Jumeirah from the tunnel to the Golden Mile: planted islands and
// median, strips of pavers, lamps with two wings, yellow bars, boards, banners on the
// piers of the monorail; the signs of the fronds. After street pictures of
// 26 February 2023. Hedges, flowers and palms are plants of the map
// (scripts/dubai-map/sites/palm-homes.json).
import { type Finish, leaf, type Model, paint, paved } from "./coat";
import type { Point } from "./kit";
import { walkSkin } from "./marina-walk-skin";
import { Skins } from "./palm-homes-kit";
import {
  ENTRANCES,
  FORECOURT,
  STRETCHES,
  type Stretch,
} from "./palm-homes-road-data";
import {
  exitBoard,
  guideBoard,
  mosqueBoard,
  radarBoard,
  totem,
  wingLamp,
} from "./palm-homes-road-parts";
import { tunnels, underpasses } from "./palm-homes-road-walls";
import { near, Street } from "./street-kit";
import { picture, trafficSign } from "./street-signs";

/** Turn that lays x along the road away from Atlantis, and z towards fronds I to P. */
export const ALONG = -0.6955;

const CONCRETE = paint("#cfc8ba", 0.1);
const KERB = paint("#c2bcae", 0.1);
const BED = leaf("#4f4c30");
const PAVER = paved("#a29f93", 0.2, 0.1);
const DECK = paint("#b8b1a3", 0.12);
const RED = paved("#b48b7b", 0.2, 0.1);
const LAWN = leaf("#5c6b2c");
const YELLOW = paint("#dba11c");
const DARK = paint("#35363a");

const pairs = (flat: number[]): Point[] =>
  Array.from(
    { length: flat.length / 2 },
    (_, i): Point => [flat[i * 2] / 10, flat[i * 2 + 1] / 10],
  );

/** Kerbs painted in turn yellow and dark, a metre each. */
function stripes(m: Model, line: Point[]) {
  const s = new Skins();
  let k = 0;
  let rest = 1;
  for (let i = 1; i < line.length; i++) {
    let [x, z] = line[i - 1];
    const [dx, dz] = [line[i][0] - x, line[i][1] - z];
    let long = Math.hypot(dx, dz);
    const [ex, ez] = [dx / (long || 1), dz / (long || 1)];
    while (long > 0.02) {
      const step = Math.min(rest, long);
      const [u, w]: Point = [x + ex * step, z + ez * step];
      const finish = k % 2 ? DARK : YELLOW;
      // The bed lies on the left of the line.
      const at = (px: number, pz: number, y: number, out: number) =>
        [px + ez * out, y, pz - ex * out] as [number, number, number];
      s.face(
        finish,
        ...[at(u, w, 0, 0.014), at(x, z, 0, 0.014)],
        ...[at(x, z, 0.145, 0.014), at(u, w, 0.145, 0.014)],
      );
      s.face(
        finish,
        ...[at(u, w, 0.145, 0.014), at(x, z, 0.145, 0.014)],
        ...[at(x, z, 0.145, -0.15), at(u, w, 0.145, -0.15)],
      );
      [x, z] = [u, w];
      long -= step;
      rest -= step;
      if (rest < 0.01) {
        rest = 1;
        k++;
      }
    }
  }
  s.into(m);
}

/** A strip of finish across the road, `wide` metres along it. */
const bar = (m: Model, finish: Finish, u: number, z: Point, wide: number) =>
  m.plate(
    {
      y: 0.085,
      p: [
        [u, z[0]],
        [u + wide, z[0]],
        [u + wide, z[1]],
        [u, z[1]],
      ],
    },
    finish,
  );

/** What stands at one place only: metres along the road and across it. */
const SPOTS: [at: number, across: number, build: (m: Model) => void][] = [
  [1194, -20.6, (m) => exitBoard(m, true)],
  [240, -23.4, (m) => exitBoard(m, false)],
  [1389, -21.6, guideBoard],
  [553, -20.8, radarBoard],
  [283, -24.2, mosqueBoard],
];
/** Round blue signs at the tips of islands that traffic passes on both sides. */
const TIPS: [at: number, across: number, turn: number][] = [
  [1409.2, -20.0, 1],
  [1268.2, -19.5, 1],
  [591.7, -17.4, 1],
  [1398.1, 17.2, -1],
  [1252.3, 17.9, -1],
  [577.8, 19.8, -1],
];

function stretch(one: Stretch) {
  return () => {
    const m = new Street(170);
    const mid = one.from + 75;
    m.at(0, 0, 0, ALONG, () => {
      for (const ring of one.kerbs)
        m.solid(pairs(ring), -0.4, 0.125, KERB, KERB);
      for (const ring of one.beds) m.plate({ y: 0.145, p: pairs(ring) }, BED);
      for (const ring of one.pavers)
        m.plate({ y: 0.042, p: pairs(ring) }, PAVER);
      for (const ring of one.deck)
        m.solid(pairs(ring), -0.4, 0.55, CONCRETE, DECK);
      near(m, () => {
        for (const line of one.stripes) stripes(m, pairs(line));
      });
      for (const [u, z, level] of one.lamps)
        wingLamp(m, u / 10, z / 10, level > 0);
      for (const [u, z0, z1] of one.bars)
        bar(m, YELLOW, u / 10, [z0 / 10, z1 / 10], 0.3);
      one.piers.forEach(([u, z], i) => {
        // Advertising on both sides of a pier; what it shows is made up.
        for (const e of [-1, 1]) {
          const at = [u / 10 + e * 1.32, 3.2, z / 10] as const;
          m.box([at[0] - e * 0.05, 1.6, at[2]], [0.08, 3.2, 1.5], DARK);
          picture(m, [...at], (e * Math.PI) / 2, {
            ...{ w: 1.42, h: 3.1, seed: one.from + i * 7 + e },
            colors:
              i % 3 === 1 ? ["#e9ecef", "#1c4f9a"] : ["#17479a", "#cfe0f2"],
            glow: 0,
          });
        }
      });
      if (one.from === 250) {
        for (const ring of FORECOURT.paving)
          m.plate({ y: 0.09, p: pairs(ring) }, RED);
        for (const ring of FORECOURT.lawn)
          m.solid(pairs(ring), -0.4, 0.13, KERB, LAWN);
      }
      const here = (at: number) => at >= one.from && at < one.from + 150;
      for (const [at, z, build] of SPOTS)
        if (here(at)) m.at(at - mid, 0, z, Math.PI / 2, () => build(m));
      for (const [at, z, way] of TIPS)
        if (here(at))
          trafficSign(
            m,
            "keep-right",
            [at - mid, 0.14, z],
            (way * Math.PI) / 2,
            {
              high: 1.1,
            },
          );
    });
    return m.build(walkSkin());
  };
}

/** Name, place and builder of every stretch of the road and of the underpass. */
export const palmTrunk = [
  ...STRETCHES.map((one) => ({
    name: `Palm Jumeirah Road, ${one.from} m`,
    at: one.at as Point,
    build: stretch(one),
  })),
  ...underpasses,
];

/** The same for the signs of the fronds and for the tunnel. */
export const palmSigns = [
  ...ENTRANCES.map(([frond, x, z, turn]) => ({
    name: `Sign of frond ${frond}`,
    at: [x, z] as Point,
    build: () => totem(frond, turn),
  })),
  ...tunnels,
];
