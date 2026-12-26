// What stands along Nasaq Street and Al Seba Street, and the hoarding before Al
// Rahim Mosque: places read off photographs from the street, December 2026.
import { lamp, metal, paint, stone, type Vec } from "./coat";
import type { Point } from "./kit";
import {
  along,
  count,
  long,
  near,
  off,
  rod,
  type Street,
  walk,
} from "./nasaq-kit";
import { park, pearl } from "./nasaq-plan";
import {
  armLamp,
  bringBox,
  coneLamp,
  cornerPlates,
  flexPost,
  lightBox,
  noEntry,
  parkPlate,
  slatBin,
  sunMast,
  wayToMotorway,
  worksSign,
} from "./nasaq-things";
import { shade } from "./street-kit";
import { block, faces, frontOf, lathe } from "./street-shapes";
import { letters, picture, roundSign, trafficSign } from "./street-signs";

/** Turns a heading of the compass into a turn of the kit: 0 looks north. */
const facing = (heading: number) => Math.PI - (heading * Math.PI) / 180;

/** Printed cloth on a scaffold of tubes, with feet of concrete behind it. */
export function siteCloth(
  m: Street,
  path: Point[],
  to: (p: Point) => Point,
  first = 0,
) {
  const high = 3.35;
  const green = paint("#5a8f66", 0.05);
  const dark = paint("#2f4954", 0.05);
  // Fields of the print, from its eastern end: metres, picture or words.
  let k = first;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = long(a, b);
    const n = Math.max(Math.round(l / 7.6), 1);
    for (const j of count(0, n - 1)) {
      const w = l / n;
      const p = off(a, b, (j + 0.5) * w);
      const [x, z] = to(p);
      m.at(x, walk(p), z, along(a, b), () => {
        const foot = 0.62;
        faces(m, frontOf(w, 0.02, foot, -0.12), green);
        faces(m, frontOf(w, foot, high - foot, 0), dark);
        faces(
          m,
          frontOf(w, foot, high - foot, -0.03).map(
            ([u, v, q]): Vec => [-u, v, q],
          ),
          paint("#c9cac5"),
        );
        const kind = k++ % 4;
        if (kind === 1 || kind === 2)
          picture(m, [0, (high + foot) / 2, 0.012], 0, {
            w: w - 0.02,
            h: high - foot - 0.02,
            seed: kind === 1 ? 2.35 : 7.4,
            colors:
              kind === 1 ? ["#5d6f72", "#c9cfca"] : ["#6b7672", "#d3cfc2"],
            glow: 0.05,
          });
        else {
          letters(
            m,
            "7 كلم من الممرات العامة وسط المناظر الطبيعية",
            [0.3, 2.42, 0.012],
            0,
            { high: 0.27, wide: 6.6, color: "#e9e8e2" },
          );
          letters(m, "7KM OF LANDSCAPED PUBLIC WALKWAYS", [0, 1.72, 0.012], 0, {
            high: 0.26,
            wide: 6.9,
            color: "#e9e8e2",
            font: "light",
          });
        }
        near(m, () => {
          for (const e of [-w / 2 + 0.05, 0, w / 2 - 0.05]) {
            rod(
              m,
              [e, 0, -0.08, e, high + 0.04, -0.08],
              0.024,
              metal("#8f9391"),
              5,
            );
            rod(
              m,
              [e, high * 0.8, -0.08, e, 0.1, -1.3],
              0.022,
              metal("#8f9391"),
              4,
            );
            block(m, [e, 0, -1.3], [0.6, 0.35, 0.6], stone("#aaa69c"));
          }
        });
        shade(m, [0, 0, 0], w, 0.3, 0, { dark: 0.4, rim: 0.3 });
      });
    }
  }
}

/** Long side along the street and the end that runs back from its corner. */
const CLOTH: Point[] = [
  [-687.4, 1006.6],
  [-653.3, 977.3],
];
const CLOTH_END: Point[] = [
  [-653.3, 977.3],
  [-676, 956.8],
];

