// Everything that stands on flat roofs.
import {
  box,
  CONCRETE,
  hash,
  inside,
  METAL,
  type Mesh,
  PLANT,
  PLASTER,
  TANK,
  VAULT,
} from "./mesh";
import { inset, type Solid } from "./solids";

/** Plant rooms, lift shafts, chillers, tanks and ducts. */
export function roofscape(
  mesh: Mesh,
  flat: ArrayLike<number>,
  outer: number,
  area: number,
  turn: number,
  top: number,
  height: number,
  style: number,
  seed: number,
  stone: number[],
  /** Outlines of courtyards, which stay open to the sky. */
  yards: ArrayLike<number>[] = [],
) {
  if (area < 60) return;
  const ca = Math.cos(turn);
  const sa = Math.sin(turn);
  const taken: number[][] = [];
  let x0 = Infinity;
  let x1 = -Infinity;
  let z0 = Infinity;
  let z1 = -Infinity;
  for (let i = 0; i < outer; i++) {
    const u = flat[i * 2] * ca + flat[i * 2 + 1] * sa;
    const v = flat[i * 2 + 1] * ca - flat[i * 2] * sa;
    x0 = Math.min(x0, u);
    x1 = Math.max(x1, u);
    z0 = Math.min(z0, v);
    z1 = Math.max(z1, v);
  }
  /** Place a box at roof coordinates if it stands fully on the roof. */
  const place = (
    u: number,
    v: number,
    w: number,
    d: number,
    h: number,
    color: number[],
    lift = 0,
    margin = 0.7,
    draw?: (x: number, z: number) => void,
  ) => {
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
      [0, 0],
    ]) {
      const s = u + a * (w + margin);
      const t = v + b * (d + margin);
      const [x, z] = [s * ca - t * sa, t * ca + s * sa];
      if (!inside(flat, outer, x, z)) return false;
      for (const yard of yards)
        if (inside(yard, yard.length / 2, x, z)) return false;
    }
    // A corner of a courtyard may poke in between those of the box.
    for (const yard of yards)
      for (let i = 0; i < yard.length; i += 2) {
        const s = yard[i] * ca + yard[i + 1] * sa;
        const t = yard[i + 1] * ca - yard[i] * sa;
        if (Math.abs(s - u) < w + margin && Math.abs(t - v) < d + margin)
          return false;
      }
    if (!lift)
      for (const [a, b, c, e] of taken)
        if (Math.abs(a - u) < c + w + 0.3 && Math.abs(b - v) < e + d + 0.3)
          return false;
    taken.push([u, v, w, d]);
    if (draw) {
      draw(u * ca - v * sa, v * ca + u * sa);
      return true;
    }
    box(
      mesh,
      u * ca - v * sa,
      top + lift,
      v * ca + u * sa,
      w,
      d,
      h,
      color,
      seed,
      ca,
      sa,
    );
    return true;
  };
  const r = (n: number) => hash(seed + n * 3.1, area + n);
  const cu = (x0 + x1) / 2;
  const cv = (z0 + z1) / 2;
  const [lu, lv] = [(x1 - x0) / 2, (z1 - z0) / 2];
  const plant = [178, 176, 170, PLANT];
  const steel = [150, 152, 152, PLANT];

  if (style === 15) {
    mallRoof(
      mesh,
      (u, v, w, d, h, color, draw) => place(u, v, w, d, h, color, 0, 4, draw),
      (n) => [x0 + lu * 2 * r(n), z0 + lv * 2 * r(n + 0.5)],
      r,
      area,
      top,
      seed,
      [ca, sa],
      stone,
      steel,
    );
    return;
  }
  if (height > 45 && area > 250) {
    // Towers: a plant room set back from the edge, often in two steps.
    const w = Math.min(lu * (0.4 + r(1) * 0.2), 5 + r(1) * 3.5);
    const d = Math.min(lv * (0.4 + r(2) * 0.2), 4 + r(2) * 3);
    const h = 4.5 + r(3) * 5;
    const skin = r(4) < 0.3 ? stone : steel;
    if (
      place(cu, cv, w, d, h, skin) ||
      place(cu, cv, w * 0.6, d * 0.6, h, skin)
    ) {
      if (r(5) < 0.6)
        place(cu, cv, w * 0.42, d * 0.5, h + 3 + r(6) * 3, steel, 0.01);
      if (height > 150 && r(7) < 0.35) {
        const [px, pz] = [cu * ca - cv * sa, cv * ca + cu * sa];
        box(mesh, px, top + h, pz, 0.28, 0.28, 14 + r(8) * 16, steel, seed);
      }
    }
  } else if (style !== 3 && height > 5.5) {
    // The stair up to every flat roof.
    for (let i = 0; i < 6; i++) {
      const u = cu + (r(i + 10) - 0.5) * lu * 1.3;
      const v = cv + (r(i + 20) - 0.5) * lv * 1.3;
      if (place(u, v, 1.7, 2.2, 2.7, stone)) break;
    }
  }
  if (style === 3 && r(9) < 0.5) return;
  // Chillers stand in rows; one row for about every 400 m² of roof.
  const big = height > 25 || area > 1500;
  const rows = Math.min(16, Math.ceil(area / (big ? 420 : 220)));
  for (let i = 0; i < rows; i++) {
    const u = x0 + lu * 2 * r(i + 30);
    const v = z0 + lv * 2 * r(i + 60);
    const [w, d, h] = big
      ? [1.3 + r(i + 90) * 1.6, 1.1, 1.7 + r(i + 95) * 0.7]
      : [0.55, 0.42, 0.95];
    const units = 1 + Math.floor(r(i + 120) * (big ? 5 : 4));
    const along = r(i + 150) < 0.5;
    for (let n = 0; n < units; n++)
      place(
        u + (along ? n * (w * 2 + 0.5) : 0),
        v + (along ? 0 : n * (d * 2 + 0.5)),
        w,
        d,
        h,
        plant,
      );
    if (big && r(i + 170) < 0.5)
      place(u, v + d + 2.2, 4 + r(i + 180) * 6, 0.45, 0.8, steel);
  }
  // Water tanks on villas and low blocks.
  if (height < 25 && style < 2)
    for (let i = 0; i < 3; i++)
      if (
        place(
          x0 + lu * 2 * r(i + 200),
          z0 + lv * 2 * r(i + 210),
          0.8,
          0.8,
          1.7,
          [214, 208, 194, TANK],
        )
      )
        break;
}

