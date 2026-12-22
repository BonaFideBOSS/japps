// Well-known towers along Sheikh Zayed Road that boxes cannot describe.
import * as THREE from "three";
import type { Point } from "./kit";
import { type Finish, GLASS, LAMP, METAL, SHOP, STONE, WINDOWS } from "./skin";
import { chamfer, circle, grow, oblong, rect, Solid } from "./solid";

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function finish(solid: Solid, skin: THREE.Material, angle = 0) {
  const group = new THREE.Group();
  group.add(solid.build(skin));
  group.rotation.y = angle;
  return group;
}

/** Four-sided spire: pyramid from a square of `w` metres at y0 to a point. */
function pyramid(
  solid: Solid,
  w: number,
  d: number,
  y0: number,
  y1: number,
  tip = 0.02,
) {
  const base = rect(w, d);
  return solid.wall(base, y0, y1, 2, rect(w * tip, d * tip));
}

/**
 * Dusit Thani: two legs with a tall gap between them, leaning together into
 * one rounded top, like hands joined in greeting.
 */
export function dusitThani(ring: Point[], skin: THREE.Material) {
  const solid = new Solid();
  const { w: deep, d: wide, angle } = oblong(ring);
  const glass: Finish = {
    kind: GLASS,
    a: "#2f5474",
    b: "#aab4ba",
    w: 1.5,
    h: 3.8,
    fw: 0.06,
    fh: 0.2,
  };
  const edge: Finish = { kind: METAL, a: "#c3c9cc", w: 3, h: 3.8 };
  const half = (y: number) =>
    (wide / 2) * (y < 96 ? 1 : Math.sqrt(1 - ((y - 96) / 62) ** 2 * 0.82));
  const gap = (y: number) =>
    y > 92 ? 0 : 7.5 * Math.sqrt(1 - (y / 92) ** 3.2);
  const levels = Array.from({ length: 41 }, (_, i) => (i / 40) * 150);
  levels.push(92);
  levels.sort((a, b) => a - b);
  const x = deep / 2;
  for (const face of [-1, 1])
    for (const side of [-1, 1]) {
      const line = (at: (y: number) => number, y: number) =>
        v3(face * x, y, side * at(y));
      for (let i = 0; i + 1 < levels.length; i++) {
        const [y0, y1] = [levels[i], levels[i + 1]];
        if (y1 - y0 < 0.01) continue;
        const trim = 1.6;
        for (const [near, far, paint] of [
          [(y: number) => gap(y), (y: number) => gap(y) + trim, edge],
          [(y: number) => gap(y) + trim, (y: number) => half(y) - trim, glass],
          [(y: number) => half(y) - trim, half, edge],
        ] as [(y: number) => number, (y: number) => number, Finish][]) {
          const quad = [
            line(near, y0),
            line(far, y0),
            line(far, y1),
            line(near, y1),
          ];
          solid.finish(paint).polygon(face * side > 0 ? quad.reverse() : quad);
        }
        // Outer flank and the inside of the gap.
        for (const [at, sign, paint] of [
          [half, side, glass],
          [gap, -side, edge],
        ] as [(y: number) => number, number, Finish][]) {
          if (at === gap && y0 >= 92) continue;
          const quad = [
            v3(-x, y0, side * at(y0)),
            v3(x, y0, side * at(y0)),
            v3(x, y1, side * at(y1)),
            v3(-x, y1, side * at(y1)),
          ];
          solid.finish(paint).polygon(sign > 0 ? quad : quad.reverse());
        }
      }
    }
  solid.finish(edge).cap(rect(deep, half(150) * 2), 150);
  solid
    .finish({ ...glass, fh: 0.1 })
    .wall(rect(deep * 0.6, half(150) * 1.2), 150, 153, 2)
    .cap(rect(deep * 0.6, half(150) * 1.2), 153);
  // Lobby between the legs and a stone foot.
  solid.finish({
    kind: SHOP,
    a: "#46606b",
    b: "#c3c9cc",
    w: 2,
    h: 4,
    fw: 0.05,
    fh: 0.05,
  });
  solid
    .wall(rect(deep - 6, 15), 0, 13, 2)
    .finish(edge)
    .cap(rect(deep - 6, 15), 13);
  solid.finish({ kind: STONE, a: "#b8b2a6", w: 1.2, h: 1.2 });
  const foot = grow(rect(deep, wide), 4);
  solid.wall(foot, -1.5, 0.6, 2).cap(foot, 0.6);
  return finish(solid, skin, angle);
}

