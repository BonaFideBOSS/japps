# The street kit

Parts for everything that stands on, hangs over or grows beside a pavement. Import
them from these four files in `src/features/games/dubai-drive/landmarks/`; they only
say where each part lies:

| Import from       | What is in it                                                   | Lies in                                                                       |
| ----------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `street-kit.ts`   | `Street`, furniture, lamps, kiosks, `terrace`, light and shades | `street-core shapes seats parasols fences things lamps lights stalls terrace` |
| `street-signs.ts` | exact words, plates, screens, posters, traffic signs            | `sign-shapes ink letters boards stands traffic banners`                       |
| `shop-front.ts`   | glazed fronts with a room behind the glass, awnings, shutters   | `shop-room shop-glass`                                                        |
| `street-green.ts` | pots, planters, hedges, climbers, flowers, trees, palms         | `green-leaves pots beds trees palms`                                          |

## First lines

```ts
const m = new Street(90); // instead of new Model(90)
m.at(x, y, z, turn, () => {
  chair(m, [0, 0, 0.7], Math.PI, { kind: "cane" });
  letters(m, "CAFÉ", [0, 3, 0], 0, { light: "front" });
});
group.add(m.build(walkSkin())); // or m.build()
```

- `Street` is a `Model` that also carries words, glass, shades, light and leaves.
  All of it follows `m.at`. A plain `Model` takes the furniture but drops shades,
  light and leaves, and throws at words and shop rooms.
- Hand the material to `build`. **Never `dress(group)`** (marina-walk-skin) on a
  group with kit parts: it repaints words, glass, rooms and leaves as well.
- Metres, y up. A part looks to **+z**; `turn` is about y as in `m.at`: 0 looks
  south, `Math.PI / 2` east, `Math.PI` north. `at` lies on the ground below the
  part, or on the wall behind it.
- Colours are `#rrggbb` of the paint itself. In full sun a middle tone comes out
  about a quarter lighter, in shade darker: take the tone between the two.
- Shades under things and light at night are already in the parts; do not add more.
- One `Street` for each scene, not one for each thing: every kind of picture in it
  is one drawing, however many words, shades or leaves there are.
- `near(m, () => …)` draws only close by; `dice(seed, k)` is a number from 0 to 1
  that stays the same.
- For a detail of its own: `block` (box with worn edges), `post`, `rod` (bent tube),
  `lathe` (turned body), `faces` and `band` (loose quads), `curve` (soft line through
  points), `paced` (even steps along a path), `pane` and `net` (clear glass, wire mesh).
  Points go in as `[[x, y, z], …]` or in one row of numbers `[x, y, z, x, y, z, …]`.
- The test `tests/dubai-drive-kit.test.mjs` builds every part once and prints its
  triangles. A new part belongs into its list.

## Exact words

`letters(m, words, at, turn, look)` sets one line; `at` is its middle on the wall.
Arabic is shaped and runs from right to left by itself: write it as in a text
editor, also mixed with English in one string. Fonts are those of the visitor's
device; `script` and `hand` need one with such a font, the viewer on this computer
shows them as plain italics.

| Look                                | Means                                                                                  |
| ----------------------------------- | -------------------------------------------------------------------------------------- |
| `high`                              | height of a capital in metres                                                          |
| `wide`                              | total width, if the photograph shows it: squeezes or stretches to fit                  |
| `font`                              | `sans light bold heavy narrow round deco serif roman slab script hand`                 |
| `weight`, `bold`, `italic`, `space` | 400, thicker strokes by 0.1, true, air between letters                                 |
| `deep`, `side`                      | metres the letters stand out, colour of their sides                                    |
| `metal`                             | brushed metal instead of paint                                                         |
| `light`                             | `none`; `front` shines itself; `back` light behind it; `neon`; `bulbs`                 |
| `glow`, `strong`                    | colour and strength of that light                                                      |
| `ground`, `field`                   | a field of this colour behind it, reaching so far beyond                               |
| `align`, `up`, `stack`, `bend`      | `left`, up a wall (1) or down (-1), one letter below the other, radius of a round wall |
| `free`                              | it hangs free (on glass or rails) and shows its back                                   |

