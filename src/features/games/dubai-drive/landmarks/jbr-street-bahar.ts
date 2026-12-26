// The Walk before the houses of Bahar up to the second footbridge, and the footway of
// the Hilton across the street: stands at the escalators, terraces of Pickl, Tim
// Hortons and The Noodle House, bowls of stone with clipped trees between iron lamps.
import { louvres, paint, stone } from "./coat";
import { PAVED } from "./jbr-paving";
import { field, Stage, spread } from "./jbr-stage";
import { flag, named, post, slabs } from "./jbr-street";
import type { Point } from "./kit";
import { clipped, plant, planter, pot, potted, tree } from "./street-green";
import {
  bench,
  bin,
  block,
  bollard,
  bulbs,
  type KioskLook,
  kiosk,
  lampPost,
  terrace,
} from "./street-kit";
import { aBoard, notice, screen, shape, trafficSign } from "./street-signs";

const MIDDLE: Point = [-490, -45];
const FIRST: Point = [-538.7, 9.8];
const BEND: Point = [-457.2, -76.8];
const LAST: Point = [-390.5, -152.6];
const ROUND: Point = [-535.7, 22.6];
const INLAND: Point = [-418.5, 127.5];
/** Corners of the wing of the Hilton at the footway across the street. */
const WING: [Point, Point] = [
  [-527.8, -49.7],
  [-496.7, -85.4],
];
const LONG = Math.hypot(BEND[0] - FIRST[0], BEND[1] - FIRST[1]);
/** Along the wall as seen from the street, for metres from the roundabout. */
const at = (t: number) => LONG - t;
const white = "#f4f2ec";

