# Described towers

The game draws most towers by rule from their type and size. A tower that people know by its shape can be described
instead: 15 to 60 lines of plain data in `towers/<area>.json`, no code. From them the game builds its outline, its walls
with windows, balconies, frames and fins, its podium and its crown.

- `towers.py` puts the descriptions into the map tiles they stand in and takes out the buildings they replace. It takes
  seconds; `tiles.py` calls it at its end.
- The worker of the game builds the towers together with their tile, see `src/features/games/dubai-drive/towers`. Walls go
  into the mesh of all other buildings and cost no further draw call. Balconies, thin fins and strips are real within
  about 500 m and painted on the wall beyond.
- `tests/dubai-drive-towers.test.mjs` checks the words, the triangles, that no two walls lie in one plane, and that nothing
  stands in a neighbour or on a street.

```bash
export DUBAI_WORK=/path/to/the/map/data
python scripts/dubai-map/towers.py --check       # reads all descriptions, writes nothing
python scripts/dubai-map/towers.py 29_19         # one tile, without the far view of the city
python scripts/dubai-map/towers.py               # all tiles that hold a described tower, and the far view
node --test tests/dubai-drive-towers.test.mjs    # everything that may be wrong, tower by tower
pnpm exec biome check --write scripts/dubai-map/towers
```

## From a photograph to a description

1. **Find the building.** `id` is the first eight characters of its number in the map data. Several numbers in a list make
   one description replace several outlines, for twins on one podium or a tower the map has cut in pieces.
2. **Find out what stands there today.** Two photographs from different sides are the least: one from the street up, one
   from far or from the air. Note where they come from and when they were taken. Shape and colour of an old photograph
   hold if nothing was rebuilt, names and signs may not.
3. **Compare with the outline on the map.** It is often the whole plot: a podium of three to six storeys fills it, and the
   tower on it is half as large. Aerial pictures and shadows tell.
4. **Count, then measure** (next chapter), and write the description from the ground up: storeys, podium, tower, crown,
   then skins.
5. **Check and look.** From the place of the photograph the two have to look alike: outline first, then the pattern of
   light and dark, then colours. Look also from behind, from above and from far away.

What no picture shows stays plain, and `guess` says so.

### Measuring on a photograph

Take an upright photograph from the pavement and read rows of pixels at things whose height you know: the pavement (0 m),
the edge of the podium, the main roof. A row `y` in a picture `H` pixels high lies `a = atan((H / 2 - y) / f)` above the
middle, where `f = H / 2 / tan(fov / 2)`. An eye 1.7 m above the street, `D` metres away and tilted by `t`, sees there the
height `1.7 + D * tan(t + a)`. Two known rows give `D` and `t`, a third one the lens (`fov`: 66 degrees for a telephone held
upright). Every other row then tells its height.

- **Storeys** first: count them, never divide. Usual heights are 4.5 to 6 m for the ground floor, 3 to 4 m for parking, 3.2
  to 3.5 m for flats, 3.3 to 3.7 m for hotels, 3.9 to 4.2 m for offices. `floors` has to add up to `height`, the main roof,
  within 4 %. Lists of tall buildings give the tip of the crown, not the roof.
- **Widths** come from the outline on the map or from a photograph taken square to the wall. On a slanted one count doors
  and windows: they are equally wide in reality.
- **Colours** are read off walls in the sun, never in the shade, and off glass halfway up, where it does not mirror the sky.
  The game adds sunlight and haze again and compensates for them.
- **Compass**: `front` is the bearing the front looks _to_. The sun stands in the south at noon, so a wall in full light on
  a photograph from noon looks south.

### Worked example: Wembley Tower, Jumeirah Village

On the map the whole plot of 70 by 39 m is 72 m high. A photograph of 733 by 1100 pixels from the pavement in the south
shows a grey podium and on it a cream tower with blue corners and red frames. Rows read off it:

