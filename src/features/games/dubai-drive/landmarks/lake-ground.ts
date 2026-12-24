// Ground round Burj Lake, for models that must meet each other and the map.

/** Heights of the map every 50 m from (-150, 0), as the game draws them. */
const HEIGHTS = [
  [2.1, 2.2, 2.3, 2.3, 2.3, 2.2, 2.2, 2.2, 2.2, 2.2, 2.2, 2.3, 2.4, 2.5, 2.6],
  [1.8, 1.8, 1.8, 1.8, 1.9, 1.9, 1.9, 1.9, 2, 2, 2.1, 2.2, 2.3, 2.4, 2.5],
  [1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 0.4, 0, 0.5, 1.9, 2, 2.2, 2.3, 2.4, 2.5],
  [1.2, 1.2, 1.6, 1.6, 1.2, 0, 0, 0, 0, 1, 2, 2.2, 2.3, 2.4, 2.5],
  [1.2, 1.2, 0.8, 0, 0, 0, 0, 0.4, 0.5, 0, 0, 1.7, 2.4, 2.5, 2.5],
  [1.6, 1.6, 0.8, 0, 0, 0, 0.8, 1.8, 2, 1.1, 1.7, 2.4, 2.5, 2.6, 2.6],
  [1.6, 1.6, 1.6, 0.4, 0.4, 0.8, 1.3, 2, 1.7, 2.4, 2.5, 2.6, 2.7, 2.7, 2.7],
  [1.6, 1.6, 1.6, 0, 0.4, 2, 1.6, 1.8, 2.5, 2.7, 2.8, 2.9, 2.9, 2.8, 2.8],
  [0.4, 0.4, 1.4, 0.5, 0.5, 2.3, 2.5, 2.7, 2.9, 3, 3.1, 3.1, 3.1, 3, 2.9],
  [1.6, 1.6, 0.6, 0, 0, 2.7, 2.2, 1.5, 2.4, 3.3, 3.3, 3.3, 3.3, 3.1, 3],
  [2.5, 2.5, 2.6, 2.8, 1.5, 1.5, 1.7, 3.4, 3.5, 3.6, 3.6, 3.5, 3.4, 3.2, 3],
];
/** Height of the ground, on the same two triangles for each square. */
export function groundAt(x: number, z: number) {
  const [u, v] = [(x + 150) / 50, z / 50];
  const i = Math.min(Math.max(Math.floor(u), 0), 13);
  const j = Math.min(Math.max(Math.floor(v), 0), 9);
  const [s, t] = [u - i, v - j];
  const [a, b, c, d] = [
    HEIGHTS[j][i],
    HEIGHTS[j][i + 1],
    HEIGHTS[j + 1][i],
    HEIGHTS[j + 1][i + 1],
  ];
  return s > t ? a + s * (b - a) + t * (d - b) : a + t * (c - a) + s * (d - c);
}
