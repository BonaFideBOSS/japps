// Measures the plain bodies that stand in for hand-made models until they are
// built, see landmarks/bodies.ts, and writes public/dubai/bodies.json; the lamps of
// all models go into public/dubai/lamps.bin, see landmarks/lights.ts. Run it
// after a model was added, moved or given another shape:
//   node --experimental-strip-types scripts/dubai-map/bodies.mjs
import { readdirSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as THREE from "three";
import { file, game, workbench } from "./workbench.mjs";

const { yard, extent, recipes, map } = await workbench();
const { unpack } = await import(`${game}/format.ts`);
const { roads } = await import(`${game}/roads.ts`);
const { Solid } = await import(`${game}/solid.ts`);
const { TILE } = await import(`${game}/grid.ts`);
const { lightsOf, packLamps } = await import(`${game}/landmarks/lights.ts`);

/** Points where a road lies on a hand-made bridge, and which one it is. */
const crossings = [];
for (const name of readdirSync(
  new URL("../../public/dubai/tiles", import.meta.url),
)) {
  const { buffer, byteOffset, byteLength } = gunzipSync(file(`tiles/${name}`));
  const tile = unpack(buffer.slice(byteOffset, byteOffset + byteLength));
  if (!tile.arrays.r_f?.some((f) => f & 4)) continue;
  const [i, j] = name.split(/[_.]/).map(Number);
  const level = () => 0;
  const { girders } = roads(tile, level, new Solid(), new Solid());
  for (const { x, z } of girders)
    crossings.push({
      x: map.x0 + (i + 0.5) * TILE + x,
      z: map.z0 + (j + 0.5) * TILE + z,
      away: 14,
      model: -1,
    });
}
/** Notes the bridge that reaches closest to each of these points. */
function carry({ p }, id, [x, , z]) {
  for (const spot of crossings)
    for (let i = 0; i < p.length; i += 3) {
      const away = Math.hypot(p[i] + x - spot.x, p[i + 2] + z - spot.z);
      if (away < spot.away) [spot.away, spot.model] = [away, id];
    }
}

/** Metres below which nothing stands for something: pools, paths, furniture. */
const LOW = 5;
/**
 * Rings with nothing in the middle: Ain Dubai, the Dubai Frame, the Museum of
 * the Future. A closed block in their place looks worse than an empty one.
 */
const HOLLOW = [
  [-15192, 12963],
  [2618, -4244],
  [748, -2433],
];
/** Most prisms for one model, and most corners for one ring. */
const [LAYERS, CORNERS] = [5, 16];

const finishes = [];
const numbers = new Map();
function finishOf(list) {
  // Nobody can tell apart what differs by a shade.
  const shades = list.map((v, k) =>
    k % 4 < 3 ? Math.round(v / 14) : k === 3 ? v : Math.round(v / 40),
  );
  const key = shades.join();
  if (!numbers.has(key)) numbers.set(key, finishes.push(list) - 1);
  return numbers.get(key);
}
const FACADE = 2;
const paint = (r, g, b, glow = 0) => [r, g, b, 0, r, g, b, glow, 0, 0, 0, 0];

/** A surface of skin.ts in the words of coat.ts. */
function older(face, one, two, i) {
  const word = (a) =>
    [a.getX(i), a.getY(i), a.getZ(i), a.getW(i)].map((v) =>
      Math.round(a.normalized ? v * 255 : v),
    );
  const [r, g, b, kind] = word(one);
  const [r2, g2, b2, pack] = word(two);
  // Curtain walls, windows, balconies and shops; the rest is one colour.
  if (![2, 3, 4, 8].includes(kind)) return paint(r, g, b);
  const glazed = kind === 2 || kind === 8;
  const [wall, glass] = glazed
    ? [
        [r2, g2, b2],
        [r, g, b],
      ]
    : [
        [r, g, b],
        [70, 84, 96],
      ];
  const bars = [pack % 16, pack >> 4].map((v) => Math.round((v / 15) * 255));
  const size = [face.getZ(i), face.getW(i)].map((v) =>
    Math.min(Math.max(Math.round(v * 20), 20), 255),
  );
  return [...wall, FACADE, ...glass, 20, ...size, ...bars];
}

/** All that always shows of a model as triangles with their surface. */
function facesOf(group) {
  group.updateMatrixWorld(true);
  const list = { p: [], area: [], up: [], look: [] };
  const [a, b, c, n] = [0, 0, 0, 0].map(() => new THREE.Vector3());
  group.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.ghost) return;
    if (o.material.transparent || !o.geometry.attributes.position) return;
    const { position, aCoat, aTint, aGrid, aFace, aOne, aTwo, color } =
      o.geometry.attributes;
    const { index } = o.geometry;
    const plain = o.material.color.clone().convertLinearToSRGB();
    const mixed = new THREE.Color();
    const count = index ? index.count : position.count;
    for (let i = 0; i < count; i += 3) {
      const [i0, i1, i2] = [i, i + 1, i + 2].map((k) =>
        index ? index.getX(k) : k,
      );
      a.fromBufferAttribute(position, i0).applyMatrix4(o.matrixWorld);
      b.fromBufferAttribute(position, i1).applyMatrix4(o.matrixWorld);
      c.fromBufferAttribute(position, i2).applyMatrix4(o.matrixWorld);
      n.crossVectors(b.clone().sub(a), c.clone().sub(a));
      const area = n.length() / 2;
      if (!(area > 1e-4)) continue;
      let look;
      if (aCoat && recipes.get(o.material)?.key !== "dubai-landmark-skin")
        look = [aCoat, aTint, aGrid].flatMap(({ array }) => [
          ...array.subarray(i0 * 4, i0 * 4 + 4),
        ]);
      else if (aOne) look = older(aFace, aOne, aTwo, i0);
      else {
        mixed.copy(plain);
        if (color) mixed.fromBufferAttribute(color, i0).convertLinearToSRGB();
        look = paint(...mixed.toArray().map((v) => Math.round(v * 255)));
      }
      list.p.push(...a.toArray(), ...b.toArray(), ...c.toArray());
      list.area.push(area);
      list.up.push(n.y / area / 2);
      list.look.push(look);
    }
  });
  return list;
}

