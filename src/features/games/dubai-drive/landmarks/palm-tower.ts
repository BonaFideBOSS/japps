import { every, facade, grow, ledges, Model, metal, paint, rect } from "./coat";
import type { Point } from "./kit";

/** The Palm Tower, 240 m: a pale slab with a pool terrace and lookout on top. */
export function palmTower(ring: Point[]) {
  const m = new Model(1300);
  const [a, b, c] = ring;
  const e = [b[0] - a[0], b[1] - a[1]];
  const f = [c[0] - b[0], c[1] - b[1]];
  const l1 = Math.hypot(e[0], e[1]);
  const l2 = Math.hypot(f[0], f[1]);
  const [w, d] = [Math.max(l1, l2), Math.min(l1, l2)];
  const long = l1 > l2 ? e : f;
  const white = paint("#eef0ee", 0.12);
  const glass = facade("#dfe4e4", "#7fa9b8", {
    pane: 3.1,
    storey: 4.05,
    band: 0.26,
    pier: 0.08,
    depth: 0.7,
  });
  m.at(0, 0, 0, Math.atan2(-long[1], long[0]), () => {
    // Two interlocking slabs, the seaward one a little taller.
    for (const [x, z, sw, sd, top] of [
      [-w * 0.13, -d * 0.14, w * 0.74, d * 0.7, 203],
      [w * 0.13, d * 0.14, w * 0.74, d * 0.7, 209],
    ]) {
      m.at(x, 0, z, 0, () => {
        const p = rect(sw, sd);
        m.solid(p, 0, top, glass, white);
        for (const s of [-1, 1])
          for (const f of [-1, 1])
            m.box([(s * sw) / 2, 0, (f * sd) / 2], [2.2, top + 3, 2.2], white);
        m.fine = true;
        ledges(
          m,
          () => rect(sw - 2, sd),
          every(8.1, top - 2, 4.05),
          0.9,
          0.5,
          white,
        );
        m.fine = false;
      });
    }
    // Pool deck, recessed bar floor and the observatory frame.
    const deck = rect(w, d);
    m.plate({ y: 209, p: grow(deck, 0.4) }, white);
    m.solid(grow(deck, 0.4), 209, 211, white, paint("#58b7c8", 0.5));
    m.solid(
      rect(w * 0.7, d * 0.62),
      211,
      224,
      facade("#d8dcdb", "#51808f", {
        pane: 2.6,
        storey: 6.5,
        band: 0.08,
        pier: 0.05,
      }),
      white,
    );
    for (const x of every(-w / 2 + 1, w / 2, (w - 2) / 8))
      for (const z of [-d / 2 + 0.6, d / 2 - 0.6])
        m.box([x, 211, z], [0.8, 15, 0.8], white);
    m.plate({ y: 226, p: deck }, white);
    m.solid(deck, 226, 229, white, white);
    m.solid(
      rect(w * 0.82, d * 0.8),
      229,
      237,
      facade("#e6e9e8", "#66909e", {
        pane: 2,
        storey: 7,
        band: 0.06,
        pier: 0.05,
        depth: 0.1,
      }),
      white,
    );
    m.solid(rect(w * 0.86, d * 0.86), 237, 240, white, metal("#c8cdce"));
  });
  return m.build();
}