/** Sheikh Rashid Tower at the World Trade Centre, 1979: a white screen of deep ribs. */
export function tradeCentre(ring: Point[], skin: THREE.Material) {
  const solid = new Solid();
  const { w, d, angle } = oblong(ring);
  const white: Finish = { kind: STONE, a: "#e6e2d6", w: 3.2, h: 3.65 };
  const core = rect(w - 2.4, d - 2.4);
  solid.finish({
    kind: WINDOWS,
    a: "#3a4a50",
    b: "#d8d3c6",
    w: 3.1,
    h: 3.65,
    fw: 0.2,
    fh: 0.36,
  });
  solid.wall(core, 9, 134, 2);
  solid.finish({
    kind: SHOP,
    a: "#46585e",
    b: "#a59c8c",
    w: 3.1,
    h: 4.4,
    fw: 0.05,
    fh: 0.05,
  });
  solid.wall(rect(w - 8, d - 8), 0, 9, 2);
  // Ribs stand proud of the glass; arches join them at both ends.
  const rib = (x: number, z: number, along: boolean) =>
    solid
      .finish(white)
      .wall(rect(along ? 0.7 : 1.5, along ? 1.5 : 0.7, x, z), 0, 134, 2);
  for (const [length, off, along] of [
    [w, d / 2 - 0.55, true],
    [d, w / 2 - 0.55, false],
  ] as [number, number, boolean][]) {
    const n = Math.round((length - 9) / 3.1);
    for (const s of [-1, 1])
      for (let i = 0; i <= n; i++) {
        const u = (i / n - 0.5) * (length - 9);
        rib(along ? u : s * off, along ? s * off : u, along);
      }
  }
  solid.finish(white);
  for (const [sx, sz] of [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ]) {
    const c = rect(4.6, 4.6, sx * (w / 2 - 2.3), sz * (d / 2 - 2.3));
    solid.wall(c, -1, 134, 2);
  }
  for (const [y0, y1] of [
    [8.4, 11.2],
    [66, 69.6],
    [133, 143],
  ]) {
    const r = rect(w + 0.3, d + 0.3);
    solid.wall(r, y0, y1, 2).cap(r, y0, true).cap(r, y1);
  }
  solid
    .finish({ kind: METAL, a: "#a9a79f", w: 1.2, h: 6 })
    .wall(rect(w * 0.62, d * 0.62), 143, 149, 2);
  solid.finish(white).cap(rect(w * 0.62, d * 0.62), 149);
  solid
    .finish({ kind: METAL, a: "#e8e8e6" })
    .beam(v3(0, 149, 0), v3(0, 178, 0), 0.7, 8, 0.15);
  return finish(solid, skin, angle);
}

