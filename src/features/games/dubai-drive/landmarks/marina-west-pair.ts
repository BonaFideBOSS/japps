// The two towers 52|42 behind the Address at the southern end of the beach: grey
// frames round dark violet glass, two piers close together in the middle of every
// side, tops in three steps, one podium of eight floors behind white fins.
import { facade, type Model, metal, paint } from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  body,
  decked,
  floors,
  from,
  MARINA,
  on,
  type Strip,
  sides,
  sized,
} from "./marina-north-kit";
import { nightLines, walkSkin } from "./marina-walk-skin";
import { Street } from "./street-kit";

const F = 3.62;
const FOOT = 24;
const FIRST: Point[] = [
  [-1484.8, 701.3],
  [-1478.1, 731.9],
  [-1456.8, 727.3],
  [-1463.5, 696.7],
];
const SECOND: Point[] = [
  [-1412.8, 754.4],
  [-1420.9, 788.6],
  [-1399.5, 793.6],
  [-1391.4, 759.4],
];
const BASE: Point[] = [
  [-1479.9, 679.8],
  [-1511.2, 716.5],
  [-1373.3, 832.9],
  [-1342, 796.3],
];

const grey = paint("#8f8a94", 0.12);
const pale = paint("#c9c6cb", 0.2);
const glass = facade("#6d6a78", "#3a3f78", {
  pane: 1.6,
  storey: F,
  band: 0.12,
  pier: 0.05,
  depth: 0.1,
});
const front: Strip[] = [
  { w: 0.06, f: pale, z: 0.5 },
  { w: 0.05, f: grey, z: 0.2 },
  { w: 0.32, f: glass },
  { w: 0.035, f: pale, z: 0.5 },
  { w: 0.07, f: glass, z: 0.1 },
  { w: 0.035, f: pale, z: 0.5 },
  { w: 0.32, f: glass },
  { w: 0.05, f: grey, z: 0.2 },
  { w: 0.06, f: pale, z: 0.5 },
];
/** After dark: short blue lines on every floor, warm white ones up the piers. */
const blue = nightLines("#3f8bff", F / 2, 2, 0.9);
const warm = nightLines("#fff0cf", 0.12, 1, 0.5);

function tower(m: Model, ring: Point[], count: number) {
  const top = FOOT + count * F;
  body(m, ring, FOOT, top, [front], grey, grey, 250);
  // Three steps, each smaller and as high as three floors.
  for (const [i, k] of [0.86, 0.7, 0.5].entries()) {
    const y = top + i * 5.4;
    body(m, sized(ring, k), y, y + 5.4, [front], grey, grey, 250);
  }
  const ys = floors(FOOT, F, count, 1);
  for (const s of from(ring, 250)) {
    decked(m, s, front, [2, 6], ys, 0.9, grey, metal("#7f8790", 0.05));
    on(m, s, () => {
      const h = s.w / 2;
      const f = new Faces();
      block(f, [-h, h], [top - 0.6, top + 0.9], [-0.3, 0.7]);
      f.into(m, pale);
      for (const u of [-0.27, 0.27])
        for (const e of [-0.055, 0.055])
          panel(
            m,
            (u + e - 0.03) * s.w,
            (u + e + 0.03) * s.w,
            FOOT,
            top,
            0.98,
            blue,
          );
      for (const u of [-0.47, -0.0525, 0.0525, 0.47])
        panel(m, u * s.w - 0.16, u * s.w + 0.16, FOOT, top + 0.9, 0.72, warm);
    });
  }
}

function podium(m: Model) {
  m.solid(
    BASE,
    0,
    FOOT,
    facade("#dfe0de", "#474d56", {
      pane: 1.5,
      storey: 3,
      band: 0.1,
      pier: 0.4,
      depth: 0.5,
    }),
    paint("#a9a69f"),
  );
  for (const s of sides(BASE))
    on(m, s, () => {
      const f = new Faces();
      const h = s.w / 2;
      const n = Math.round(s.w / 3);
      m.fine = true;
      for (let i = 0; i <= n; i++) {
        const x = -h + (i * s.w) / n;
        block(f, [x - 0.12, x + 0.12], [4.6, FOOT + 1], [0, 0.75]);
      }
      f.into(m, paint("#efefec", 0.9));
      m.fine = false;
      block(f, [-h, h], [4.1, 4.7], [0, 1]);
      block(f, [-h, h], [FOOT, FOOT + 1.1], [-0.3, 0.2]);
      f.into(m, pale);
    });
}

const AT: Point = [-1436, 752];
export const marinaPair = {
  name: "Fifty Two and Forty Two",
  at: [MARINA[0] + AT[0], MARINA[1] + AT[1]] as Point,
  build: () => {
    const m = new Street(900);
    m.at(-AT[0], 0, -AT[1], 0, () => {
      tower(m, FIRST, 45);
      tower(m, SECOND, 25);
      podium(m);
    });
    return m.build(walkSkin());
  },
};
