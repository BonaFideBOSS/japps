import * as THREE from "three";
import { centre, type Point, scaled } from "./kit";
import { type Finish, GLASS, LAMP, METAL, SHOP, STONE } from "./skin";
import { oblong, rect, Solid } from "./solid";

type Pair = [number, number];

/** The Opus: a cube of dark mirror glass melted through by a free-form void. */
export function theOpus(ring: Point[], skin: THREE.Material) {
  const solid = new Solid();
  const { w, d, angle } = oblong(ring);
  // The long sides face the city; x runs along them.
  const [long, deep, turn] =
    w > d ? [w, d, angle] : [d, w, angle + Math.PI / 2];
  const high = 93;
  const skinOf: Finish = {
    kind: GLASS,
    a: "#39464c",
    b: "#7d878b",
    w: 1.5,
    h: 4.1,
    fw: 0.05,
    fh: 0.1,
  };
  const n = 56;
  /** Outline of the void at depth t (0 front, 1 back), wider in the middle. */
  const hole = (t: number): Pair[] =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const r =
        1 + 0.16 * Math.cos(2 * a + 0.6 + t) + 0.12 * Math.sin(3 * a - t * 0.7);
      const swell = 1 + 0.22 * Math.sin(t * Math.PI);
      return [
        3 - t * 6 + Math.cos(a) * 20 * r * swell,
        44 + Math.sin(a) * 23 * r * (1 + 0.1 * Math.sin(t * Math.PI)),
      ];
    });
  // Two corners of the void break open to the ground as entrances.
  const outline: Pair[] = [
    [-long / 2, 0],
    [long / 2, 0],
    [long / 2, high],
    [-long / 2, high],
  ];
  const mirrored = outline.map(([u, v]): Pair => [-u, v]);
  solid.finish(skinOf);
  solid.figure(outline, [hole(0)], (u, v) => new THREE.Vector3(u, v, deep / 2));
  solid.figure(
    mirrored,
    [hole(1).map(([u, v]): Pair => [-u, v])],
    (u, v) => new THREE.Vector3(-u, v, -deep / 2),
  );
  for (const s of [-1, 1])
    solid.strip(
      [
        [(s * long) / 2, (s * deep) / 2],
        [(s * long) / 2, (-s * deep) / 2],
      ],
      0,
      high,
    );
  // Curved glass inside the void, blue by day and studded with light by night.
  solid.finish({
    kind: GLASS,
    a: "#1f5f86",
    b: "#9fb9c4",
    w: 2.1,
    h: 2.1,
    fw: 0.05,
    fh: 0.05,
  });
  const at = (u: number, v: number) => {
    const k = u * n;
    const loop = hole(v);
    const [p, q] = [loop[Math.floor(k) % n], loop[(Math.floor(k) + 1) % n]];
    const f = k % 1;
    return new THREE.Vector3(
      p[0] + (q[0] - p[0]) * f,
      p[1] + (q[1] - p[1]) * f,
      deep / 2 - v * deep,
    );
  };
  solid.sheet(n, 14, at, (u, v) => [u * 135, v * deep], true);
  solid
    .finish({ kind: STONE, a: "#8f959a", w: 3, h: 3 })
    .cap(rect(long, deep), high - 1.2);
  solid
    .finish({ kind: METAL, a: "#747c80", w: 1.5, h: 4 })
    .wall(rect(long * 0.7, deep * 0.4), high - 1.2, high + 1.5, 2)
    .cap(rect(long * 0.7, deep * 0.4), high + 1.5);
  solid
    .finish({
      kind: SHOP,
      a: "#3b4a50",
      b: "#5c6468",
      w: 3,
      h: 5,
      fw: 0.04,
      fh: 0.08,
    })
    .wall(rect(long + 0.6, deep + 0.6), -1, 5, 2)
    .cap(rect(long + 0.6, deep + 0.6), 5);
  const group = new THREE.Group();
  group.add(solid.build(skin));
  group.rotation.y = turn;
  return group;
}

/** JW Marriott Marquis: twin 355 m towers ridged like the trunk of a palm. */
export function marriottMarquis(
  podium: Point[],
  skin: THREE.Material,
  towers: Point[][],
) {
  const solid = new Solid();
  const glass: Finish = {
    kind: GLASS,
    a: "#3b5f7a",
    b: "#c4ccd0",
    w: 1.5,
    h: 4,
    fw: 0.07,
    fh: 0.22,
  };
  const silver: Finish = { kind: METAL, a: "#cfd5d8", w: 1.5, h: 4 };
  solid.finish({
    kind: GLASS,
    a: "#4f6a78",
    b: "#cbc7bd",
    w: 2.4,
    h: 4.2,
    fw: 0.1,
    fh: 0.24,
  });
  solid
    .wall(podium, -1, 36, 0.8)
    .finish({ kind: STONE, a: "#c4beb1", w: 3, h: 3 })
    .cap(podium, 35);
  solid
    .finish({
      kind: SHOP,
      a: "#3f525a",
      b: "#8c8478",
      w: 2.4,
      h: 5,
      fw: 0.06,
      fh: 0.1,
    })
    .wall(scaled(podium, 1.006), -1, 6, 0.8);
  for (const tower of towers) {
    const [cx, cz] = centre([...tower, tower[0]]);
    const at = (k: number) =>
      tower.map(([x, z]): Point => [cx + (x - cx) * k, cz + (z - cz) * k]);
    // Every segment flares out over the one below, as old leaf bases do.
    const count = 11;
    const [y0, y1] = [35, 292];
    const step = (y1 - y0) / count;
    for (let i = 0; i < count; i++) {
      const y = y0 + i * step;
      solid.finish(glass).wall(at(0.93), y, y + step - 1.4, 0.8, at(1));
      solid.finish(silver).wall(at(1.012), y + step - 1.4, y + step, 0.8);
      solid.cap(at(1.012), y + step).cap(at(1.012), y + step - 1.4, true);
    }
    let [low, k0] = [y1, 0.93];
    for (const [high, k1] of [
      [306, 0.84],
      [317, 0.68],
      [325, 0.48],
      [330, 0.26],
    ]) {
      solid.finish(glass).wall(at(k0), low, high, 0.8, at(k1));
      [low, k0] = [high, k1];
    }
    solid.finish(silver).cap(at(0.26), 330);
    solid
      .finish({ kind: METAL, a: "#e4e7e8" })
      .beam(
        new THREE.Vector3(cx, 328, cz),
        new THREE.Vector3(cx, 355, cz),
        1.2,
        10,
        0.12,
      );
    solid
      .finish({ kind: LAMP, a: "#ffffff", b: "#ff3a20" })
      .beam(
        new THREE.Vector3(cx, 354.4, cz),
        new THREE.Vector3(cx, 355, cz),
        0.35,
      );
  }
  const group = new THREE.Group();
  group.add(solid.build(skin));
  return group;
}