| Row | What                      | Height                                               |
| --- | ------------------------- | ---------------------------------------------------- |
| 999 | pavement                  | 0 m, known                                           |
| 857 | edge of the podium        | 10.8 m, known: a ground floor and two of parking     |
| 243 | main roof, nearest corner | 72 m, known: 21 storeys, and the map says the same   |
| 712 | red frames begin          | 23 m: a little above the floor of the seventh storey |
| 232 | edge of the parapet       | 73.4 m, so it is 1.4 m high                          |
| 222 | upper edge of the frames  | 75 m, 3 m above the roof                             |

The three known rows say: 94 m away, 53 degrees from top to bottom, looking at a point 38 m up. The tower takes 40 of the 70 m of the
podium, on its narrow side 27 of 39. Counted along its long side from the left: a balcony round the corner, two windows,
a strip of blue glass, a recessed row of balconies, two windows, a corner balcony.

```json
{
  "id": "5952701b",
  "name": "Wembley Tower",
  "front": 146,
  "floors": [[1, 4.4], [2, 3.2], [18, 3.4]],
  "height": 72,
  "skins": {
    "grey": { "is": "wall", "color": "#a9a196", "joints": [1.8, 0.8] },
    "slot": {
      "is": "slats",
      "color": "#a9a49c",
      "back": "#2a2927",
      "size": 0.7,
      "share": 0.62
    },
    "shop": {
      "is": "lobby",
      "color": "#8b857d",
      "glass": "#262a2c",
      "each": 7
    },
    "blue": {
      "is": "glass",
      "color": "#2b78a8",
      "glass": "#1f86c4",
      "each": 1.4,
      "band": 0.15
    },
    "cream": {
      "is": "windows",
      "color": "#efe7da",
      "glass": "#35679a",
      "each": 2.6,
      "size": [1.2, 1.4],
      "sill": 0.9
    },
    "open": {
      "is": "loggia",
      "color": "#efe7da",
      "glass": "#2c3a46",
      "rail": "glass",
      "each": 5,
      "size": [4.7, 2.8]
    },
    "corner": {
      "is": "balcony",
      "color": "#e9e0d1",
      "glass": "#3a5f80",
      "rail": "glass",
      "tint": "#2f6f96",
      "deep": 1.4
    }
  },
  "parts": [
    {
      "plan": { "map": 0 },
      "to": 3,
      "sides": "grey:2 *x(slot:11 grey:2)",
      "levels": [
        {
          "from": 0,
          "to": 1,
          "sides": { "front": "grey:2 shop grey:8", "all": "grey" }
        }
      ],
      "words": [
        {
          "text": "WEMBLEY TOWER",
          "side": "front",
          "u": 35,
          "at": 2.35,
          "high": 0.8,
          "color": "#ffffff"
        }
      ]
    },
    {
      "plan": [40, 27],
      "from": 3,
      "sides": {
        "long": "corner:3.6 cream:7.4 blue:1.4 corner:8.4 cream:7 corner:4 cream",
        "ends": "blue:5 cream:2.6 open:5.2 cream:1 open:5.2 cream:2.6 blue"
      },
      "frames": [
        {
          "side": "left",
          "u": [4.8, 21.8],
          "from": 6.6,
          "over": 3,
          "bar": 1.1,
          "out": 0.9,
          "color": "#a82832"
        }
      ]
    }
  ],
  "source": "photographs after completion in 2022, seen in December 2026"
}
```

The whole description stands in `towers/jvc.json`: it only adds frames on the other sides, darker colours of the lowest
floors and the recess of the middle balconies.

## The tower

