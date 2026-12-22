// Long, low models follow the ground instead of standing level on it.
import type * as THREE from "three";
import { Mesh } from "three";

/** x, z and height of the ground above the model's own place, in metres. */
type Rise = readonly (readonly [number, number, number])[];

// biome-ignore format: a table of heights
export const GOLD_RISE: Rise = [[2404,-8079,0.5],[2392,-8067,0.37],[2379,-8056,0.25],[2368,-8044,0.12],[2355,-8033,0],[2344,-8021,-0.1],[2331,-8010,-0.23],[2319,-7998,-0.35],[2311,-7990,-0.44]];
// biome-ignore format: a table of heights
export const GRAND_RISE: Rise = [[1944,-7460,0.32],[1955,-7462,0.3],[1966,-7465,0.17],[1978,-7464,0.24],[1989,-7464,0.29],[2000,-7469,0.29],[2011,-7468,0.31],[2023,-7469,0.26],[2034,-7473,0.09],[2045,-7476,-0.05],[2056,-7478,-0.11],[2067,-7480,-0.18],[2078,-7483,-0.13],[2089,-7485,0.01],[2100,-7488,0.09],[2111,-7492,0.03],[2122,-7494,0.22]];
// biome-ignore format: a table of heights
export const SPICE_RISE: Rise = [[2251,-7833,-0.32],[2264,-7837,-0.23],[2276,-7842,-0.13],[2289,-7846,-0.04],[2301,-7852,0.05],[2313,-7856,0.12],[2326,-7861,0.19],[2334,-7864,0.24],[2293,-7860,0.04],[2297,-7848,0.02],[2302,-7835,-0.01],[2306,-7823,-0.05],[2308,-7815,-0.08],[2247,-7847,-0.29],[2259,-7851,-0.2],[2272,-7855,-0.11],[2284,-7859,-0.02],[2297,-7863,0.07],[2309,-7867,0.15],[2321,-7871,0.21],[2330,-7873,0.26],[2268,-7793,-0.38],[2262,-7805,-0.36],[2256,-7817,-0.35],[2250,-7828,-0.34],[2249,-7841,-0.3],[2247,-7845,-0.3]];
// biome-ignore format: a table of heights
export const SEEF_RISE: Rise = [[2822,-7475,0.5],[2840,-7477,0.42],[2858,-7479,0.34],[2876,-7480,0.26],[2894,-7480,0.19],[2912,-7477,0.11],[2928,-7471,0.05],[2947,-7470,-0.03],[2962,-7463,-0.06],[2981,-7461,-0.13],[2999,-7456,-0.25],[3015,-7447,-0.2],[3029,-7435,-0.19],[3046,-7430,-0.23],[3063,-7423,-0.25],[3080,-7415,-0.27],[3097,-7409,-0.33]];
// biome-ignore format: a table of heights
export const SHORE_RISE: Rise = [[3483,-7097,0.43],[3501,-7072,0.55],[3516,-7043,0.52],[3523,-7030,0.52],[3532,-7016,0.4],[3553,-6978,0.41],[3565,-6964,0.23],[3576,-6938,0.45],[3580,-6929,0.53],[3587,-6918,0.57],[3608,-6897,0.39],[3635,-6859,0.01],[3646,-6846,-0.12],[3672,-6823,-0.18],[3685,-6806,-0.08],[3696,-6787,0.09],[3707,-6774,0.12],[3726,-6757,0.08],[3735,-6746,0.08],[3755,-6714,0.11]];
// biome-ignore format: a table of heights
export const NAIF_RISE: Rise = [[3065,-8251,0.04],[3105,-8203,-0.26],[3123,-8220,-0.19],[3132,-8218,-0.22],[3137,-8226,-0.16],[3094,-8288,0.19],[3086,-8286,0.18],[3067,-8272,0.13],[3059,-8273,0.13],[3053,-8267,0.1],[3095,-8244,0]];

/** Lifts every point of a model by the height of the ground below it. */
export function settle(
  group: THREE.Group,
  [x0, z0]: readonly [number, number],
  rise: Rise,
) {
  const near = rise.map(([x, z, y]) => [x - x0, z - z0, y]);
  const lift = (x: number, z: number) => {
    let [sum, all] = [0, 0];
    for (const [a, b, y] of near) {
      const w = 1 / ((x - a) ** 2 + (z - b) ** 2 + 4) ** 2;
      sum += w * y;
      all += w;
    }
    return sum / all;
  };
  group.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const p = o.geometry.getAttribute("position");
    for (let i = 0; i < p.count; i++)
      p.setY(i, p.getY(i) + lift(p.getX(i), p.getZ(i)));
    o.geometry.computeBoundingSphere();
    o.geometry.computeBoundingBox();
  });
  return group;
}
