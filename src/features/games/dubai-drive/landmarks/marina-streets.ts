// Everything on the roads of Dubai Marina that is modelled by hand, with its place in the world.
import { canalBridges } from "./marina-bridges";
import { FOUR_WAY, fourWayBridge } from "./marina-street-footbridge";
import { streetScenes } from "./marina-street-scenes";
import { streetBoards, streetFences } from "./marina-street-signs";
import { SLAB_AT, slabTrack } from "./marina-street-slab";
import { tramTrack } from "./marina-street-tram";
import { tramCrossings } from "./tram-crossing";

export const marinaRoads = [
  ...canalBridges,
  { name: "Four-way footbridge", at: FOUR_WAY, build: fourWayBridge },
  ...tramTrack,
  { name: "Tram beside Al Marsa Street", at: SLAB_AT, build: slabTrack },
  ...streetFences,
  ...streetScenes,
  ...tramCrossings,
  ...streetBoards,
];