| Word     | Meaning                                                                                        | Example                                                                |
| -------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `id`     | building or buildings of the map it replaces                                                   | `["554a15f8", "eadee860"]`                                             |
| `name`   | its name today                                                                                 | `"Hadley Heights"`                                                     |
| `at`     | its middle; without it that of the outline                                                     | `[25.0584, 55.2112]`                                                   |
| `front`  | bearing its front looks to; without it across the longest side                                 | `146`                                                                  |
| `floors` | from the street up: how many storeys of which height                                           | `[[1, 5], [4, 3.6], [22, 3.3]]`                                        |
| `height` | main roof in metres as measured, compared with `floors`                                        | `72`                                                                   |
| `skins`  | the looks of its walls, by names of your own                                                   | see below                                                              |
| `parts`  | its bodies: podium, tower, upper tower ...                                                     | see below                                                              |
| `road`   | why a street of the map may run through it, where the map is older than the tower              | `"a lane from before 2023"`                                            |
| `source` | where the pictures come from and from when                                                     | `"press photographs, 2024"`                                            |
| `guess`  | what no picture shows                                                                          | `"the back of the podium"`                                             |
| `seen`   | which sides pictures show                                                                      | `"south and west"`                                                     |
| `photos` | notes of the author about photographs: file, bearing and metres they were taken from, aim, fov | `[{ "file": "a.jpg", "from": 196, "away": 97, "aim": 39, "fov": 53 }]` |

A tower has axes of its own. Stand before its front: `x` runs to your right, `z` towards you. Lengths are metres. Heights are
**storeys counted from the street**: 0 is the street, 5 the floor above five storeys, 5.5 half a storey higher.

## Parts

A part is one body between two heights. Parts may stand on, beside or in each other; what is hidden costs only triangles.

| Word                                         | Meaning                                                                                               | Example                                           |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `plan`                                       | its outline, see below                                                                                | `[40, 27]`                                        |
| `from`, `to`                                 | storeys; without them from the street to the topmost one                                              | `"from": 3, "to": 21`                             |
| `high`                                       | metres instead of `to`, for bodies without storeys                                                    | `6`                                               |
| `at`                                         | its middle from that of the tower, right and front                                                    | `[-8, 2.5]`                                       |
| `turn`                                       | degrees clockwise as seen from above, against the tower                                               | `15`                                              |
| `sides`                                      | what its walls are made of, see below                                                                 | `{ "front": "blue", "all": "cream" }`             |
| `levels`                                     | other walls between two heights; what they leave out stays, later ones win                            | `[{ "from": 9, "to": 10, "sides": "dark" }]`      |
| `roof`                                       | colour of the roof                                                                                    | `"#b5ada0"`                                       |
| `rim`, `rimColor`                            | height of the parapet, 1.2 m without it, and its colour. Other parts on the roof have none under them | `"rim": 1.1, "rimColor": "#8d867c"`               |
| `taper`                                      | size at the top as a share of that at the foot, or two shares for width and depth                     | `0.8`                                             |
| `lean`                                       | metres the top stands off to the right and to the front                                               | `[0, 4]`                                          |
| `twist`                                      | degrees the top is turned against the foot                                                            | `90`                                              |
| `turnEach`                                   | every storey a slab of its own, turned a little further; costs a body per storey                      | `3`                                               |
| `frames`, `fins`, `lines`, `boxes`, `plates` | things fixed to the walls, see below                                                                  |                                                   |
| `crown`                                      | things on the roof, see below                                                                         |                                                   |
| `words`                                      | letters on a wall, see below                                                                          |                                                   |
| `garden`                                     | roof of a podium: `color` or `lawn`, a `pool` (width, depth) `at` a place, `palms` along the edge     | `{ "pool": [18, 6], "at": [0, -9], "palms": 12 }` |

### Plans

| `plan`                                 | Shape                                                                                     | Its sides                        |
| -------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------- |
| `[40, 27]`                             | rectangle, width and depth                                                                | `front`, `right`, `back`, `left` |
| `32`                                   | circle, by its diameter                                                                   | `around`                         |
| `{ "oval": [44, 24] }`                 | ellipse                                                                                   | `around`                         |
| `{ "map": 0 }`                         | the outline on the map, wider by so many metres, or smaller below 0                       | `1`, `2`, `3` ...                |
| `{ "points": [[-9, 5], [9, 7], ...] }` | any outline, corners one after the other                                                  | `1`, `2`, `3` ...                |
| `{ "arc": [30, 46, 120] }`             | piece of a ring: radius behind and in front, degrees                                      | `front`, `right`, `back`, `left` |
| `{ "gear": [18, 15, 12, 0.6] }`        | round with bays: radius outside and inside, how many, how much of the way round they take | `tooth`, `flank`, `valley`       |

