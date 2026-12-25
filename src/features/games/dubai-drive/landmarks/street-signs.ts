// The street kit, part two: words, plates, boards, screens and traffic signs.
// This file only says where each part lies, see scripts/dubai-map/KIT.md.

export {
  banner,
  featherFlag,
  namedParasol,
  printHoarding,
  standingLetters,
} from "./sign-banners";
export {
  type BoardLook,
  bayNumber,
  blade,
  board,
  hours,
  houseNumber,
  NOTICES,
  type Notice,
  type NoticeName,
  notice,
  type RoundLook,
  roundSign,
  sticker,
} from "./sign-boards";
export {
  type LetterLook,
  letters,
  picture,
  type Row,
  rows,
  shape,
  widthOf,
} from "./sign-letters";
export type { Font, Shape } from "./sign-shapes";
export {
  aBoard,
  binGroup,
  menuStand,
  type PosterLook,
  poster,
  type ScreenLook,
  screen,
  signpost,
  totem,
  type Waste,
} from "./sign-stands";
export { directionBoard, type TrafficSign, trafficSign } from "./sign-traffic";