/**
 * Roofs the size of a district: glazed vaults over the main galleries, round
 * atrium drums and ranks of plant, all kept inside the walls.
 */
function mallRoof(
  mesh: Mesh,
  place: (
    u: number,
    v: number,
    w: number,
    d: number,
    h: number,
    color: number[],
    draw?: (x: number, z: number) => void,
  ) => boolean,
  spot: (n: number) => [number, number],
  r: (n: number) => number,
  area: number,
  top: number,
  seed: number,
  [ca, sa]: [number, number],
  stone: number[],
  steel: number[],
) {
  const scale = Math.min(area / 250000, 1);
  const cream = [226, 218, 202, CONCRETE];
  for (let i = 0; i < 60 * scale + 3; i++) {
    const radius = i % 5 ? 11 + r(i + 300) * 5 : 26;
    place(...spot(i + 310), radius, radius, 6, stone, (x, z) => {
      drum(mesh, x, top, z, radius, 5.5, cream, seed);
      drum(mesh, x, top + 5.5, z, radius * 0.72, 2, steel, seed, true);
    });
    if (i > 4) i += 4;
  }
  for (let i = 0; i < 90 * scale + 4; i++) {
    const long = 28 + r(i + 400) * 46;
    const half = 6 + r(i + 500) * 6;
    const across = r(i + 600) < 0.4;
    place(
      ...spot(i + 700),
      across ? half : long,
      across ? long : half,
      6,
      stone,
      (x, z) =>
        vault(mesh, x, top, z, long, half, across ? [-sa, ca] : [ca, sa], seed),
    );
  }
  for (let i = 0; i < 700 * scale + 12; i++)
    place(
      ...spot(i + 1000),
      2 + r(i + 1800) * 9,
      1.6 + r(i + 2600) * 3.5,
      1.8 + r(i + 3400) * 2.6,
      r(i + 4200) < 0.3 ? stone : steel,
    );
}