- `front` and `back` together are `long`, `right` and `left` together `ends`. `all` is every side. The most exact name wins.
- Sides of outlines are numbered from the longest one that looks to the front, on to the right. They also answer to `front`,
  `right`, `back` and `left` by the way they look: several may.
- `"round": 4` rounds the corners, `"cut": 3` cuts them off. These pieces are called `corners`.
- `"notch": [3, 4]` takes a rectangle out of every corner, 3 m along the front and 4 m along the side;
  `{ "fl": [3, 4], "br": [3, 4] }` only out of the front left and the back right one. These walls are called `notch`.
- `"bow": { "front": 2.5 }` lets a side swell out by 2.5 m in its middle, below 0 inwards.

### Fields of a side

A side is written from **left to right as somebody outside sees it**: `"corner:3.6 cream:7.4 blue"`.

| Written              | Means                                                          |
| -------------------- | -------------------------------------------------------------- |
| `cream`              | the skin `cream` on all that is left of the side               |
| `cream:7.4`          | 7.4 m of it                                                    |
| `cream*2 blue`       | two shares of what is left, and one                            |
| `3x(open:5 cream:1)` | three times                                                    |
| `*x(open:5 cream:1)` | as often as it fits in; lengths stretch a little until it does |

Whole windows and doors always fit into a field: a field of 5 m with `"each": 2.4` gets two of 2.5 m.

## Skins

`is` says what a wall is. All of them know `color` and `out`: metres the field stands out of the wall, or lies back in it
below 0. The sides of what stands out come by themselves.

| `is`      | What                                    | Knows besides                                                                                                                |
| --------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `wall`    | plaster, stone, concrete, metal panels  | `joints` width and height of panels, `metal`                                                                                 |
| `windows` | wall with holes                         | `glass`, `each`, `size`, `sill`, `deep`, `tall`, `mirror`, `metal`                                                           |
| `glass`   | glass from floor to floor               | `glass`, `each`, `band`, `deep`, `mirror`, `tall`, `metal`; `color` is that of its lines                                     |
| `balcony` | balconies in front of glass doors       | `glass`, `each`, `share`, `rail`, `edge`, `tint`, `deep`, `band`, `gap`, `wave`, `round`, `join`, `every`, `mirror`, `metal` |
| `loggia`  | balconies behind the line of the wall   | `glass`, `each`, `size`, `rail`, `tint`, `sill`, `band`, `deep`, `metal`                                                     |
| `decks`   | open parking storeys                    | `each` column, `band` height of the parapet                                                                                  |
| `slats`   | bars: louvres of a car park, screens    | `size` from bar to bar, `share` that is bar, `way`, `back`, `metal`                                                          |
| `holes`   | pierced screens, arabesque walls        | `size` from hole to hole, `share` that is solid, `form`, `back`, `metal`                                                     |
| `checks`  | panels of two colours by turns          | `size`, `back`, `metal`                                                                                                      |
| `shops`   | shop windows, lit in the evening        | `glass`, `each`, `band` above them                                                                                           |
| `lobby`   | high panes of an entrance hall, lit     | `glass`, `each`, `band` above them                                                                                           |
| `lit`     | a strip that shines at night            | `share`: how brightly                                                                                                        |
| `raw`     | concrete frame of a building site       | `each` column, `share` of bays already walled up, `back`                                                                     |
| `net`     | building site under a green or blue net |                                                                                                                              |
| `green`   | climbing plants                         |                                                                                                                              |

