// Plain letters for the walls of Uptown Dubai, cut from solid shapes.
import * as THREE from "three";
import { type Finish, lamp, type Model, type Vec } from "./coat";

const WHITE = lamp("#f6f7f6", 1);

type Mark = (s: THREE.Shape, h: number, t: number) => number;
const lines = (s: THREE.Shape, list: number[][]) =>
  s.setFromPoints(list.map(([a, b]) => new THREE.Vector2(a, b)));

/** A round bowl from `r` out, open to the right by `gap` radians. */
const open = (s: THREE.Shape, h: number, t: number, gap: number) => {
  const r = h / 2;
  s.absarc(r, r, r, gap, Math.PI * 2 - gap, false);
  s.absarc(r, r, r - t, Math.PI * 2 - gap, gap, true);
};

/** Every mark draws itself and says how wide it is. */
const MARKS: Record<string, Mark> = {
  D(s, h, t) {
    const [r, wide] = [h / 2, h * 0.84];
    s.moveTo(0, 0);
    s.lineTo(wide - r, 0);
    s.absarc(wide - r, r, r, -Math.PI / 2, Math.PI / 2, false);
    s.lineTo(0, h);
    const hole = new THREE.Path();
    hole.moveTo(t, t);
    hole.lineTo(t, h - t);
    hole.lineTo(wide - r, h - t);
    hole.absarc(wide - r, r, r - t, Math.PI / 2, -Math.PI / 2, true);
    s.holes.push(hole);
    return wide;
  },
  M(s, h, t) {
    const [wide, k] = [h * 1.06, h * 0.53];
    lines(s, [
      [0, 0],
      [t, 0],
      [t, h * 0.6],
      [k, h * 0.1],
      [wide - t, h * 0.6],
      [wide - t, 0],
      [wide, 0],
      [wide, h],
      [wide - t * 0.9, h],
      [k, h * 0.42],
      [t * 0.9, h],
      [0, h],
    ]);
    return wide;
  },
  C(s, h, t) {
    open(s, h, t, 0.75);
    return h * 0.88;
  },
  O(s, h, t) {
    const r = h / 2;
    s.absarc(r, r, r, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(r, r, r - t, 0, Math.PI * 2, true);
    s.holes.push(hole);
    return h;
  },
  S(s, h, t) {
    const [w, q] = [h * 0.62, (h + t) / 2];
    lines(s, [
      [0, 0],
      [w, 0],
      [w, q],
      [t, q],
      [t, h - t],
      [w, h - t],
      [w, h],
      [0, h],
      [0, q - t],
      [w - t, q - t],
      [w - t, t],
      [0, t],
    ]);
    return w;
  },
  s(s, h, t) {
    return MARKS.S(s, h * 0.7, t * 0.66);
  },
  "/"(s, h, t) {
    lines(s, [
      [0, -h * 0.1],
      [t, -h * 0.1],
      [h * 0.4 + t, h * 1.1],
      [h * 0.4, h * 1.1],
    ]);
    return h * 0.4 + t;
  },
  u(s, h, t) {
    const [w, x] = [h * 0.72, h * 0.7];
    lines(s, [
      [0, 0],
      [w, 0],
      [w, x],
      [w - t, x],
      [w - t, t],
      [t, t],
      [t, x],
      [0, x],
    ]);
    return w;
  },
  r(s, h, t) {
    const [w, x] = [h * 0.46, h * 0.7];
    lines(s, [
      [0, 0],
      [t, 0],
      [t, x - t],
      [w, x - t],
      [w, x],
      [0, x],
    ]);
    return w;
  },
};

/** `back` draws every letter once more as its own shadow on the wall. */
export function signs(finish: Finish = WHITE, back?: Finish) {
  return {
    /**
     * Letters `h` metres high standing on `at`, centred, turned about y so
     * that they face z = +1 at 0; `lean` tips them back with the wall.
     */
    write(m: Model, word: string, at: Vec, turn: number, h: number, lean = 0) {
      const t = h * 0.235;
      let x = 0;
      const list = [...word].map((c) => {
        const s = new THREE.Shape();
        const wide = MARKS[c](s, h, t);
        const g = new THREE.ExtrudeGeometry(s, {
          depth: 0.4,
          bevelEnabled: false,
          curveSegments: 7,
        }).translate(x, 0, 0);
        x += wide + h * 0.11;
        return g;
      });
      const shift = (x - h * 0.11) / -2;
      if (back)
        for (const g of list)
          m.add(
            g
              .clone()
              .scale(1, 1, 0.2)
              .translate(shift + h * 0.05, -h * 0.06, -0.12)
              .rotateX(-lean)
              .rotateY(turn)
              .translate(...at),
            back,
          );
      for (const g of list)
        m.add(
          g
            .translate(shift, 0, 0)
            .rotateX(-lean)
            .rotateY(turn)
            .translate(...at),
          finish,
        );
    },
  };
}
