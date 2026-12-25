// Horizon Tower in the plan of Dubai Marina: its axis, and places round it.
import type { Point } from "./kit";

/** Axis of the tower in the plan. */
export const AXIS: Point = [-250.6, 680];
const rad = Math.PI / 180;
/** A place by compass bearing and metres from the axis. */
export const polar = (bearing: number, r: number): Point => [
  AXIS[0] + Math.sin(bearing * rad) * r,
  AXIS[1] - Math.cos(bearing * rad) * r,
];
/** Points on a circle round the axis, left to right as seen from outside. */
export const arc = (from: number, to: number, r: number, n = 14): Point[] =>
  Array.from({ length: n + 1 }, (_, i) =>
    polar(from + ((to - from) * i) / n, r),
  );
