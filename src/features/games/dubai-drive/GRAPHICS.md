# How Dubai Drive draws the city

Everything runs in the browser. No picture of a real place is used as a texture:
surfaces, leaves and signs are drawn by code when the game starts.

## One slider

`quality.ts` turns one number into everything that costs time or memory: 0 is
"Performance", 1 is "Quality". "Auto" picks the number from the graphics card.
Moving the slider changes the standing city at once. Only a world that started
below 17 %, on a weak device, is made anew when much more is asked for.

|                                      | 0 %    | 33 %  | 67 %   | 100 %  |
| ------------------------------------ | ------ | ----- | ------ | ------ |
| Most pixels drawn                    | 0.95 M | 1.9 M | 3.7 M  | 8.3 M  |
| Trees with every leaf up to          | 45 m   | 80 m  | 150 m  | 260 m  |
| Kerbs, signs and furniture up to     | 150 m  | 230 m | 380 m  | 620 m  |
| Real balconies and shop fronts up to | 100 m  | 180 m | 280 m  | 420 m  |
| Real buildings up to                 | 1.4 km | 2 km  | 2.9 km | 4 km   |
| Live reflections of the city         | none   | 64 px | 128 px | 256 px |

Distances are taken through the air, so they also hold for a view from above.
Parts of landmarks go by their size on the screen: they vanish at a few pixels.
`extent` in `layers.ts` gives that size; things drawn many times over, such as
the 275 m of the Dubai Fountain, count as a whole.

`governor.ts` watches every frame. When frames come late, or the graphics card is
busy for more than about 15 ms, it goes down a ladder: resolution first, then
reflections, then corner shadows and distances. It climbs back when there is
room. With a quality the player chose, only the resolution gives way, by 22 % at
most. A frame at 60 per second lasts 16.7 ms, so a few stay free for driving.

## One frame

1. `lamp-light.ts` (night): lamps and lit shop fronts are drawn once from above into two
   maps of light on the ground, side by side in one picture: a sharp one 420 m wide and a
   coarse one of 1.8 km for all that is seen from further off or from the air. All
   materials read them (`lampLight`, `strayLight`); only beyond them light is made up.
   The lamps of hand-made models are part of it: `scripts/dubai-map/bodies.mjs` finds every
   surface with the finish `lamp` (33,000 of them) and writes `public/dubai/lamps.bin`,
   `landmarks/lights.ts` lets them shine, glow and draw lines on still water, long before
   the model itself is built.
2. `reflections.ts`: one of six sides of a small view of the city, for glass and
   water. Phase 2 can hand the same view to the paint of the car.
3. Shadow maps, at most one per frame: street, district and the metres around the
   viewer. `layers.ts` decides what throws shadows into which.
4. `pipeline.ts`: the city in high dynamic range, soft corner shadows, glow, tone
   mapping and sharpening.
5. `still-water.ts`: the towers upside down, only near the lakes and the Marina.

## Main roads

`verges.ts` draws what stands beside and above the main roads: guard rails with a real
W profile, New Jersey walls, fences, seven kinds of lamps in their measured height,
bent gantries with their plates, hatching where ramps part, yellow boxes. The map
decides where (`scripts/dubai-map/roadsides.py`); the page only knows codes.

- Rails, walls, gantries and big boards belong to the tile and go at 650 m. Posts,
  borders and arrows of the plates go at 240 m, lettering, hatching and the ground of
  the medians with the furniture of the street.
- A lamp is one instanced mesh per kind, stretched to its height. Its pool of light
  grows with it: a mast of 25 m lights 160 m of road.
- Lettering is drawn at 72 pixels to the metre and only where there are letters; the
  rest of a long plate borrows one pixel of its colour.
- Two carriageways in one plane would flicker. The map build moves them apart, and where
  a ramp begins or ends in the lanes of its road it says which of them lies on top
  (`under` in `roads.ts`).

## Light, air and colour

The look was measured, not guessed: brightness, contrast and colour by distance, in
photographs taken from the air on clear winter days and in the game from the same
spots. Everything here is a number or a few operations in shaders that ran before;
there is no extra pass. `suns` in `world.ts` holds one set of values for each time of
day: morning, day, afternoon, sunset, dusk and night.