/** Heights of the highest surface over a grid, seen from above. */
function heightsOf({ p }, cell) {
  let [x0, z0, x1, z1] = [1e9, 1e9, -1e9, -1e9];
  for (let i = 0; i < p.length; i += 3) {
    if (p[i + 1] < LOW) continue;
    [x0, x1] = [Math.min(x0, p[i]), Math.max(x1, p[i])];
    [z0, z1] = [Math.min(z0, p[i + 2]), Math.max(z1, p[i + 2])];
  }
  if (x1 < x0) return null;
  const size =
    cell ?? Math.min(Math.max(Math.hypot(x1 - x0, z1 - z0) / 90, 1), 5);
  [x0, z0] = [x0 - size * 2, z0 - size * 2];
  const w = Math.ceil((x1 - x0) / size) + 3;
  const h = Math.ceil((z1 - z0) / size) + 3;
  const top = new Float32Array(w * h);
  for (let i = 0; i < p.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = p.slice(i, i + 9);
    if (Math.max(ay, by, cy) < LOW) continue;
    const det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    const [u0, u1] = [Math.min(ax, bx, cx), Math.max(ax, bx, cx)];
    const [v0, v1] = [Math.min(az, bz, cz), Math.max(az, bz, cz)];
    if (Math.abs(det) < 1e-6) continue;
    for (let j = Math.ceil((v0 - z0) / size - 0.5); ; j++) {
      const z = z0 + (j + 0.5) * size;
      if (z > v1) break;
      for (let k = Math.ceil((u0 - x0) / size - 0.5); ; k++) {
        const x = x0 + (k + 0.5) * size;
        if (x > u1) break;
        const s = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / det;
        const t = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / det;
        if (s < -0.001 || t < -0.001 || s + t > 1.001) continue;
        const y = ay * s + by * t + cy * (1 - s - t);
        const q = j * w + k;
        if (y > top[q]) top[q] = y;
      }
    }
  }
  return { top, w, h, x0, z0, size };
}