/** The Gate at DIFC: a square arch of grey granite, 15 storeys high. */
export function difcGate(ring: Point[], skin: THREE.Material) {
  const solid = new Solid();
  const { w, d, angle } = oblong(ring);
  const high = 60;
  const [half, open] = [14.2, 42];
  const grid: Finish = {
    kind: WINDOWS,
    a: "#3d4d55",
    b: "#b4aea3",
    w: 3.1,
    h: 3.9,
    fw: 0.36,
    fh: 0.36,
  };
  const plain: Finish = { kind: STONE, a: "#b4aea3", w: 1.55, h: 0.98 };
  for (const s of [-1, 1]) {
    // Faces of the arch, seen along the axis from the Emirates Towers.
    const at = (u: number, v: number) => v3(u * -s, v, (s * -d) / 2);
    const legs: [number, number, number, number][] = [
      [-w / 2, -half, 0, open],
      [half, w / 2, 0, open],
      [-w / 2, w / 2, open, high - 4],
    ];
    solid.finish(grid);
    for (const [u0, u1, y0, y1] of legs)
      solid.figure(
        [
          [u0, y0],
          [u1, y0],
          [u1, y1],
          [u0, y1],
        ],
        [],
        at,
      );
    solid.finish(plain).figure(
      [
        [-w / 2, high - 4],
        [w / 2, high - 4],
        [w / 2, high],
        [-w / 2, high],
      ],
      [],
      at,
    );
    // Border around the opening.
    const front = (u: number, v: number) => at(u, v).add(v3(0, 0, -s * 0.35));
    for (const [u0, u1, y0, y1] of [
      [-half - 2.4, -half, 0, open + 2.4],
      [half, half + 2.4, 0, open + 2.4],
      [-half, half, open, open + 2.4],
    ])
      solid.figure(
        [
          [u0, y0],
          [u1, y0],
          [u1, y1],
          [u0, y1],
        ],
        [],
        front,
      );
    const side = rect(half * 2, d + 0.7);
    // Inside of the opening and the outer flank.
    solid
      .finish(grid)
      .polygon(
        [
          v3(s * half, 0, (d / 2 + 0.35) * s),
          v3(s * half, 0, (-d / 2 - 0.35) * s),
          v3(s * half, open, (-d / 2 - 0.35) * s),
          v3(s * half, open, (d / 2 + 0.35) * s),
        ].reverse(),
      );
    solid.polygon([
      v3((s * w) / 2, 0, (d / 2) * s),
      v3((s * w) / 2, 0, (-d / 2) * s),
      v3((s * w) / 2, high, (-d / 2) * s),
      v3((s * w) / 2, high, (d / 2) * s),
    ]);
    if (s > 0) solid.finish(plain).cap(side, open, true);
  }
  solid
    .finish({ kind: STONE, a: "#9c978d", w: 3, h: 3 })
    .cap(rect(w, d), high - 1);
  solid
    .finish(plain)
    .wall(rect(w * 0.6, d * 0.5), high - 1, high + 3, 2)
    .cap(rect(w * 0.6, d * 0.5), high + 3);
  // Steps through the arch.
  for (const [k, y] of [
    [6, 0.4],
    [4, 0.8],
  ])
    solid.wall(grow(rect(w, d), k), -1.5, y, 2).cap(grow(rect(w, d), k), y);
  solid
    .finish({ kind: LAMP, a: "#d8d2c6", b: "#ffd9a0" })
    .box(0.3, 0.3, d, -half + 0.4, open - 0.4, 0)
    .box(0.3, 0.3, d, half - 0.4, open - 0.4, 0);
  return finish(solid, skin, angle);
}

/** Slab with solid corners and glass between, the body of most neighbours. */
function shaft(
  solid: Solid,
  w: number,
  d: number,
  y0: number,
  y1: number,
  glass: Finish,
  corner: Finish,
  cut = 3,
) {
  solid.finish(glass).wall(rect(w - 0.8, d - 0.8), y0, y1, 2);
  solid.finish(corner);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      solid.wall(
        rect(cut, cut, sx * (w / 2 - cut / 2), sz * (d / 2 - cut / 2)),
        y0,
        y1,
        2,
      );
  return solid.cap(rect(w, d), y1);
}

/** Rose Rayhaan: a needle of silver glass, 333 m, closing in a ribbed crown. */
export function roseRayhaan(ring: Point[], skin: THREE.Material) {
  const solid = new Solid();
  const { w, d, angle } = oblong(ring);
  const glass: Finish = {
    kind: GLASS,
    a: "#4a7690",
    b: "#cdd4d6",
    w: 1.4,
    h: 3.7,
    fw: 0.08,
    fh: 0.24,
  };
  const silver: Finish = { kind: METAL, a: "#d3d8da", w: 2, h: 3.7 };
  shaft(solid, w, d, 0, 282, glass, silver, 4);
  for (const s of [-1, 1]) {
    // Rounded glass bays climb past the shoulders.
    const bow = (r: number) =>
      Array.from({ length: 9 }, (_, i): Point => {
        const a = (i / 8) * Math.PI;
        return [Math.cos(a) * r * -s, s * (d / 2 - 0.6 + Math.sin(a) * 2.2)];
      });
    solid.finish({ ...glass, a: "#3f6d8c", fh: 0.1 }).strip(bow(5.5), 0, 292);
    solid.finish(silver).cap([...bow(5.5)], 292);
  }
  solid
    .finish(silver)
    .wall(chamfer(w * 0.8, d * 0.8, 3), 282, 298, 2)
    .cap(chamfer(w * 0.8, d * 0.8, 3), 298);
  solid.finish({ ...glass, fw: 0.2 });
  solid.sheet(
    24,
    8,
    (u, v) => {
      const a = -u * Math.PI * 2;
      const r = 9.4 * Math.sqrt(1 - (v * 0.93) ** 2);
      return v3(Math.cos(a) * r, 298 + v * 17, Math.sin(a) * r);
    },
    (u, v) => [u * 56, v * 18.5],
    true,
  );
  solid
    .finish({ kind: METAL, a: "#e6e9ea" })
    .beam(v3(0, 314, 0), v3(0, 333, 0), 1, 10, 0.15);
  return finish(solid, skin, angle);
}

