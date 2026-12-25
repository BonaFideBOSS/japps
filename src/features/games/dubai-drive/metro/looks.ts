// Which kind of body and which entrances each older station has. Seen in
// pictures unless a line says "guess".

import type { ClassicType, Options, Side } from "./classic";
import type { MetroStation, Pod } from "./data";
import type { Gate } from "./gates";

export interface Look extends Options {
  type: ClassicType;
  /** Main entrances on either side of the line, seen along its heading. */
  gates?: Partial<Record<Side, Gate | Gate[]>>;
  /** The golden entrance across the road on the left, if it is another. */
  beyond?: Gate;
  /** Footbridges with a closed roof of pale sheets above their glass. */
  link?: "pale";
}

/** By line and code. */
const LOOKS: Record<string, Look> = {
  red11: { type: "triple", shift: -2, gates: { right: "patternBox" } },
  // Two of a kind face each other across Airport Road, off the end of the hall.
  red12: { type: "raised", gates: { left: ["halfShell", "halfShell"] } },
  // Sides are a guess.
  red15: {
    type: "raised",
    shades: "right",
    gates: { left: "archPod", right: "patternBox" },
  },
  // The box is a guess.
  red20: { type: "raised", gates: { left: "patternBox", right: "halfShell" } },
  red21: { type: "street", annex: 1 },
  red22: { type: "street", gates: { right: "halfShell" } },
  // The pod is a guess.
  red23: { type: "raised", gates: { left: "archPod", right: "halfShell" } },
  red24: {
    type: "raised",
    shades: "right",
    gates: { left: "patternBox", right: "halfShell" },
  },
  red25: { type: "raised", gates: { left: "archPod", right: "halfShell" } },
  // The shell is a guess: each one seen across the highway is of this kind.
  red26: { type: "street", bars: "left", gates: { right: "halfShell" } },
  // The shell is a guess as well.
  red29: { type: "street", gates: { right: "halfShell" } },
  red31: { type: "street", gates: { right: "halfShell" } },
  // Towards the mall there are only a lift tower and an open stair.
  red32: { type: "raised", gates: { right: "archPod" }, link: "pale" },
  red33: { type: "street", gates: { right: "halfShell" } },
  // Two shells face each other across the street on the land side.
  red34: {
    type: "raised",
    gates: { left: ["halfShell", "halfShell"], right: "slatBox" },
  },
  // The pod is a guess.
  red35: {
    type: "triple",
    shift: -7,
    gates: { left: "archPod", right: "halfShell" },
  },
  // Pods are a guess.
  red36: { type: "raised", gates: { left: "archPod", right: "archPod" } },
  // An arch on the marina side, a golden building before the lakes.
  red37: {
    type: "raised",
    shades: "right",
    board: { text: "DMCC", end: 1, side: "right" },
    gates: { left: ["halfShell", "halfShell"], right: "archPod" },
    beyond: "dmccShell",
  },
  red38: { type: "street", gates: { right: "halfShell" } },
  red39: { type: "street", bars: "left", gates: { right: "halfShell" } },
  red40: { type: "street", bars: "left", gates: { right: "halfShell" } },
  red41: { type: "street", bars: "left", gates: { right: "halfShell" } },
  // Body a guess; the shell on the ground was seen.
  red42: { type: "street", bars: "left", gates: { right: "halfShell" } },
  // Body likely, pods a guess.
  green11: { type: "triple", shift: 6.5, gates: { right: "archPod" } },
  // Sides are a guess.
  green12: { type: "raised", gates: { left: "patternBox", right: "archPod" } },
  green13: { type: "raised", gates: { left: "archPod", right: "archPod" } },
  green14: { type: "raised", gates: { left: "archPod", right: "archPod" } },
  // The pod is a guess.
  green15: { type: "raised", gates: { left: "halfShell", right: "archPod" } },
  green16: {
    type: "raised",
    gates: { left: "patternBox", right: "halfShell" },
  },
  // The map has both on one side; the shell is a guess.
  green17: { type: "raised", gates: { right: ["slatBox", "halfShell"] } },
  green18: { type: "raised", gates: { left: "slatBox", right: "slatBox" } },
  // The left side was not seen.
  green27: { type: "raised", gates: { left: "slatBox", right: "slatBox" } },
  green28: { type: "raised", gates: { left: "slatBox", right: "slatBox" } },
  // Sides follow the sun in the pictures.
  green29: { type: "raised", gates: { left: "halfShell", right: "archPod" } },
  green30: { type: "raised", gates: { left: "halfShell", right: "slatBox" } },
};

/** The look of a station, or nothing for those built by other models. */
export const look = (site: MetroStation): Look | undefined =>
  LOOKS[site.line + site.code];

/** Square metres up to which a plot only holds lifts and stairs. */
const SMALL = 110;

/**
 * The entrance on a plot of the map, or nothing if it is no tower at the end
 * of a footbridge of one of these stations.
 */
export function gateOf(q: Pod, stations: MetroStation[]): Gate | undefined {
  const [kind, name, x, z, , , l, w] = q;
  if (kind === "lift") return "liftTower";
  if (kind === "stair") return "openStair";
  if (kind !== "egg" && kind !== "box") return;
  const site = stations.find((s) => s.name === name && look(s));
  if (!site) return;
  const [cx, cz, , , turn] = site.at;
  const right = (x - cx) * Math.sin(turn) + (z - cz) * Math.cos(turn);
  if (l * w < SMALL) return "patternBox";
  // The map tells golden entrances ("egg") from plain ones ("box").
  const side = look(site)?.gates?.[right > 0 ? "right" : "left"] ?? [];
  const golden = (g: Gate) => g === "archPod" || g === "halfShell";
  const { beyond } = look(site) ?? {};
  if (beyond && kind === "egg" && right < -40) return beyond;
  return (
    [side].flat().find((g) => golden(g) === (kind === "egg")) ??
    (kind === "box" ? "patternBox" : "archPod")
  );
}