/** Closes slits and drops threads, so that rails and masts leave no rags. */
function smooth(on, w, h) {
  const step = (from, need) => {
    const to = new Uint8Array(from.length);
    for (let j = 1; j < h - 1; j++)
      for (let i = 1; i < w - 1; i++) {
        let n = 0;
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++) n += from[(j + b) * w + i + a];
        const q = j * w + i;
        to[q] = from[q] ? n > need : n > 5;
      }
    return to;
  };
  return step(step(on, 3), 3);
}

/** Outlines of all patches of a mask, holes left out, in grid units. */
function outlines(on, w, h) {
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : on[j * w + i]);
  const seen = new Uint8Array(w * h);
  const rings = [];
  for (let start = 0; start < w * h; start++) {
    if (!on[start] || seen[start]) continue;
    let count = 0;
    const stack = [start];
    seen[start] = 1;
    while (stack.length) {
      const q = stack.pop();
      count++;
      const [i, j] = [q % w, Math.floor(q / w)];
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        if (at(i + a, j + b) && !seen[(j + b) * w + i + a]) {
          seen[(j + b) * w + i + a] = 1;
          stack.push((j + b) * w + i + a);
        }
    }
    // Along the rim with the patch on the right, starting at its first corner.
    const ring = [];
    let [i, j, d] = [start % w, Math.floor(start / w), 0];
    const [i0, j0] = [i, j];
    const STEPS = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ];
    for (let guard = 0; guard < 4e4; guard++) {
      ring.push([i, j]);
      const [dx, dz] = STEPS[d];
      [i, j] = [i + dx, j + dz];
      if (i === i0 && j === j0) break;
      // Cells ahead on the left and on the right of the corner reached.
      const cell = (k) => {
        const [ax, az] = STEPS[k];
        const [bx, bz] = STEPS[(k + 1) % 4];
        return at(
          i + Math.min(ax, 0) + Math.min(bx, 0),
          j + Math.min(az, 0) + Math.min(bz, 0),
        );
      };
      const [right, left] = [cell(d), cell((d + 3) % 4)];
      if (left) d = (d + 3) % 4;
      else if (!right) d = (d + 1) % 4;
    }
    rings.push({ ring, count });
  }
  return rings;
}

const areaOf = (ring) => {
  let sum = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    sum += x * v - u * z;
  });
  return sum / 2;
};
/** Leaves out corners that lie within `off` of the line between the others. */
function thin(ring, off) {
  const far = (a, b) => {
    let [best, most] = [-1, off];
    const [ax, az] = ring[a];
    const [bx, bz] = ring[b % ring.length];
    const l = Math.hypot(bx - ax, bz - az) || 1;
    for (let k = a + 1; k < b; k++) {
      const [x, z] = ring[k % ring.length];
      const d =
        l < 1e-3
          ? Math.hypot(x - ax, z - az)
          : Math.abs((bx - ax) * (az - z) - (ax - x) * (bz - az)) / l;
      if (d > most) [best, most] = [k, d];
    }
    return best < 0 ? [a] : [...far(a, best), ...far(best, b)];
  };
  let [half, most] = [0, 0];
  ring.forEach(([x, z], k) => {
    const d = Math.hypot(x - ring[0][0], z - ring[0][1]);
    if (d > most) [half, most] = [k, d];
  });
  return [...far(0, half), ...far(half, ring.length)].map((k) => ring[k]);
}
/** The narrowest rectangle around a ring, if it fills it well. */
function boxOf(ring) {
  let best = null;
  for (let k = 0; k < 90; k++) {
    const [c, s] = [
      Math.cos((k * Math.PI) / 180),
      Math.sin((k * Math.PI) / 180),
    ];
    let [u0, u1, v0, v1] = [1e9, -1e9, 1e9, -1e9];
    for (const [x, z] of ring) {
      const [u, v] = [x * c + z * s, z * c - x * s];
      [u0, u1, v0, v1] = [
        Math.min(u0, u),
        Math.max(u1, u),
        Math.min(v0, v),
        Math.max(v1, v),
      ];
    }
    const area = (u1 - u0) * (v1 - v0);
    if (!best || area < best.area) best = { area, c, s, u0, u1, v0, v1 };
  }
  const { area, c, s, u0, u1, v0, v1 } = best;
  const fill = Math.abs(areaOf(ring)) / area;
  // Steps of the grid stick out by half a cell on every side.
  return fill > 0.78
    ? [
        [u0, v0],
        [u1, v0],
        [u1, v1],
        [u0, v1],
      ].map(([u, v]) => {
        const [a, b] = [(u0 + u1) / 2, (v0 + v1) / 2];
        const k = Math.sqrt(fill);
        const [p, q] = [a + (u - a) * k, b + (v - b) * k];
        return [p * c - q * s, p * s + q * c];
      })
    : null;
}

