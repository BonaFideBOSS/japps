// Pier 7 and Dubai Marina Mall. Places are
// world metres; heights and sizes are read off the storeys, so estimates.
import * as THREE from "three";
import {
  type Finish,
  facade,
  grow,
  lamp,
  Model,
  metal,
  oval,
  paint,
  stone,
} from "./coat";
import { glowSkin, lit } from "./glow";
import { grille } from "./grille";
import { name, panel } from "./jlt-kit";
import type { Point } from "./kit";
import { Solid } from "./solid";

export const PIER_7: Point = [-13675.4, 13388.6];

/** Round tower of restaurants: drums of dark fins between glazed ring decks. */
export function pierSeven() {
  const m = new Model(900);
  const dark = metal("#4b4c4d", 0.12);
  const soffit = paint("#5b5a57", 0.4);
  const cream = stone("#dcc8a2", 0.8);
  const fin = metal("#77726c", 0.16);
  const ring = (r: number, n = 56) => oval(r, r, n);
  const inside = facade("#3c3d3e", "#55636a", {
    pane: 1.9,
    storey: 3.6,
    band: 0.1,
    pier: 0.04,
    depth: 0.3,
  });
  const glazing = facade("#8b9699", "#7fa3ad", {
    pane: 2.05,
    storey: 40,
    band: 0,
    pier: 0.03,
    depth: 0.03,
  });
  /** Projecting deck with a slim edge that tapers towards the drum. */
  const deck = (r: number, y: number, core: number) => {
    m.tower(
      [
        { y: y - 0.55, p: ring(core) },
        { y: y - 0.12, p: ring(r - 0.5) },
        { y: y, p: ring(r) },
        { y: y + 0.55, p: ring(r) },
      ],
      soffit,
      paint("#a49c90", 0.3),
    );
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const l = (core + r) / 2 + 0.4;
      m.box(
        [Math.cos(a) * l, y - 0.42, Math.sin(a) * l],
        [0.3, 0.06, 0.3],
        lamp("#ffe0b0", 1),
      );
    }
  };
  const drum = (r: number, y0: number, y1: number, count: number) => {
    m.solid(ring(r - 0.75), y0, y1, inside, dark);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      m.box(
        [Math.cos(a) * r, y0, Math.sin(a) * r],
        [0.5, y1 - y0, 0.11],
        fin,
        -a,
      );
    }
    for (const y of [y0 + 0.1, y1 - 0.35])
      m.solid(ring(r + 0.3), y, y + 0.22, dark, dark);
  };
  /** Terrace rail: a band of glass that leans outwards. */
  const rail = (r: number, y: number, h: number, lean: number) => {
    m.tower(
      [
        { y, p: ring(r) },
        { y: y + h, p: ring(r + lean) },
      ],
      glazing,
      null,
    );
    m.tower(
      [
        { y: y + h, p: ring(r + lean) },
        { y: y + h + 0.12, p: ring(r + lean + 0.05) },
      ],
      metal("#c9cdcd", 0.3),
      null,
    );
  };
  m.solid(ring(13), -2, 5.9, cream, cream);
  // Doors and a black board in the pale foot.
  for (const a of [-0.55, 0.9, 2.6, 4.2])
    for (let i = -2; i <= 2; i++) {
      const b = a + i * 0.16;
      m.box(
        [Math.cos(b) * 13.05, 0, Math.sin(b) * 13.05],
        [0.12, 3.5, 2.02],
        facade("#26282a", "#5d6c70", {
          pane: 1,
          storey: 3.5,
          band: 0.04,
          pier: 0.08,
          depth: 0.05,
        }),
        -b,
      );
    }
  deck(18.4, 6.4, 13);
  drum(16.4, 6.95, 14.2, 132);
  deck(17.6, 14.4, 15.6);
  rail(17.3, 14.95, 3, 1);
  m.solid(ring(14.2), 14.9, 18.6, inside, dark);
  deck(17.2, 18.7, 14.2);
  drum(15.2, 19.25, 22.3, 118);
  deck(16.8, 22.4, 14.4);
  rail(16.5, 22.95, 1.25, 0.25);
  m.solid(ring(11), 22.9, 26, inside, dark);
  deck(13.6, 26, 11);
  m.at(-2, 26.5, 3, 0.4, () => {
    m.box([0, 0, 0], [7, 1.7, 5], paint("#8f8b84"));
  });
  // Dark glazed bridge across the walk to the mall.
  const to: Point = [-13628, 13358.5];
  const [dx, dz] = [to[0] - PIER_7[0], to[1] - PIER_7[1]];
  const far = Math.hypot(dx, dz) + 1.2;
  const turn = Math.atan2(-dz, dx);
  m.at(0, 0, 0, turn, () => {
    const [x0, x1] = [15, far];
    const w = x1 - x0;
    const c = (x0 + x1) / 2;
    m.box([c, 6.1, 0], [w, 0.75, 5.6], dark);
    m.box(
      [c, 6.85, 0],
      [w, 3.7, 5],
      facade("#22303a", "#4f6b78", {
        pane: 2.9,
        storey: 3.7,
        band: 0.12,
        pier: 0.05,
        depth: 0.12,
      }),
    );
    m.box([c, 10.55, 0], [w, 0.4, 5.5], dark);
    // The passage is lit all evening behind the glass.
    for (const s of [-1, 1])
      m.box([c, 9.4, s * 2.53], [w - 0.6, 0.55, 0.04], lamp("#ffc56a", 0.5));
    for (let x = x0 + 3; x < x1 - 1; x += 4)
      m.box([x, 6.05, 0], [0.35, 0.06, 0.35], lamp("#ffe9c6", 1));
  });
  const group = m.build();
  // Restaurants behind the fins and the terrace glass glow after dark.
  const glow = new Solid().finish(lit("#94602f", "#3c3d3e"));
  for (const [r, y0, y1, gap] of [
    [15.72, 8.2, 12.6, 5],
    [14.28, 15.4, 17.9, 4],
    [14.52, 19.9, 21.8, 3],
    [11.08, 23.4, 25.2, 4],
  ])
    for (let i = 0; i < 60; i++) {
      // Every few metres a dark bay, so the rooms can be told apart.
      if (i % gap === 0) continue;
      const [a, b] = [i, i + 0.92].map((k) => (k / 60) * Math.PI * 2);
      const at = (t: number, y: number) =>
        new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r);
      glow.polygon([at(b, y0), at(a, y0), at(a, y1), at(b, y1)]);
    }
  group.add(glow.build(glowSkin()));
  // Name on the fins above the lowest deck, towards the promenade.
  for (const [a, w] of [[Math.atan2(dz, dx) + 0.95, 7]])
    group.add(
      name(
        "PIER 7",
        w,
        "#f4f3ee",
        [[[Math.cos(a) * 16.95, 10.6, Math.sin(a) * 16.95], Math.PI / 2 - a]],
        { bend: (x) => Math.sqrt(16.95 ** 2 - x * x) - 16.95 },
      ),
    );
  return group;
}