| Word     | Meaning                                                                                                        | Example                                  |
| -------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `color`  | wall, bars or lines, in the sun                                                                                | `"#efe7da"`                              |
| `glass`  | glass as seen from the street                                                                                  | `"#35679a"`                              |
| `back`   | what shows through gaps, or the second colour                                                                  | `"#2a2927"`                              |
| `each`   | metres from one window, door, line or column to the next                                                       | `2.6`                                    |
| `size`   | a window or a panel, width and height; or metres from bar to bar                                               | `[1.2, 1.4]`                             |
| `sill`   | metres from the floor to the glass                                                                             | `0.9`                                    |
| `deep`   | metres the glass lies back, or a balcony stands out                                                            | `1.4`                                    |
| `tall`   | storeys that one window joins                                                                                  | `2`                                      |
| `band`   | height of the solid strip at every floor; of a solid rail; of the slab under a glass rail                      | `0.3`                                    |
| `mirror` | how much glass mirrors: 0 clear, 1 tinted, 2 a mirror                                                          | `2`                                      |
| `share`  | how much of it is solid or lit, or how much of a balcony's back wall is glass, 0 to 1                          | `0.6`                                    |
| `way`    | way of slats: `level`, `upright`, `waves`                                                                      | `"upright"`                              |
| `form`   | form of holes: `square`, `round`, `diamond`, `hex`                                                             | `"hex"`                                  |
| `rail`   | `solid`, `glass` or `bars`                                                                                     | `"glass"`                                |
| `edge`   | slab and solid rail of a balcony; without it `color`                                                           | `"#e9e6dd"`                              |
| `tint`   | colour of glass rails; without it `glass`                                                                      | `"#2f6f96"`                              |
| `every`  | balconies on every n-th floor only                                                                             | `2`                                      |
| `gap`    | balconies with gaps: one every `each` metres, `wide` of them open, moved by `shift` metres from floor to floor | `{ "each": 9, "wide": 3, "shift": 4.5 }` |
| `wave`   | the edge swings: metres in and out, over how many metres, moved on per floor by this share of a wave           | `[0.8, 14, 0.25]`                        |
| `round`  | metres over which both ends of a balcony curve back to the wall                                                | `2`                                      |
| `join`   | `false`: a balcony ends at the corner. Otherwise it runs on where the next side begins with the same skin      | `false`                                  |
| `out`    | metres the whole field stands out, or lies back below 0                                                        | `-0.8`                                   |
| `joints` | panels with fine joints, width and height                                                                      | `[1.8, 0.8]`                             |
| `metal`  | gloss of metal instead of plaster                                                                              | `true`                                   |

## Things on the walls

All of them take `side`, and `color` or the name of a `skin`. `u` counts metres from the left end of the side, below 0 from
its right end. `from` and `to` are storeys, `over` metres above the roof, `out` metres in front of the wall.

- **`frames`**, a border round some fields, open below or `closed`; `bar` is its width, `deep` how far it reaches back:
  `{ "side": "left", "u": [4.8, 21.8], "from": 6, "over": 3, "bar": 1.1, "out": 0.9, "deep": 3.4, "color": "#a82832" }`
- **`fins`**, upright: `each` so many metres or at the places in `u`. They are real only near the viewer unless they are 0.8 m
  `wide` or `"far": true`: `{ "side": "long", "each": 3.2, "wide": 0.3, "out": 0.6, "over": 2, "color": "#f2efe8" }`
- **`lines`**, level strips round the part or on one `side`, at `every` storey or `at` some; `high` in metres, centred on the
  floor. Real only near the viewer below 1 m unless `"far": true`: `{ "at": [12, 24], "high": 1.2, "out": 0.4, "color": "#c9a45c" }`
- **`boxes`**, bays: `{ "side": "front", "u": [6, 12], "from": 4, "to": 20, "out": 1.5, "skin": "blue" }`
- **`plates`**, flat slabs cut to a shape: gables, blades, gates. `points` are metres along the side and above the roof of the
  part (below 0: down in front of the wall), `holes` along, above and radius, `thick` its thickness. With `across` it stands
  across the side, that many metres from its left end, and its points count outwards:
  `{ "side": "front", "points": [[0, -20], [6, -20], [6, 9], [0, 14]], "thick": 0.8, "out": 0.8, "color": "#efece4" }`
