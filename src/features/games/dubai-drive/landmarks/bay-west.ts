// The offices between Al Khail Road's old exit and the Burj Khalifa Boulevard,
// and those around the Oberoi: walls and crowns after photographs.
import {
  base,
  cage,
  hoop,
  look,
  middle,
  outlines,
  shaft,
  shrunk,
  skeleton,
  slice,
  slope,
  wedge,
} from "./bay-build";
import { boxes, dress, flanks, piece, portal, sign, towards } from "./bay-kit";
import { MIDDLE, WEST } from "./bay-sites";
import {
  every,
  facade,
  grow,
  louvres,
  Model,
  metal,
  oval,
  paint,
  panels,
  stone,
} from "./coat";
import { Faces, finish, name } from "./jlt-kit";
import type { Point } from "./kit";

const WHITE = paint("#d6d8d6", 0.14);
const CREAM = paint("#d3c8b1", 0.14);
/** White parking floors: long openings between deep parapets. */
const PARKING = look("#d9dbd8", "#33383b", 16, 3.2, 0.52, 0.03, 1);

/** From the Prism to the Citadel. */
export function westRow() {
  const at = outlines(WEST);
  const m = new Model(800);

  // The Regal Tower: a bow of teal glass to the north-west and south-east,
  // between round shoulders behind white fins that step up on both sides.
  const teal = look("#c7d1cf", "#2c7678", 2.4, 3.9, 0.1, 0.14, 0.15);
  base(m, at("regal"), {
    top: 19,
    body: PARKING,
    trim: WHITE,
    back: 2,
    doors: [308],
  });
  const regal = at("regal", 1);
  const fins = look("#ccd1d1", "#34474c", 1.5, 3.9, 0.03, 0.5, 0.35);
  // Each tier is narrower across the axis that runs north-west.
  const [cx, cz] = middle(regal);
  const slimmer = (k: number) =>
    regal.map(([x, z]): Point => {
      const across = ((x - cx - (z - cz)) / 2) * (1 - k);
      return [x - across, z + across];
    });
  for (const [k, y0, y1] of [
    [1, 19, 104],
    [0.82, 104, 118],
  ]) {
    const tier = slimmer(k);
    shaft(m, {
      ring: tier,
      y0,
      y1,
      walls: [{ look: fins }],
      trim: WHITE,
      plant: 0,
    });
    hoop(m, tier, y1 - 0.8, 0.45, 1.5, WHITE);
  }
  // The bow between them, from front to back and up to the crown.
  const deep = (way: number) =>
    Math.max(...regal.map(([x, z]) => way * (cx - x + cz - z) * Math.SQRT1_2));
  const bows = [1, -1].flatMap((way) =>
    Array.from({ length: 9 }, (_, i): Point => {
      const t = (i / 4 - 1) * way;
      const out = way * (deep(way) + 1.4 - 2.6 * t * t);
      const [a, b] = [11 * t * Math.SQRT1_2, out * Math.SQRT1_2];
      return [cx + a - b, cz - a - b];
    }),
  );
  shaft(m, {
    ring: bows,
    y0: 19,
    y1: 134,
    walls: [{ look: teal }],
    trim: WHITE,
    plant: 0,
  });
  hoop(m, bows, 133.4, 0.4, 1.2, WHITE);

  // The Prism: green glass over a comb of beige fins, with a disc on top.
  base(m, at("prism"), {
    top: 22,
    body: look("#d2c8b2", "#5a554b", 18, 2.4, 0.62, 0.02, 0.5),
    trim: CREAM,
    back: 3,
    doors: [310],
  });
  const prism = at("prism", 1);
  const comb = look("#cfc7b2", "#59706d", 1.3, 3.9, 0.26, 0.5, 0.35);
  const green = look("#6fa9a8", "#26777d", 1.6, 3.9, 0.07, 0.03, 0.05);
  shaft(m, {
    ring: prism,
    y0: 22,
    y1: 50,
    walls: [{ look: comb }],
    trim: CREAM,
    plant: 0,
    rim: 0,
  });
  shaft(m, {
    ring: prism,
    y0: 50,
    y1: 158,
    walls: [{ look: green }],
    trim: WHITE,
  });
  const crown = shrunk(prism, 0.8);
  shaft(m, {
    ring: crown,
    y0: 158,
    y1: 166,
    walls: [{ look: green }],
    trim: WHITE,
  });
  const road = towards(flanks(prism), 310);
  const [d] = piece(road.path, road.long * 0.4, road.long * 0.4 + 0.1, -3);
  const disc = oval(9.5, 9.5, 28).map(([x, z]): Point => [x + d[0], z + d[1]]);
  m.solid(disc, 160.5, 162.5, CREAM, CREAM);

  // One Business Bay: a black slab on a stone base.
  const black = look("#20252b", "#1d2c3e", 1.6, 3.95, 0.06, 0.04, 0.05);
  base(m, at("omniyat"), {
    top: 24,
    body: stone("#b3a890", 0.1),
    trim: stone("#a2977f"),
    back: 2,
    doors: [311, 41],
  });
  const slab = at("omniyat", 1);
  shaft(m, {
    ring: slab,
    y0: 24,
    y1: 128,
    walls: [{ look: black }],
    trim: paint("#25292e"),
    plant: 0,
    rim: 0,
  });
  wedge(
    m,
    slab,
    128,
    slope(slab, 130, 134, 143),
    facade("#20252b", "#1d2c3e", black),
  );

  // The Citadel: silver ribbons around a round front, hoop on the roof.
  const silver = look("#bcc4c9", "#3d566b", 1.7, 3.95, 0.36, 0.03, 0.12);
  base(m, at("citadel"), {
    top: 32,
    shops: 8,
    body: look("#c6cbcc", "#a5abad", 3, 3, 0.05, 0.05, 0.03),
    trim: WHITE,
    back: 4,
    piers: 9,
    doors: [20],
  });
  const gold = towards(flanks(at("citadel")), 300);
  for (const k of [0.1, 0.4, 0.7])
    dress(
      m,
      piece(gold.path, gold.long * k, gold.long * (k + 0.24), 0.15),
      9,
      30,
      silver,
      louvres("#8f8156", 0.8, 5, 0.2),
    );
  const citadel = at("citadel", 1);
  shaft(m, {
    ring: citadel,
    y0: 32,
    y1: 112,
    walls: [{ look: silver }],
    trim: WHITE,
    plant: 0,
    rim: 0,
  });
  shaft(m, {
    ring: shrunk(citadel, 0.95),
    y0: 112,
    y1: 118,
    walls: [{ look: look("#6d767c", "#2a353e", 3, 6, 0.1, 0.1, 0.6) }],
    trim: WHITE,
    plant: 0,
    rim: 0,
  });
  m.plate({ y: 112, p: citadel }, WHITE);
  shaft(m, {
    ring: citadel,
    y0: 118,
    y1: 194,
    walls: [{ look: silver }],
    trim: WHITE,
    plant: 5,
  });
  cage(m, citadel, 194, 7, WHITE, 4, 0.6);

  // Al Manara: a sail of dark glass with white ribs and a tilted lantern.
  base(m, at("manara"), {
    top: 29,
    shops: 6,
    body: look("#aeb2b3", "#8b9091", 2.4, 1.2, 0.05, 0.05, 0.03),
    trim: metal("#b9bdbe"),
    back: 5,
    piers: 7,
    doors: [27],
  });
  const manara = at("manara", 1);
  const ribbed = look("#d3d7d9", "#1c3f60", 1.8, 3.95, 0.05, 0.2, 0.35);
  const plain = look("#7f9bb0", "#1c5876", 1.8, 3.95, 0.07, 0.03, 0.05);
  shaft(m, {
    ring: manara,
    y0: 29,
    y1: 126,
    walls: (f) => [{ look: f.path.length > 3 ? plain : ribbed }],
    trim: WHITE,
    plant: 0,
  });
  const lantern = shrunk(manara, 0.62);
  shaft(m, {
    ring: lantern,
    y0: 126,
    y1: 133,
    walls: [{ look: plain }],
    trim: WHITE,
    plant: 0,
  });
  wedge(
    m,
    grow(lantern, 0.8),
    133,
    slope(lantern, 210, 138, 144),
    panels("#ccd1d3", 2, 2, 0),
  );

  // Ontario Tower: a drum of blue glass between beige banded wings.
  base(m, at("ontario"), {
    top: 24,
    shops: 6,
    body: look("#d1c5ab", "#357187", 6, 4.4, 0.5, 0.42, 0.3),
    trim: CREAM,
    back: 1.5,
    piers: 6,
    doors: [115, 27],
  });
  const banded = look("#d4c8af", "#35708a", 6, 3.7, 0.5, 0.03, 0.2);
  const mirror = look("#7fa3b3", "#1f6a8a", 1.5, 3.7, 0.1, 0.03, 0.05);
  shaft(m, {
    ring: at("ontario", 1),
    y0: 24,
    y1: 113,
    walls: (f) => [{ look: f.path.length > 6 ? mirror : banded }],
    trim: CREAM,
    plant: 5,
  });

  // Park Lane Tower: a bowed front of glass, balconies behind, a visor on top.
  base(m, at("parkLane"), {
    top: 21,
    body: look("#33393f", "#26333d", 3, 4, 0.08, 0.06, 0.1),
    trim: metal("#8c959b"),
    back: 3,
    doors: [115, 25],
  });
  const lane = at("parkLane", 1);
  shaft(m, {
    ring: lane,
    y0: 21,
    y1: 143,
    walls: (f) =>
      f.path.length > 4
        ? [{ look: look("#8fa6b8", "#2a557c", 1.6, 3.9, 0.06, 0.03, 0.05) }]
        : f.long > 15
          ? [
              {
                look: look("#c9ccc9", "#39454d", 4, 3.9, 0.2, 0.06, 1.2),
                deck: 1.4,
              },
            ]
          : [{ look: look("#c0c5c8", "#b2b8bb", 2, 3.9, 0.04, 0.03, 0.02) }],
    trim: WHITE,
  });
  wedge(m, lane, 143, slope(lane, 115, 144, 150), panels("#bcc3c7", 2, 2, 0));
  hoop(m, lane, 143, 2.4, 0.7, WHITE);

  // The Court: ribbons of blue glass, folded around a green slot.
  const ribbon = look("#d9e0e5", "#26558c", 3, 3.95, 0.3, 0.03, 0.12);
  const slot = look("#5b8f93", "#1f6a70", 1.6, 3.95, 0.06, 0.04, 0.05);
  base(m, at("court"), {
    top: 23,
    body: PARKING,
    trim: WHITE,
    back: 3,
    doors: [32],
  });
  shaft(m, {
    ring: at("court", 1),
    y0: 23,
    y1: 137,
    walls: (f) =>
      f.long > 45
        ? [
            { to: 0.44, look: ribbon },
            { to: 0.6, look: slot, out: -1.2 },
            { look: ribbon },
          ]
        : [{ look: ribbon }],
    trim: WHITE,
    plant: 5,
  });

  // Urban Oasis: stacks of sand-coloured balconies in two steps.
  const sand = paint("#c9c0a6", 0.14);
  const loggia = look("#c9c0a6", "#4b676c", 3.6, 3.4, 0.2, 0.2, 1);
  const panes = look("#b9b39d", "#4f8a94", 2.2, 3.4, 0.1, 0.06, 0.1);
  base(m, at("oasis"), {
    top: 21,
    shops: 6,
    body: look("#a89f8b", "#4b463d", 4.6, 7, 0.1, 0.12, 0.5),
    trim: sand,
    back: 3,
    doors: [32, 212],
  });
  for (const [a, b, y] of [
    [0, 0.62, 130],
    [0.62, 1, 112],
  ])
    shaft(m, {
      ring: slice(at("oasis", 1), a, b),
      y0: 21,
      y1: y,
      walls: (f) =>
        f.long > 24
          ? [
              { to: 0.2, look: panes },
              { to: 0.5, look: loggia, deck: 1.5, up: 0.5 },
              { to: 0.62, look: panes },
              { look: loggia, deck: 1.5, up: 0.5 },
            ]
          : [{ look: loggia, deck: 1.3, up: 0.5 }],
      trim: sand,
      plant: 4,
    });

  // Polaris: an open concrete frame since work stopped.
  skeleton(m, at("polaris"), 0, 13.6, 3.4);
  skeleton(m, at("polaris", 1), 13.6, 34, 3.4);
  skeleton(m, at("polaris", 2), 34, 47.6, 3.4);
  skeleton(m, at("polaris", 4), 47.6, 64.6, 3.4);
  skeleton(m, at("polaris", 3), 64.6, 112.2, 3.4);
  // Chic Tower: the waves of its balconies in raw concrete.
  skeleton(m, at("chic"), 0, 20, 4);
  skeleton(m, at("chic", 1), 20, 137, 3.45);

  // Lillian Tower: closed in with dark glass, never finished; it narrows
  // like an egg towards the top.
  base(m, at("lillian"), {
    top: 14,
    body: look("#8b8a86", "#4a4c4c", 5, 4, 0.3, 0.1, 0.8),
    trim: paint("#9b9891"),
    back: 2,
  });
  const egg = at("lillian", 1);
  const smoke = facade("#4b545b", "#34424d", {
    pane: 1.5,
    storey: 3.9,
    band: 0.06,
    pier: 0.05,
    depth: 0.05,
  });
  const steps = [14, 30, 46, 62, 78, 92];
  const width = (y: number) => 1 - 0.16 * ((y - 14) / 78) ** 2;
  m.tower(
    steps.map((y) => ({ y, p: shrunk(egg, width(y)) })),
    smoke,
    paint("#6f7376"),
  );
  for (const y of steps.slice(1))
    hoop(m, shrunk(egg, width(y)), y, 0.4, 0.8, metal("#7f888d"));

  const front = towards(flanks(at("regal")), 308);
  const one = towards(flanks(at("omniyat")), 311);
  return finish(
    m,
    0,
    name("REGAL TOWER", 15, "#5f6568", [
      sign(front, front.long * 0.75, 15, 0.6),
    ]),
    name("ONE BUSINESS BAY", 16, "#3a3b3a", [
      sign(one, one.long * 0.5, 18, 0.4),
    ]),
  );
}