export const MARINA_MALL: Point = [-13600, 13340];

/**
 * Outline from the hotel round the water side to the street and back, without
 * the ground under the hotel. The first eleven walls face the water.
 */
const OUTLINE: Point[] = [
  [-13547.5, 13262.6],
  [-13581.2, 13267.7],
  [-13597.6, 13276.6],
  [-13605.7, 13287.3],
  [-13618.9, 13310.4],
  [-13626, 13335.4],
  [-13628.8, 13356.2],
  [-13628, 13362],
  [-13615.3, 13392.1],
  [-13611.5, 13404.1],
  [-13566.3, 13432.7],
  [-13521.1, 13461.2],
  [-13489.2, 13462.9],
  [-13462.4, 13427.1],
  [-13444.1, 13387.6],
  [-13443.1, 13319.7],
  [-13445, 13310.7],
  [-13453.3, 13293.3],
  [-13461.2, 13284.7],
  [-13463.6, 13276.3],
  [-13498.4, 13279.4],
  [-13512.9, 13287.9],
];
const WATER = OUTLINE.slice(0, 12);
/** Street end, where a screen of fins hangs over the drive. */
const STREET = OUTLINE.slice(13, 18);
/** Ground floor: set back along the street, so the drive runs under it. */
const GROUND: Point[] = [
  ...OUTLINE.slice(0, 11),
  [-13525, 13458.7],
  [-13523, 13446],
  [-13512, 13444],
  [-13503, 13440],
  [-13502, 13423],
  [-13484, 13411],
  [-13452.5, 13367],
  [-13446.5, 13358],
  [-13444.5, 13350],
  [-13446.5, 13341],
  [-13450.5, 13336],
  [-13470, 13314.5],
  [-13474, 13308],
  [-13480, 13306.5],
  [-13495, 13303],
  [-13504, 13291.5],
  [-13512.9, 13287.9],
];
/** Columns between the lanes of the drive. */
const COLUMNS: Point[] = [
  [-13446.5, 13384],
  [-13456, 13404],
  [-13466, 13424.5],
  [-13489, 13457],
  [-13505, 13458],
  [-13447.3, 13313.5],
  [-13456.5, 13320.5],
  [-13446.5, 13327.5],
];

