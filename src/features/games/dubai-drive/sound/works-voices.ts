// What sounds because of living/: building sites, and the waterfall at the canal bridge.
import { hash } from "../hash";
import { FALLS } from "../living/falls-data";
import { burning, rests } from "../living/moves";
import type { Ear } from "./hearing";
import { type Add, natures } from "./natures";
import { clamp } from "./strip";

/** One building site as it is heard. */
export interface Works {
  x: number;
  z: number;
  /** Height of the floor that is being built. */
  high: number;
  /** Whether a motor of one of its cranes runs at a moment. */
  crane?: (
    time: number,
  ) => { x: number; y: number; z: number; loud: number } | null;
  /** Places of welders and whether they work at a moment. */
  arcs: readonly (readonly [x: number, z: number, y: number])[];
}

/** Building sites: hammers and grinders by day, cranes and arcs as one sees them. */
export function siteVoices(ear: Ear, sites: readonly Works[], add: Add) {
  const { x, z, time } = ear;
  const works = !rests(ear.night > 0.9, ear.rain, ear.dust);
  sites.forEach((site, i) => {
    const [dx, dz] = [site.x - x, site.z - z];
    if (Math.abs(dx) > 470 || Math.abs(dz) > 470) return;
    const own = hash(site.x, site.z);
    const turn = own * 6.283;
    const at = (r: number, a: number): [number, number] => [
      site.x + Math.cos(turn + a) * r,
      site.z + Math.sin(turn + a) * r,
    ];
    // Nets hang from the upper floors.
    const [nx, nz] = at(16, 2);
    if (site.high > 12) add("net", nx, site.high * 0.8, nz, 0, 0.9 + 0.2 * own);
    const [gx, gz] = at(24, 4);
    add("generator", gx, 1, gz, ear.night ? 0 : -4, 0.94 + 0.12 * own);
    if (!works) return;
    // Trades take turns, so that a site is never the same for long.
    const shift = Math.floor(time / 45 + own * 9);
    const now = (k: number) => hash(shift + k * 3.7, i + 0.5);
    const floor = site.high * (0.35 + 0.6 * now(1));
    const [hx, hz] = at(12, now(2) * 6);
    if (now(3) < 0.72) add("hammer", hx, floor, hz, 0, 0.9 + 0.2 * now(4));
    const [cx, cz] = at(14, now(5) * 6);
    if (now(6) < 0.34)
      add(
        "grinder",
        cx,
        site.high * (0.2 + 0.7 * now(7)),
        cz,
        0,
        0.94 + 0.14 * own,
      );
    const [bx, bz] = at(34, now(8) * 6);
    if (now(9) < 0.3) add("beeper", bx, 1, bz, 0, 0.93 + 0.16 * own);
    const crane = site.crane?.(time);
    if (crane)
      add("crane", crane.x, crane.y, crane.z, crane.loud, 0.9 + 0.2 * own);
    for (const [ax, az, ay] of site.arcs)
      if (
        Math.abs(ax - x) < 90 &&
        Math.abs(az - z) < 90 &&
        burning(ax, az, time)
      )
        add("arc", ax, ay, az, 0, 0.95 + 0.1 * own);
  });
}

/** The waterfall, from the nearest point of each of its two curtains. */
export function fallVoices({ x, y, z }: Ear, add: Add) {
  for (const [x0, z0, x1, z1] of FALLS) {
    // Whoever walks along it hears it beside him all the way.
    const [u, v] = [x1 - x0, z1 - z0];
    const t = clamp(((x - x0) * u + (z - z0) * v) / (u * u + v * v), 0, 1);
    const at = Math.hypot(x0 + u * t - x, y - 1, z0 + v * t - z);
    if (at > natures.cascade.far) continue;
    add("cascade", x0 + u / 2, 1, z0 + v / 2, 0, 0.74, at);
    add("torrent", x0 + u / 2, 0, z0 + v / 2, 0, 0.86, at);
  }
}