/** Levels between which the outline changes most, highest last. */
function levels(top, cell) {
  const heights = [...top].filter((y) => y > LOW).sort((a, b) => a - b);
  if (!heights.length) return [];
  // The last few cells are masts.
  const most = heights[Math.max(Math.floor(heights.length * 0.985) - 1, 0)];
  const cuts = [most];
  const share = (y) => {
    let [a, b] = [0, heights.length];
    while (a < b) {
      const m = (a + b) >> 1;
      if (heights[m] >= y) b = m;
      else a = m + 1;
    }
    return (heights.length - a) * cell * cell;
  };
  const between = (lo, hi) => {
    let [best, gain] = [0, 0];
    for (let k = 1; k < 40; k++) {
      const y = lo + ((hi - lo) * k) / 40;
      // Volume that a step at this height saves.
      const g = (share(lo + 0.01) - share(y + 0.01)) * (hi - y);
      if (g > gain) [best, gain] = [y, g];
    }
    return [best, gain];
  };
  const whole = heights.reduce((s, y) => s + y, 0) * cell * cell;
  const spans = [[LOW, most]];
  while (cuts.length < LAYERS) {
    let pick = null;
    for (const span of spans) {
      const [y, gain] = between(...span);
      if (y && (!pick || gain > pick.gain)) pick = { span, y, gain };
    }
    if (!pick || pick.gain < whole * 0.035) break;
    const { span, y } = pick;
    spans.splice(spans.indexOf(span), 1, [span[0], y], [y, span[1]]);
    cuts.push(y);
  }
  return cuts.sort((a, b) => a - b);
}

/** Surface that covers most of some faces, near their mean colour. */
function mostOf({ area, look }, some, prefer) {
  const sums = new Map();
  let [all, r, g, b] = [0, 0, 0, 0];
  for (const i of some) {
    const l = look[i];
    const key = l.join();
    const entry = sums.get(key) ?? { sum: 0, l };
    entry.sum += area[i];
    sums.set(key, entry);
    const seen = l[3] === FACADE ? mean(l) : l;
    [all, r, g, b] = [
      all + area[i],
      r + seen[0] * area[i],
      g + seen[1] * area[i],
      b + seen[2] * area[i],
    ];
  }
  if (!all) return null;
  const list = [...sums.values()].sort((x, y) => y.sum - x.sum);
  // Rows of windows tell more of a building than a wall without any.
  const windows = list.find(({ l }) => l[3] === FACADE);
  const usual = list.find(({ l }) => l.join() === prefer?.join());
  const best =
    usual && usual.sum > all * 0.12
      ? usual
      : windows && windows.sum > all * 0.04
        ? windows
        : list[0];
  const found = [...best.l];
  if (![0, 1, FACADE, 5, 6, 10, 13].includes(found[3]))
    found.fill(0, 3, 4).fill(0, 7);
  const goal = [r / all, g / all, b / all];
  const now = found[3] === FACADE ? mean(found) : found;
  // Halfway towards the mean of everything that shows on this side.
  for (let k = 0; k < 3; k++)
    found[k] =
      Math.round(
        Math.min(Math.max(found[k] + (goal[k] - now[k]) * 0.6, 0), 250) / 5,
      ) * 5;
  return { found, best: best.l };
}
/** What a wall with windows looks like from far away. */
function mean(l) {
  const [band, pier] = [l[10] / 255, l[11] / 255];
  const open = (1 - band) * (1 - pier);
  return [0, 1, 2].map((k) => l[k] * (1 - open) + l[k + 4] * 0.75 * open);
}