/** A round upstand; `glazed` closes it with a shallow glass cone. */
export function drum(
  mesh: Mesh,
  x: number,
  y: number,
  z: number,
  radius: number,
  h: number,
  color: number[],
  seed: number,
  glazed = false,
) {
  const n = 28;
  const cap = [170, 182, 188, glazed ? VAULT : CONCRETE];
  const tip = mesh.vertex(
    x,
    y + h + (glazed ? 2.5 : 0),
    z,
    [0, 0, h, seed],
    cap,
  );
  for (let i = 0; i < n; i++) {
    const [a, b] = [(-i / n) * Math.PI * 2, (-(i + 1) / n) * Math.PI * 2];
    const [ax, az] = [Math.cos(a), Math.sin(a)];
    const [bx, bz] = [Math.cos(b), Math.sin(b)];
    const u = (i / n) * Math.PI * 2 * radius;
    const l = ((Math.PI * 2) / n) * radius;
    const p = mesh.vertex(
      x + ax * radius,
      y,
      z + az * radius,
      [u, 0, h, seed],
      color,
    );
    mesh.vertex(
      x + bx * radius,
      y,
      z + bz * radius,
      [u + l, 0, h, seed],
      color,
    );
    mesh.vertex(
      x + bx * radius,
      y + h,
      z + bz * radius,
      [u + l, h, h, seed],
      color,
    );
    mesh.vertex(
      x + ax * radius,
      y + h,
      z + az * radius,
      [u, h, h, seed],
      color,
    );
    mesh.quad(p, p + 1, p + 2, p + 3);
    mesh.smooth.set(p, [ax * 127, 0, az * 127]);
    mesh.smooth.set(p + 1, [bx * 127, 0, bz * 127]);
    mesh.smooth.set(p + 2, [bx * 127, 0, bz * 127]);
    mesh.smooth.set(p + 3, [ax * 127, 0, az * 127]);
    const q = mesh.vertex(
      x + ax * radius,
      y + h,
      z + az * radius,
      [u, radius, h, seed],
      cap,
    );
    mesh.vertex(
      x + bx * radius,
      y + h,
      z + bz * radius,
      [u + l, radius, h, seed],
      cap,
    );
    mesh.index.push(q, q + 1, tip);
  }
}

/** Barrel vault along `axis`; half length `long`, half width `half`. */
function vault(
  mesh: Mesh,
  x: number,
  y: number,
  z: number,
  long: number,
  half: number,
  axis: number[],
  seed: number,
) {
  const n = 8;
  const color = [206, 210, 210, VAULT];
  const [ax, az] = axis;
  const rise = half * 0.62;
  const ends: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI;
    ends.push([-Math.cos(t) * half, Math.sin(t) * rise]);
  }
  const at = (s: number, [o, h]: number[]) => [
    x + ax * s - az * o,
    y + h,
    z + az * s + ax * o,
  ];
  for (let i = 0; i < n; i++) {
    const v0 = (i / n) * half * 2.4;
    const v1 = ((i + 1) / n) * half * 2.4;
    const put = (s: number, k: number, v: number) => {
      const [px, py, pz] = at(s, ends[k]);
      const p = mesh.vertex(px, py, pz, [s + long, v, 9, seed], color);
      const t = (k / n) * Math.PI;
      const side = -Math.cos(t) * 100;
      mesh.smooth.set(p, [-az * side, Math.sin(t) * 120, ax * side]);
      return p;
    };
    const p = put(long, i, v0);
    put(-long, i, v0);
    put(-long, i + 1, v1);
    put(long, i + 1, v1);
    mesh.index.push(p, p + 2, p + 1, p, p + 3, p + 2);
    for (const s of [long, -long]) {
      const [a, b, c] = [at(s, ends[i]), at(s, ends[i + 1]), at(s, [0, 0])];
      const q = mesh.count;
      for (const e of [a, b, c])
        mesh.vertex(e[0], e[1], e[2], [0, e[1] - y, 9, seed], color);
      if (s > 0) mesh.index.push(q, q + 1, q + 2);
      else mesh.index.push(q, q + 2, q + 1);
    }
  }
}

/** A slim round or square post that narrows towards its top. */
export function mast(
  mesh: Mesh,
  x: number,
  y: number,
  z: number,
  r0: number,
  r1: number,
  h: number,
  color: number[],
  seed: number,
  n = 6,
) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [-(i / n) * Math.PI * 2, -((i + 1) / n) * Math.PI * 2];
    const at = (t: number, r: number, k: number) =>
      mesh.vertex(
        x + Math.cos(t) * r,
        k,
        z + Math.sin(t) * r,
        [i, k - y, h, seed],
        color,
      );
    const p = at(a, r0, y);
    at(b, r0, y);
    at(b, r1, y + h);
    at(a, r1, y + h);
    mesh.quad(p, p + 1, p + 2, p + 3);
  }
}

