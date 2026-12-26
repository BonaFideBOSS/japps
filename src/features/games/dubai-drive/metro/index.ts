// Turns metro.json into groups that the world raises one by one, the nearest
// first. Everything stands at its measured height above the sea.

import * as THREE from "three";
import { adopt } from "../landmarks/kit";
import { terminalOne, terminalThree } from "./airport";
import { footbridge } from "./bridge";
import { classic } from "./classic";
import type { MetroMap, Stretch } from "./data";
import { pod } from "./entrance";
import { expoCity } from "./expo-city";
import { gate } from "./gates";
import { interchange } from "./interchange";
import { gateOf, look } from "./looks";
import {
  courseOf,
  floorOf,
  piersOf,
  podOf,
  siteOf,
  snugAt,
  stretches,
  tubesOf,
} from "./mend";
import { palmBeam, palmPier, palmStop, palmWalk } from "./palm-stops";
import { ribbedBridge } from "./ribbed-bridge";
import { route2020 } from "./route2020";
import { station } from "./station";
import { tramPod } from "./tram-stop";
import { fittings, pier, portal, shield, trough } from "./viaduct";

/** Metres within which each kind of thing is worth making. */
const NEAR = { fittings: 1000, street: 4000, stations: 12000 };

function waiting(
  x: number,
  z: number,
  build: () => THREE.Group,
  within?: number,
) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  // World heights are measured, not taken from the terrain below.
  group.userData.placed = true;
  if (within) group.userData.within = within;
  group.userData.raise = () => {
    const model = build();
    group.position.y = model.position.y;
    group.rotation.copy(model.rotation);
    adopt(group, model);
  };
  return group;
}

const middle = ({ points }: Stretch) => points[points.length >> 1];

export function buildMetro(map: MetroMap): THREE.Group[] {
  const groups: THREE.Group[] = [];
  const spans: { x: number; z: number; line: string; piers: number[][] }[] = [];
  /** The line whose colour a pier bears. */
  const bears = new Map<number[], string>();
  const courses = map.lines.map(({ p }, k) => courseOf(k, p));
  const piers = piersOf(map, courses);
  const pods = map.pods.map(podOf);
  for (const [k, { p, twin, line }] of map.lines.entries()) {
    for (const piece of stretches(courses[k], p, 500)) {
      const [x, z] = middle(piece);
      const span = { x, z, line, piers: [] as number[][] };
      spans.push(span);
      groups.push(
        waiting(x, z, () => {
          const palm = twin === 2;
          const model = palm
            ? palmBeam(piece, twin, x, z)
            : trough(piece, twin, x, z, map.portals);
          for (const q of span.piers) (palm ? palmPier : pier)(model, q, x, z);
          return model.build();
        }),
      );
    }
    for (const piece of stretches(courses[k], p, 260)) {
      const [x, z] = middle(piece);
      groups.push(
        waiting(
          x,
          z,
          () => {
            const model = (twin === 2 ? palmWalk : fittings)(piece, twin, x, z);
            for (const q of piers)
              if (Math.hypot(q[0] - x, q[1] - z) < 150)
                shield(model, bears.get(q) ?? "red", q, x, z);
            return model.fineOnly(560);
          },
          NEAR.fittings,
        ),
      );
    }
  }
  for (const q of piers) {
    let [best, least] = [spans[0], Infinity];
    let [main, near] = [spans[0], Infinity];
    for (const s of spans) {
      const far = (s.x - q[0]) ** 2 + (s.z - q[1]) ** 2;
      if (far < least) [best, least] = [s, far];
      // Sidings bear the colour of the line they belong to.
      if (s.line !== "side" && far < near) [main, near] = [s, far];
    }
    best.piers.push(q);
    bears.set(q, main.line);
  }
  for (const q of map.portals)
    groups.push(waiting(q[0], q[1], () => portal(q)));
  for (const site of map.stations.map(siteOf)) {
    const [x, z] = site.at;
    if (site.kind === "under") continue;
    const style = look(site);
    // The stations of the airport bring their own bridges.
    const airport =
      site.line === "red" &&
      { 13: terminalThree, 14: terminalOne }[site.code as 13 | 14];
    groups.push(
      waiting(
        x,
        z,
        () =>
          airport
            ? airport(site)
            : site.kind === "expo"
              ? expoCity(site)
              : site.kind === "inter"
                ? interchange(site)
                : site.kind === "mono"
                  ? palmStop(site)
                  : site.kind === "long"
                    ? route2020(site)
                    : style
                      ? classic(site, style.type, style)
                      : station(site),
        NEAR.stations,
      ),
    );
    if (site.tubes?.length && !airport) {
      const tubes = tubesOf(site, map.pods);
      const [first] = tubes;
      groups.push(
        waiting(
          first[0],
          first[1],
          () =>
            style
              ? ribbedBridge(
                  tubes,
                  site.posts ?? [],
                  floorOf(site),
                  style.link === "pale",
                )
              : footbridge(tubes, site.posts ?? [], floorOf(site)),
          NEAR.street,
        ),
      );
    }
  }
  for (const [k, q] of pods.entries())
    groups.push(
      waiting(
        q[2],
        q[3],
        () => {
          const kind = gateOf(q, map.stations);
          return kind
            ? gate(kind, q)
            : q[0] === "tram"
              ? tramPod(q, pods, snugAt(map.pods[k][2], map.pods[k][3]))
              : pod(q);
        },
        NEAR.street,
      ),
    );
  return groups;
}