```ts
letters(m, "ALRAWNAQ", [0, 3.4, 0], 0, {
  high: 0.3,
  metal: true,
  color: "#c79a4e",
  deep: 0.05,
  light: "back",
  glow: "#ffcf90",
});
letters(m, "الرونق للعطور", [2.4, 3.4, 0], 0, { high: 0.3, deep: 0.05 });
letters(m, "good vibes", [0, 2, 0], 0, {
  high: 0.2,
  font: "script",
  light: "neon",
  color: "#ff5fa2",
});
```

Several lines go in `rows`: a list that is set from top to bottom in a field of
`[width, height]`, squeezed where it is too long. A row is `{ words, high, … }` with
the looks above, `{ shapes: ["fork", "cup"], high }`, `{ rule: true }` for a line, or
has `air` for the space it takes. Boards, plates, stands and screens all take `rows`.

`shape(m, "recycle", at, turn, { size, color })` draws one sign: disc ring ban square
tile frame triangle octagon diamond star rosette heart leaf drop moon sun arrow bend
chevron cross check bar slash saltire bolt flame person walker wheelchair bicycle
scooter skater smoke climber swimmer dog camera phone hand recycle lift stairs cup
fork burger pizza cone fish hanger bag eye tooth scissors bottle wave palm anchor.
Round marks of brands are such plain shapes with the name; never copy a logo.

## Signs

| Part                                                                                                                                                 | Example                                                                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Board on a wall, lit from inside with `lit`                                                                                                          | `board(m, [0, 3.4, 0], 0, { w: 4, h: 0.7, color: "#0f6b4a", lit: true, rows: [{ words: "Spinneys", high: 0.36 }] })` |
| Blade sign that stands out                                                                                                                           | `blade(m, [0, 3, 0], 0, { w: 0.6, h: 0.6, rows })`                                                                   |
| Round sign, on the wall or as a blade                                                                                                                | `roundSign(m, [0, 3, 0], 0, { r: 0.4, color: "#f4d400", rim: "#d42a2a", blade: true, rows })`                        |
| Notice plates: smoking scooters cycling climbing swimming pets cameras assembly danger parking guests push pull exit toilets                         | `notice(m, "smoking", [0, 1.6, 0], 0, { scale: 1, post: 0 })`; own ones: hand in `{ w, h, color, rows }`             |
| Opening times on glass                                                                                                                               | `notice(m, hours("SUPERDRY", [["Sun – Thu", "10:00 – 22:00"]]), [0.4, 1.5, 0.06])`                                   |
| Door sticker                                                                                                                                         | `sticker(m, at, turn, [0.2, 0.2], rows)`                                                                             |
| House number, parking bay on the ground                                                                                                              | `houseNumber(m, "148", [0, 2, 0])`, `bayNumber(m, "B 27", at, turn)`                                                 |
| Menu on a stand, folding board                                                                                                                       | `menuStand(m, at, turn, { rows })`, `aBoard(m, at, turn, { rows, art: 2 })`                                          |
| Poster in a frame, light box with `glow: 0.6`                                                                                                        | `poster(m, [0, 1.6, 0], 0, { w: 0.8, h: 1.2, seed: 3, colors: ["#143a6b", "#e8b04a"], rows })`                       |
| Tall screen on the ground                                                                                                                            | `screen(m, at, turn, { w: 1, h: 1.8, seed: 2, twice: true, rows })`                                                  |
| Guide slab with names and arrows                                                                                                                     | `totem(m, at, turn, { rows, side: "thebeach.ae" })`                                                                  |
| Post with pointing boards                                                                                                                            | `signpost(m, at, [{ words: "Marina Walk", arabic: "ممشى المارينا", way: 0.4 }])`                                     |
| Bins with words and openings                                                                                                                         | `binGroup(m, at, turn, { name: "RECYCLING STATION", parts: [{ color, words, arabic, sign: "bottle" }] })`            |
| Traffic signs of Dubai: a number, stop yield no-entry no-parking no-stopping no-walkers crossing hump keep-right walk-cycle parking disabled one-way | `trafficSign(m, 40, at, turn, { high: 2.9 })`                                                                        |
| Direction board on posts                                                                                                                             | `directionBoard(m, at, turn, { lines: [{ english: "Al Marsa St", arabic: "شارع المرسى", arrow: 0, box: "D94" }] })`  |
| Banner on a lamp post, feather flag                                                                                                                  | `banner(m, [0, 4, 0], turn, { up: "EMAAR", art: 2 })`, `featherFlag(m, at, turn, { words: "JET SKI" })`              |
| Boarding of a building site with print                                                                                                               | `printHoarding(m, hoarding(m, path, y), { y, rows, colors })`; plain: `hoarding(m, path, y)`                         |
| Parasol with a name on its edge                                                                                                                      | `namedParasol(m, at, turn, { color: "#c8102e" }, "ROSA'S THAI")`                                                     |
| Letters that stand on a plinth                                                                                                                       | `standingLetters(m, "DUBAI", at, turn, { high: 1.6, deep: 0.5 })`                                                    |