/** Al Yaqoub Tower, 328 m: corner piers and a steep roof like a clock tower's. */
export function alYaqoub(ring: Point[], skin: THREE.Material) {
  const solid = new Solid();
  const { w, d, angle } = oblong(ring);
  const stone: Finish = { kind: STONE, a: "#c9b797", w: 2.2, h: 3.7 };
  const glass: Finish = {
    kind: GLASS,
    a: "#3c5566",
    b: "#b9a98c",
    w: 1.8,
    h: 3.7,
    fw: 0.14,
    fh: 0.2,
  };
  shaft(solid, w, d, 0, 256, glass, stone, 5.4);
  solid.finish(stone);
  for (const s of [-1, 1])
    for (const u of [-1, 1]) {
      solid.wall(rect(1.4, 1.2, u * 4, s * (d / 2 - 0.2)), 0, 262, 2);
      solid.wall(rect(1.2, 1.4, s * (w / 2 - 0.2), u * 4), 0, 262, 2);
    }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const [x, z] = [sx * (w / 2 - 2.7), sz * (d / 2 - 2.7)];
      solid.finish(stone).wall(rect(5.4, 5.4, x, z), 256, 264, 2);
      solid
        .finish({ kind: METAL, a: "#6d7478" })
        .wall(rect(5.4, 5.4, x, z), 264, 274, 2, rect(0.2, 0.2, x, z));
    }
  shaft(solid, w * 0.72, d * 0.72, 256, 284, glass, stone, 4);
  solid.finish({ ...stone, a: "#d6c6a8" });
  const lip = rect(w * 0.76, d * 0.76);
  solid.wall(lip, 282, 285, 2).cap(lip, 282, true).cap(lip, 285);
  solid.finish({ kind: METAL, a: "#5f6b70", w: 1.6, h: 2.4 });
  pyramid(solid, w * 0.72, d * 0.72, 285, 318, 0.12);
  solid
    .finish({ kind: METAL, a: "#e3dfd4" })
    .beam(v3(0, 316, 0), v3(0, 328, 0), 0.7, 8, 0.1);
  return finish(solid, skin, angle);
}

/** Gevora Hotel, 356 m: a slim cream tower under a golden pyramid. */
export function gevora(ring: Point[], skin: THREE.Material) {
  const solid = new Solid();
  const plan = ring;
  const cream: Finish = {
    kind: WINDOWS,
    a: "#41586a",
    b: "#d9cfbb",
    w: 3,
    h: 4.1,
    fw: 0.3,
    fh: 0.3,
  };
  const [a, b] = [ring[0], ring[1]];
  const angle = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  solid.finish(cream).wall(plan, 0, 312, 0.9);
  solid.finish({ kind: STONE, a: "#c9bfab", w: 1.5, h: 1.5 }).cap(plan, 312);
  solid.place.makeRotationY(angle);
  const size = Math.hypot(b[0] - a[0], b[1] - a[1]) + 3;
  // Glass spines on all four sides.
  solid.finish({
    kind: GLASS,
    a: "#4b6f88",
    b: "#cfc6b2",
    w: 1.5,
    h: 4.1,
    fw: 0.08,
    fh: 0.16,
  });
  solid.wall(rect(9, size + 2.4), 0, 318, 2).cap(rect(9, size + 2.4), 318);
  solid.wall(rect(size + 0.4, 9), 0, 318, 2).cap(rect(size + 0.4, 9), 318);
  solid.finish({ kind: STONE, a: "#d9cfbb", w: 1.5, h: 2 });
  solid
    .wall(rect(20, 20), 312, 324, 2)
    .wall(rect(22, 22), 323, 325.5, 2)
    .cap(rect(22, 22), 323, true)
    .cap(rect(22, 22), 325.5);
  solid.finish({ kind: METAL, a: "#d9a640", w: 1.6, h: 1.6 });
  pyramid(solid, 19, 19, 325.5, 349, 0.05).beam(
    v3(0, 347, 0),
    v3(0, 356, 0),
    0.45,
    8,
    0.08,
  );
  return finish(solid, skin);
}

