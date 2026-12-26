// Both banks of the small lake below the Opus and Marasi Drive up to Al Asayel
// Street: walls and crowns after photographs, outlines as mapped.
import {
  base,
  cage,
  hoop,
  look,
  outlines,
  shaft,
  shrunk,
  slope,
  wedge,
} from "./bay-build";
import {
  boxes,
  cloth,
  decks,
  dress,
  fins,
  flanks,
  piece,
  porch,
  portal,
  pushed,
  ring,
  sign,
  towards,
} from "./bay-kit";
import { MARASI, UPPER } from "./bay-sites";
import { every, facade, grow, Model, metal, paint, panels } from "./coat";
import { DEEP, Faces, finish, name } from "./jlt-kit";
import { cutOut, lined, type Way } from "./passage";

const WHITE = paint("#d6d6d2", 0.14);
const CREAM = paint("#d3c9b3", 0.14);
const GREY = paint("#a9aaa7", 0.12);

/** Lanes below and between the podiums, half of their width with the kerbs. */
const LANES: Way[] = [
  // biome-ignore format: a list of places
  { line: [[61, -67], [60.6, -63], [59.1, -43.5]], half: 3.55, high: 4.9 },
  // biome-ignore format: a list of places
  { line: [[-78.2, -195.3], [-77.8, -193.8], [-76.7, -190.8], [-75.3, -187.9], [-73.3, -184.8], [-70.6, -182.5], [-68.1, -181], [-65.7, -180.2], [-63.2, -179.8], [-59.4, -179.8], [-40, -180.4]], half: 3.55, high: 4.9 },
  // biome-ignore format: a list of places
  { line: [[87.8, -55.2], [93.1, -53.5], [97.2, -52.8], [110.5, -51.1], [119.4, -49.5], [127.7, -46.7], [135.8, -43], [143.9, -39.6], [159.9, -34.8], [175.6, -29.2], [191, -23], [206.2, -16.1], [228.3, -4.5]], half: 3.05, high: 4.9 },
  // biome-ignore format: a list of places
  { line: [[7, -153.7], [15, -122.4], [15.5, -120.4]], half: 3.55, high: 4.9 },
  // biome-ignore format: a list of places
  { line: [[226.6, -60.1], [222.5, -56.1], [218, -52.6], [212.7, -49.5]], half: 3.55, high: 4.9 },
  // biome-ignore format: a list of places
  { line: [[286.9, -52.5], [292.8, -59.7], [298.1, -64.4], [304, -66.9]], half: 3.05, high: 4.9 },
];