- **Tone curve** (`grade` in `shaders.ts`): shadows fall away with a power of 1.5,
  mid-tones are straight, white walls end at 96 %. The shadows are deepened by their
  brightness, never colour by colour: that made sand in the shade blue-black and the
  undersides of bridges orange. On 130 street pictures 3 to 6 % of the dark pixels are
  warm; it was 31 % in the game. At noon the light of the sky is an eighth of that of
  the sun; ground in the shade also gets some back from sunlit walls and sand
  (`skyLight`). Sun is 4.5 times as bright as shade on grey surfaces, as on photographs.
- **Air** (`airLeft`): the usual law thins with the distance, but its strength grows
  over the first eight kilometres. So towers stay crisp up to 2 or 3 km and sink into
  dust beyond. The dust comes from the desert: the air is 1.15 times as thick towards
  the south-east as on average over the city, and half as thick over the sea.
- **Sky** (`skyColor`): two colours for the horizon, `uHorizon` over the desert and
  `uSeaward` over the sea, and a blue that deepens fast above them. Water, glass and
  the air all take their light from it.
- **Morning and afternoon** have the sun 13 degrees above the horizon: long shadows, warm
  light on one side of every street and a paler sky, as on photographs of the Marina at
  half past four in December.
- **Sunset** is the quarter of an hour after it, measured on eight photographs taken
  in JLT, by height and by direction from the sun, which stands a degree below the
  horizon in the west-south-west (`disc`). The clear sky is strong orange over that
  place up to 5 degrees, cream at 10, and blue-grey from 25 on, darker with the height
  and never lilac (`uDusk` in `skyColor`). Nearly all light comes from the whole sky,
  and asphalt and paving mirror the west where they are seen at a flat angle
  (`skySheen`). The first lamps burn but light nothing yet.
- **Dusk** is half an hour later: a violet sky that turns to rose along the horizon, all
  lamps lit, and towers about half as bright as the sky. Sky and towers were measured on
  a photograph of the lakes with Almas Tower.
- **Shade under trees**: plants do not take part in the light that all else gets from the
  picture of the sky, so wood and leaves get it as a factor (`through` in `foliage.ts`).
  A stem in the shade is a sixth as bright as a pale wall beside it, as on photographs.
- **Paving** keeps its single stones only as long as each is larger than a few pixels
  (`gUnit` in `street-ground.ts`); beyond, the mean of joints and stones is left. Before,
  brick and herringbone broke up into dots and arcs that crawled with every step.
- **Windows** of hand-made houses each have a number of their own that follows from their
  place: it draws curtains and blinds by day, tilts the panes a little, so that no two
  mirror the same, and lights a room of its own at night (`coat.ts`).
- **Mirror glass**: glass walls with hardly any solid part between the panes are one flush
  skin. Each pane swells or sinks a little and has faint waves from the rollers it was
  made on, so the houses opposite show broken and wavy as on photographs. The live view
  of the city that glass shows (`reflections.ts`) holds the hand-made houses as well,
  as long as they are more than a few pixels large in it (`GRAIN` in `quarter.ts`).
- **Night** follows 262 photographs of lakes, streets and towers after dark. Their mean
  colour strength is 15 (CIELAB C\*), a fifth of the picture is strongly coloured, and in
  busy streets only 2 to 4 % is nearly black. So the tone curve keeps colours after dark
  (`late` in `grade`), the sky is deep blue and paler along the horizon, clouds are lit
  from below, and what lamps shine at throws light back at hedges, trees and walls
  (`strayLight`, the lamp map read coarsely). High above the streets little of the city's
  glow is left (`gDim`). Asphalt stays dark, lane lines and lamps stand out.
- **Lit rooms** at night are 3 to 14 % of the panes, half of them dim, one in ten bright,
  each with its own colour (`roomLight`): homes from orange to yellow, offices mostly white
  with a touch of green or blue, lit from the ceiling, in groups as wide as a room. Far
  off, where a pixel holds many rooms, groups keep their own mean, so nothing sparkles.
- **Weather** (`weather.ts`, chosen in the panel, `World.setWeather`): each kind changes the
  light of the hour (`under`) and a few uniforms. Morning fog lies on the ground up to about
  100 m with a rolling top, so that towers stand out of it (`fogLeft`, `fogLight`,
  `fogSun`); the dust of a storm is the same, thinner and 1.5 km high. Both are brighter
  overhead than along the ground. Rain covers the sky, darkens the ground and stands in its
  hollows (`soak`), where the small mirror picture of the lakes now lies in the street in
  place of the plain sky. The haze of summer is thicker air under a sun overhead. Under a
  clear sky nothing of this costs anything.
