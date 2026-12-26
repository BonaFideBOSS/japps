// What lies before the ramp of each cluster of Jumeirah Lakes Towers. Clusters J and K
// follow photographs, the others have the same arrangement on the ground they have.
import type { GatePlan } from "./jlt-gate";
import { type GateText, gatesToN } from "./jlt-gate-data";
import { gatesFromO } from "./jlt-gate-data-o-y";
import type { CoverKind, HedgeKind, TreeKind } from "./jlt-gate-garden";
import type { Spot } from "./jlt-gate-ground";
import { J, K } from "./jlt-gate-measured";

const numbers = (text: string) => text.split(",").map(Number);
/** "b,a b,a ..." as places. */
const places = (text = "") =>
  text
    .split(" ")
    .filter(Boolean)
    .map((p) => numbers(p) as Spot);
const rings = (list: string[] = []) => list.map((text) => places(text));
/** The kind before the colon and what follows it. */
const named = (text: string) => text.split(": ") as [string, string];

function read(letter: string, t: GateText): GatePlan {
  return {
    letter,
    at: t.at,
    azimuth: t.azimuth,
    rise: t.rise,
    totem: places(t.totem)[0],
    slabs: rings(t.slabs),
    setts: rings(t.setts),
    asphalt: rings(t.asphalt),
    kerbs: rings(t.kerbs),
    sand: rings(t.sand),
    soil: rings(t.soil),
    pebbles: rings(t.pebbles),
    squares: places(t.squares),
    boxes: places(t.boxes),
    bollards: places(t.bollards),
    zebras: t.zebras.map((text) => {
      const [from, to, wide] = text.split(" ");
      return [numbers(from) as Spot, numbers(to) as Spot, Number(wide)];
    }),
    covers: t.covers.map((text) => {
      const [kind, ring] = named(text);
      return [kind as CoverKind, places(ring)];
    }),
    hedges: t.hedges.map((text) => {
      const [kind, line] = named(text);
      const words = line.split(" ");
      // A last word without a comma: its width, and after a stroke its height.
      const own = words.at(-1)?.includes(",") ? "" : words.pop();
      const [wide, high] = own ? own.split("/").map(Number) : [];
      const look = { ...(wide && { wide }), ...(high && { high }) };
      return [kind as HedgeKind, places(words.join(" ")), look];
    }),
    grass: rings(t.grass),
    trees: t.trees.flatMap((text) => {
      const [kind, list] = named(text);
      return list.split(" ").map((p): GatePlan["trees"][number] => {
        const [b, a, size] = numbers(p);
        return [kind as TreeKind, b, a, size];
      });
    }),
  };
}

export const gatePlans: GatePlan[] = Object.entries({
  J,
  K,
  ...gatesToN,
  ...gatesFromO,
}).map(([letter, text]) => read(letter, text));