export function streetThings(m: Street, to: (p: Point) => Point) {
  const at = (p: Point, up = 0): Vec => {
    const [x, z] = to(p);
    return [x, walk(p) + up, z];
  };
  // Lamps: a heavy post at the corner, slim ones with glass cones along the bays.
  armLamp(m, at(pearl(-2.5, 26.2)), facing(150));
  armLamp(m, at([-622.6, 850.4]), facing(222));
  for (const p of [
    pearl(16.6, 12.3),
    pearl(-24, 9.6),
    pearl(40.5, 5.6),
    [-611, 926.2],
    [-620.7, 961.5],
    [-622.8, 948.6],
    [-652.4, 981.4],
    [-677.6, 1002.4],
    [-716, 1028.6],
    [-745, 1043],
    [-783.5, 1053.9],
    park(30, 9.4),
    [-697, 1038.6],
    [-738, 1056.6],
    [-776, 1072.4],
  ] as Point[])
    coneLamp(m, at(p));
  // Plates of the paid parking, names of the streets, the way to the motorway.
  for (const [p, h] of [
    [pearl(3.4, 9.8), 311],
    [pearl(-13.5, 9.8), 311],
    [park(2.8, 9.5), 316],
    [park(27, 9.4), 316],
    [[-707, 1040], 330],
    [[-748, 1060], 335],
    [[-672, 1000.8], 136],
    [[-722, 1031.8], 155],
  ] as [Point, number][])
    parkPlate(m, at(p), facing(h), "392AP");
  cornerPlates(m, at(pearl(7.4, 9.7)), facing(311), [
    ["شارع الصبا", "Al Seba St"],
    ["شارع نسق", "Nasaq St"],
  ]);
  cornerPlates(m, at([-637.2, 842.6]), facing(34), [
    ["شارع نسق", "Nasaq St"],
    ["شارع نسق", "Nasaq St"],
  ]);
  cornerPlates(m, at(pearl(39.6, 5.4)), facing(250), [
    ["شارع الصبا", "Al Seba St"],
    ["شارع المطلاعي", "Al Mattla'ee St"],
  ]);
  // Light boxes and boxes for bottles.
  lightBox(m, at(pearl(27.4, 9)), facing(318), {
    seed: 7.2,
    colors: ["#8a8f94", "#d8d2c6"],
    words: [{ words: "botim", high: 0.16, color: "#4b545c" }],
  });
  lightBox(m, at([-587.6, 911.8]), facing(140), {
    seed: 3.4,
    colors: ["#6b3a26", "#d9a066"],
  });
  lightBox(m, at([-623.5, 951.2]), facing(235), {
    seed: 1.3,
    colors: ["#6a4aa8", "#f2a9b9"],
    words: [
      { words: "du", high: 0.3, font: "round", color: "#ffffff" },
      { words: "5G+ اللاسلكية Home", high: 0.11, color: "#ffffff" },
      { words: "الجديدة", high: 0.12, color: "#ffffff" },
    ],
  });
  bringBox(m, at(park(-22.6, 5.6)), facing(316));
  bringBox(m, at([-741.6, 1040.4]), facing(155), "#8d8878", -1);
  bringBox(m, at([-781, 1050.6]), facing(160), "#8d8878", -1);
  slatBin(m, at(park(-33.6, 7.4)), "#d8d6cc");
  slatBin(m, at([-592.4, 917.4]), "#5d605e");
  slatBin(m, at([-666.6, 997.2]), "#8d9190");
  slatBin(m, at([-640.6, 926.2]), "#8d9190");
  // Works on the plot beside the mosque: triangle on a lamp, plate, mast.
  worksSign(m, at([-652.4, 981.4]), facing(46), 2.25);
  noEntry(m, at([-660.4, 968.6]), facing(48));
  noEntry(m, at([-610.2, 861.6]), facing(222));
  noEntry(m, at([-602.8, 868.4]), facing(222));
  sunMast(m, at([-679.4, 1001.6]), facing(136));
  siteCloth(m, CLOTH, to, 1);
  siteCloth(m, CLOTH_END, to);
  // Traffic signs at the roundabout and at the mouths.
  trafficSign(m, "yield", at([-583.8, 911.2]), facing(40), { high: 3 });
  for (const [p, h] of [
    [[-596.2, 932], 45],
    [[-621, 960], 236],
    [[-589.6, 963], 130],
    [[-617.6, 932.6], 312],
  ] as [Point, number][])
    trafficSign(m, "keep-right", at(p), facing(h), { high: 1.9, size: 0.6 });
  for (const p of [
    [-606.6, 938.8],
    [-614.8, 950.6],
    [-600.4, 957.6],
  ] as Point[])
    chevrons(m, at(p), Math.atan2(p[0] + 605.1, p[1] - 948.9));
  for (const [p, h] of [
    [[-621.5, 961.9], 236],
    [[-676.4, 1022.8], 313],
    [[-579.6, 970], 312],
  ] as [Point, number][])
    trafficSign(m, "yield", at(p), facing(h), { high: 3.1 });
  // Below the first of them the blue disc of a roundabout: three white arrows.
  m.at(...at([-621.5, 961.9]), facing(236), () => {
    roundSign(m, [0, 1.95, 0.06], 0, {
      r: 0.3,
      deep: 0.02,
      color: "#1d5bb0",
      rim: "#e9edf2",
      rows: [],
    });
    near(m, () => {
      const white = paint("#f4f6f8", 0.2);
      for (const i of [0, 1, 2]) {
        const arc = [0, 1, 2, 3, 4].flatMap((k) => {
          const a = (i * 2 * Math.PI) / 3 + k * 0.36;
          return [Math.cos(a) * 0.17, 1.95 + Math.sin(a) * 0.17, 0.09];
        });
        rod(m, arc, 0.018, white, 4);
        m.box([arc[0], arc[1] - 0.035, 0.09], [0.07, 0.07, 0.012], white, 0);
      }
    });
  });
  for (const p of [
    [-585.2, 918.6],
    [-587.6, 921],
    [-590.2, 923.2],
  ] as Point[])
    flexPost(m, at(p, -0.13));
  // The bend by Jannah Place: posts on the yellow line, a lamp, two name plates.
  for (const p of [
    [-658.9, 891.9],
    [-659.5, 890.8],
    [-660.8, 888.2],
    [-662.3, 885.1],
    [-662.7, 882.8],
    [-662.7, 880.4],
    [-662.1, 878.6],
  ] as Point[])
    flexPost(m, at(p, -0.13));
  armLamp(m, at([-659.6, 896.8]), facing(44), 7.2);
  // Its words are too small to read off the photographs, so they stay plain.
  m.at(...at([-664.4, 873.6]), facing(150), () => {
    rod(m, [0, 0, 0, 0, 2.75, 0], 0.035, paint("#4b4f51"), 7);
    const plate = paint("#b9bab2", 0.14);
    m.box([-0.5, 2.3, 0], [0.95, 0.3, 0.02], plate);
    m.box([0.02, 2.62, 0.42], [0.02, 0.3, 0.85], plate);
  });
  // Along the pavement to the roundabout: the sign, a dark steel post, the triangle.
  wayToMotorway(m, at([-631.3, 922.5]), facing(313), 2.8);
  {
    const p = at([-636.6, 917.6]);
    const steel = paint("#6a6c6b", 0.08);
    lathe(m, p, [0.105, 0, 0.1, 0.85], paint("#1f2021", 0.05), 10);
    lathe(m, p, [0.1, 0.85, 0.07, 7.1], steel, 10);
    m.at(...p, facing(44), () => {
      m.box([0, 7, 0.55], [0.3, 0.09, 1.3], steel);
      m.box([0, 6.98, 0.8], [0.24, 0.02, 0.6], lamp("#fff0d4", 0.9));
    });
  }
  trafficSign(m, "yield", at([-622.9, 929.6]), facing(313), { high: 2.7 });
  near(m, () => {
    const [x, y, z] = at([-630.9, 924.2]);
    rod(m, [x, y, z, x, y + 1, z], 0.022, metal("#9a9d9e"), 6);
  });
}

/** Two boards with red arrows round the hub. */
function chevrons(m: Street, at: Vec, turn: number) {
  m.at(...at, turn, () => {
    for (const x of [-0.55, 0.55])
      rod(m, [x, 0, 0, x, 1.1, 0], 0.03, metal("#a3a7a8"), 6);
    m.box([0, 0.72, 0.03], [1.65, 0.55, 0.02], paint("#f1efe9", 0.25));
    const red = paint("#c4281f", 0.25);
    for (const x of [-0.5, 0, 0.5])
      faces(
        m,
        [
          [x - 0.18, 0.74, 0.045],
          [x, 0.74, 0.045],
          [x + 0.18, 0.995, 0.045],
          [x, 0.995, 0.045],
          [x, 0.995, 0.045],
          [x + 0.18, 0.995, 0.045],
          [x, 1.25, 0.045],
          [x - 0.18, 1.25, 0.045],
        ],
        red,
      );
    shade(m, [0, 0, 0], 1.3, 0.1);
  });
}