- **Dry under a roof**: on a rainy day light falls from straight above, so the shadow maps
  that exist anyway tell what lies under a bridge, an arcade or a canopy. Level ground looks
  around itself in them (`rained`): it stays dry, with a soft edge 2 m wide, while masts and
  signs keep nothing dry. Drops ask the same map where they are and end there
  (`Rain.shelter`). Leaves are left out of the maps in the rain, because it drips through.
- **What weather is measured on**: 47 press photographs of Dubai. Dust is nearly grey
  there, not orange, and takes half of all contrast on 0.5 to 1.2 km. Fog is a cool grey, a
  third brighter overhead, and half of the contrast is gone after some 90 m. Rain hardly
  dims the distance: Burj Khalifa keeps more than half of its contrast from Al Quoz.
- **Lakes and canals** at night are black and draw every lamp out into a long line: the
  small mirror picture is smeared up and down once (`still-water.ts`), and nearby each
  ripple shows a sharp piece of it. Lamps on promenades light their ground and the water.
- **Lit rooms** at dusk are one in twelve of those lit at night, 1 to 2 % of the panes,
  dim and warm, none in fronts of mirror glass; shops and lobbies are lit. A finish of
  its own that lights panes must use `EARLY`, `awake` and `early` from `shaders.ts`.
- **Sea** (`seaColor`): the satellite's picture with its contrast raised, turquoise
  where sand shines through and nearly black green in deep water, with streaks along
  the wind. Seen from above, waves show by their lit backs, and the steepest carry a
  white cap. Water leaves out the sheen that all other materials have, because it
  mirrors the sky itself: at dusk twice as strongly as by day, gold in the west and
  blue-grey elsewhere. At night the sea in front of the city carries its lights.
- **Glass** more than 300 m from the viewer fades from the live reflection, which was
  taken elsewhere, to plain sky above and pale ground below.
- **Leaves** are dark. What looks like one closed mass from the air is trees whose
  ground is dark as well: every crown darkens the surface map (`paintSurface`).
- **Trees where they are** (`greens.ts`): a worker reads from the photo of the ground
  which of its 8 m spots are groves and which are lawns. Groves are filled up crown to
  crown, lawns lose most of the trees that were spread over them, and villas get up to
  eight plants each. There are about as many plants as before.
- **Roofs** (`facade.ts`): four kinds of surface in fields of different age. Chillers
  and tanks are real up to about 150 m and painted with their shadows beyond.
- **Roads** (`road-material.ts`): from black to pale grey by kind, lanes and quarter,
  smoother where wheels run, with dust and a dark line along the kerb. From 17 % on,
  lamps at night draw soft streaks on them towards the eye.
- **Contact** (`pipeline.ts`): the corner shadows work at half size and must read the
  depth in the middle of a texel (`centre`). On the border between two, flat ground
  gets stripes. In the sun 30 % of them still count, so that posts and kerbs stand on
  the ground instead of floating above it.
- **Nearby**, plaster and concrete are uneven and sandy (from 50 % on with a finer
  grain), hedges are bare at the foot, and paving has dark joints. Leaves mirror almost
  nothing: the far side of a crown would turn grey.

To tune it, look at several photographs of the same light, and at the numbers for
0.5, 1, 2, 4 and 8 km. Landmarks give their colours as seen in daylight; with a new
light they need no change.

## Water

- The map stores how sheltered each stretch of water is (`still.py`, `aStill`): the
  open sea has swell, surf and beaches; ponds, canals, the Marina and the Creek lie
  still, mirror what stands around them and have a narrow bank instead of a beach.
- The Marina and the basin of the Mall of the Emirates lie deeper below their quays
  than the terrain could fall. There a lid at the height of the quays keeps the
  ground from being drawn (`openings.ts`) and the model brings the water. The lid is
  never cut off at the near end of the picture, and once the eye is below it, between
  the quays, the ground is left out everywhere but where one looks out through the lid.
- Look at any change here from 2 m above the water as well as from the air.

## What moves

`wind.ts` is the only wind: a north-westerly off the sea, about half as strong at
night, calmer between tall buildings and stronger at the shore. It follows from
the clock alone (`breeze`), and three trains of gusts, 60 to 150 m from front to
front, travel with it (`gustAt`, the same function in shaders and in the page, so
sounds can follow it too). Everything below is worked out by the graphics card
from these few shared uniforms; nothing is computed or uploaded per object.

