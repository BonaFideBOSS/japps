// Building sites on plots that lie bare in the map: what stood there by December
// 2026 as far as dated pictures show it. Cranes and hoists of the same sites are in
// sites-data.ts. Heights and floors were counted in the pictures named with each
// site; what lies behind the hoardings is set out as such sites usually are.
import { grow, metal, paint, rect, type Vec } from "../landmarks/coat";
import { Faces } from "../landmarks/jlt-kit";
import type { Point } from "../landmarks/kit";
import { Street } from "../landmarks/street-kit";
import { letters } from "../landmarks/street-signs";
import { RINGS } from "./plots-data";
import {
  core,
  far,
  frame,
  lid,
  net,
  pit,
  quad,
  RAW,
  raft,
  TUBE,
  yard,
} from "./site-kit";
import {
  boxes,
  cabins,
  cages,
  forms,
  heap,
  lightMast,
  litter,
  pump,
  scaffold,
  silo,
  steel,
} from "./site-things";

type Print = { words: string; high?: number; color?: string; every?: number };

/** Ring in the order of a clock as seen from above. */
const clockwise = (p: Point[]) =>
  p.reduce((sum, [x, z], i) => {
    const [u, v] = p[(i + 1) % p.length];
    return sum + x * v - u * z;
  }, 0) > 0
    ? p
    : [...p].reverse();

/**
 * Hoarding round a plot, seen from the street: sheets on props, with a gate of
 * mesh near the point `gate` and words where pictures show some.
 */
export function boards(
  m: Street,
  ring: Point[],
  hex: string,
  {
    high = 2.5,
    gate = undefined as Point | undefined,
    print = [] as Print[],
    foot = "",
  } = {},
) {
  const p = clockwise(ring);
  let nearest = -1;
  if (gate) {
    let least = 1e9;
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      const l = far(a, b);
      const t = Math.min(
        Math.max(
          ((gate[0] - a[0]) * (b[0] - a[0]) +
            (gate[1] - a[1]) * (b[1] - a[1])) /
            l /
            l,
          0,
        ),
        1,
      );
      const d = Math.hypot(
        a[0] + (b[0] - a[0]) * t - gate[0],
        a[1] + (b[1] - a[1]) * t - gate[1],
      );
      if (d < least) [least, nearest] = [d, i];
    });
  }
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const long = far(a, b);
    // Seen from the street, x runs to the right.
    m.at(b[0], 0, b[1], Math.atan2(-(a[1] - b[1]), a[0] - b[0]), () => {
      const f = new Faces();
      const parts: Point[] = [[0, long]];
      if (i === nearest && long > 14) {
        const from = gate
          ? Math.min(
              Math.max(
                ((gate[0] - b[0]) * (a[0] - b[0]) +
                  (gate[1] - b[1]) * (a[1] - b[1])) /
                  long,
                5,
              ),
              long - 5,
            )
          : long / 2;
        parts.splice(0, 1, [0, from - 4], [from + 4, long]);
        for (const u of [from - 4, from + 4])
          m.box([u, 0, 0], [0.16, high + 0.3, 0.16], TUBE);
        const mesh = new Faces();
        for (const [u, w] of [
          [from - 3.9, from - 0.05],
          [from + 0.05, from + 3.9],
        ]) {
          for (const y of [0.15, high / 2, high])
            quad(mesh, [u, w], [y - 0.03, y + 0.03], 0);
          for (let x = u; x < w; x += 0.48)
            quad(mesh, [x, x + 0.03], [0.15, high], 0.001);
        }
        mesh.into(m, metal("#a7abad"));
      }
      for (const [u, w] of parts) {
        if (w - u < 0.5) continue;
        quad(f, [u, w], [0.05, high], 0);
        f.quad(
          [w, 0.05, -0.05],
          [u, 0.05, -0.05],
          [u, high, -0.05],
          [w, high, -0.05],
        );
      }
      f.into(m, paint(hex, 0.14));
      for (const [u, w] of parts) {
        if (w - u < 0.5) continue;
        quad(f, [u, w], [high - 0.05, high + 0.06], 0.03);
        quad(f, [u, w], [0.02, 0.14], 0.03);
      }
      f.into(m, foot ? paint(foot, 0.1) : TUBE);
      m.fine = true;
      for (const [u, w] of parts)
        for (let x = u; x < w; x += 2.44) {
          quad(f, [x, x + 0.03], [0.1, high], 0.006);
          f.quad(
            [x, high * 0.85, -0.06],
            [x + 0.06, high * 0.85, -0.06],
            [x + 0.06, 0.02, -1.15],
            [x, 0.02, -1.15],
          );
        }
      f.into(m, paint("#76736b"));
      m.fine = false;
      if (long < 16) return;
      for (const {
        words,
        high: tall = 0.9,
        color = "#f4f2ec",
        every: step = 30,
      } of print) {
        const n = Math.max(Math.floor(long / step), 1);
        for (let k = 0; k < n; k++) {
          const x = (long * (k + 0.5)) / n;
          if (parts.some(([u, w]) => x > u + 4 && x < w - 4))
            letters(m, words, [x, high * 0.5, 0.012], 0, {
              high: tall,
              color,
            });
        }
      }
    });
  });
}

