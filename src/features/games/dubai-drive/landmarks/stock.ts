// Materials that the page and its workers both have. A model that is built in a
// worker only names them.
import { openingSkin } from "../openings";
import { coat } from "./coat";
import { walkSkin } from "./marina-walk-skin";

export const commonSkins = () => ({
  coat: coat(),
  walk: walkSkin(),
  opening: openingSkin(),
});
