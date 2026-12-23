// Dubai Design District: the faceted blocks and the plazas between them.
import { groundOfDistrict } from "./d3-ground";
import { officeBlocks } from "./d3-offices";
import { shopFronts } from "./d3-shops";

export function designDistrict() {
  const group = officeBlocks();
  group.add(...groundOfDistrict().children, ...shopFronts().children);
  return group;
}
