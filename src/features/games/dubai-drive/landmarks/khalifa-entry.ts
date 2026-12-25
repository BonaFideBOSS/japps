// The entry side of the Burj Khalifa: motor court, its oval garden and the gate
// house. Everything stands on the ground of the map, which lies about eight
// metres lower here than in reality.
import { COURT_AT, court } from "./khalifa-entry-court";
import { OVAL_AT, oval } from "./khalifa-entry-garden";
import { GATE_AT, gate } from "./khalifa-entry-gate";
import type { Point } from "./kit";
import { placedRich } from "./lake-kit";

const ovalGarden = () => placedRich(OVAL_AT, 300, oval);
const motorCourt = () => placedRich(COURT_AT, 260, court);
const gateHouse = () => placedRich(GATE_AT, 240, gate);

export const entrySide: [string, typeof ovalGarden, Point][] = [
  ["Oval garden at the Burj Khalifa", ovalGarden, OVAL_AT],
  ["Motor court at the Burj Khalifa", motorCourt, COURT_AT],
  ["Gate house at the Burj Khalifa", gateHouse, GATE_AT],
];