| What                                            | Where                              | From |
| ----------------------------------------------- | ---------------------------------- | ---- |
| Stems bend, boughs and fronds swing, leaves     | `foliage.ts`                       | 0 %  |
| flutter, up to the distance of leaves; grass    | `near-ground.ts`                   |      |
| Pictures of distant plants lean as their plants | `foliage.ts`                       | 17 % |
| Swell, chop and ripples in patches of gusts     | `materials.ts`                     | 0 %  |
| Breakers, foam, wet sand, slapping at walls     | `surf.ts`                          | 0 %  |
| High veils and one sheet of small clouds        | `materials.ts`                     | 0 %  |
| Clouds heaped up in three slices                | `materials.ts`                     | 50 % |
| Shadows of clouds                               | `wind.ts`                          | 17 % |
| Sand blown over desert, beaches and roads       | `wind.ts`                          | 17 % |
| Shadows of leaves near the viewer               | `foliage.ts`                       | 83 % |
| Flags: 46 mapped poles, and `Model.flag`        | `flags.ts`, `coat.ts`              | 0 %  |
| Awnings, parasols and sails tremble             | `coat.ts`, `props.ts`              | 0 %  |
| Fountains: `spray` and `falls`                  | `spray.ts`, `coat.ts`              | 0 %  |
| Traffic signals, warning lights on towers       | `street-material.ts`, `beacons.ts` | 0 %  |
| Ain Dubai: one turn in 38 minutes               | `coat.ts` (`onWheel`)              | 0 %  |

`motion` in `quality.ts` holds the steps 0 to 3 behind the last column. They are
one uniform, so moving the slider compiles nothing.

- A plant's mesh carries `aSway`: how far its stem bends there, how long the bough
  is, which bough and leaf it is, and how loosely the leaf hangs.
- Shadow maps show everything at rest and are looked up as if it were, so shadows
  neither jump nor swim. Only at the top of the slider the closest map is drawn
  anew every third frame while nothing else needs one. Flags cast no shadow.
- Breakers follow the distance to the shore that the map stores: they slow down
  and draw together over sand that falls by 1 in 30, one every 4.6 seconds.
- With `prefers-reduced-motion` nothing sways, and water, sky, fountains and lights
  run at a third of their pace (`rest`).
- The clock is the world's own: it stops with the frames when the page is hidden.
- In a hand-made model use `fabric` for cloth held at its edges, `m.flag` for flags,
  `spray` for jets and `falls` for water that runs down a sheet. They need no code
  of their own, so the model still comes out of the worker.

## What keeps it light

- Ground pictures and drawings are packed by the workers into the blocks that
  graphics cards read (`compress.ts`): a quarter to an eighth of the memory.
- A distant plant is one quad with a photograph of its own mesh, taken from the
  right one of eight sides, level or from an angle above, and lit by the sun of
  the moment (`foliage.ts`).
- Bridges, roads, garden walls and houses come in pieces; what is out of view is not
  drawn.
- Domes, minarets and boulders are plain from afar; the fine ones only stand near the
  viewer.
- Corners of roads that agree in every number are joined (`weld` in `mesh.ts`), which
  halves them. An index takes two bytes for each corner wherever that is enough.
- Pools of light under lamps have eight sides, and those that lie on the map of lamp light
  as a whole are left out (`lamp-light.ts`): there they would add nothing.
- Breakwaters are filled with boulders field by field and only up to 14 m from their edge
  (`rubble.ts`): one of 7 km takes less than 0.2 seconds. The yards behind are level.
- Furniture, railings and small parts of landmarks vanish by distance.
- The metro (`metro/`) is one small file of measured lines and places. Viaducts
  always stand, a few triangles per metre; rails and handrails are made only near
  the viewer. Stations of one kind share their golden shell.
- Tiles are asked for where the viewer will be in a few seconds.

## Ordinary buildings

`homes/` builds houses, flats and halls from their outline and one row of bytes
per kind (`style.ts`), written by the map build from what photographs show of
each community (`scripts/dubai-map/communities/`).

- Shell, made with the tile and seen from afar: walls, roofs (`skeleton.ts` for
  tiles, `halls.ts` for sheds), raised centres and bays (`massing.ts`). Windows,
  doors, garages and gates are painted by the wall shader (`paint.ts`).
- Garden walls (`plot.ts`) are drawn up to 420 m, or as far as they are visible.
- On a slope the floor lies as high as the ground before the front door or the garage
  (`level` in `solids.ts`); steps and ramps lead down from the others (`close.ts`).
- Up close, with the balconies of towers: the inside of parapets, eaves,
  cornices, porches, railings, coolers, lamps, bins and sun sails (`close.ts`,
  `shell.ts`). What needs work for every house belongs here, not in the tile.