/** Barjeel: the square tower that caught the wind for old Gulf houses. */
export function windTower(
  mesh: Mesh,
  flat: ArrayLike<number>,
  y: number,
  turn: number,
  wall: number[],
) {
  const n = flat.length / 2;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  for (let k = 0; k < n; k++) {
    // Just inside a corner where the whole tower fits on the roof.
    for (const [i, j] of [
      [2.4, 2.4],
      [-2.4, 2.4],
      [-2.4, -2.4],
      [2.4, -2.4],
    ]) {
      const x = flat[k * 2] + i * c - j * s;
      const z = flat[k * 2 + 1] + j * c + i * s;
      const fits = [-1.8, 1.8].every((a) =>
        [-1.8, 1.8].every((b) =>
          inside(flat, n, x + a * c - b * s, z + b * c + a * s),
        ),
      );
      if (!fits) continue;
      const clay = [wall[0], wall[1], wall[2], PLASTER];
      const dark = [46, 34, 25, PLASTER];
      box(mesh, x, y, z, 1.5, 1.5, 5.4, clay, 0, c, s);
      box(mesh, x, y + 5.4, z, 1.7, 1.7, 0.25, clay, 0, c, s);
      box(mesh, x, y + 1.7, z, 1.62, 1.62, 0.18, clay, 0, c, s);
      for (const u of [-0.85, 0, 0.85]) {
        const [ax, az] = [u * c, u * s];
        box(mesh, x + ax, y + 2.2, z + az, 0.27, 1.53, 2.8, dark, 0, c, s);
        box(mesh, x - az, y + 2.2, z + ax, 1.53, 0.27, 2.8, dark, 0, c, s);
      }
      return;
    }
  }
}