/** Bay's Edge to the Binary, with the Bugatti Residences behind. */
export function upperBank() {
  const at = outlines(UPPER);
  const m = new Model(800);

  // Bay's Edge: round balconies under a crown ring, net over the parking.
  const edge = at("baysEdge");
  base(m, at("baysEdgeP"), {
    top: 25,
    body: panels("#a3a6a8", 4, 2, 0),
    trim: GREY,
    back: 3,
    doors: [186],
  });
  // The canopy on the other side reaches over the lane there.
  porch(m, towards(flanks(at("baysEdgeP")), 6), GREY, { high: 5.05 });
  const net = new Faces();
  const wall = towards(flanks(at("baysEdgeP")), 186);
  for (let i = 0; i < 16; i++) {
    const [a, b] = [(wall.long * i) / 16, (wall.long * (i + 1 + (i % 3))) / 18];
    const [p, q] = [
      piece(wall.path, a, a + 0.1, 0.25)[0],
      piece(
        wall.path,
        Math.min(b, wall.long),
        Math.min(b, wall.long) + 0.1,
        0.25,
      )[0],
    ];
    net.quad(
      [p[0], 6, p[1]],
      [p[0], 7, p[1]],
      [q[0], 24.6, q[1]],
      [q[0], 23.6, q[1]],
    );
    net.quad(
      [q[0], 6, q[1]],
      [p[0], 23.6, p[1]],
      [p[0], 24.6, p[1]],
      [q[0], 7, q[1]],
    );
  }
  net.into(m, WHITE);
  shaft(m, {
    ring: edge,
    y0: 25,
    y1: 91,
    walls: [
      {
        look: look("#d1ccbf", "#4a5b61", 3.6, 3.35, 0.22, 0.1, 1.1),
        deck: 1.5,
        up: 0.35,
      },
    ],
    trim: CREAM,
    plant: 4,
  });
  hoop(m, edge, 91, 1.8, 1, CREAM);
  hoop(m, shrunk(edge, 0.82), 93, 0.4, 3.6, CREAM);

  // Blue Bay Tower: a bowed front of white ribbons, green glass behind.
  base(m, at("blueBayP"), {
    top: 21,
    body: look("#c3bba8", "#8a6c42", 11, 5, 0.52, 0.12, 0.3),
    trim: CREAM,
    back: 3,
    doors: [196, 20],
  });
  shaft(m, {
    ring: at("blueBay"),
    y0: 21,
    y1: 97,
    walls: (f) => [
      {
        look:
          f.path.length > 3
            ? look("#d9dcdb", "#2f7687", 1.7, 3.95, 0.34, 0.03, 0.1)
            : look("#78a8ad", "#23707f", 1.7, 3.95, 0.08, 0.03, 0.05),
      },
    ],
    trim: WHITE,
    plant: 4,
    rim: 4,
  });

  // Grosvenor Business Bay: sand-coloured slabs around a shaft of blue glass.
  const sand = look("#c8bfac", "#32444f", 2.5, 3.75, 0.44, 0.42, 0.25);
  base(m, at("grosvenor"), {
    top: 26,
    body: look("#bfb39c", "#4d453a", 14, 3.2, 0.6, 0.04, 0.5),
    trim: CREAM,
    back: 2,
    doors: [0, 180],
  });
  shaft(m, {
    ring: at("grosvenor", 1),
    y0: 26,
    y1: 90,
    walls: (f) =>
      f.long > 35
        ? [
            { to: 0.62, look: sand },
            {
              to: 0.82,
              look: look("#5d7484", "#1c3550", 1.6, 3.75, 0.05, 0.04, 0.05),
              out: -0.9,
            },
            { look: sand },
          ]
        : [{ look: look("#c8bfac", "#335064", 4.2, 3.75, 0.4, 0.1, 0.2) }],
    trim: CREAM,
    plant: 5,
  });
  cage(m, at("grosvenor", 1), 90, 3.5, CREAM, 5, 0.9);

  // The Binary: two bent leaves of green glass with a silver lip.
  const leaf = look("#6d9a92", "#1d5f58", 1.6, 3.95, 0.09, 0.02, 0.05);
  base(m, at("binary"), {
    top: 19,
    body: look("#4f7a73", "#1d5a54", 1.8, 4.6, 0.06, 0.03, 0.05),
    trim: metal("#aeb6b7"),
    glass: "#2b5b56",
    back: 3,
    doors: [345, 256],
  });
  for (const [i, y] of [
    [2, 132],
    [1, 110],
  ]) {
    shaft(m, {
      ring: at("binary", i),
      y0: 19,
      y1: y - 1.5,
      walls: [{ look: leaf }],
      trim: metal("#b4bbbc"),
      plant: 4,
    });
    hoop(m, at("binary", i), y - 2, 0.5, 2, metal("#b4bbbc"));
  }

  // Symphony Tower: two drums of blue glass on a grey base.
  base(m, at("symphony"), {
    top: 14,
    body: look("#a9aaa6", "#4d5254", 3, 3.4, 0.4, 0.3, 0.6),
    trim: GREY,
    back: 3,
    doors: [348, 170],
  });
  const blue = look("#5f7fb4", "#1c3f93", 1.7, 3.7, 0.08, 0.03, 0.05);
  shaft(m, {
    ring: at("symphony", 1),
    y0: 14,
    y1: 76,
    walls: (f) =>
      f.path.length > 4
        ? [
            { to: 0.24, look: blue },
            {
              to: 0.32,
              look: look("#cfd3d6", "#2b3946", 2.4, 3.7, 0.3, 0.1, 0.8),
            },
            { look: blue },
          ]
        : [{ look: blue }],
    trim: WHITE,
    plant: 4,
  });

  // Clover Bay: banded green glass with an open storey under its top box.
  const clover = at("clover", 1);
  const ribbon = look("#cfd3d1", "#2a7280", 1.9, 3.9, 0.3, 0.03, 0.1);
  base(m, at("clover"), {
    top: 16,
    body: look("#cfd3d1", "#2a7280", 2.4, 5, 0.24, 0.08, 0.1),
    trim: WHITE,
    back: 2.5,
    doors: [0, 181],
  });
  shaft(m, {
    ring: clover,
    y0: 16,
    y1: 110,
    walls: [{ look: ribbon }],
    trim: WHITE,
    plant: 0,
  });
  shaft(m, {
    ring: shrunk(clover, 0.8),
    y0: 110,
    y1: 115,
    walls: [{ look: look("#8f938f", "#25292b", 4, 5, 0.05, 0.1, 1.5) }],
    trim: WHITE,
    plant: 0,
    rim: 0,
  });
  shaft(m, {
    ring: clover,
    y0: 115,
    y1: 127,
    walls: [{ look: look("#cfd3d1", "#2a7280", 2.6, 4, 0.12, 0.05, 0.1) }],
    trim: WHITE,
  });
  m.plate({ y: 114.9, p: clover }, WHITE);

  // Aura and SAAS: five slim shafts of white panels and blue strips.
  base(m, at("saas"), {
    top: 24,
    body: look("#8f9190", "#3a3d3e", 9, 3.4, 0.66, 0.1, 0.4),
    trim: GREY,
    back: 3,
    doors: [106, 286],
  });
  for (const [i, y] of [
    [1, 125],
    [2, 120],
    [3, 138],
    [4, 90],
    [5, 118],
  ]) {
    shaft(m, {
      ring: at("saas", i),
      y0: 24,
      y1: y,
      walls: [
        {
          to: 0.28,
          look: look("#c3c5c3", "#4a5a60", 1.6, 3.4, 0.4, 0.44, 0.2),
        },
        {
          to: 0.62,
          look: look("#8fb0bd", "#2b6684", 1.6, 3.4, 0.08, 0.05, 0.08),
        },
        {
          look: look("#c3c5c3", "#4a5a60", 3, 3.4, 0.26, 0.2, 1),
          deck: 1.2,
          up: 0.3,
        },
      ],
      trim: GREY,
      plant: 3,
    });
    cage(m, at("saas", i), y, 4, GREY, 5, 0.6);
  }

  // The Edge: two bronze combs.
  const comb = look("#7d6151", "#2b2523", 1.25, 3.4, 0.14, 0.4, 0.5);
  for (const [k, y] of [
    ["edgeA", 152],
    ["edgeB", 117],
  ] as const) {
    shaft(m, {
      ring: at(k),
      y0: 0,
      y1: 9,
      walls: [{ look: look("#4a3c34", "#5a5f5e", 2.6, 4.55, 0.1, 0.1, 0.6) }],
      trim: paint("#6f5647"),
      plant: 0,
      rim: 0,
    });
    shaft(m, {
      ring: at(k),
      y0: 9,
      y1: y,
      walls: [{ look: comb }],
      trim: paint("#6f5647", 0.12),
      plant: 4,
      rim: 4.5,
    });
    const posts = new Faces();
    for (const f of flanks(at(k))) {
      const n = Math.round(f.long / 6.4);
      fins(
        posts,
        f.path,
        Array.from({ length: n + 1 }, (_, i) =>
          Math.min(Math.max((f.long * i) / n, 0.4), f.long - 0.4),
        ),
        0,
        y + 4.5,
        0.5,
        0.7,
      );
      for (const h of every(9, y, 17))
        boxes(posts, f.path, 0, f.long, h, h + 0.7, 0.5, false);
    }
    posts.into(m, paint("#86685a", 0.12));
  }

  // Prime Tower, 158 m: a round-shouldered blade on columns by a round base.
  const prime = at("prime");
  const sheen = look("#8fa7b5", "#2b5878", 1.6, 3.95, 0.08, 0.03, 0.05);
  base(m, at("primeP"), {
    top: 21,
    shops: 6,
    body: look("#b5ac9a", "#8f8573", 3, 3, 0.5, 0.35, 0.2),
    trim: CREAM,
    back: 3,
    doors: [335, 60],
  });
  shaft(m, {
    ring: shrunk(prime, 0.86),
    y0: DEEP,
    y1: 27,
    walls: [{ look: look("#5f7584", "#2c5570", 2.4, 4.55, 0.06, 0.04, 0.1) }],
    trim: CREAM,
    plant: 0,
    rim: 0,
  });
  hoop(m, prime, 26, 0.5, 1.4, CREAM);
  shaft(m, {
    ring: prime,
    y0: 27,
    y1: 140,
    walls: [{ look: sheen }],
    trim: metal("#b2bcc2"),
    plant: 0,
    rim: 0,
  });
  wedge(
    m,
    prime,
    140,
    slope(prime, 70, 145, 158),
    cloth(sheen),
    paint("#8f979b"),
    5,
  );
  const legs = new Faces();
  for (const f of flanks(prime, 9))
    fins(
      legs,
      pushed(f.path, -1.6),
      [Math.min(1, f.long / 2)],
      DEEP,
      26,
      1.5,
      1.5,
    );
  legs.into(m, CREAM);

  // Damac Maison Cour Jardin: grey stone corners and green glass.
  const jardin = at("courJardin");
  shaft(m, {
    ring: jardin,
    y0: 0,
    y1: 62,
    walls: (f) =>
      f.long > 14
        ? [
            {
              to: 0.24,
              look: look("#9fa1a1", "#33413f", 2.6, 3.5, 0.4, 0.4, 0.3),
            },
            {
              to: 0.76,
              look: look("#5c8f8c", "#205a5a", 1.6, 3.5, 0.07, 0.04, 0.05),
            },
            { look: look("#9fa1a1", "#33413f", 2.6, 3.5, 0.4, 0.4, 0.3) },
          ]
        : [{ look: look("#9fa1a1", "#33413f", 2.6, 3.5, 0.4, 0.4, 0.3) }],
    trim: GREY,
  });

  // Bugatti Residences: topped out in 2026, every floor a wave of raw concrete.
  const wave = paint("#948c80", 0.12);
  const plates = UPPER.rings.plates.map((text) => {
    const i = text.indexOf(" ");
    return { y: Number(text.slice(0, i)), p: ring(text.slice(i + 1)) };
  });
  const west = plates.filter(
    ({ p, y }) => y > 84 || p.reduce((s, [x]) => s + x, 0) / p.length < -360,
  );
  const east = plates.filter(
    ({ p, y }) => y > 84 || p.reduce((s, [x]) => s + x, 0) / p.length >= -360,
  );
  m.solid(
    at("bugatti"),
    DEEP,
    11,
    facade("#77736b", "#4b5658", {
      pane: 3,
      storey: 4.55,
      band: 0.12,
      pier: 0.08,
      depth: 0.6,
    }),
    paint("#b3aea3"),
  );
  const [tall, scale] = [200, 200 / 144];
  const dark = look("#4a4641", "#2b2d2e", 2.4, 4, 0.05, 0.05, 0.4);
  for (const lobe of [west, east]) {
    const rows =
      lobe === west ? every(16, tall, 4) : every(16, 84 * scale - 1, 4);
    for (const y of rows) {
      const plate =
        lobe.find((q) => q.y * scale >= y - 0.01) ?? lobe[lobe.length - 1];
      // The edge swells and shrinks a little from floor to floor.
      const p = grow(plate.p, 0.9 + 0.5 * Math.sin(y / 9));
      m.tower(
        [
          { y: y - 0.55, p: plate.p },
          { y: y - 0.5, p },
          { y: y + 0.35, p },
          { y: y + 0.36, p: plate.p },
        ],
        wave,
        paint("#a9a59c"),
      );
    }
    for (const [i, plate] of lobe.entries()) {
      const y0 = i ? lobe[i - 1].y * scale : 11;
      const y1 = plate.y * scale;
      if (lobe === east && plate.y > 84) continue;
      m.tower(
        [y0, y1].map((y) => ({ y, p: grow(plate.p, -1.6) })),
        cloth(dark),
        null,
      );
    }
  }

  for (const [name, back, way] of [
    ["grosvenor", 2, 0],
    ["baysEdgeP", 3, 0],
    ["baysEdgeP", 3, 2],
    ["blueBayP", 3, 2],
  ] as const)
    lined(m, grow(at(name), -back), LANES[way]);
  lined(m, at("edgeA"), LANES[1]);
  lined(m, at("edgeB"), LANES[3]);
  const damac = flanks(at("baysEdgeP"));
  const bank = finish(
    m,
    0,
    name("DAMAC", 15, "#e8e9e8", [sign(towards(damac, 186), 14, 17, 0.6)]),
    name("BLUE BAY TOWER", 14, "#4a5b63", [
      sign(towards(flanks(at("blueBayP")), 196), 26, 15, 0.5),
    ]),
  );
  return cutOut(bank, LANES, { whole: true });
}