- **`words`**: `{ "text": "NOVOTEL", "side": "front", "u": 12, "at": 1.5, "high": 1.5, "color": "#22335c" }`. `u` and `at`
  (storeys) are the middle, `high` the height of the letters, `on` the colour of a board behind them. Only what is
  there today, letter by letter, and **never above the edge of a roof**: the test refuses it.

## Crowns

Things on the roof of a part. `at` and `turn` place them, `up` lifts them, `plan` is a rectangle or a diameter; without it
they follow the part, `out` metres wider.

| `is`      | What                                                                                   | Example                                                              |
| --------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `box`     | a smaller body: machine room, penthouse; with `skin` or `color`                        | `{ "is": "box", "plan": [14, 9], "high": 4.5, "color": "#d9d2c4" }`  |
| `lid`     | a flat roof held `up`, with posts `each` so many metres                                | `{ "is": "lid", "up": 5, "out": 1.2, "thick": 0.8, "each": 7 }`      |
| `screen`  | a wall around the roof                                                                 | `{ "is": "screen", "high": 6, "thick": 0.4, "skin": "slot" }`        |
| `pergola` | a frame with slats, open to the sky                                                    | `{ "is": "pergola", "plan": [18, 10], "up": 3.5, "each": 1.2 }`      |
| `posts`   | a row of uprights along the edge                                                       | `{ "is": "posts", "high": 2.6, "each": 3.4, "wide": 0.3 }`           |
| `comb`    | blades across the roof                                                                 | `{ "is": "comb", "each": 1.85, "wide": 0.35, "high": 4.2 }`          |
| `wedge`   | a body with a slanted top: heights over front left, front right, back right, back left | `{ "is": "wedge", "corners": [15, 1, 0, 6], "skin": "blue" }`        |
| `hip`     | a tiled roof with four slopes                                                          | `{ "is": "hip", "high": 5, "out": 1.4, "color": "#8a6a52" }`         |
| `dome`    | half a ball or flatter                                                                 | `{ "is": "dome", "wide": 12, "high": 7, "color": "#c9b27a" }`        |
| `spire`   | a needle                                                                               | `{ "is": "spire", "at": [0, 0], "high": 32, "wide": 1.2 }`           |
| `helipad` | a round deck on a column                                                               | `{ "is": "helipad", "wide": 22, "up": 5 }`                           |
| `crane`   | a tower crane; `high` above the roof, `arm` its reach                                  | `{ "is": "crane", "at": [9, 0], "high": 22, "arm": 48, "turn": 40 }` |

## Common mistakes

- **The whole plot at full height.** The outline on the map is the podium, or even the garden. Give the podium
  `{ "map": 0 }` and the tower a plan of its own.
- **Left and right.** Sides are read from outside, so the back runs the other way round than on a picture of the front.
- **A front turned round.** It is the bearing the wall looks to, not the one you look along: a photograph taken from the
  south shows a front of 180.
- **Two walls in one plane.** Parts and `boxes` that end on the same line flicker. Let one stand 5 cm back, or give them one
  common edge and no overlap.
- **`fields of front need 58 m, it has 8.9`.** An outline has several sides that look to the front. Name them by number.
- **Rails of bars and waves everywhere.** They cost most triangles. A tower may have 1,400 from afar and 9,000 near by.
- **`height` from a list of tall buildings.** It names the tip of the mast. Measure the roof, and let the crown come on top.
- **Windows instead of balconies.** Seen from the street, dark stripes with a pale line below are balconies.
- **Colours of a hazy photograph.** Far towers look pale and blue. Read colours off a near picture in the sun.
- **A finished tower that is still a building site.** Look for its date of completion. Building sites get `raw`, `net` and a
  `crane`; nobody lives there, so no windows are lit.
