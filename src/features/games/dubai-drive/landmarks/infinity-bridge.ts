import { beamPath } from "./cable";
import { lamp, Model, paint, type Vec } from "./coat";

/**
 * Infinity Bridge over the mouth of Dubai Creek: two white arches of 135 m
 * cross above the deck, 42 m up, and trace the sign for infinity. The road
 * itself comes from the map. Local x follows the road.
 */
export function infinityBridge() {
  const m = new Model(1500);
  const white = paint("#f6f7f5", 0.55);
  const span = 67.5;
  const wide = 30;
  const deck = 6.4;
  const rise = 42;
  const path = (t: number, s: number): Vec => {
    // The arch swings from one edge of the deck to the other at its crown.
    const k = t * 2 - 1;
    const swing = Math.sin((k * Math.PI) / 2);
    return [
      k * (span + 6 * (1 - k * k)),
      -1 + (deck + rise + 1) * (1 - Math.abs(k) ** 2.5) ** 0.72,
      s * wide * swing,
    ];
  };
  const steps = 44;
  for (const s of [-1, 1]) {
    for (let i = 0; i < steps; i++) {
      const size = (t: number) => 1.7 + 1.5 * Math.abs(t * 2 - 1) ** 1.6;
      m.bar(
        [path(i / steps, s), path(Math.min((i + 1.03) / steps, 1), s)],
        size(i / steps),
        white,
        14,
        size((i + 1) / steps),
      );
    }
    m.fine = true;
    // Hangers hold the footways on both sides.
    for (let i = 4; i <= steps - 4; i++) {
      const p = path(i / steps, s);
      if (p[1] > deck + 6)
        beamPath(
          m,
          [p, [p[0], deck + 0.6, Math.sign(p[2] || s) * wide]],
          0.12,
          white,
        );
    }
    m.fine = false;
  }
  // Footways outside the traffic lanes with lit handrails.
  for (const s of [-1, 1]) {
    m.box([0, deck - 0.9, s * wide], [210, 1.2, 4], white);
    m.box(
      [0, deck + 1.35, s * (wide + 1.9)],
      [210, 0.1, 0.1],
      lamp("#cfe6ff", 1),
    );
    m.fine = true;
    for (let i = 0; i < 70; i++)
      m.box(
        [-105 + i * 3, deck + 0.3, s * (wide + 1.9)],
        [0.08, 1.1, 0.08],
        white,
      );
    m.fine = false;
  }
  for (const x of [-span, span])
    for (const z of [-wide, wide])
      m.box([x, -3, z], [9, 6.5, 8], paint("#d8d5cc"));
  const g = m.build();
  g.rotation.y = Math.atan2(0.359, 0.933);
  return g;
}