`picture(m, at, turn, { w, h, seed, colors })` is what posters and screens show, in
two colours. The remainder of `seed` by 6 says what: 0 waves, 1 spots of light, 2 a
skyline under a sun, 3 rays round a dish, 4 dunes, 5 stripes.

## Shop fronts

```ts
const top = shopFront(m, [0, 0, 0], 0, 6.4, {
  trade: "cafe",
  doors: [2], // bays from the left
  open: [2],
  frame: "#4a3a2a",
  board: { rows: [{ words: "COMMON GROUNDS", high: 0.32, light: "front" }] },
  film: [{ bay: 0, rows: [{ words: "EST. 2012", high: 0.08 }] }],
});
```

- `at` is the foot of the middle on the wall. The room needs **no hole** in the
  building: the front stands 13 cm before the wall. It returns the height above
  which the wall is free.
- Trades: clothes food cafe supermarket pharmacy bank phones jeweller salon
  perfumery souvenirs restaurant lobby empty. `room: { … }` changes single values:
  `wall floor ceiling wood goods` colours, `middle` (tables islands racks
  gondolas), `window` (dolls plinths plants seats posters), `lamps` (spots globes
  tubes cones ring), `counter`, `tone` 0 candle to 1 daylight, `bright`, `deep`.
- `high` 3.1, `bay` 1.6, `sill` height of a wall below the glass, `transom` bar over
  the doors, `arch: "round" | "pointed"`, `late: false` dark at night, `shut: 0.5`
  the right half behind shutters, `seed` other goods.
- `name: { words, arabic, … }` sets letters without a board.
- A pane of any shape: `roomPane(m, corners, { room: ROOMS.lobby, wide, high })`.
- `awning(m, [0, 3.2, 0], 0, { wide: 3, out: 1.3, color, stripe, words, round })`,
  `canopy(m, [0, 3.4, 0], 0, { wide: 6, out: 1.4, rods, glass, lit })`,
  `shutter(m, at, 0, { w: 3, h: 3, up: 0.3 })`.

## Furniture

