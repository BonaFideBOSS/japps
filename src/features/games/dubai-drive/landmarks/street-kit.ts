// The street kit, part one: furniture, fences, lamps, kiosks and terraces. This
// file only says where each part lies; how to call it stands in
// scripts/dubai-map/KIT.md.
export { halo, net, pane, pool, Street, shade, wash } from "./street-core";
export {
  barrier,
  cone,
  type FenceLook,
  fence,
  hoarding,
} from "./street-fences";
export { type LampKind, type LampLook, lampPost } from "./street-lamps";
export {
  bulbs,
  lantern,
  litEdge,
  trunkLight,
  uplight,
  type WallLampLook,
  wallLamp,
} from "./street-lights";
export {
  desk,
  flapAt,
  heater,
  type ParasolLook,
  parasol,
} from "./street-parasols";
export {
  type ChairLook,
  chair,
  picnicTable,
  type SofaLook,
  sofa,
  sunbed,
  type TableLook,
  table,
} from "./street-seats";
export {
  band,
  block,
  curve,
  dice,
  faces,
  frontOf,
  lathe,
  near,
  paced,
  post,
  rod,
} from "./street-shapes";
export {
  type Case,
  cart,
  edgeOf,
  type KioskLook,
  kiosk,
  niche,
  stall,
} from "./street-stalls";
export {
  type Seat,
  type TerraceLook,
  type TerraceSet,
  terrace,
  within,
} from "./street-terrace";
export {
  type BenchLook,
  type BollardLook,
  bench,
  bikeRack,
  bin,
  bollard,
  cabinet,
  cameraPost,
  hydrant,
  ringBench,
  scooterDock,
  vent,
} from "./street-things";
