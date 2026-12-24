// Towers round the northern basin of Dubai Marina, gathered in neighbourhoods.
import type { Point } from "./kit";
import {
  alSeef,
  marina23,
  marinaArcade,
  sixSenses,
} from "./marina-north-arcade";
import { cayan, ciel, damacHeights } from "./marina-north-canal";
import {
  alMass,
  alYass,
  anbar,
  fairooz,
  homes,
  mesk,
  murjan,
  pavilions,
} from "./marina-north-emaar";
import { grosvenorHouse } from "./marina-north-grosvenor";
import {
  addressBay,
  bayview,
  beachgate,
  beachIsle,
  beachMansion,
  beachVista,
  damacBay,
  grandBleu,
  harbourSide,
  marinaVista,
  palaceBeach,
  seahaven,
  seapoint,
  sunriseBay,
  terminalA,
  terminalB,
} from "./marina-north-harbour";
import {
  group,
  MARINA,
  type Sign,
  type Tower,
  words,
} from "./marina-north-kit";
import {
  cavalli,
  landmarkGroup,
  mediaOne,
  minaSeyahi,
  shatha,
  thurayaOne,
  thurayaTwo,
  vanguard,
} from "./marina-north-media";
import {
  emiratesCrown,
  marinaHeights,
  marriottHarbour,
  princess,
  torch,
} from "./marina-north-princess";
import {
  elite,
  leReve,
  marinaCrown,
  oceanHeights,
  tamani,
} from "./marina-north-row";
import {
  annex,
  ariyana,
  avant,
  bayside,
  bunyan,
  diamondFive,
  diamondSix,
  diamondThree,
  habtoor,
  marinascape,
  oceanic,
  promenadeFlats,
  suites,
  timePlace,
} from "./marina-north-shore";
import {
  aeternitas,
  mag218,
  marina101,
  pinnacle,
  sulafa,
} from "./marina-north-spine";
import {
  dusit,
  irisBlue,
  marinaShores,
  marinaTerrace,
  marinaTower,
  numberNine,
  pelagos,
} from "./marina-north-west";

const quarter = (
  name: string,
  at: Point,
  reach: number,
  ...towers: Tower[]
) => ({
  name,
  at: [MARINA[0] + at[0], MARINA[1] + at[1]] as Point,
  build: () =>
    group(at, reach, (m, objects) => {
      const signs: Sign[] = [];
      for (const tower of towers) tower(m, signs);
      for (const s of signs) objects.push(words(...s));
    }),
});

export const marinaNorth = [
  {
    name: "Grosvenor House",
    at: [MARINA[0] + 407, MARINA[1] - 870] as Point,
    build: () => group([407, -870], 1000, grosvenorHouse),
  },
  quarter("Ciel", [507, -1040], 1100, ciel),
  quarter(
    "DAMAC Heights and Cayan Tower",
    [585, -1018],
    1100,
    damacHeights,
    cayan,
  ),
  quarter("Princess Tower", [727, -1187], 1100, princess),
  quarter(
    "Emirates Crown and Marriott Harbour",
    [675, -1125],
    1100,
    emiratesCrown,
    marriottHarbour,
  ),
  quarter(
    "The Torch and Marina Heights",
    [845, -1070],
    1100,
    torch,
    marinaHeights,
  ),
  quarter("Elite Residence and Le Rêve", [820, -1265], 1100, leReve, elite),
  quarter("Marina Crown", [883, -1328], 1100, marinaCrown),
  quarter("Ocean Heights and Tamani", [945, -1428], 1100, oceanHeights, tamani),
  quarter(
    "Marina Pinnacle and Marina 101",
    [893, -1210],
    1100,
    pinnacle,
    marina101,
  ),
  quarter("Sulafa Tower", [952, -1269], 1100, sulafa),
  quarter("MAG 218 and Aeternitas", [975, -1135], 1100, mag218, aeternitas),
  quarter("23 Marina and Six Senses", [1105, -1285], 1100, marina23, sixSenses),
  quarter(
    "Al Seef Tower and Marina Arcade",
    [1064, -1357],
    1100,
    alSeef,
    marinaArcade,
  ),
  quarter(
    "Dubai Marina Towers, north",
    [945, -860],
    1000,
    alMass,
    fairooz,
    murjan,
  ),
  quarter("Dubai Marina Towers, south", [930, -675], 1000, mesk, anbar, alYass),
  quarter("Houses of Dubai Marina Towers", [930, -760], 520, homes, pavilions),
  quarter(
    "Iris Blue and Marina Terrace",
    [527, -775],
    1000,
    irisBlue,
    marinaTerrace,
  ),
  quarter("Marina Tower and No.9", [535, -640], 1000, marinaTower, numberNine),
  quarter("Pelagos and Dusit Princess", [480, -590], 1000, pelagos, dusit),
  quarter("Marina Shores", [410, -515], 1000, marinaShores),
  quarter(
    "Marinascape",
    [745, -560],
    900,
    marinascape,
    habtoor,
    avant,
    oceanic,
  ),
  quarter("Ariyana and Bunyan Tower", [835, -500], 900, ariyana, bunyan),
  quarter(
    "Marina Diamond 3, 5 and 6",
    [675, -360],
    800,
    diamondThree,
    diamondFive,
    diamondSix,
    annex,
  ),
  quarter(
    "Marina Hotel Apartments and Trident Bayside",
    [575, -415],
    900,
    suites,
    bayside,
  ),
  quarter("Time Place", [440, -290], 900, timePlace, promenadeFlats),
  quarter(
    "Emaar Beachfront, south",
    [50, -2200],
    700,
    beachVista,
    sunriseBay,
    marinaVista,
  ),
  quarter(
    "Emaar Beachfront, middle",
    [180, -2410],
    700,
    beachIsle,
    beachMansion,
    grandBleu,
  ),
  quarter(
    "Emaar Beachfront, north",
    [370, -2560],
    700,
    palaceBeach,
    addressBay,
    beachgate,
  ),
  quarter("Seapoint and Bayview", [-140, -2080], 700, seapoint, bayview),
  quarter("Sobha Seahaven", [450, -1310], 800, seahaven),
  quarter("DAMAC Bay", [500, -1570], 700, damacBay),
  quarter("Dubai Harbour", [60, -1860], 700, harbourSide),
  quarter("Dubai Harbour Cruise Terminal A", [-1046, -1648], 700, terminalA),
  quarter("Dubai Harbour Cruise Terminal B", [-740, -1789], 700, terminalB),
  quarter(
    "Landmark Group and Vanguard",
    [1210, -1095],
    800,
    landmarkGroup,
    vanguard,
  ),
  quarter(
    "Media One, Shatha and Al Thuraya",
    [1355, -1370],
    800,
    mediaOne,
    shatha,
    thurayaOne,
    thurayaTwo,
  ),
  quarter("Cavalli Tower", [1130, -1490], 800, cavalli),
  quarter("Le Méridien and W Mina Seyahi", [745, -1535], 700, minaSeyahi),
];