| Part                                                                                          | Example                                                                                                |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Chairs: cane shell metal wood bentwood tub bar cube beanbag                                   | `chair(m, at, turn, { kind: "tub", color: "#8b8377", pad: "#e4dfd2" })`                                |
| Tables, `laid` with candle and plates by a seed                                               | `table(m, at, turn, { shape: "round", size: 0.7, high: 0.74, foot: "tulip", laid: 3 })`, `picnicTable` |
| Sofa, armchair (`long: 0.95`), sunbed                                                         | `sofa(m, at, turn, { long: 1.9, cane: true, pad, pillows: ["#2f6f78"] })`, `sunbed`                    |
| Parasols: square round pagoda; `stand: "arm"`; `closed`; `tilt`; `foot` plate cross drum none | `parasol(m, at, turn, { wide: 3, color: "#ece5d6", rim: "#7a1f26" })`                                  |
| Heater, desk of a waiter                                                                      | `heater(m, at)`, `desk(m, at, turn, { color, lit: "#ffd9a0" })`                                        |
| Fences: glass mesh cloth slats rope rail cross                                                | `fence(m, [[0, 0], [6, 0]], y, { kind: "glass", high: 1.1 })`                                          |
| Benches: stone slats plinth ledge; round a tree                                               | `bench(m, at, turn, { kind: "slats", long: 1.8, back: true })`, `ringBench(m, at, 0.9)`                |
| Bins: slats box round wheels                                                                  | `bin(m, at, turn, { kind: "slats", color: "#8d5d3b" })`                                                |
| Bollards: steel stone iron lamp ball marker                                                   | `bollard(m, at, { kind: "steel", ring: "#ffffff" })`                                                   |
| Bicycles, scooters                                                                            | `bikeRack(m, at, turn, { count: 5 })`, `scooterDock`                                                   |
| Hydrant, cabinet, slatted box, cameras on a post, cone                                        | `hydrant`, `cabinet(m, at, turn, { size: [1.2, 1.3, 0.45] })`, `vent`, `cameraPost`, `cone`            |
| Barriers: concrete plastic hurdle                                                             | `barrier(m, path, y, { kind: "plastic" })`                                                             |
| Kiosk with lit cases; the name goes on `edgeOf(look, side)`                                   | `kiosk(m, at, turn, { size: [3, 2.8, 2.5], wall: "laths", cases: [{ w: 1.8, h: 1.1, y: 0.95 }] })`     |
| Market stall, vendor's cart                                                                   | `stall(m, at, turn, { cloth: "#a3231f" })`, `cart(m, at, turn, { stripe: "#a3231f" })`                 |

`terrace(m, ring, look)` fills an outline of the plan with such sets in rows with
gaps to walk; another `seed` is another terrace, and nothing overlaps:

```ts
terrace(m, ring, {
  y,
  seed: 7,
  aisle: 1,
  gap: 0.7,
  keep: [doorway],
  sets: [
    { seats: 4, share: 2, chair: { kind: "cane" }, table: { shape: "round" } },
    { sofa: { long: 1.9, pad: "#e6e0d3" } },
  ],
  parasol: { wide: 3, color: "#ece5d6" },
  shaded: 0.5,
});
```

## Lamps and light

`lampPost(m, at, turn, kind, { high, color, light, heads })`, arm to +z:

| Kind                      | Where                                                            |
| ------------------------- | ---------------------------------------------------------------- |
| `disc`                    | tilted white disc, beach of JBR and north of Marina Walk         |
| `walk`                    | square rust-brown post with a flat head, The Walk                |
| `iron`                    | black iron with 1 to 4 lanterns, `souk` with pedestal and scroll |
| `bell`                    | yellow glass bell, Old Town                                      |
| `lake`, `cube`            | pierced boxes with a golden or white cube, Burj lake             |
| `needle`                  | mast with a long arm, Boulevard                                  |
| `column`                  | thick steel column with orange flood light                       |
| `crown`, `dome`           | cone with disc, round domes: Jumeirah Lakes Towers               |
| `wings`, `street`, `stem` | car parks, streets, drives                                       |
| `globes`, `low`           | three yellow globes on beach walks, knee-high posts              |

- Walls: `wallLamp(m, [0, 2.3, 0], 0, { kind: "box" })` (box arm lantern ship disc),
  `lantern(m, at, { r, high, hang })`.
- `uplight(m, at, turn, { off: 0.3, high: 4 })` before a wall, `trunkLight(m, at, r)`
  round a trunk, `bulbs(m, points, { gap: 0.6 })` on a sagging wire,
  `litEdge(m, points)` under a step or a seat.
- Own lamps: `lamp(hex, strong)` for what shines, `pool(m, at, wide, hex)` for its
  light on everything around at night, `wash(m, at, turn, { wide, high })` up a wall
  (down it if `high` is below 0), `halo(m, at, turn, { wide })` round a lamp on a wall.