/** Whether a point lies in a ring, or not far from it. */
function inside(ring, x, z, off) {
  let within = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[ax, az], [bx, bz]] = [ring[j], ring[i]];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax)
      within = !within;
    const l = (bx - ax) ** 2 + (bz - az) ** 2 || 1;
    const t = Math.min(
      Math.max(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l, 0),
      1,
    );
    if (Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) < off)
      return true;
  }
  return within;
}

/** Whether a ring is a long narrow strip high above the ground: a viaduct. */
function lengthy(ring, high) {
  let around = 0;
  ring.forEach(([x, z], k) => {
    const [a, b] = ring[(k + 1) % ring.length];
    around += Math.hypot(a - x, b - z);
  });
  return high > 7 && around > 300 && (Math.abs(areaOf(ring)) * 2) / around < 18;
}

function bodyOf(faces) {
  const field = heightsOf(faces);
  if (!field) return [];
  const { top, w, h, x0, z0, size } = field;
  const { p, up, area } = faces;
  const middles = area.map((_, i) =>
    [0, 1, 2].map(
      (k) => (p[i * 9 + k] + p[i * 9 + 3 + k] + p[i * 9 + 6 + k]) / 3,
    ),
  );
  const prisms = [];
  let foot = 0;
  for (const cut of levels(top, size)) {
    const over = foot ? (foot + cut) / 2 : Math.min(cut * 0.6, LOW + 1);
    const on = Uint8Array.from(top, (y) => (y > over ? 1 : 0));
    const patches = outlines(smooth(on, w, h), w, h)
      .filter(({ count }) => count * size * size > 36 && count > 5)
      .sort((a, b) => b.count - a.count)
      .slice(0, 40);
    for (const { ring } of patches) {
      const metres = ring.map(([i, j]) => [x0 + i * size, z0 + j * size]);
      let slim = boxOf(metres);
      for (let off = size * 0.75; !slim; off *= 1.3) {
        const next = thin(metres, off);
        if (next.length <= CORNERS) slim = next;
      }
      if (slim.length < 3) continue;
      const here = [];
      middles.forEach(([x, y, z], i) => {
        if (y > LOW / 2 && inside(slim, x, z, size + 1)) here.push(i);
      });
      const walls = here.filter((i) => Math.abs(up[i]) < 0.4);
      const at = (i) => middles[i][1];
      const usual = mostOf(faces, walls)?.best;
      const wall =
        mostOf(
          faces,
          walls.filter((i) => at(i) > foot && at(i) < cut),
          usual,
        ) ?? mostOf(faces, walls);
      const roof =
        mostOf(
          faces,
          here.filter((i) => up[i] > 0.7 && at(i) > cut * 0.8),
        ) ??
        mostOf(
          faces,
          here.filter((i) => up[i] > 0.7),
        );
      const pale = paint(190, 185, 180);
      const lid = [...(roof?.found ?? pale)].fill(0, 3, 4).fill(0, 7);
      // The wall runs the way `Model.tower` expects, with the sun on it.
      if (areaOf(slim) > 0) slim.reverse();
      prisms.push([
        // Tracks on piers hang in the air, they are no walls.
        foot || !lengthy(slim, cut) ? foot : cut - 3,
        cut,
        finishOf(wall?.found ?? lid),
        finishOf(lid),
        ...slim.flat(),
      ]);
    }
    foot = cut;
  }
  return prisms;
}

const bytesOf = (meshes) => {
  let sum = 0;
  const seen = new Set();
  const add = (a) => {
    if (!a || seen.has(a)) return;
    seen.add(a);
    sum += a.array.byteLength;
  };
  for (const o of meshes) {
    for (const a of Object.values(o.geometry.attributes)) add(a);
    add(o.geometry.index);
    if (o.geometry.index) sum += o.geometry.index.array.byteLength / 2;
    add(o.instanceMatrix);
    for (const v of Object.values(o.material))
      if (v?.isTexture && !seen.has(v)) {
        seen.add(v);
        const { width = 512, height = 512 } = v.image ?? {};
        // Large ones are packed to an eighth.
        const each = width * height * 4 > 1e6 ? 0.67 : 5.33;
        sum += width * height * each;
      }
  }
  return Math.round(sum / 1000) * 1000;
};

