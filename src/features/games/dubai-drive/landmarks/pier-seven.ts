// Pier 7 at Dubai Marina Mall: open ring decks of restaurants on one side, on
// the other a slab of black glass and a round shaft of stone with the name.
import * as THREE from "three";
import { facade, lamp, metal, oval, paint } from "./coat";
import { glowSkin, lit } from "./glow";
import type { Point } from "./kit";
import { Solid } from "./solid";
import { Street } from "./street-kit";
import { letters } from "./street-signs";

export const PIER_7: Point = [-13675.4, 13388.6];

/**
 * Round tower of restaurants, about 53 m: a drum of fins, six open ring decks,
 * a crown of slats, and a shaft of glass and stone towards the mall. The height
 * is measured on two photographs, the storeys are counted.
 */
export function pierSeven() {
  const m = new Street(900);
  const black = metal("#26282b", 0.08);
  const soffit = paint("#5b5a57", 0.4);
  const tan = paint("#cdac80", 0.4);
  const fin = metal("#a9a59d", 0.2);
  const ring = (r: number, n = 48) => oval(r, r, n);
  const inside = facade("#33383c", "#2f4452", {
    pane: 1.9,
    storey: 4.9,
    band: 0.1,
    pier: 0.05,
    depth: 0.3,
  });
  const rail = metal("#8fa9ad", 0.1);
  const [low, floor, decks] = [16.4, 4.9, 6];
  const top = low + floor * decks;
  m.solid(ring(12.4), -2, 7, tan, tan);
  // Drum of upright fins over the entrance.
  m.solid(ring(13.9), 7, low, inside, black);
  m.tower(
    [
      { y: 6.6, p: ring(12) },
      { y: 6.7, p: ring(15.2) },
      { y: 7.3, p: ring(15.2) },
    ],
    soffit,
    null,
  );
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    m.box(
      [Math.cos(a) * 14.8, 7.2, Math.sin(a) * 14.8],
      [0.55, low - 7.4, 0.14],
      fin,
      -a,
    );
  }
  // Rooms set back behind six decks with black edges and glass rails.
  m.solid(ring(12.6), low, top, inside, black);
  for (let k = 0; k < decks; k++) {
    const y = low + floor * k;
    const r = 17.9 - k * 0.12;
    m.tower(
      [
        { y: y - 0.9, p: ring(13.4) },
        { y: y - 0.35, p: ring(r - 0.25) },
        { y: y - 0.3, p: ring(r) },
        { y: y + 1.05, p: ring(r) },
        { y: y + 1.06, p: ring(r - 0.3) },
        { y: y + 0.3, p: ring(r - 0.32) },
      ],
      black,
      null,
    );
    m.plate({ y: y + 0.3, p: ring(r - 0.3) }, paint("#8f8579", 0.35));
    m.tower(
      [
        { y: y + 1.05, p: ring(r - 0.1) },
        { y: y + 1.75, p: ring(r - 0.05) },
      ],
      rail,
      null,
    );
    m.fine = true;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      m.box(
        [Math.cos(a) * 15.6, y - 0.72, Math.sin(a) * 15.6],
        [0.3, 0.06, 0.3],
        lamp("#ffe0b0", 1),
      );
    }
    m.fine = false;
  }
  // Crown: slats over glass, open to the sky under a ring at the top.
  m.solid(ring(13.1), top - 0.4, top + 4.4, inside, black);
  for (let i = 0; i < 80; i++) {
    const a = (i / 80) * Math.PI * 2;
    m.box(
      [Math.cos(a) * 13.7, top + 0.4, Math.sin(a) * 13.7],
      [0.5, 7.6, 0.12],
      fin,
      -a,
    );
  }
  for (const y of [top + 4.4, top + 6.6])
    m.tower(
      [
        { y, p: ring(13.3) },
        { y: y + 0.01, p: ring(13.9) },
        { y: y + 0.35, p: ring(13.9) },
        { y: y + 0.36, p: ring(13.3) },
      ],
      fin,
      null,
    );
  // The south-eastern half is a slab of black glass in a white grid that ends
  // in a round shaft of stone; x points to the mall, z to the south-west.
  const grid = facade("#aab1b2", "#141c22", {
    pane: 1.75,
    storey: 1.75,
    band: 0.06,
    pier: 0.06,
    depth: 0.05,
  });
  const high = top + 8.4;
  m.at(0, 0, 0, -Math.PI / 4, () => {
    m.box([7, -2, 0], [14, high + 2, 36.6], grid);
    m.box([7, high, 0], [13.4, 0.5, 36], black);
    const end = (d: number): Point[] =>
      oval(10.4 + d, 17.6 + d, 40, 0, 4)
        .map(([x, z]): Point => [x + 13.6, z])
        .filter(([x]) => x > 13.4);
    m.solid([...end(0), [13.4, 0]], -2, high - 0.6, tan, black);
    m.solid([...end(0.25), [13.4, 0]], 5.6, 6.3, soffit, soffit);
    m.fine = true;
    for (let y = 12; y < high - 1; y += 2.4)
      m.tower(
        [
          { y, p: end(0.03) },
          { y: y + 0.05, p: end(0.03) },
        ],
        paint("#a98d65", 0.3),
        null,
      );
    m.fine = false;
    // Rooms on the upper floor in a dark box that juts out over the walk.
    m.box([25, 6.6, 8], [12, 5, 13], inside);
    for (const y of [6, 11.6])
      m.box([25, y, 8], [12.6, 0.6, 13.6], paint("#2b2a29", 0.2));
    m.box([24, -1, 8], [9, 7, 9], paint("#8a5f3c", 0.4));
    for (const z of [2, 14]) m.box([30, -1, z], [0.7, 7, 0.7], black);
  });
  // Dark glazed bridge across the walk to the mall, with a white rim.
  const to: Point = [-13628, 13358.5];
  const [dx, dz] = [to[0] - PIER_7[0], to[1] - PIER_7[1]];
  const far = Math.hypot(dx, dz) + 1.2;
  const turn = Math.atan2(-dz, dx);
  m.at(0, 0, 0, turn, () => {
    const [x0, x1] = [13, far];
    const w = x1 - x0;
    const c = (x0 + x1) / 2;
    m.box([c, 6.1, 0], [w, 0.75, 5.6], black);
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
    m.box([c, 10.55, 0], [w, 0.4, 5.5], paint("#d9d9d4", 0.4));
    // The passage is lit all evening behind the glass.
    for (const s of [-1, 1])
      m.box([c, 9.4, s * 2.53], [w - 0.6, 0.55, 0.04], lamp("#ffc56a", 0.5));
    for (let x = x0 + 3; x < x1 - 1; x += 4)
      m.box([x, 6.05, 0], [0.35, 0.06, 0.35], lamp("#ffe9c6", 1));
  });
  // The name runs up the stone, towards the bridge and towards the hotel.
  const [c, s] = [Math.SQRT1_2, Math.SQRT1_2];
  for (const side of [-1, 1])
    letters(
      m,
      "PIER 7",
      [17.6 * c - side * 17.62 * s, 35.6, 17.6 * s + side * 17.62 * c],
      side > 0 ? -Math.PI / 4 : (Math.PI * 3) / 4,
      {
        high: 2.6,
        wide: 13.6,
        font: "bold",
        color: "#55412c",
        metal: true,
        deep: 0.2,
        up: 1,
        light: "back",
        glow: "#e6e2ff",
        strong: 1,
      },
    );
  const group = m.build();
  // Restaurants behind the decks glow after dark.
  const glow = new Solid().finish(lit("#94602f", "#33383c"));
  for (let k = 0; k < decks; k++)
    for (let i = 0; i < 44; i++) {
      // Every few metres a dark bay, so the rooms can be told apart.
      if ((i + k) % 5 === 0) continue;
      const [a, b] = [i, i + 0.92].map((q) => (q / 44) * Math.PI * 2);
      const y = low + floor * k;
      const at = (t: number, up: number) =>
        new THREE.Vector3(Math.cos(t) * 12.68, up, Math.sin(t) * 12.68);
      glow.polygon([
        at(b, y + 1.2),
        at(a, y + 1.2),
        at(a, y + 3.6),
        at(b, y + 3.6),
      ]);
    }
  // The crown shines magenta behind its slats.
  glow.finish(lit("#a336c4", "#33383c"));
  for (let i = 0; i < 40; i++) {
    const [a, b] = [i, i + 1].map((q) => (q / 40) * Math.PI * 2);
    const at = (t: number, up: number) =>
      new THREE.Vector3(Math.cos(t) * 13.2, top + up, Math.sin(t) * 13.2);
    glow.polygon([at(b, 0.6), at(a, 0.6), at(a, 4.2), at(b, 4.2)]);
  }
  // A bird with folded wings, or a sail, stands above the name on the stone.
  const turned = new THREE.Matrix4().makeRotationY(-Math.PI / 4);
  glow.finish(lit("#e6e2ff", "#55412c"));
  for (const side of [1, -1]) {
    glow.place
      .copy(turned)
      .multiply(
        new THREE.Matrix4()
          .makeRotationY(side > 0 ? 0 : Math.PI)
          .setPosition(17.6, 44.8, side * 17.75),
      );
    for (const shape of [
      [
        [-1.3, 0],
        [0.2, 0],
        [0.9, 1.5],
        [0.8, 3.1],
        [0.1, 4.6],
        [-0.2, 3],
        [-0.6, 1.5],
      ],
      [
        [0.5, 0],
        [1.5, 0],
        [1.5, 0.5],
        [1, 0.9],
      ],
    ])
      glow.polygon(shape.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  }
  group.add(glow.build(glowSkin()));
  return group;
}
