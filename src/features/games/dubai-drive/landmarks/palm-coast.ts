// Everything built by hand on the trunk of Palm Jumeirah, for the registration in
// coast.ts.
import { palmGate } from "./palm-coast-gate";
import { palmHotels } from "./palm-coast-hotels";
import { palmFlats } from "./palm-coast-shoreline";
import { shorelineStreet } from "./palm-coast-street";

export const palmTrunk = [
  ...palmGate,
  ...palmHotels,
  ...palmFlats,
  ...shorelineStreet,
];