## Green

| Part                                                                                                                          | Example                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Pot with a plant; `under: "trailing"` hangs over the rim                                                                      | `potted(m, at, { plant: "ball", wide: 0.5, high: 0.5 }, turn)`                                                              |
| Pots: round drum bowl jar egg cube tall; made of stone paint clay metal weave                                                 | `potted(m, at, { shape: "jar", wide: 0.7, high: 0.9, color: "#b5673f", made: "clay", plant: "agave" })`                     |
| Plants: ball cone bush grass flax snake agave areca paradise flowers bougainvillea trailing lollipop cypress cactus succulent | in the ground: `plant(m, at, "bush", { wide: 0.8, high: 0.9, green: "ficus", petals: ["white"] })`                          |
| Long planter with a hedge or a row of plants; `legs`, `foot`, `trails`, `made: "laths"`                                       | `planter(m, at, turn, { long: 2, deep: 0.6, high: 0.8, color: "#f1efe9", hedge: 0.5 })`                                     |
| Clipped block with sharp edges, also in blossom; ball                                                                         | `clipped(m, at, turn, { long: 3, wide: 0.6, high: 0.9, green: "lime", petals: ["magenta"] })`, `ball(m, at, { wide: 0.9 })` |
| Hedge along a path, `bare` with brown twigs below as in Jumeirah Lakes Towers                                                 | `hedge(m, [[0, 0], [6, 0]], y, { wide: 0.7, high: 0.8, ground })`                                                           |
| Bed of flowers or ground cover                                                                                                | `flowerBed(m, ring, y, { petals: ["magenta", "white"], stripes: 1 })`                                                       |
| Climber on a wall, or hanging from above                                                                                      | `climber(m, at, turn, { wide: 3, high: 3, petals: ["magenta"], hangs: false })`                                             |
| Leaves along a beam, an arch, a railing                                                                                       | `vine(m, [[0, 2.6, 0], [4, 2.6, 0]], { petals: ["pink"] })`                                                                 |
| Small trees: olive frangipani cloud round, `lit` from below; a frangipani is `bare` in winter                                 | `tree(m, at, "olive", { high: 3.2, wide: 2.2, lit: "#ffd9a0" })`                                                            |
| Palms: date with cut stubs, washingtonia, royal                                                                               | `palm(m, at, "royal", { high: 9 })`                                                                                         |

Greens: box ficus olive dark grey lime straw. Petals: magenta pink white red orange
yellow purple coral or `#rrggbb`. Trees of the streets come with the map; plant only
what the map does not have.

## Instead of older parts

- Words: use `letters` and `rows` instead of `words` (jbr-words), `name` (jlt-kit) and
  the painters of old-signs, market-signs, d3-signs, myriad-signs and uptown-signs.
  Each of those is a picture and a drawing of its own. Existing ones may stay.
- Shops: `shopFront` instead of flat `shop` panes where one can walk past. `Site.front`
  (blue-kit) is still right above the ground floor and along motorways.
- Keep using: the orange bench, grey bin and railings of marina-walk-kit, railings of
  downtown-kit and lake-kit, `Growth` of academic-core-flowers for large flowering
  towers, `hedge`, `bed`, `looseBed` of garden-hedges where the leaves must be as fine
  as at Cluster M.

## Good to know

- Light on the ground (`pool`) is drawn into the map of lamp light, which is made
  anew when the viewer has moved 26 m or the tiles change, see lamp-light.ts.
- After adding models run `scripts/dubai-map/bodies.mjs`, as for all models.
- Nothing may lie closer than 1.2 cm to something else in the same plane; words and
  shades take care of themselves.
- What it costs: a terrace with 20 chairs, 5 parasols, 4 planters, 2 lamps and a
  front of 12 m is 6,900 triangles and 4 drawings of its own near by, 1,900 triangles
  and none beyond 430 m. The whole kit adds 60 KB (gzip) to the worker.