/** The Tower, 243 m: green glass stepping back three times to a pyramid. */
export function theTower(ring: Point[], skin: THREE.Material) {
  const solid = new Solid();
  const { w, d, angle } = oblong(ring);
  const glass: Finish = {
    kind: GLASS,
    a: "#3f7a76",
    b: "#cfd3cd",
    w: 1.5,
    h: 3.8,
    fw: 0.08,
    fh: 0.24,
  };
  const frame: Finish = { kind: STONE, a: "#d9d8d0", w: 1.6, h: 3.8 };
  let from = 0;
  for (const [k, top] of [
    [1, 172],
    [0.84, 192],
    [0.66, 208],
  ]) {
    shaft(solid, w * k, d * k, from, top, glass, frame, 3.4 * k);
    // A gable of glass over every side of each step.
    for (let i = 0; i < 4; i++) {
      const t = (i * Math.PI) / 2;
      const [l, o] =
        i % 2 ? [d * k * 0.3, (w * k) / 2] : [w * k * 0.3, (d * k) / 2];
      const at = (u: number, y: number) =>
        v3(
          u * Math.cos(t) + (o + 0.1) * Math.sin(t),
          y,
          -u * Math.sin(t) + (o + 0.1) * Math.cos(t),
        );
      solid.finish(glass).figure(
        [
          [-l, top],
          [l, top],
          [0, top + 9 * k],
        ],
        [],
        at,
      );
      const back = (u: number, y: number) =>
        at(-u, y).multiply(v3(0.97, 1, 0.97));
      solid.finish(frame).figure(
        [
          [-l, top],
          [l, top],
          [0, top + 9 * k],
        ],
        [],
        back,
      );
    }
    from = top;
  }
  solid.finish({
    kind: GLASS,
    a: "#3f7a76",
    b: "#dfe2dd",
    w: 1.5,
    h: 2,
    fw: 0.1,
    fh: 0.1,
  });
  pyramid(solid, w * 0.6, d * 0.6, 208, 231, 0.05);
  solid
    .finish({ kind: METAL, a: "#e6e8e6" })
    .beam(v3(0, 229, 0), v3(0, 243, 0), 0.6, 8, 0.1);
  return finish(solid, skin, angle);
}

/** 21st Century Tower, 269 m: white frame with one curved flank of blue glass. */
export function centuryTower(ring: Point[], skin: THREE.Material) {
  const solid = new Solid();
  solid.finish({
    kind: GLASS,
    a: "#3d6688",
    b: "#e2e1da",
    w: 3.4,
    h: 3.9,
    fw: 0.16,
    fh: 0.26,
  });
  // The roof line climbs towards the curve.
  const [cx, cz] = [-0.85, 0.2];
  const top = (x: number, z: number) => 251 + (x * cx + z * cz) * 0.55 + 4;
  solid.wall(ring, 0, top, 0.85);
  solid.finish({ kind: STONE, a: "#d9d8d0", w: 2, h: 2 });
  solid.cap(ring, (x, z) => top(x, z) - 1.5);
  solid.wall(grow(ring, 0.35), (x, z) => top(x, z) - 2.4, top, 0.85);
  solid.wall(grow(ring, 0.5), 0, 7, 0.85).cap(grow(ring, 0.5), 7);
  solid
    .finish({ kind: METAL, a: "#e6e8e8" })
    .beam(v3(0, 250, 0), v3(0, 269, 0), 0.6, 8, 0.12);
  return finish(solid, skin);
}

/** The white ball that crowns every Etisalat tower. Stands on the mapped roof. */
export function etisalatBall(roof: number, skin: THREE.Material) {
  const solid = new Solid();
  const r = 12;
  solid
    .finish({ kind: METAL, a: "#c9ced0", w: 2, h: 2 })
    .wall(circle(7, 24), roof - 1, roof + 6);
  solid.finish({ kind: STONE, a: "#eceeee", w: 2.1, h: 2.1 });
  solid.sheet(
    32,
    18,
    (u, v) => {
      const [a, b] = [-u * Math.PI * 2, (v - 0.5) * Math.PI];
      return v3(
        Math.cos(a) * Math.cos(b) * r,
        roof + 4 + r * 0.9 + Math.sin(b) * r,
        Math.sin(a) * Math.cos(b) * r,
      );
    },
    (u, v) => [u * 75, v * 38],
    true,
  );
  return finish(solid, skin);
}