/** Distinctive tops of towers. Returns false where a plain roof is wanted. */
export function crown(
  mesh: Mesh,
  s: Solid,
  flat: number[],
  area: number,
  turn: number,
  y: number,
  trim: number[],
) {
  const { seed, height, x: cx, z: cz } = s;
  const n = flat.length / 2;
  const size = Math.sqrt(area);
  const steel = [198, 202, 204, METAL];
  const [ca, sa] = [Math.cos(turn), Math.sin(turn)];
  let [mx, mz] = [0, 0];
  for (let i = 0; i < n; i++) {
    mx += flat[i * 2] / n;
    mz += flat[i * 2 + 1] / n;
  }
  if (!inside(flat, n, mx, mz)) [mx, mz] = [cx, cz];
  const cone = (d: number, rise: number, tone: number[]) => {
    const p = inset(flat, d);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const l = Math.hypot(p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]);
      const a = mesh.vertex(p[i * 2], y, p[i * 2 + 1], [0, 0, 1, seed], tone);
      mesh.vertex(p[j * 2], y, p[j * 2 + 1], [l, 0, 1, seed], tone);
      mesh.vertex(mx, y + rise, mz, [l / 2, rise, 1, seed], tone);
      mesh.index.push(a, a + 1, a + 2);
    }
  };
  switch (s.crown) {
    case 3: {
      const h = Math.min(Math.max(height * 0.16, 8), 55);
      mast(mesh, mx, y, mz, size * 0.06 + 0.3, 0.12, h, steel, seed, 8);
      return true;
    }
    case 4: {
      // One sloping plane from edge to edge.
      const rise = Math.min(size * 0.45, height * 0.16);
      let [lo, hi] = [Infinity, -Infinity];
      const t = (i: number) => flat[i * 2] * ca + flat[i * 2 + 1] * sa;
      for (let i = 0; i < n; i++) {
        lo = Math.min(lo, t(i));
        hi = Math.max(hi, t(i));
      }
      const lift = (i: number) => y + (rise * (t(i) - lo)) / (hi - lo || 1);
      const p = mesh.count;
      for (let i = 0; i < n; i++)
        mesh.vertex(
          flat[i * 2],
          lift(i) + 1.4,
          flat[i * 2 + 1],
          [flat[i * 2], flat[i * 2 + 1], 1, seed],
          steel,
        );
      for (let i = 1; i < n - 1; i++) {
        const cross =
          (flat[i * 2] - flat[0]) * (flat[i * 2 + 3] - flat[1]) -
          (flat[i * 2 + 1] - flat[1]) * (flat[i * 2 + 2] - flat[0]);
        if (cross < 0) mesh.index.push(p, p + i, p + i + 1);
        else mesh.index.push(p, p + i + 1, p + i);
      }
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const l = Math.hypot(
          flat[j * 2] - flat[i * 2],
          flat[j * 2 + 1] - flat[i * 2 + 1],
        );
        const q = mesh.vertex(
          flat[i * 2],
          y + 1.3,
          flat[i * 2 + 1],
          [0, 0, rise, seed],
          trim,
        );
        mesh.vertex(
          flat[j * 2],
          y + 1.3,
          flat[j * 2 + 1],
          [l, 0, rise, seed],
          trim,
        );
        mesh.vertex(
          flat[j * 2],
          lift(j) + 1.4,
          flat[j * 2 + 1],
          [l, rise, rise, seed],
          trim,
        );
        mesh.vertex(
          flat[i * 2],
          lift(i) + 1.4,
          flat[i * 2 + 1],
          [0, rise, rise, seed],
          trim,
        );
        mesh.quad(q, q + 1, q + 2, q + 3);
      }
      return true;
    }
    case 5: {
      const r = size * 0.32;
      drum(mesh, mx, y, mz, r, r * 0.35, trim, seed);
      const rows = 7;
      const sides = 24;
      const at = (i: number, k: number) => {
        const [a, b] = [(-i / sides) * Math.PI * 2, (k / rows) * (Math.PI / 2)];
        const out = Math.cos(b);
        const p = mesh.vertex(
          mx + Math.cos(a) * out * r * 0.96,
          y + r * 0.35 + Math.sin(b) * r,
          mz + Math.sin(a) * out * r * 0.96,
          [(i / sides) * 6 * r, b * r, 1, seed],
          [...s.trim, METAL],
        );
        mesh.smooth.set(p, [
          Math.cos(a) * out * 127,
          Math.sin(b) * 127,
          Math.sin(a) * out * 127,
        ]);
        return p;
      };
      for (let k = 0; k < rows; k++)
        for (let i = 0; i < sides; i++) {
          const p = at(i, k);
          at(i + 1, k);
          at(i + 1, k + 1);
          at(i, k + 1);
          mesh.quad(p, p + 1, p + 2, p + 3);
        }
      return true;
    }
    case 6: {
      // Two blades that rise along opposite sides and curve to a point.
      const rise = Math.min(Math.max(height * 0.14, 6), 34);
      for (const side of [-1, 1]) {
        const steps = 10;
        for (let i = 0; i < steps; i++) {
          const t = (i + 0.5) / steps;
          const u = (t - 0.5) * size * 0.8;
          const v = side * size * 0.36;
          box(
            mesh,
            mx + u * ca - v * sa,
            y,
            mz + v * ca + u * sa,
            size * 0.041,
            0.35,
            1.5 + rise * (side > 0 ? t : 1 - t) ** 1.7,
            steel,
            seed,
            ca,
            sa,
          );
        }
      }
      return false;
    }
    case 7: {
      // Open frame: posts at the corners under a ring beam.
      const h = Math.min(Math.max(height * 0.06, 5), 14);
      const p = inset(flat, 0.7);
      const tone = [...s.trim, CONCRETE];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const [ax, az, bx, bz] = [
          p[i * 2],
          p[i * 2 + 1],
          p[j * 2],
          p[j * 2 + 1],
        ];
        const l = Math.hypot(bx - ax, bz - az);
        const [c, d] = [(bx - ax) / (l || 1), (bz - az) / (l || 1)];
        for (let u = 0; u < l - 1; u += Math.max(l / Math.ceil(l / 9), 2))
          box(mesh, ax + c * u, y, az + d * u, 0.45, 0.45, h, tone, seed, c, d);
        box(
          mesh,
          (ax + bx) / 2,
          y + h,
          (az + bz) / 2,
          l / 2 + 0.5,
          0.6,
          1.1,
          tone,
          seed,
          c,
          d,
        );
      }
      return false;
    }
    case 8:
      cone(0.6, Math.min(size * 0.75, height * 0.2), [...s.trim, METAL]);
      return true;
    case 9: {
      drum(mesh, mx, y, mz, size * 0.2, 4, trim, seed);
      drum(mesh, mx, y + 4, mz, size * 0.56, 1.6, steel, seed);
      return true;
    }
  }
  return false;
}
