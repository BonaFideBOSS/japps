import { facade, Model, oval, paint, type Vec } from "./coat";
import type { Point } from "./kit";

/** Middle of the pavilion in world metres. */
export const FALCON: Point = [-12351.4, 26124.4];

/**
 * Pavilion of the United Arab Emirates at Expo City (Santiago Calatrava, 2021):
 * white wings like the feathers of a falcon fall from a glazed spine to both sides
 * of an oval hall. After videos S02_00-04-30 to 00-04-44; how the wings end over
 * the garden is judged by eye.
 */
export function uaePavilion() {
  const m = new Model(900);
  const white = paint("#f1ede2", 0.5);
  const under = paint("#d9cfb9", 0.6);
  const [long, wide] = [56, 33];
  m.solid(
    oval(long * 0.84, wide * 0.8, 36),
    0,
    8,
    facade("#e9e0cd", "#3a4a4c", {
      pane: 3.6,
      storey: 8,
      band: 0.12,
      pier: 0.2,
      depth: 1.2,
    }),
    white,
  );
  // Fifteen feathers on each side: a pleat between two valleys, arched outwards.
  const n = 15;
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const at = (u: number, v: number): Vec => {
        const k = (i + u) / n;
        const x = -long + 2 * long * k;
        const inner = Math.sqrt(Math.max(1 - ((x * 0.94) / long) ** 2, 0));
        // Longer in the middle, swept towards the tail.
        const reach = 2.2 + (wide + 5) * inner * v;
        const spine = 13 + 14 * inner;
        const drop = (spine - 6.5) * v ** 1.9;
        const crest = Math.sin(u * Math.PI) * (0.8 + 1.7 * Math.sin(v * 2.6));
        return [x - 9 * v * inner, spine - drop + crest, s * reach];
      };
      m.sheet(4, 6, (u, v) => at(s > 0 ? u : 1 - u, v), white);
      // Blade below the tip of every feather.
      m.sheet(
        1,
        1,
        (u, v): Vec => {
          const p = at(0.5, 0.72 + 0.28 * u);
          return [p[0], p[1] - 0.4 - v * 1.6, p[2]];
        },
        under,
      );
    }
  // Glass along the spine.
  m.sheet(
    24,
    2,
    (u, v): Vec => {
      const x = -long + 2 * long * u;
      const inner = Math.sqrt(Math.max(1 - ((x * 0.94) / long) ** 2, 0));
      return [
        x,
        13.4 + 14 * inner + (v === 0.5 ? 1.2 : 0),
        (0.5 - v) * 5.6 * inner,
      ];
    },
    facade("#eee8da", "#6fa0b0", {
      pane: 2,
      storey: 2,
      band: 0.1,
      pier: 0.1,
      depth: 0.2,
    }),
    [112, 5],
  );
  const g = m.build();
  g.rotation.y = 0.4338;
  return g;
}