const models = [];
const lamps = [];
const dm = (v) => Math.round(v * 10);
yard.places().forEach(({ name, at: [x, , z], placed }, id) => {
  const group = yard.build(id);
  // Heights count from the ground of the model, or from the sea if surveyed.
  group.position.set(0, placed ? group.position.y : 0, 0);
  group.updateMatrixWorld(true);
  lamps.push(lightsOf(group));
  const [early, late] = [[], []];
  let near = 0;
  const box = new THREE.Box3();
  const ball = new THREE.Box3();
  group.traverse((o) => {
    if (!o.isMesh) return;
    let lod = o.parent;
    while (lod && !lod.userData.reach) lod = lod.parent;
    (lod ? late : early).push(o);
    if (lod) {
      const spot = new THREE.Vector3().setFromMatrixPosition(lod.matrixWorld);
      const { center } = extent(o);
      const away = Math.max(
        Math.hypot(spot.x, spot.z),
        o.isInstancedMesh ? 0 : Math.hypot(center.x, center.z) * 0.7,
      );
      near = Math.max(near, lod.userData.reach + away);
    }
    const { center, radius } = extent(o);
    if (!(radius > 0)) return;
    if (o.isInstancedMesh || !o.geometry.boundingSphere)
      ball.setFromCenterAndSize(
        center,
        new THREE.Vector3().setScalar(radius * 1.4),
      );
    else {
      o.geometry.computeBoundingBox();
      ball.copy(o.geometry.boundingBox);
    }
    box.union(ball.applyMatrix4(o.matrixWorld));
  });
  if (box.isEmpty())
    box.set(new THREE.Vector3(-5, 0, -5), new THREE.Vector3(5, 5, 5));
  const middle = box.getCenter(new THREE.Vector3());
  // The ball sits over the origin, where the model is looked for.
  const radius = Math.max(
    ...[box.min, box.max].flatMap((p) =>
      [box.min, box.max].map((q) => Math.hypot(p.x, q.z, box.max.y - middle.y)),
    ),
  );
  for (const lod of late) lod.removeFromParent();
  const faces = facesOf(group);
  if (/bridge/i.test(name) && !/foot/i.test(name)) carry(faces, id, [x, 0, z]);
  const hollow = HOLLOW.some(([u, v]) => Math.hypot(x - u, z - v) < 40);
  // A model with a famous outline tells itself what stands in for it.
  const own = group.userData.body?.map(({ foot, top, wall, roof, ring }) => [
    foot,
    top,
    ...[wall, roof].map(({ color, tint, grid }) =>
      finishOf([...color, ...tint, ...grid]),
    ),
    ...ring.flat(),
  ]);
  const rows = own ?? (hollow ? [] : bodyOf(faces));
  const prisms = rows.map(([foot, top, ...rest]) => [
    dm(foot),
    dm(top),
    rest[0],
    rest[1],
    ...rest.slice(2).map((v) => Math.round(v * 2) * 5),
  ]);
  models.push([
    name,
    Math.round(x),
    Math.round(z),
    dm(radius),
    dm(middle.y),
    Math.round(near),
    bytesOf(early),
    bytesOf(late),
    ...prisms,
  ]);
  yard.clear(id);
});
const out = new URL("../../public/dubai/bodies.json", import.meta.url);
const carried = crossings.filter(({ model }) => model >= 0);
const points = carried.map(({ x, z, model }) => [
  Math.round(x),
  Math.round(z),
  model,
]);
writeFileSync(out, JSON.stringify({ finishes, roads: points, models }));
writeFileSync(new URL("lamps.bin", out), packLamps(lamps));
const count = models.reduce((s, m) => s + (m.length - 8), 0);
for (const { x, z, model } of crossings)
  if (model < 0)
    console.warn(`No bridge carries the road at ${x | 0}, ${z | 0}`);
console.log(`${carried.length} roads on bridges`);
console.log(
  `${models.length} models, ${count} prisms, ${finishes.length} surfaces`,
);