/** From the Pullman to the Metropolis, Westburry and Imperial Avenue. */
export function marasiBank() {
  const at = outlines(MARASI);
  const m = new Model(800);

  // Pullman Dubai Downtown: two wings of green glass between white pylons.
  const pull = at("pullman", 1);
  const green = look("#7fa59e", "#1d6a60", 1.8, 3.6, 0.07, 0.05, 0.06);
  base(m, at("pullman"), {
    top: 17,
    shops: 6,
    body: look("#d5d7d6", "#2a5570", 6, 5.4, 0.3, 0.12, 0.3),
    trim: WHITE,
    back: 3,
    doors: [35, 215],
  });
  shaft(m, {
    ring: pull,
    y0: 17,
    y1: 76,
    walls: (f) => [
      {
        look:
          f.long > 24
            ? green
            : look("#d7d8d6", "#40566a", 2.6, 3.6, 0.34, 0.6, 0.3),
      },
    ],
    trim: WHITE,
    plant: 4,
  });
  const pylons = new Faces();
  for (const f of flanks(pull))
    if (f.long > 10) portal(pylons, f.path, [0, f.long], [17, 79], 0.6, 2.2);
  pylons.into(m, WHITE);
  cage(m, pull, 79, 3, WHITE, 6, 0.9);

  // The 9: grey ledges with copper strips.
  const nine = at("nine");
  const ledge = look("#8f9191", "#3c464c", 3.4, 3.4, 0.2, 0.08, 1);
  const copper = look("#9a5539", "#8a4a32", 1.3, 3.4, 0.05, 0.06, 0.05);
  const slim = look("#8f9191", "#34434d", 1.6, 3.4, 0.12, 0.08, 0.15);
  base(m, at("nineP"), {
    top: 20,
    body: look("#8a5a43", "#3a3532", 9, 3.2, 0.5, 0.05, 0.4),
    trim: GREY,
    back: 2.5,
    doors: [37, 217],
  });
  shaft(m, {
    ring: nine,
    y0: 20,
    y1: 97,
    walls: (f) =>
      f.long > 20
        ? [
            { to: 0.12, look: slim },
            { to: 0.17, look: copper },
            { to: 0.44, look: ledge, deck: 1.3 },
            { to: 0.49, look: copper },
            { to: 0.76, look: ledge, deck: 1.3 },
            { to: 0.81, look: copper },
            { look: slim },
          ]
        : [{ look: slim }],
    trim: GREY,
  });
  hoop(m, nine, 99, 1.8, 0.8, GREY);

  // Lake Central: a bowed blue front in a cream frame under a tilted visor.
  const lake = at("lake");
  base(m, at("lakeP"), {
    top: 20,
    shops: 6,
    body: look("#cdbd9c", "#1f5b76", 4.2, 12, 0.1, 0.4, 0.4),
    trim: CREAM,
    back: 2.5,
    piers: 6,
    doors: [39, 219],
  });
  shaft(m, {
    ring: lake,
    y0: 20,
    y1: 101,
    walls: (f) => [
      {
        look:
          f.path.length > 3 || f.long > 25
            ? look("#6f97a8", "#1d5673", 1.7, 3.9, 0.08, 0.03, 0.05)
            : look("#d3c8b1", "#26576e", 5, 3.9, 0.34, 0.24, 0.15),
      },
    ],
    trim: CREAM,
    plant: 0,
  });
  wedge(
    m,
    grow(lake, 0.9),
    101,
    slope(lake, 219, 103, 107),
    panels("#cdc4b0", 2, 2, 0),
  );

  // The St. Regis Downtown: stepped slabs of night-blue glass, grey corners.
  const regis = at("regis", 1);
  const ink = look("#46525f", "#22344a", 1.7, 3.8, 0.1, 0.04, 0.06);
  const slate = look("#8f9395", "#2f3a44", 2.6, 3.8, 0.4, 0.4, 0.2);
  base(m, at("regis"), {
    top: 17,
    shops: 6,
    body: look("#5a6064", "#2e3f4c", 3, 5.4, 0.16, 0.08, 0.15),
    trim: paint("#8a8e90"),
    back: 3,
    doors: [37, 217],
  });
  shaft(m, {
    ring: regis,
    y0: 17,
    y1: 86,
    walls: (f) =>
      f.long > 24
        ? [{ to: 0.14, look: slate }, { to: 0.86, look: ink }, { look: slate }]
        : [{ look: ink }],
    trim: paint("#8a8e90"),
    plant: 5,
  });
  shaft(m, {
    ring: shrunk(regis, 0.4, 1.02),
    y0: 6,
    y1: 90,
    walls: [{ look: { ...ink, wall: "#5d6b78", glass: "#2c4a63" } }],
    trim: paint("#8a8e90"),
    plant: 0,
  });

  // Westburry Square: a silver sheet between lower wings, and a dark twin.
  const w1 = at("westburry1", 1);
  const wing = look("#c9ced0", "#55707f", 1.9, 3.9, 0.42, 0.04, 0.12);
  const sheet = look("#a5b5bd", "#5d8197", 1.7, 3.9, 0.08, 0.03, 0.05);
  base(m, at("westburry1"), {
    top: 14,
    shops: 6,
    body: look("#c9ced0", "#4a6675", 3, 3.6, 0.3, 0.06, 0.1),
    trim: WHITE,
    back: 3,
    doors: [307, 217],
  });
  shaft(m, {
    ring: w1,
    y0: 14,
    y1: 134,
    walls: [{ look: wing }],
    trim: WHITE,
    plant: 0,
  });
  const inner = shrunk(w1, 0.62, 1.03);
  shaft(m, {
    ring: inner,
    y0: 5,
    y1: 96,
    walls: [{ look: sheet }],
    trim: WHITE,
    plant: 0,
    rim: 0,
  });
  shaft(m, {
    ring: shrunk(inner, 0.99),
    y0: 96,
    y1: 100,
    walls: [{ look: look("#6b7276", "#1f2528", 1.4, 4, 0.05, 0.3, 0.5) }],
    trim: WHITE,
    plant: 0,
    rim: 0,
  });
  shaft(m, {
    ring: inner,
    y0: 100,
    y1: 148,
    walls: [{ look: sheet }],
    trim: WHITE,
    plant: 0,
  });
  const w2 = at("westburry2", 1);
  const night = look("#5f7180", "#223a52", 1.7, 3.4, 0.12, 0.04, 0.08);
  base(m, at("westburry2"), {
    top: 18,
    shops: 6,
    body: look("#b9bdbd", "#2a566e", 5, 5.6, 0.3, 0.1, 0.2),
    trim: WHITE,
    back: 3,
    doors: [217, 37],
  });
  shaft(m, {
    ring: w2,
    y0: 18,
    y1: 146,
    walls: (f) =>
      f.long > 40
        ? [
            { to: 0.4, look: night, deck: 1.2 },
            {
              to: 0.6,
              look: look("#8f7a63", "#3a3f45", 3, 3.4, 0.3, 0.06, 0.6),
              out: 0.8,
            },
            { look: night, deck: 1.2 },
          ]
        : [{ look: night }],
    trim: GREY,
  });

  // Damac Maison Privé: twin white grids on a long base at the water.
  base(m, at("prive"), {
    top: 15,
    shops: 5,
    body: look("#cfd0cc", "#33414c", 5.4, 4.8, 0.18, 0.16, 0.7),
    trim: WHITE,
    back: 3,
    piers: 6,
    doors: [36, 210],
  });
  for (const i of [1, 2]) {
    const p = at("prive", i);
    const lattice = look("#d6d7d3", "#3b5b78", 2.9, 3.45, 0.22, 0.2, 0.8);
    const clear = look("#6d7d8c", "#26405c", 1.6, 3.45, 0.1, 0.05, 0.08);
    shaft(m, {
      ring: p,
      y0: 15,
      y1: 134,
      walls: (f) => [
        { to: 0.16, look: clear },
        { to: f.long > 30 ? 0.84 : 0.5, look: lattice },
        { look: clear },
      ],
      trim: WHITE,
      plant: 5,
    });
    // Dark windows two storeys high break the grid.
    for (const f of flanks(p))
      for (const [a, y] of [
        [0.3, 52],
        [0.52, 98],
      ])
        dress(
          m,
          piece(f.path, f.long * a, f.long * (a + 0.22), 0.15),
          y,
          y + 13.8,
          clear,
        );
    cage(m, p, 134, 6, WHITE, 3, 0.5);
  }

  // Opal Tower: white ribbons around a tall drum and lower shoulders.
  const opal = at("opal", 1);
  const band = look("#d3d6d8", "#1f3347", 1.7, 3.8, 0.46, 0.02, 0.15);
  base(m, at("opal"), {
    top: 17,
    shops: 6,
    body: look("#cdc9bd", "#4a6a80", 5, 5.4, 0.4, 0.3, 0.3),
    trim: WHITE,
    back: 3,
    doors: [128, 220],
  });
  shaft(m, {
    ring: opal,
    y0: 17,
    y1: 94,
    walls: [{ look: band }],
    trim: WHITE,
    plant: 0,
  });
  shaft(m, {
    ring: shrunk(opal, 0.72, 0.86),
    y0: 94,
    y1: 106,
    walls: [{ look: band }],
    trim: WHITE,
  });

  // The Metropolis: blue glass with pale stripes on two leaning halves.
  const metro = at("metropolis", 1);
  const indigo = look("#7f93b5", "#214a88", 1.7, 3.95, 0.07, 0.03, 0.05);
  base(m, at("metropolis"), {
    top: 17,
    body: look("#8d95a0", "#26466c", 4, 5.6, 0.2, 0.08, 0.2),
    trim: metal("#b9bfc6"),
    back: 3,
    doors: [216, 36],
  });
  shaft(m, {
    ring: metro,
    y0: 17,
    y1: 112,
    walls: [{ look: indigo }],
    trim: metal("#b9bfc6"),
    plant: 0,
    rim: 0,
  });
  wedge(m, metro, 112, slope(metro, 300, 116, 125), cloth(indigo), GREY, 3);
  const lines = new Faces();
  flanks(metro).forEach((f, i) => {
    for (const [r, y] of every(24, 110, 3.95).entries())
      if ((r + i) % 2 === 0)
        boxes(
          lines,
          f.path,
          f.long * (i % 2 ? 0.45 : 0),
          f.long * (i % 2 ? 1 : 0.6),
          y,
          y + 0.5,
          0.4,
          false,
        );
  });
  lines.into(m, metal("#cbd1d6"));

  // Imperial Avenue: three nested lobes with timber-coloured soffits.
  const wood = paint("#a8794e", 0.35);
  m.solid(
    at("imperial"),
    DEEP,
    14,
    facade("#b9b7ae", "#4b5a5c", {
      pane: 3.4,
      storey: 4.55,
      band: 0.14,
      pier: 0.08,
      depth: 0.6,
    }),
    paint("#bdb8ab"),
  );
  for (const [i, y] of [
    [2, 120],
    [3, 175],
    [1, 192],
  ]) {
    const p = at("imperial", i);
    shaft(m, {
      ring: p,
      y0: 14,
      y1: y - 4,
      walls: [{ look: look("#d0d4d3", "#3a6178", 1.8, 4.05, 0.2, 0.04, 0.5) }],
      trim: WHITE,
      plant: 4,
    });
    const slabs = new Faces();
    m.fine = true;
    for (const f of flanks(p, 9.9))
      decks(slabs, f.path, every(18, y - 4, 4.05), 1.4, { up: 0.2 });
    slabs.into(m, WHITE, wood);
    m.fine = false;
  }
  const strip = towards(flanks(at("prive")), 36);
  return finish(
    m,
    0,
    name("DAMAC MAISON", 12, "#e8e9e8", [
      sign(strip, strip.long * 0.5, 11, 0.5),
    ]),
    name("WESTBURRY", 10, "#5f666a", [
      sign(towards(flanks(at("westburry2")), 217), 30, 12, 0.5),
    ]),
  );
}