/** Stands around the escalators and in the middle of the walk. */
function stands(s: Stage) {
  const { m } = s;
  s.at([-541.8, 14.2], 262, () =>
    named(
      s,
      [0, 0, 0],
      {
        size: [3.4, 2.9, 2.4],
        wall: "panels",
        color: "#a9a59c",
        edge: "#8e8b84",
        cases: [
          { w: 2.5, h: 2, y: 0.45, goods: ["#c9a14e", 0.1, 0.18, 0.5] },
          {
            side: 3,
            w: 1.6,
            h: 2,
            y: 0.45,
            goods: ["#c9a14e", 0.1, 0.18, 0.5],
          },
          { side: 1, w: 1, h: 2.1, y: 0.1, fill: "door" },
        ],
      },
      [
        [
          "MAMLAKET EL SHEIKH PERFUMES",
          0,
          { high: 0.13, color: white, wide: 2.7 },
        ],
      ],
      false,
    ),
  );
  s.on(ROUND, INLAND, () => {
    const box: KioskLook = {
      size: [4, 3.2, 1.9],
      wall: "panels",
      color: "#1f2022",
      edge: "#1b1c1e",
      rim: 0.5,
      cases: [{ w: 3.5, h: 2.35, y: 0.12, goods: ["#b3232c", 0.8, 0.5, 0.2] }],
    };
    named(
      s,
      [4.8, 0, 2],
      box,
      [
        ["EASY VAPES", -0.75, { high: 0.2, color: white, light: "front" }],
        ["ايزي فيب", 1.05, { high: 0.22, color: white, light: "front" }],
      ],
      false,
    );
  });
  s.on(BEND, FIRST, () => {
    const laths: KioskLook = {
      size: [3, 2.8, 2.5],
      color: "#8a6a4a",
      edge: "#a08a68",
      cases: [
        { side: 3, w: 1.3, h: 2, y: 0.35, goods: ["#e0a23f", 0.3, 0.3, 0.9] },
        { w: 1.9, h: 1.3, y: 0.9, goods: ["#3f9fb0", 0.3, 0.24, 1] },
        { side: 2, w: 1.9, h: 1.3, y: 0.9, goods: ["#d8574f", 0.34, 0.24, 1] },
        { side: 1, w: 1.3, h: 1.6, y: 0.6 },
      ],
    };
    // Glass screens and striped seats in the middle of the walk.
    kiosk(m, [at(13), 0, 9.6], 0, {
      size: [3.2, 2.8, 2.5],
      wall: "panels",
      color: "#7c6f63",
      edge: "#6a5f56",
      cases: [
        { w: 2.4, h: 1.6, y: 0.7, goods: ["#d29a4a", 0.6, 0.5, 1] },
        { side: 2, w: 2.4, h: 1.6, y: 0.7, goods: ["#c46a3f", 0.6, 0.5, 1] },
        { side: 1, w: 1.6, h: 1.6, y: 0.7, goods: ["#c46a3f", 0.6, 0.5, 1] },
        { side: 3, w: 1.6, h: 1.6, y: 0.7, goods: ["#c46a3f", 0.6, 0.5, 1] },
      ],
    });
    terrace(m, field(at(12), at(3), 3.4, 7.2), {
      seed: 3,
      sets: [{ sofa: { long: 1.7, color: "#eceae4", pad: "#2c4a78" } }],
      parasol: { wide: 2.8, color: "#efece5", closed: true, foot: "plate" },
      shaded: 0.5,
    });
    for (const t of [3.4, 12.4])
      potted(m, [at(t), 0, 7.7], {
        shape: "round",
        wide: 1.1,
        high: 0.75,
        color: "#8f9294",
        plant: "bush",
        grows: { high: 0.7, petals: ["white"] },
      });
    named(
      s,
      [at(43), 0, 9.4],
      laths,
      [["Beach Sister", 0, { high: 0.2, color: white, font: "script" }]],
      false,
    );
    shape(m, "fish", [at(43) - 1.54, 2.62, 9.4], -Math.PI / 2, {
      size: 0.34,
      color: "#3f8fd0",
    });
    kiosk(m, [at(47.2), 0, 9.4], 0, { ...laths, size: [3.4, 2.8, 2.5] });
    // A hut of rough beams with a rounded blue roof edge.
    m.at(at(76), 0, 9.6, 0, () => {
      kiosk(m, [0, 0, 0], 0, {
        size: [3.2, 2.7, 3],
        wall: "boards",
        color: "#a08d5f",
        edge: "#2f6f8d",
        rim: 0.4,
        cases: [
          { side: 3, w: 1.9, h: 2, y: 0.4, goods: ["#7fb8c9", 0.9, 0.9, 0.6] },
          { side: 1, w: 1.9, h: 2, y: 0.4, goods: ["#7fb8c9", 0.9, 0.9, 0.6] },
          { side: 2, w: 1.7, h: 2, y: 0.4, goods: ["#7fb8c9", 0.9, 0.9, 0.6] },
          { w: 1.7, h: 2, y: 0.4, goods: ["#7fb8c9", 0.9, 0.9, 0.6] },
        ],
      });
      block(m, [0, 2.7, 0], [3.7, 0.5, 3.5], paint("#33779a", 0.3), { r: 0.2 });
      for (const t of [0, Math.PI / 2, Math.PI, -Math.PI / 2])
        shape(m, "star", [Math.sin(t) * 1.8, 2.96, Math.cos(t) * 1.8], t, {
          size: 0.42,
          color: "#c9774a",
        });
    });
    for (const [t, tone, goods] of [
      [90, "#b8a489", "#5f3fae"],
      [94.6, "#a99479", "#b0803f"],
      [103, "#b3a083", "#a34a6a"],
    ] as const)
      named(
        s,
        [at(t), 0, 9.6],
        {
          size: [3.3, 2.7, 2.6],
          wall: "panels",
          color: tone,
          edge: tone,
          cases: [
            { side: 3, w: 1.9, h: 1.2, y: 1, goods: [goods, 0.22, 0.2, 1] },
            { w: 2.2, h: 1.3, y: 0.95, goods: [goods, 0.22, 0.2, 1] },
            { side: 2, w: 2.2, h: 1.3, y: 0.95, goods: [goods, 0.22, 0.2, 1] },
          ],
        },
        t === 90
          ? [["TA", 0, { high: 0.2, color: "#d9b56a", metal: true }]]
          : [["", 0, {}]],
        t === 90,
      );
  });
}

