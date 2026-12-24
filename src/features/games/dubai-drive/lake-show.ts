// The Dubai Fountain as it lies in Burj Lake, measured on pictures taken from
// straight above: five rings of nozzles and two bent arms, over a darker floor.
// The water of the lake and the jets above it share these numbers.

/** Middle (x east, z south) and radius of the rings, metres from the tower. */
export const RINGS: readonly (readonly [number, number, number])[] = [
  [9, 245, 19.4],
  [80, 220, 24],
  [80, 220, 15],
  [160, 152, 12.5],
  [209, 143, 19.3],
  [209, 143, 12],
  [258, 162, 13],
];
/** The arms as pieces of circles: middle, radius, and from x to x. */
export const ARMS: readonly (readonly [
  number,
  number,
  number,
  number,
  number,
  /** Whether the piece lies north (-1) or south (1) of the middle. */
  number,
])[] = [
  [130.7, 282, 107.1, 24, 112, -1],
  [183.5, 434.2, 268.5, 112, 260, -1],
  [202.2, 122.6, 41.1, 161.2, 190, 1],
  [211.2, 102.1, 63.2, 190, 251, 1],
];

/** 0 to 1: shows follow one another in the evening and are rare by day. */
export const showShader = /* glsl */ `
float showing(float t, float night) {
  float c = fract(t / 420. + .35);
  return smoothstep(0., .02, c) * smoothstep(0., .02, mix(.3, .8, night) - c);
}`;

const f = (v: number) => v.toFixed(1);
/** How far a point of the lake is from the nearest line of nozzles. */
export const nozzleShader = /* glsl */ `
float nozzles(vec2 p) {
  float d = 99.;
${RINGS.map(([x, z, r]) => `  d = min(d, abs(distance(p, vec2(${f(x)}, ${f(z)})) - ${f(r)}));`).join("\n")}
${ARMS.map(
  ([x, z, r, a, b, s]) =>
    `  if (p.x > ${f(a)} && p.x < ${f(b)} && (p.y - ${f(z + (s < 0 ? 14 : -15))}) * ${f(s)} > 0.) d = min(d, abs(distance(p, vec2(${f(x)}, ${f(z)})) - ${f(r)}));`,
).join("\n")}
  return d;
}
/** Two shapes run into each other over some thirty metres. */
float joined(float a, float b) {
  float h = max(30. - abs(a - b), 0.) / 30.;
  return max(a, b) + h * h * 7.5;
}
/** Metres inside the darker floor under the nozzles. */
float basin(vec2 p) {
  float d = joined(28. - distance(p, vec2(8., 242.)), 16. - distance(p, vec2(25., 288.)));
  d = joined(d, 40. - distance(p, vec2(58., 219.)));
  d = joined(d, 42. - distance(p, vec2(100., 200.)));
  d = joined(d, 43. - distance(p, vec2(145., 160.)));
  d = joined(d, 44. - distance(p, vec2(196., 143.)));
  d = joined(d, 38. - distance(p, vec2(238., 150.)));
  return joined(d, 27. - distance(p, vec2(258., 160.)));
}`;

/** Points along all nozzles, `gap` metres apart: x, z and a kind of jet. */
export function nozzlePoints(gap: number): [number, number, number, number][] {
  const list: [number, number, number, number][] = [];
  RINGS.forEach(([x, z, r], i) => {
    const n = Math.round((r * Math.PI * 2) / gap);
    // The inner rings throw highest, small rings lowest.
    const kind = i === 2 || i === 5 ? 0 : r > 15 ? 1 : 2;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      list.push([x + Math.cos(a) * r, z + Math.sin(a) * r, kind, k / n]);
    }
  });
  let along = 0;
  ARMS.forEach(([x, z, r, a, b, s], i) => {
    const angle = (u: number) =>
      Math.acos(Math.min(Math.max((u - x) / r, -1), 1));
    // The first piece runs on a little past its western end.
    const [t0, t1] = [i ? angle(a) : Math.PI + 0.12, angle(b)];
    const n = Math.round((Math.abs(t1 - t0) * r) / gap);
    for (let k = 0; k < n; k++) {
      const t = t0 + ((t1 - t0) * (k + 0.5)) / n;
      along += gap;
      list.push([
        x + Math.cos(t) * r,
        z + s * Math.sin(t) * r,
        i < 2 ? 4 : 3,
        (along / 90) % 1,
      ]);
    }
  });
  return list;
}