/** The Burlington, Silver Tower, Bayswater, the Oberoi towers and West Bay. */
export function middleRow() {
  const at = outlines(MIDDLE);
  const m = new Model(800);

  // The Burlington: two leaning white frames, blue glass between ribbons.
  const stripe = look("#d5d9db", "#2a5f96", 6, 3.95, 0.42, 0.02, 0.15);
  const blue = look("#8fa9c4", "#1d4f8a", 1.7, 3.95, 0.06, 0.03, 0.05);
  base(m, at("burlington"), {
    top: 20,
    body: look("#9b9184", "#4d463d", 6, 6.6, 0.12, 0.1, 0.4),
    trim: WHITE,
    back: 3,
    doors: [224, 44],
  });
  const burl = at("burlington", 1);
  shaft(m, {
    ring: burl,
    y0: 20,
    y1: 158,
    walls: (f) => [{ look: f.long > 30 ? stripe : blue }],
    trim: WHITE,
    plant: 0,
    rim: 0,
  });
  wedge(m, burl, 158, slope(burl, 270, 160, 170), panels("#d3d8da", 2, 2, 0));
  shaft(m, {
    ring: at("burlington", 2),
    y0: 20,
    y1: 145,
    walls: [{ look: blue }],
    trim: WHITE,
  });
  const edge = new Faces();
  for (const f of flanks(burl))
    if (f.long > 15) portal(edge, f.path, [0, f.long], [20, 160], 0.7, 1.6);
  for (const f of flanks(at("burlington", 2)))
    if (f.long > 12) portal(edge, f.path, [0, f.long], [20, 146.4], 0.7, 1.3);
  edge.into(m, WHITE);

  // Silver Tower: a bowed front of dark glass on a base of pierced stone.
  base(m, at("silver"), {
    top: 19,
    shops: 6,
    body: look("#b5b4ae", "#83827c", 2.2, 2.2, 0.16, 0.16, 0.12),
    trim: metal("#c0c2c0"),
    back: 3,
    doors: [44, 224],
  });
  const silver = at("silver", 1);
  shaft(m, {
    ring: silver,
    y0: 10,
    y1: 138,
    walls: (f) => [
      {
        look:
          f.path.length > 3
            ? look("#8d9aa5", "#27435f", 1.5, 3.95, 0.1, 0.03, 0.05)
            : stripe,
      },
    ],
    trim: metal("#c0c2c0"),
    plant: 0,
    rim: 0,
  });
  wedge(
    m,
    silver,
    138,
    slope(silver, 40, 139, 147.5),
    facade("#8d9aa5", "#27435f", blue),
  );

  // Bayswater: black glass cut by thin pale lines at every third storey.
  base(m, at("bayswater"), {
    top: 20,
    shops: 6,
    body: look("#c9c9c3", "#4b5054", 12, 2.6, 0.55, 0.03, 0.4),
    trim: CREAM,
    back: 3,
    doors: [43, 223],
  });
  const bay = at("bayswater", 1);
  shaft(m, {
    ring: bay,
    y0: 20,
    y1: 135,
    walls: [{ look: look("#26323d", "#1a3a57", 1.6, 3.95, 0.05, 0.03, 0.05) }],
    trim: metal("#b9bec0"),
  });
  const lines = new Faces();
  flanks(bay).forEach((f, i) => {
    every(28, 131, 3.95).forEach((y, r) => {
      if ((r + i) % 3) return;
      const a = f.long * 0.32 * ((r * 7) % 4 ? 0 : 1);
      boxes(
        lines,
        f.path,
        a,
        f.long * ((r * 5) % 7 > 2 ? 1 : 0.7),
        y,
        y + 0.35,
        0.35,
      );
    });
  });
  lines.into(m, metal("#c4c9ca"));

  // The Oberoi and its offices: a pale frame with a bent tip and a glass block.
  const beige = paint("#c4bba9", 0.14);
  const curtain = look("#8f9ba5", "#33506a", 1.7, 3.9, 0.08, 0.04, 0.06);
  const barcode = look("#c9c1b0", "#3e4a52", 1.4, 3.6, 0.1, 0.42, 0.4);
  base(m, at("oberoi"), {
    top: 16,
    shops: 5,
    body: look("#c4bba9", "#5a554c", 1.6, 9, 0.08, 0.5, 0.5),
    trim: beige,
    back: 3,
    doors: [214, 119],
  });
  const tall = at("oberoi", 1);
  shaft(m, {
    ring: tall,
    y0: 16,
    y1: 127,
    walls: (f) => [{ look: f.long > 20 ? barcode : curtain }],
    trim: beige,
    plant: 0,
  });
  cage(m, tall, 127, 7, beige, 3.4, 0.6);
  shaft(m, {
    ring: at("oberoi", 2),
    y0: 16,
    y1: 113,
    walls: [{ look: curtain }],
    trim: beige,
  });

  // West Bay Tower: white concrete with square windows, one dark storey.
  const square = look("#cfccc3", "#22282c", 3.3, 3.55, 0.3, 0.3, 0.5);
  base(m, at("westBay"), {
    top: 22,
    body: panels("#c4c1b8", 3, 3, 0),
    trim: paint("#c9c6bd"),
    back: 1,
    piers: 6,
    doors: [31],
  });
  const west = at("westBay", 1);
  shaft(m, {
    ring: west,
    y0: 22,
    y1: 82,
    walls: [{ look: square }],
    trim: WHITE,
    plant: 0,
  });
  shaft(m, {
    ring: shrunk(west, 0.94),
    y0: 82,
    y1: 86,
    walls: [{ look: look("#4a4a48", "#1d1f20", 3, 4, 0.1, 0.1, 0.8) }],
    trim: WHITE,
    plant: 0,
    rim: 0,
  });
  shaft(m, {
    ring: west,
    y0: 86,
    y1: 126,
    walls: [{ look: square }],
    trim: WHITE,
  });
  cage(m, west, 126, 4, WHITE, 3.3, 0.6);

  // One by Binghatti: a frame of stacked blocks, still growing.
  skeleton(m, at("oneBinghatti"), 0, 15.2, 3.8);
  const core = at("oneBinghatti", 4);
  const blocks = at("oneBinghatti", 1);
  for (let k = 0; k < 7; k++) {
    const y = 18 + k * 31;
    skeleton(m, core, y, y + 3.9, 3.9);
    skeleton(m, blocks, y + 3.9, y + 27.3, 3.9);
  }
  // One River Point: base and lower half of the tower stand.
  skeleton(m, at("riverPoint"), 0, 24, 4);
  skeleton(m, at("riverPoint", 1), 24, 122, 3.4);

  const list = flanks(at("burlington"));
  const f = towards(list, 224);
  return finish(
    m,
    0,
    name("THE BURLINGTON", 15, "#5f584c", [sign(f, f.long / 2, 17, 0.4)]),
  );
}