- Lawns and paving of plots are painted into the ground picture of the tile.

Two houses of one estate with the same outline look the same. Everything else is
chosen by a number made from the place, so a house never changes between visits.
What the cards cannot say, the map build guesses; see its README.

## Hand-made models

Landmarks, whole districts and the metro are code: 1,444 models, 509 of them within
2.2 km of Dubai Marina. All of them at once would be 750 MB, so they come and go.

1. `public/dubai/bodies.json` holds a plain body for every model with something above
   5 m: a few prisms with its height, outline and main surfaces. They stand from the
   start, all in one draw call, wherever the model itself does not, so the skyline is
   never empty. `node --experimental-strip-types scripts/dubai-map/bodies.mjs` measures
   them on the finished models; run it after adding or changing one. A test says when
   that was forgotten, and that something stands where the map leaves out an outline
   (`scripts/dubai-map/removed.json`, written by `tiles.py`).
2. `raiser.ts` ranks all models four times a second: whatever stands within 60 m of the
   viewer first, however small it is, then what is large, near and in view. Each
   is built in two steps (`stage` in `layers.ts`): _early_ is what always shows, _late_ the
   parts that `fading` and `m.fine` show nearby. Low and flat models are built within one
   to two and a half kilometres, towers by the angle they fill (`sightOf`), unless their
   `within` says otherwise. What is left behind goes again, and so does what matters
   least once the models take more memory than `models` in `quality.ts` allows: from 45
   to 280 MB, and never more than 52 MB on phones. What does not fit leaves its place to
   smaller things behind it.
3. One to three workers build them (`worker.ts`, `crew.ts`) and send parcels
   (`parcel.ts`): numbers for the graphics card, and materials as the few settings and
   shader edits that make them up (`recipes` in `shaders.ts`). Every parcel is complete,
   so any worker can build any model. The page does not load that code, unless workers
   or `OffscreenCanvas` are missing or fail: then a crew works on the page itself.
4. `town.ts` puts them up. Everything in the materials of `coat.ts` and
   `marina-walk-skin.ts` goes into the buffers of its quarter, a square of 4 km
   (`quarter.ts`): one draw call for each, whatever it shows, shadows included. The
   numbers live on the graphics card only, 28 bytes for a corner, since surfaces are kept
   once in a table (`finishes.ts`). Signs and other pictures hang in the group of the
   model as ordinary meshes (`unpack.ts`).
5. Nothing larger than 2 MB goes to the graphics card in one frame (`quarter.ts`,
   `dock.ts`). Once all of a model is there it takes the place of its body in a dissolve of
   half a second in which each pixel shows one or the other.

A model may use anything that `pack.ts` can describe: groups, meshes, levels made
by `fading`, instanced meshes, standard materials changed by `patch`, pictures
drawn on a canvas and `fileTexture`. Ground that is drawn anew when somebody comes
near uses `hasCloseUp`. Whatever else a model does (its own `onBeforeRender`, live
uniforms) makes `pack.ts` refuse it; a test fails, and in the game only its body
stands. A model is built more than once, so it must not use up its own data. Parts that
several models share and that hold close-up parts are kept under `keptAs`.

A road on a hand-made bridge gets the girder of the map until the model stands: each
such stretch is a small mesh of its own (`girders` in `geometry.ts`), and `bodies.json`
says which model carries it: the nearest one with "bridge" in its name.

## How the map loads

- Tiles go to the worker that knows their square of 8 km, or to whoever has less to do.
  Coming from somewhere else (a landmark, the search), only the place where the glide
  ends counts, not what lies on the way (`goal` in `controls.ts`, `plan` in `world.ts`).
- `warmUp` readies every shader before the first picture, those of the shadows as well,
  while the map is already on its way. A material shown there must match the real one:
  other corners (no normals, no colours), another side or a hole in it mean another
  shader. Its shader goes with its last material, so those are kept (`seeds`).
- A tile that arrives is sorted before it is drawn, or all its small parts would go to
  the graphics card at once. What shows from afar goes there through `dock.ts`, 2 MB per
  frame, or four times as much while there is nothing to see yet. The boxes of the
  skyline stay until all of it is there. Fine roads, lamps, garden walls, rails and roof
  edges follow shortly before somebody can make them out, see `sort` in `world.ts`. Coarse
  roads show wherever the fine ones are not there yet (`paved`). The page lets go of its
  numbers as soon as the card has them.

## Measuring

