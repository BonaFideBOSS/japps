// Whether things move and whether anybody works: two switches for all shaders of this
// folder, set once in every frame from the hour, the weather and the wishes of the
// player.
import { shared } from "../shaders";
import { blowing } from "../weather";
import { rests } from "./moves";

/** 1 while the building sites rest. */
export const rest = { value: 0 };
/** 0 where the player wants no motion, or the device is spared it; else 1. */
export const runs = { value: 1 };

export function decide() {
  const { uNight, uRain, uMotion, uWind } = shared;
  rest.value = rests(uNight.value > 0.9, uRain.value.w, blowing.value) ? 1 : 0;
  runs.value = uMotion.value < 0.5 || uWind.value.w < 0.5 ? 0 : 1;
}