/** Sand walls with pierced screens and a glazed corner, 25 m high. */
export function marinaMall() {
  const m = new Model(700);
  const sand = paint("#cdb797", 0.35);
  const edge = paint("#bfa27c", 0.35);
  const joint = paint("#b3946a", 0.3);
  const local = (ring: Point[]) =>
    ring.map(([x, z]): Point => [x - MARINA_MALL[0], z - MARINA_MALL[1]]);
  const all = local(OUTLINE);
  // The car park lies on the roof, so the lid stays just below its lanes.
  m.solid(all, 7.2, 25.3, sand, paint("#8f8c86", 0.2));
  m.solid(local(GROUND), -1, 7.2, sand, sand);
  m.plate({ y: 7.2, p: all }, paint("#bd9d72", 0.9));
  // Shop glass along the drive.
  m.tower(
    [0.3, 5.2].map((y) => ({ y, p: grow(local(GROUND.slice(12, 21)), 0.12) })),
    facade("#6d5c48", "#7d8a86", {
      pane: 2.4,
      storey: 4.9,
      band: 0.05,
      pier: 0.06,
      depth: 0.1,
    }),
    null,
  );
  for (const [x, z] of local(COLUMNS)) {
    m.box([x, -1, z], [1.5, 8.3, 1.5], paint("#bf9f78", 0.7), 0.4);
    m.box([x, 7, z], [0.4, 0.15, 0.4], lamp("#ffe2b0", 1));
  }
  const screen = (step: number) => ({
    step,
    bar: step * 0.42,
    finish: paint("#bfa27e", 0.45),
    back: "#5b452d",
  });
  const louvre = (x0: number, x1: number, y0: number, y1: number) =>
    grille(m, [x0, x1], [y0, y1], 0.12, {
      step: 0.3,
      bar: 0.14,
      finish: paint("#bfa685", 0.3),
      back: "#6e573a",
      level: true,
    });
  const glass = facade("#b9b29c", "#9b9a62", {
    pane: 2.6,
    storey: 5.4,
    band: 0.03,
    pier: 0.04,
    depth: 0.06,
  });
  /** Everything on one wall: x runs along it, z points away from it. */
  const along = (path: Point[], build: (length: number, k: number) => void) => {
    for (let k = 0; k + 1 < path.length; k++) {
      const [a, b] = [path[k], path[k + 1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // Walls face away from the middle of the mall.
      const n: Point = [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
      const centre: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const inside: Point = [-13530, 13350];
      const s =
        n[0] * (centre[0] - inside[0]) + n[1] * (centre[1] - inside[1]) < 0
          ? -1
          : 1;
      m.at(
        centre[0] - MARINA_MALL[0],
        0,
        centre[1] - MARINA_MALL[1],
        Math.atan2(n[0] * s, n[1] * s),
        () => build(l, k),
      );
    }
  };
  const framed = (
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    fill: Finish | ReturnType<typeof screen>,
  ) => {
    if ("step" in fill) grille(m, [x0, x1], [y0, y1], 0.14, fill);
    else panel(m, x0, x1, y0, y1, 0.34, fill);
    for (const [x, y, w, h] of [
      [(x0 + x1) / 2, y0 - 0.35, x1 - x0 + 0.7, 0.35],
      [(x0 + x1) / 2, y1, x1 - x0 + 0.7, 0.35],
      [x0 - 0.18, y0, 0.35, y1 - y0],
      [x1 + 0.18, y0, 0.35, y1 - y0],
    ])
      m.box([x, y, 0.2], [w, h, 0.55], edge);
  };
  along(WATER, (l, k) => {
    // Courses that divide the wall, and a cap on top.
    for (const [y, h, out] of [
      [11.6, 0.7, 0.8],
      [24.4, 0.9, 0.9],
    ])
      m.box([0, y, 0], [l + out, h, out], sand);
    // Upright joints between the wall panels.
    for (let x = -l / 2 + 6; x < l / 2 - 1; x += 6)
      m.box([x, 0.2, 0], [0.05, 24, 0.05], joint);
    const wide = l / 2 - 1.1;
    if (l < 8) return;
    if (k >= 1 && k <= 3) {
      // The rounded corner by the hotel is glazed behind slim mullions.
      framed(-wide - 0.8, wide + 0.8, 12.8, 23.6, glass);
      m.box(
        [0, 12.3, 1],
        [l, 1.2, 0.08],
        facade("#aab7b4", "#8fb0ac", {
          pane: 1.6,
          storey: 1.2,
          band: 0.05,
          pier: 0.04,
          depth: 0.02,
        }),
      );
      framed(-wide, wide, 5.2, 9.4, screen(0.62));
      return;
    }
    const n = Math.max(Math.round(l / 24), 1);
    const w = l / n;
    for (let i = 0; i < n; i++) {
      const c = -l / 2 + (i + 0.5) * w;
      const half = Math.min(w / 2 - 1.6, 8.6);
      if ((i + k) % 3 !== 2)
        framed(c - half, c + half, 13.6, 22.6, screen(0.95));
      else {
        // Plain bay with one louvre high up.
        louvre(c - 2.4, c + 2.4, 19.6, 21.6);
      }
      framed(c - half * 0.55, c + half * 0.55, 5.6, 9.2, screen(0.62));
      louvre(c - half, c + half, 2.9, 4.4);
    }
  });
  along(STREET, (l) => {
    // Screen of grey upright fins, with a deep canopy at its foot.
    panel(m, -l / 2, l / 2, 9, 25.4, 0.12, paint("#4d5052"));
    const fins = Math.round(l / 0.62);
    for (let i = 0; i <= fins; i++)
      m.box(
        [-l / 2 + (i * l) / fins, 8.4, 0.45],
        [0.13, 17, 0.62],
        metal("#a7a9a8", 0.2),
      );
    m.box([0, 25.2, 0.4], [l + 0.5, 0.5, 1.1], metal("#8d9090", 0.2));
    m.box([0, 7.1, 1.4], [l + 1.6, 1.3, 3.6], paint("#c4ae8f", 0.4));
    // Thin lines of light under it.
    for (let x = -l / 2 + 2; x < l / 2 - 1.5; x += 3.4)
      for (const z of [-3.4, 0.4, 2.4])
        m.box(
          [x + (z ? 1.6 : 0), 7.02, z],
          [2, 0.06, 0.12],
          lamp("#ffe2b0", 1),
        );
  });
  return m.build();
}