Add `#bench` to the address of the game, or `#bench=short` for one highway and one
city street. The camera drives 1.5 m above real carriageways, taken from their
OpenStreetMap ways: Sheikh Zayed Road at 100 km/h past Dubai Marina and past the
financial centre, Downtown, JLT, the Marina and Deira at 50 km/h. Every route is
driven with nothing loaded and again with everything loaded, two of them at night,
two three times over to see whether memory grows, all with fixed quality first and
two again with the quality that adapts. The full run takes about six minutes.

The report can be copied. For each run it holds the median, 95th and 99th percentile
of the frame times, stalls over 50 ms, how long the place ahead was unfinished, time
on processor and graphics card, draw calls, triangles, memory at both ends, the
lowest resolution and quality used, and the spare time towards 60 and 30 pictures a
second. A quarter of the time should stay free for driving in phase 2.

## Results

Before and after the realism update of December 2026, with its fixed levels Medium
(like 33 %) and High (like 67 %, with shorter distances than now), driving the same line at
eye level. Middle values per frame, including shadow maps and reflections.

| Drive                                      | Draw calls | Triangles        | Slowest 1 % of frames |
| ------------------------------------------ | ---------- | ---------------- | --------------------- |
| Sheikh Zayed Road, 144 km/h, High          | 601 to 461 | 2.89 M to 1.99 M | 88 to 26 ms           |
| Dubai Marina, 90 km/h, High                | 606 to 496 | 3.15 M to 1.97 M | 21 to 33 ms           |
| JLT, 90 km/h, High                         | 715 to 597 | 4.04 M to 2.32 M | 41 to 32 ms           |
| Sheikh Zayed Road, 144 km/h, phone, Medium | 435 to 292 | 2.00 M to 1.44 M | 105 to 29 ms          |
| Dubai Marina, 90 km/h, phone, Medium       | 430 to 262 | 1.96 M to 1.20 M | 23 to 22 ms           |
| JLT, 90 km/h, phone, Medium                | 524 to 296 | 2.50 M to 1.44 M | 22 to 23 ms           |

At one spot in JLT on High, textures went from 640 to 276 MB and the work of the
processor from 9.0 to 7.2 ms per frame.

What these numbers do not say: they were taken without a graphics card. The frame
times cover the processor only, with drawing switched off. How long a real card
takes has to be measured with `#bench` on real devices. In a software renderer,
corner shadows, live reflections and the third shadow map each changed the frame
time by less than the noise of about 4 %, and drawing at 78 % resolution saved 18 %.

Hand-made models before and after they came in two steps, with drawing switched off,
at 70 % on a computer and 35 % on a phone (Pixel 7 emulated, four times slower). Four
cores were shared with other work, so the times are only good for comparison.

| Air view over Dubai Marina                    | Computer        | Phone           |
| --------------------------------------------- | --------------- | --------------- |
| First picture until all 109 (87) towers stand | 63 s to 10-13 s | 84 s to 30-46 s |
| Processor time of the workers until then      | 9 s to 2 s      | 6 s to 1.4 s    |
| Draw calls                                    | 960 to 405      | 634 to 235      |
| The same with all shadow maps drawn           | 1463 to 526     | 788 to 325      |
| Memory of the models                          | 890 to 129 MB   | 809 to 52 MB    |

| Marina to Downtown, 16 km at 100 m/s, computer | Before | After  |
| ---------------------------------------------- | ------ | ------ |
| Longest work of the page for a frame           | 179 ms | 110 ms |
| Frames with more than 50 ms of it              | 274    | 24     |
| Longest part of it for hand-made models        |        | 17 ms  |
| Most memory for all buffers on the card        | 617 MB | 309 MB |
| Most memory for hand-made models               |        | 142 MB |

The longest work left is a new map tile being put up.

Map pieces before and after they went through `dock.ts`, with corners joined, short
indices and garden walls in pieces, without hand-made models.

| Downtown to the Trade Centre, 3.4 km at 100 km/h, 70 % | Before  | After   |
| ------------------------------------------------------ | ------- | ------- |
| Most sent to the card in one frame                     | 17 MB   | 2.3 MB  |
| Frames with more than 3 MB                             | 17      | none    |
| Most in one frame while the place loads                | 41 MB   | 17 MB   |
| Triangles per frame                                    | 1.77 M  | 1.62 M  |
| Frames in which a stretch of road was missing          | 2392    | none    |
| Numbers kept by the page after the drive               | 232 MB  | 135 MB  |
| Most memory of the page                                | 1408 MB | 1078 MB |
