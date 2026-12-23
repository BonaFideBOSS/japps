// Turns metro.json into groups that the world raises one by one, the nearest
// first. Everything stands at its measured height above the sea.

import * as THREE from "three";
import { terminalOne, terminalThree } from "./airport";
import { footbridge } from "./bridge";
import { classic } from "./classic";
import { type MetroMap, pieces, type Stretch } from "./data";
import { pod } from "./entrance";
import { expoCity } from "./expo-city";
import { gate } from "./gates";
import { interchange } from "./interchange";
import { gateOf, look } from "./looks";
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
  /** Leaves memory again once the viewer is far away. */
  passing = false,
) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  // World heights are measured, not taken from the terrain below.
  group.userData.placed = true;
  if (within) group.userData.within = within;
  const raise = () => {
    group.userData.raise = undefined;
    const model = build();
    group.position.y = model.position.y;
    group.rotation.copy(model.rotation);
    group.add(...model.children);
    if (!passing) return;
    // Made again when somebody comes back.
    group.userData.drop = () => {
      group.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      group.clear();
      group.userData.drop = undefined;
      group.userData.raise = raise;
    };
  };
  group.userData.raise = raise;
  return group;
}

const middle = ({ points }: Stretch) => points[points.length >> 1];

export function buildMetro(map: MetroMap): THREE.Group[] {
  const groups: THREE.Group[] = [];
  const spans: { x: number; z: number; piers: number[][] }[] = [];
  for (const { p, twin } of map.lines) {
    for (const piece of pieces(p, 500)) {
      const [x, z] = middle(piece);
      const span = { x, z, piers: [] as number[][] };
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
    for (const piece of pieces(p, 260)) {
      const [x, z] = middle(piece);
      groups.push(
        waiting(
          x,
          z,
          () => {
            const model = (twin === 2 ? palmWalk : fittings)(piece, twin, x, z);
            for (const q of map.piers)
              if (Math.hypot(q[0] - x, q[1] - z) < 150) shield(model, q, x, z);
            return model.fineOnly(560);
          },
          NEAR.fittings,
          true,
        ),
      );
    }
  }
  for (const q of map.piers) {
    let best = spans[0];
    for (const s of spans)
      if (
        Math.hypot(s.x - q[0], s.z - q[1]) <
        Math.hypot(best.x - q[0], best.z - q[1])
      )
        best = s;
    best.piers.push(q);
  }
  for (const q of map.portals)
    groups.push(waiting(q[0], q[1], () => portal(q)));
  for (const site of map.stations) {
    const [x, z, y] = site.at;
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
      const [first] = site.tubes;
      groups.push(
        waiting(
          first[0],
          first[1],
          () =>
            (style ? ribbedBridge : footbridge)(
              site.tubes ?? [],
              site.posts ?? [],
              site.floor ?? y - 5,
            ),
          NEAR.street,
        ),
      );
    }
  }
  for (const q of map.pods)
    groups.push(
      waiting(
        q[2],
        q[3],
        () => {
          const kind = gateOf(q, map.stations);
          return kind
            ? gate(kind, q)
            : q[0] === "tram"
              ? tramPod(q, map.pods)
              : pod(q);
        },
        NEAR.street,
      ),
    );
  return groups;
}