/** Terraces from Pickl to the red arches. */
function terraces(s: Stage) {
  const { m } = s;
  s.on(BEND, FIRST, () => {
    terrace(m, field(at(49.6), at(38.6), 1.2, 6.2), {
      seed: 13,
      sets: [
        {
          seats: 4,
          chair: { kind: "metal", color: "#eceae5" },
          table: { shape: "square", size: 0.75, color: "#e9e6df", laid: 4 },
        },
      ],
      parasol: {
        wide: 3,
        color: "#f1efe9",
        closed: true,
        foot: "cross",
        pole: "#e8e6e1",
      },
      shaded: 0.6,
    });
    for (const t of [40, 42.6, 45.2, 47.8])
      planter(m, [at(t), 0, 6.9], 0, {
        long: 2.2,
        deep: 0.5,
        high: 0.4,
        legs: 0.42,
        color: "#8a8c8e",
        made: "stone",
        plants: ["grass"],
        tall: 0.4,
      });
    for (const t of [40, 42.6, 45.2, 47.8])
      for (const e of [-0.95, 0.95])
        m.box([at(t) + e, 0, 6.9], [0.08, 0.44, 0.5], paint("#b3177a", 0.4));
    for (const t of [38.2, 50.2])
      screen(m, [at(t), 0, 6.2], 0, {
        w: 0.8,
        h: 2.1,
        foot: 0.45,
        seed: 6,
        colors: ["#f3efe6", "#8bbf5a"],
        glow: 0.8,
        low: 0.42,
        rows: [{ words: "Pickl.", high: 0.2, font: "script" }],
      });
    // Tim Hortons: red cloths on side arms, cane chairs, rounded boxes of concrete.
    terrace(m, field(at(61.4), at(51.4), 1.2, 5.8), {
      seed: 17,
      sets: [
        {
          seats: 4,
          chair: { kind: "cane", color: "#7d6247" },
          table: { shape: "round", size: 0.8, color: "#d8cbb6", laid: 7 },
        },
        {
          seats: 2,
          chair: { kind: "cane", color: "#7d6247" },
          table: { shape: "round", size: 0.65, color: "#d8cbb6" },
        },
      ],
      parasol: {
        wide: 3,
        high: 2.5,
        color: "#a01c26",
        closed: true,
        stand: "arm",
        pole: "#4c4e50",
        foot: "cross",
      },
      shaded: 0.6,
    });
    for (const t of [52.4, 54.8, 57.2, 59.8])
      planter(m, [at(t), 0, 6.5], 0, {
        long: 1.7,
        deep: 0.6,
        high: 0.6,
        color: "#8f8f8b",
        made: "stone",
        hedge: 0.45,
        green: "lime",
      });
    aBoard(m, [at(62.6), 0, 6.8], 0.4, {
      color: "#a3222c",
      art: 2,
      colors: ["#8f1b25", "#e6c08a"],
    });
    for (const t of [62.8, 73])
      potted(m, [at(t), 0, 1.1], {
        shape: "tall",
        wide: 0.6,
        high: 1.1,
        color: "#c3c6c8",
        made: "metal",
        plant: "agave",
      });
    for (const t of [28, 99])
      bench(m, [at(t), 0, 1.1], 0, { kind: "slats", long: 2 });
  });
  const l = Math.hypot(BEND[0] - LAST[0], BEND[1] - LAST[1]);
  s.on(LAST, BEND, () => {
    // Small round trees in grey bowls before timber benches.
    terrace(m, field(l - 21.5, l - 1, 1.2, 5.6), {
      seed: 23,
      sets: [
        {
          sofa: {
            long: 2,
            color: "#7a5236",
            pad: "#5c6470",
            pillows: ["#3f5f8a"],
          },
        },
        {
          seats: 4,
          chair: { kind: "wood", color: "#6b4931", pad: "#4e5560" },
          table: { shape: "square", size: 0.8, color: "#6b4931", laid: 3 },
        },
      ],
      parasol: { wide: 3, color: "#1d1e20", closed: true, foot: "plate" },
      shaded: 0.6,
    });
    for (const x of spread(l - 20.6, l - 2, 8)) {
      pot(m, [x, 0, 6.2], {
        shape: "bowl",
        wide: 1,
        high: 0.42,
        color: "#6f7274",
      });
      tree(m, [x, 0.36, 6.2], "round", { high: 1.7, wide: 1.4 });
    }
    // Dark hedges in boxes of rusted steel, then clay jars.
    for (const x of spread(l - 33.6, l - 23.6, 5))
      planter(m, [x, 0, 6.4], 0, {
        long: 2.3,
        deep: 0.6,
        high: 0.7,
        color: "#5b3426",
        made: "metal",
        hedge: 0.6,
        green: "ficus",
      });
    terrace(m, field(l - 35.6, l - 22.8, 1.4, 5.6), {
      seed: 29,
      sets: [
        {
          seats: 4,
          chair: { kind: "tub", color: "#5b4231", pad: "#9c2c2c" },
          table: { shape: "round", size: 0.8, color: "#6b4931", laid: 8 },
        },
      ],
      parasol: { wide: 3, color: "#1d1e20", stand: "arm", foot: "cross" },
      shaded: 0.5,
    });
    for (const x of spread(l - 47, l - 37, 8))
      potted(m, [x, 0, 6.6], {
        shape: "jar",
        wide: 0.9,
        high: 1.3,
        color: "#b06a4c",
        made: "clay",
        plant: "bush",
      });
    for (const x of [l - 40, l - 44])
      bench(m, [x, 0, 5.4], 0, { kind: "slats", long: 1.8 });
  });
}

