// The building sites as one hears them: where they are, which crane works at the
// moment and where welders sit. Numbers from sites-data.ts and the clock of moves.ts,
// so that a motor is heard while its jib is seen to turn.
import type { Works } from "../sound/hearing";
import { type Crane, craneAt, seedOf } from "./moves";
import { SITES, WELDS } from "./sites-data";

/** Cranes closer together than this, in metres, belong to one site. */
const WIDE = 95;

export function heard(): Works[] {
  const sites: (Works & {
    cranes: { at: [number, number]; high: number; crane: Crane }[];
  })[] = [];
  for (const [kind, x, z, foot, high, jib, heading, roof, yard] of SITES) {
    if (kind === "hoist") continue;
    const crane = {
      at: [x, z] as [number, number],
      high,
      crane: {
        high: high - foot,
        jib,
        yard: (heading * Math.PI) / 180,
        roof: roof - foot,
        ground: yard - foot,
        luffs: kind === "luffer",
        seed: seedOf([x, z]),
      },
    };
    const near = sites.find((s) => Math.hypot(s.x - x, s.z - z) < WIDE);
    if (near) {
      near.cranes.push(crane);
      near.high = Math.max(near.high, roof);
    } else sites.push({ x, z, high: roof, cranes: [crane], arcs: [] });
  }
  return sites.map(({ cranes, ...site }) => ({
    ...site,
    arcs: WELDS.filter(([x, z]) => Math.hypot(x - site.x, z - site.z) < WIDE),
    crane: (time) => {
      for (const { at, high, crane } of cranes) {
        const { hoisting, slewing } = craneAt(crane, time);
        if (hoisting || slewing)
          return { x: at[0], y: high + 1, z: at[1], loud: hoisting ? 0 : -3 };
      }
      return null;
    },
  }));
}