interface Site {
  name: string;
  at: Point;
  ring: Point[];
  build: (m: Street, here: (list: Point[]) => Point[]) => void;
  /** Rings to leave the ground of the map out over. */
  pits?: Point[][];
}
const middle = (p: Point[]): Point => [
  Math.round(p.reduce((s, q) => s + q[0], 0) / p.length),
  Math.round(p.reduce((s, q) => s + q[1], 0) / p.length),
];
const site = (
  name: string,
  ring: Point[],
  build: Site["build"],
  pits?: Point[][],
): Site => ({ name, at: middle(ring), ring, build, pits });
/** An oblong of w by d metres round a place, turned like a bearing in degrees. */
const block = ([x, z]: Point, w: number, d: number, bearing: number): Point[] =>
  rect(w, d, (-bearing * Math.PI) / 180).map(([u, v]): Point => [u + x, v + z]);

/** The place of a point at a height. */
const toVec = ([x, z]: Point, y: number): Vec => [x, y, z];

const AZIZI_PIT = block([812, -2997], 40, 76, 121.5);
const ENARA_PIT = grow(RINGS.enara, -9);
const JANU_PIT = grow(RINGS.janu, -14);
const HEIGHTS_PIT = grow(RINGS.heights, -10);
const EDEN_PIT = grow(RINGS.eden, -9);