/** Posts, flags and bins before Bahar. */
function kerb(s: Stage) {
  const { m } = s;
  s.on(BEND, FIRST, () => {
    const ts = [20, 35, 50, 65, 80, 95, 110];
    ts.forEach((t, i) => {
      post(s, at(t), 12.4, 0, i);
      if (i)
        bulbs(
          m,
          [
            [at(ts[i - 1]), 6.5, 12.4],
            [at(t), 6.5, 12.4],
          ],
          { gap: 1.2 },
        );
    });
    for (const t of [28, 58, 88]) flag(s, at(t), 13.6);
    for (const t of [42, 73, 104])
      bin(m, [at(t), 0, 12.6], 0, { kind: "slats", color: "#5f4030" });
  });
  s.on(LAST, BEND, (l) => {
    for (const [i, x] of [l - 14, l - 30, l - 46, l - 62].entries())
      post(s, x, 11.6, 0, i);
    for (const x of [l - 22, l - 54]) flag(s, x, 12.6);
    bin(m, [l - 16, 0, 11.8], 0, { kind: "slats", color: "#5f4030" });
  });
}

/** Footway of the Hilton: bowls with clipped trees between iron lamps. */
function hotelSide(s: Stage) {
  const { m } = s;
  s.on(...WING, (l) => {
    m.plate({ y: 0.012, p: field(-14, l + 3, 0.02, 8.5) }, slabs);
    [-9, 0, 9, 18, 27, 36, 45].forEach((x, i) => {
      pot(m, [x, 0, 6.4], {
        shape: "bowl",
        wide: 2.2,
        high: 0.62,
        color: "#e3d9c5",
        made: "stone",
      });
      if (i < 2) tree(m, [x, 0.55, 6.4], "round", { high: 2.6, wide: 2.2 });
      else tree(m, [x, 0.55, 6.4], "cloud", { high: 2.7, wide: 1.9 });
      for (let k = 0; k < 6; k++)
        plant(
          m,
          [
            x + Math.cos(k * 1.05) * 0.72,
            0.56,
            6.4 + Math.sin(k * 1.05) * 0.72,
          ],
          "flowers",
          {
            wide: 0.5,
            high: 0.24,
            petals: k % 2 ? ["white"] : ["purple", "white"],
            seed: k + i,
          },
        );
      if (i % 2 === 0)
        lampPost(m, [x + 4.5, 0, 6.9], 0, "iron", { high: 4.8, heads: 2 });
    });
    trafficSign(m, "keep-right", [-12.4, 0, 7.6], 0, { high: 2.4 });
  });
  // Beyond the second footbridge: a white block for power, a long clipped hedge.
  s.at([-441.5, -158], 130, () => {
    block(m, [0, 0, 0], [7.4, 3.5, 5], paint("#eceae4", 0.3));
    block(m, [0, 3.5, 0], [7.9, 0.24, 5.5], paint("#e2dfd7", 0.2));
    for (const x of [-2, 0.6])
      m.box([x, 0.05, 2.52], [2.1, 2.7, 0.05], louvres("#d9d6cd", 2.1, 0.12));
    notice(m, "parking", [2.9, 1.8, 2.52], 0);
  });
  s.on([-448, -162.5], [-424, -191], (l) => {
    m.box([l / 2, 0, 0], [l, 0.75, 0.4], stone("#dcd6c8", 0.2));
    clipped(m, [l / 2, 0.7, -0.6], 0, { long: l, wide: 1.3, high: 1.7 });
  });
  // Red and white posts on the setts before the way to the car park.
  for (const spot of [
    [-487.6, -91.6],
    [-484.8, -94.8],
    [-482, -98],
    [-478.8, -101.4],
    [-476, -104.6],
  ] as Point[]) {
    const [x, z] = s.p(spot);
    bollard(m, [x, 0.06, z], { kind: "marker" });
  }
}

export const baharStreet = new Stage(MIDDLE).place;
export function baharWalk() {
  const s = new Stage(MIDDLE);
  for (const ring of PAVED.bahar) s.pave(ring, slabs);
  stands(s);
  terraces(s);
  kerb(s);
  hotelSide(s);
  return s.build();
}