const SITES: Site[] = [
  // Pit with a raft, forms in red and lamps on every beam, November 2026.
  site(
    "Enara, building site",
    RINGS.enara,
    (m, here) => {
      const [ring, hole] = [here(RINGS.enara), here(ENARA_PIT)];
      yard(m, ring, "#b8a486", 1, hole);
      boards(m, ring, "#1d1f22", {
        high: 2.6,
        gate: here([[1262, 634]])[0],
        print: [{ words: "OMNIYAT", high: 0.8, every: 42 }],
      });
      pit(m, hole, 7.5);
      raft(m, grow(hole, -5), -6.6, 3, 8.4);
      // Tables for the first slab.
      for (const [x, z, w, d] of [
        [1300, 606, 26, 15],
        [1334, 618, 18, 12],
      ])
        m.at(...toVec(here([[x, z]])[0], -6.6), -0.2, () => {
          m.box([0, 2.9, 0], [w, 0.35, d], paint("#b5432f"));
          for (let u = -w / 2 + 1; u < w / 2; u += 2.6)
            for (const v of [-d / 2 + 1, 0, d / 2 - 1])
              m.box([u, 0, v], [0.14, 2.9, 0.14], paint("#c98f2e"));
        });
      m.box(
        [here([[1290, 606]])[0][0], -6.6, here([[1290, 606]])[0][1]],
        [6, 9.6, 5],
        RAW,
      );
      cabins(m, here([[1364, 634]])[0], 0.93, 4);
      steel(m, here([[1250, 603]])[0], 1.2, 5, -7.4);
      forms(m, here([[1316, 636]])[0], 0.2, -6.55);
      for (const [x, z] of [
        [1242, 584],
        [1346, 642],
        [1318, 584],
      ])
        lightMast(m, here([[x, z]])[0], x, 0.05, 9);
    },
    [ENARA_PIT],
  ),
  // Wide pit with a bent rim and the first walls in it, December 2026.
  site(
    "Janu Dubai, building site",
    RINGS.janu,
    (m, here) => {
      const [ring, hole] = [here(RINGS.janu), here(JANU_PIT)];
      yard(m, ring, "#c0af93", 2, hole);
      boards(m, ring, "#d9d2c2", { gate: here([[584, -1312]])[0] });
      pit(m, hole, 9, { floor: "#a19685" });
      raft(m, grow(hole, -8), -8.2, 5, 9);
      for (const [x, z, w, d] of [
        [640, -1400, 34, 0.4],
        [622, -1376, 0.4, 28],
        [600, -1412, 22, 0.4],
      ])
        m.box([...toVec(here([[x, z]])[0], -8.2)], [w, 4.4, d], RAW, 0.5);
      core(m, here([[634, -1392]])[0], [9, 8], 0.6, [-8.2, 1], {
        screen: "#8d8f8c",
        over: 4,
      });
      cabins(m, here([[678, -1339]])[0], 1.33, 4);
      steel(m, here([[596, -1374]])[0], 0.5, 6, -8.9);
      forms(m, here([[652, -1428]])[0], 0.7, -8.15, 3);
      cages(m, here([[580, -1440]])[0], 1.1, 3, -8.9);
      pump(m, here([[566, -1340]])[0], 0.4, [
        toVec(here([[566, -1341]])[0], 0.5),
        toVec(here([[573, -1352]])[0], 0.5),
        toVec(here([[576, -1357]])[0], -8.6),
      ]);
      for (const [x, z] of [
        [552, -1356],
        [690, -1376],
      ])
        lightMast(m, here([[x, z]])[0], x);
    },
    [JANU_PIT],
  ),
  // Deep pit with timber forms all over its raft, December 2026.
  site(
    "DIFC Heights Tower, building site",
    RINGS.heights,
    (m, here) => {
      const [ring, hole] = [here(RINGS.heights), here(HEIGHTS_PIT)];
      yard(m, ring, "#b3a387", 4, hole);
      boards(m, ring, "#e4e2da", { gate: here([[290, -1384]])[0] });
      pit(m, hole, 12, { beams: 3 });
      raft(m, grow(hole, -5), -11, 7, 7.6);
      core(m, here([[330, -1436]])[0], [12, 10], -0.57, [-11, -3], {
        screen: "#b58b52",
        over: 3,
      });
      core(m, here([[306, -1424]])[0], [8, 8], -0.57, [-11, -5], {
        screen: "#b58b52",
        over: 3,
      });
      for (const [x, z, t] of [
        [346, -1454, 0.9],
        [322, -1410, -0.6],
        [352, -1420, 0.3],
      ])
        forms(m, here([[x, z]])[0], t, -10.95, x);
      steel(m, here([[326, -1476]])[0], 0.8, 6, -10.95);
      cabins(m, here([[270, -1412]])[0], 1.05, 4);
      for (const [x, z] of [
        [384, -1462],
        [318, -1502],
      ])
        lightMast(m, here([[x, z]])[0], x);
    },
    [HEIGHTS_PIT],
  ),
  // Shallow pit, dark mats of steel and white pipes along the rim, December 2026.
  site(
    "Eden House Za'abeel, building site",
    RINGS.eden,
    (m, here) => {
      const [ring, hole] = [here(RINGS.eden), here(EDEN_PIT)];
      yard(m, ring, "#b9a98c", 6, hole);
      boards(m, ring, "#e7e5de", { gate: here([[974, -1594]])[0] });
      pit(m, hole, 6, { beams: 1 });
      raft(m, grow(hole, -4), -5.2, 9, 7.2);
      core(m, here([[934, -1650]])[0], [10, 8], -0.72, [-5.2, 2.5], {
        screen: "#d2a02c",
        over: 3.5,
      });
      steel(m, here([[962, -1616]])[0], 0.75, 6, -5.15);
      cages(m, here([[912, -1684]])[0], 0.75, 3, -5.9);
      forms(m, here([[904, -1656]])[0], -0.8, -5.15, 5);
      cabins(m, here([[978, -1614]])[0], 0.75, 3);
      m.bar(
        [
          toVec(here([[986, -1628]])[0], 0.7),
          toVec(here([[925, -1698]])[0], 0.7),
        ],
        0.42,
        paint("#e3e4e1"),
        10,
      );
      lightMast(m, here([[948, -1586]])[0], 1);
    },
    [EDEN_PIT],
  ),
  // Ten raw floors under yellow nets, forms on top, white hoarding, December 2026.
  site("The Carlyle Residences, building site", RINGS.carlyle, (m, here) => {
    const ring = here(RINGS.carlyle);
    yard(m, ring);
    boards(m, ring, "#ecebe5", { gate: here([[462, -1429]])[0] });
    const base = grow(ring, -8);
    frame(m, base, 11, {
      storey: 3.8,
      apart: 8,
      net: "#c99f2a",
      nets: 0.1,
      rails: "#d9a52b",
      seed: 3,
    });
    core(m, here([[486, -1470]])[0], [13, 10], -0.52, [41.8, 49], {
      screen: "#8a5a3a",
      over: 6,
    });
    forms(m, here([[466, -1432]])[0], 0.5);
  }),
  // Thirteen floors of offices with yellow nets, white hoarding, December 2026.
  site("Water Gardens DIFC, building site", RINGS.gardens, (m, here) => {
    const ring = here(RINGS.gardens);
    yard(m, ring);
    boards(m, ring, "#ecebe5", { gate: here([[336, -1545]])[0] });
    frame(m, here(block([436, -1550], 46, 62, 32)), 13, {
      storey: 4.1,
      apart: 8.6,
      net: "#c99f2a",
      nets: 0.08,
      rails: "#c9502f",
      seed: 5,
    });
    core(m, here([[434, -1552]])[0], [18, 12], -0.56, [53.3, 60], {
      screen: "#4c5257",
      over: 6,
    });
    frame(m, here(block([384, -1562], 40, 60, 32)), 5, {
      storey: 4.1,
      apart: 8.6,
      seed: 7,
      props: 1,
    });
    cabins(m, here([[346, -1524]])[0], 1.1, 4);
    steel(m, here([[372, -1502]])[0], 0.5, 6);
    silo(m, here([[356, -1558]])[0], 0);
    litter(m, here([[414, -1494]])[0], 0.5);
  }),
  // Bent front of twelve floors, brown forms on both cores, December 2026.
  site(
    "Four Seasons Private Residences DIFC, building site",
    RINGS.seasons,
    (m, here) => {
      const ring = here(RINGS.seasons);
      yard(m, ring);
      boards(m, ring, "#ecebe5", { gate: here([[500, -1545]])[0] });
      frame(m, grow(ring, -7), 12, {
        storey: 3.7,
        apart: 7.2,
        net: "#c99f2a",
        nets: 0.12,
        rails: "#c9502f",
        seed: 11,
        walls: 0.05,
      });
      for (const [x, z] of [
        [514, -1546],
        [538, -1530],
      ])
        core(m, here([[x, z]])[0], [9, 8], -0.67, [44.4, 51], {
          screen: "#9c6238",
          over: 5.5,
        });
    },
  ),
  // Podium of two floors behind blue nets, two black cores, December 2026.
  site("Rixos Financial Center Road, building site", RINGS.rixos, (m, here) => {
    const ring = here(RINGS.rixos);
    yard(m, ring);
    boards(m, ring, "#27356b", { high: 2.6, gate: here([[812, 570]])[0] });
    const base = grow(ring, -7);
    const top = frame(m, base, 3, {
      storey: 4.4,
      apart: 8.4,
      rails: "#2f63b5",
      seed: 13,
      props: 1,
    });
    m.tower(
      [
        { y: top - 1, p: grow(base, 0.7) },
        { y: top + 1.3, p: grow(base, 0.7) },
      ],
      net("#2f63b5", 0.1),
      null,
    );
    core(m, here([[806, 548]])[0], [13, 11], -0.5, [top, 27], {
      screen: "#26282b",
      over: 9,
    });
    core(m, here([[838, 556]])[0], [10, 9], -0.5, [top, 22], {
      screen: "#26282b",
      over: 8,
    });
    steel(m, here([[784, 530]])[0], 1.1, 4);
  }),
  // A black core over three floors, dark boards with the name, December 2026.
  site("Address Grand Downtown, building site", RINGS.grand, (m, here) => {
    const ring = here(RINGS.grand);
    yard(m, ring);
    boards(m, ring, "#2e3033", {
      high: 2.8,
      gate: here([[-789, 82]])[0],
      print: [{ words: "ADDRESS GRAND", high: 0.7, every: 44 }],
    });
    const base = here(block([-752, 112], 54, 62, 26));
    const top = frame(m, base, 3, {
      storey: 4.6,
      apart: 8.4,
      seed: 17,
      props: 1,
    });
    core(m, here([[-752, 110]])[0], [16, 13], -0.45, [top, 27], {
      screen: "#232528",
      over: 10,
      trim: "#7a7d80",
    });
    steel(m, here([[-762, 66]])[0], 0.4, 6);
    forms(m, here([[-736, 72]])[0], 0.3);
    cabins(m, here([[-782, 58]])[0], 1.35, 3);
    boxes(m, here([[-716, 118]])[0], -0.42, 3, 5);
    m.at(...toVec(here([[-734, 162]])[0], 0), 0, () => {
      m.bar(
        [
          [0, 0, 0],
          [0, 14, 0],
        ],
        0.09,
        metal("#cfd2d2"),
        8,
        0.05,
      );
      m.flag([0, 10.6, 0], 5, 3.2, "emirates");
    });
  }),
  // Two floors and a tangle of forms, grey boards, October 2026.
  site("25h Heimat, building site", RINGS.heimat, (m, here) => {
    const ring = here(RINGS.heimat);
    yard(m, ring);
    boards(m, ring, "#c9c8c2", { gate: here([[-434, 695]])[0] });
    const base = grow(ring, -9);
    const top = frame(m, base, 2, {
      storey: 4.8,
      apart: 8,
      seed: 19,
      props: 1,
    });
    core(m, here([[-410, 716]])[0], [11, 9], 0.78, [top, 19], {
      screen: "#6d7276",
      over: 6,
    });
    forms(m, here([[-400, 684]])[0], -0.75);
    m.at(...toVec(here([[-410, 716]])[0], top), 0.78, () => {
      forms(m, [12, 6], 0.2, 0.05, 4);
      steel(m, [-10, -9], 0.1, 4, 0.05);
    });
  }),
  // The block of the automatic car park stands; beside it the pit of the tower.
  // Black boards with the white name along Sheikh Zayed Road, December 2026.
  site(
    "Burj Azizi, building site",
    RINGS.azizi,
    (m, here) => {
      const ring = here(RINGS.azizi);
      const hole = here(AZIZI_PIT);
      yard(m, ring, "#b8a486", 3, hole);
      boards(m, ring, "#17181a", {
        high: 4,
        gate: here([[716, -3012]])[0],
        print: [{ words: "AZIZI", high: 1.5, every: 46 }],
      });
      const house = here([
        [735.5, -3081],
        [707, -3038],
        [726, -3025.4],
        [754.5, -3068.4],
      ]);
      frame(m, grow(house, 0.7), 13, {
        storey: 3.75,
        apart: 6.4,
        rails: "#c28a2c",
        walls: 0.42,
        seed: 23,
      });
      const p = clockwise(grow(house, 0.8));
      p.forEach((a, i) => {
        if (i % 2 === 0) scaffold(m, a, p[(i + 1) % 4], [0, 46]);
      });
      core(m, here([[744, -3058]])[0], [7, 7], -0.58, [48.7, 54], {
        screen: "#a59e92",
        over: 2,
      });

      pit(m, hole, 10, { beams: 3 });
      raft(m, grow(hole, -4), -8.4, 25, 7);
      steel(m, here([[776, -3034]])[0], 0.56, 6);
      cabins(m, here([[862, -2974]])[0], 1.0, 5);
      boxes(m, here([[754, -3022]])[0], 0.98, 4, 3);
      cages(m, here([[770, -3056]])[0], 0.56, 3);
      for (const [x, z] of [
        [778, -3012],
        [850, -2996],
      ])
        lightMast(m, here([[x, z]])[0], x);
    },
    [AZIZI_PIT],
  ),
  // Two towers of bare floors behind dark red boards, October 2026.
  site(
    "Baccarat Hotel and Residences, building site",
    RINGS.baccarat,
    (m, here) => {
      const ring = here(RINGS.baccarat);
      yard(m, ring);
      boards(m, ring, "#6d1f2a", { gate: here([[372, 924]])[0] });
      const screens = "#5c6d7d";
      const one = here(block([486, 846], 30, 34, 33));
      const high = frame(m, one, 18, {
        storey: 3.6,
        apart: 7,
        rails: "#c9502f",
        seed: 29,
        walls: 0.1,
      });
      core(m, middle(one), [13, 11], -0.57, [high, high + 7], {
        screen: screens,
        over: 6,
      });
      const two = grow(
        here([
          [521, 843],
          [499, 875],
          [530, 895],
          [551, 863],
        ]),
        0.6,
      );
      const low = frame(m, two, 9, {
        storey: 3.6,
        apart: 7,
        rails: "#c9502f",
        seed: 31,
        walls: 0.1,
      });
      core(m, middle(two), [13, 11], -0.57, [low, low + 8], {
        screen: screens,
        over: 6,
      });
      steel(m, here([[446, 882]])[0], 0.9, 6);
      forms(m, here([[456, 868]])[0], 0.9);
      cabins(m, here([[404, 942]])[0], 1.1, 4);
      litter(m, here([[430, 990]])[0], 0.5);
    },
  ),
  // Four floors of the core and white boards, May 2026; 20 m high on 13 December.
  site("The Flower, building site", RINGS.flower, (m, here) => {
    const ring = here(RINGS.flower);
    yard(m, ring, "#c3b291");
    boards(m, ring, "#efeee8", {
      gate: here([[-13192, 9902]])[0],
      print: [{ words: "Alpago", high: 0.7, color: "#17181a", every: 30 }],
    });
    const base = grow(ring, -7);
    const top = frame(m, base, 4, { storey: 4, apart: 7, seed: 37 });
    core(m, middle(base), [9, 8], -0.7, [top, 22], {
      screen: "#a59e92",
      over: 3,
    });
  }),
  // Eight floors under green nets behind white boards, May 2026.
  site("Orla Infinity, building site", RINGS.orla, (m, here) => {
    const ring = here(RINGS.orla);
    yard(m, ring, "#c6b697");
    boards(m, ring, "#efeee8", {
      gate: here([[-16364, 8352]])[0],
      print: [{ words: "OMNIYAT", high: 0.75, color: "#22262b", every: 40 }],
    });
    const base = here([
      [-16480, 8306],
      [-16482, 8376],
      [-16440, 8386],
      [-16436, 8312],
    ]);
    frame(m, base, 8, {
      storey: 3.9,
      apart: 8,
      net: "#336e52",
      nets: 0.24,
      seed: 41,
    });
    steel(m, here([[-16410, 8330]])[0], 1.4, 6);
    forms(m, here([[-16404, 8354]])[0], 1.4);
    cabins(m, here([[-16368, 8338]])[0], 1.22, 4);
    heap(m, here([[-16462, 8284]])[0], 6, 2.6);
  }),
];

/** Models for landmarks/coast.ts: name, place, and what builds them. */
export const livingPlots = SITES.map(({ name, at, build, pits }) => ({
  name,
  at,
  build: () => {
    const m = new Street(260, 900);
    const here = (list: Point[]) =>
      list.map(([x, z]): Point => [x - at[0], z - at[1]]);
    build(m, here);
    const group = m.build();
    for (const hole of pits ?? []) group.add(lid(here(hole)));
    return group;
  },
}));
