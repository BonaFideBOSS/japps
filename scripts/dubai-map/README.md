# Dubai map pipeline

Builds the static files in `public/dubai` that Dubai Drive streams in the browser. It only needs to run again to refresh the map; the site itself never runs it.

What was compared with reality and what is still open stands in the [ledger](ledger/README.md), the next steps in [HANDOFF.md](HANDOFF.md).

```bash
python3 -m venv .venv && .venv/bin/pip install -r scripts/dubai-map/requirements.txt
export DUBAI_WORK=/path/with/8GB/free
cd scripts/dubai-map
# Raw road tags: https://download.geofabrik.de/asia/gcc-states.html, or the smaller
# https://download.openstreetmap.fr/extracts/asia/united_arab_emirates-latest.osm.pbf
for step in download "osm $PWD/uae.osm.pbf" "areas $PWD/uae.osm.pbf" water terrain "imagery B02" "imagery B03" "imagery B04" "imagery B08" places heights roads metro rise signs blocks relief street decks quays islands street_tiles tiles; do
  set -- $step; ../../.venv/bin/python $1.py $2 || break
done
node --experimental-strip-types bodies.mjs # last, once all tiles and models are there
```

Afterwards `pnpm test` looks at every finished tile (`tests/dubai-drive-city.test.mjs`). With
`DUBAI_PUBLIC=/path/to/another/dubai/` that test looks at another build.

| Stage                                   | Output                                                                             |
| --------------------------------------- | ---------------------------------------------------------------------------------- |
| `download.py`                           | Raw open data for the emirate, including the Hatta exclave                         |
| `osm.py`                                | Lane, turn and direction tags of all roads from OpenStreetMap                      |
| `water.py`, `terrain.py`, `imagery.py`  | Shoreline distance field, bare-earth terrain, ground colour                        |
| `heights.py`                            | Mapped building heights, and estimates where none is mapped                        |
| `places.py`, `facts.py`, `facts/`       | What businesses reveal, and checked facts about real buildings                     |
| `roads.py`                              | Widths, lanes, curves, bridges and tunnels                                         |
| `lanes.py`, `test_lanes.py`             | Rules for lanes, used by `roads.py`, and their tests                               |
| `lanecheck.py`                          | Compares the lanes in the finished tiles with OpenStreetMap                        |
| `metro.py`                              | Metro lines, piers, stations and footbridges (`metro.json`)                        |
| `rise.py`                               | Heights, courses and lanes of roads as pictures show them                          |
| `slopes.py`                             | Rounds the rises and falls of all raised and sunken roads, last step of `rise.py`  |
| `ramps.py`                              | Parts ramps from the roads that they lie in, last step of `rise.py`                |
| `street.py`                             | Junctions, signals, crossings, stop lines and lane markings                        |
| `street_tiles.py`                       | Kerbs, pavements, signs and furniture near the camera                              |
| `piers.py`                              | Places the columns, frames and arms under raised roads, asked by `street_tiles.py` |
| `roadsides.py`, `roadsides.json`        | How the sides of 53 main roads look, section by section                            |
| `forks.py`, `verges.py`, `gantries.py`  | Gores, barriers, medians, lamps and signs made from that table                     |
| `lanelines.py`                          | Where lanes begin and end, and lines that never jump sideways                      |
| `islands.py`                            | Lawns, flower beds and palms between the ramps of interchanges                     |
| `decks.py`                              | Raised parking decks of Jumeirah Lakes Towers, ways to them                        |
| `quays.py`                              | Promenades of the Marina, the canal, the Creek and the lakes                       |
| `flags.py`                              | Mapped flagpoles (`flags.json`); takes the same file as `osm.py`                   |
| `carparks.py`                           | Parking bays where a car park has no mapped lanes                                  |
| `signs.py`                              | Street-level businesses, placed on the wall facing a street                        |
| `pins.py`, `pins.json`                  | Names that are double, moved or gone, checked one by one                           |
| `looks.py`, `plots.py`                  | Used by `tiles.py`: facades, podiums, street sides                                 |
| `areas.py`                              | Outlines of named communities from OpenStreetMap                                   |
| `communities.py`, `communities/`        | Cards: how the houses, flats and halls of a community look                         |
| `building-types.json`                   | Colours of schools, mosques, police stations and the like                          |
| `test_communities.py`, `test_facts.py`  | Tests of `communities.py`, `homes.py` and `facts.py`                               |
| `homes.py`                              | Used by `tiles.py`: kinds of houses, outbuildings, gardens                         |
| `blocks.py`, `tiles.py`, `roadtiles.py` | The packed files in `public/dubai`                                                 |
| `around.py`                             | Country round the map, and all its streets at night, for views from high up        |
| `towers.py`, `towers/`, `TOWERS.md`     | Towers described one by one: who wants to add one reads `TOWERS.md`                |
| `register.py`                           | The list of every item of the map and what comes next, see ledger/README.md        |
| `relief.py`                             | Where dunes and rock are sculpted; run it after `blocks.py`                        |
| `still.py`                              | Where the water lies still and where it has surf; run it after `relief.py`         |
| `sites.py`, `sites/`                    | Places modelled as a whole, their plants and what they replace                     |
| `nature.py`                             | Planting and park furniture placed by rule for `tiles.py`                          |
| `sounds.py`                             | Fountains, substations, escalators and pontoons for the sound                      |
| `bodies.mjs`                            | Plain bodies that stand until a model is built (`bodies.json`); run it last        |

A site file `sites/<name>.json` with its own `origin` holds rings and points in metres, x east and
z south. `tiles.py` and `street_tiles.py` read it, `roads.py` and `rise.py` what concerns roads:

| Key                           | Meaning                                                                            |
| ----------------------------- | ---------------------------------------------------------------------------------- |
| `ways`, `blocks`, `widths`    | ways the model draws itself, ways paved with grey blocks, widths from pictures     |
| `rise`                        | bridges whose mapped tags are longer or lower than the real ones, see `rise.py`    |
| `bare`                        | decks whose parapets and piers a model brings                                      |
| `bridged`                     | where a model has the bridge: raised footpaths of the map go, with rails and piers |
| `low`                         | where mapped footbridges lie low over ponds, without rails and piers               |
| `clear`, `own`                | ground without plants and furniture of the map; without its walls, pools, piers    |
| `plants`, `lamps`, `sand`     | what to add, `sand` with low shrubs by rule                                        |
| `painted`, `islands`, `plain` | lawns and paving, traffic islands, stretches with unpainted kerbs after pictures   |
| `parking`, `bays`             | parking strips nobody has mapped, on asphalt or on paving blocks                   |

`street_tiles.py 39_14` and then `tiles.py 39_14` renew single tiles. After `roads.py`, `metro.py` or
`rise.py` have run, all street tiles have to be built again, because footpaths name their road by its
number; `tiles.py` stops with a list when some are older. It ends with `towers.py`, which can also run alone after a
change of the described towers and only takes seconds. In `facts/` a building, or one part of it by
its own id, is described by hand; `common.py` holds street names that are newer than the map.

`roadsides.json` is read by `roads.py` (width of the shoulders), `street.py` (paint), `street_tiles.py` and `roadtiles.py`
(planting). A road takes the look of the nearest section that carries its name, any other road the usual look of its class; an
unknown word in the table stops the build. After a change of shoulders everything from `roads.py` on has to run again, and also
after adding, moving, renaming or deleting a road or a section: `roads.py` stores their numbers with every carriageway, so all
later ones would get the look of another road. After any other change `street_tiles.py` and `tiles.py` are enough. Beside places
modelled as a whole (`clear`, `own` and `plain` in `sites/`) the table does not apply.

## Communities

A card in `communities/*.json` names areas by OpenStreetMap id and tells what stands there: kinds of
houses, flats and halls with their shares, walls, roofs, windows, garages, garden walls, gates and
paving. The smallest area around a building that has such a card wins. Facts about a single building
(`facts/`) win over cards; one fact given to more than five buildings counts as a description of
their community, so there the card wins, except for heights. Cards with a `zone` in `typical.json`
are the guess for places nobody described. `python communities.py` checks every word of every card.

Buildings with a known use (school, mosque, supermarket, police station ...) get the wall colours of
their type from `building-types.json` before any card is read. `homes.types` leaves the type in
`info[i]["typed"]`: a builder for whole petrol stations or mosques can start there.

`tiles.py` picks a kind for every building by its ground area, its neighbours, the colour of its roof
on the satellite picture and the shares of the card, always the same one. Rows of townhouses mapped
as one outline are cut into houses. A tile holds 60 bytes per kind of building it uses, one byte per
building for the kind and four per building for its garden walls.

After a change of cards or of these scripts run, in this order:

1. `areas.py uae.osm.pbf`, once for every new OpenStreetMap extract. It writes `cache/areas.pkl`.
2. `street_tiles.py`: the paving of pavements follows the cards.
3. `tiles.py`: buildings, gardens, and through `roadtiles.py` the streets without a centre line.

Everything before these stages stays valid. A change that only touches buildings or gardens needs
`tiles.py` alone.

Read from cards but not built yet: letters on roofs, pools, plot walls and outside stairs of halls,
and of streets everything but the paving and the distance of trees.

## Accuracy

- Kinds of houses follow photographs of their community where a card says `seen`; which house of a
  street is which kind, where its garage and door are, its garden walls, outbuildings and gates are
  chosen by rule. Plots are not mapped: walls run halfway to the neighbour and behind the pavement.

- Positions, footprints, roads and names come straight from the map data. A place missing from the sources is missing here.
- About 26,600 of 376,000 buildings have a mapped height or floor count. The rest are estimated from the surface model, footprint, land use, neighbours and shadows (`heights.py`). On held-out buildings the mean error is 3.3 m, but towers over 60 m have a median error of 25 m. `tiles.py` caps estimates that cannot be true: small buildings stay low, and none is higher than its shadow on the satellite picture allows (`believable` in `plots.py`).
- A block of flats without a mapped height gets a number of storeys halfway between that estimate and what the card of its community calls usual: 0.7 to 1.8 times the estimate, at most 1.4 times where it covers more than 3,500 m², more only where the map says apartments. Podiums keep the height of a podium. Correct an individual building in `facts/`.
- A small building is a home if the map calls it one or says nothing, and if its name does not tell of a shop or an office; among the towers of the districts in `NO_VILLAS` (`homes.py`) none is. What stands on a carriageway for the most part is left out, other outlines end at the kerb. Towers flush with their podium are drawn 30 cm smaller on every side, because two walls in one plane flicker.
- Facades, balconies, roof equipment and shop fronts are generated from each building's type, size and mapped colour. They show what such a building looks like, not a photograph of that one. Facts in `facts/` always win over them.
- Trees that were mapped stand where they were mapped. Street trees, medians, hedges, gardens and the undergrowth in parks are generated around them and keep clear of roads and buildings.
- Beach parasols, goals, playgrounds, date-farm rows, graves and car-park shades are placed by rule inside the mapped areas; the real ones differ in number and position. The same holds for the shape of single dunes and rocks: the elevation model only says where and how high they are.
- Shop boards carry the names of real businesses, but which wall and which shop window each one belongs to is estimated from its map point.
- Bridges, crossings, signals, speed limits, bus stops, hydrants and the texts on direction signs are mapped. Kerbs, pavements, paving patterns, lay-bys, lamp spacing, stop lines and sign positions follow rules.
- Direction, lanes per direction and turn lanes come from the OpenStreetMap way each road was made of, matched by way id, and stay apart all the way into the tiles (`r_l`, `r_g`) together with how far they can be trusted: 3 mapped, 2 mapped total with an assumed split, 1 carried on along the road up to the next junction, 0 the usual count of that class. `lanecheck.py` reads the finished tiles and prints how many kilometres agree. Lane and shoulder widths are not mapped; where mapped lanes do not fit between mapped neighbours the place is listed in `cache/lane-review.json`. Turn arrows follow the mapped turn lanes, and the ways out of the junction where there are none.
- Barriers, medians, kerb colours, lamps and planting of the main roads follow a table of 263 sections, 249 of them in Dubai. There 74 % of their length was seen in street photographs, the rest is carried on from the next section or typical of the class. These sections cover 1,430 of 1,990 km of carriageway of the three highest classes; all others have the usual look of their class. Lamp heights and distances were measured in 14 places and hold for the whole road. The exact ends of barriers, the place of a single lamp or gantry, light boxes and advertising boards follow rules, and the pictures on boards are invented.
- Lanes that begin or end at a ramp become that ramp; elsewhere they open or close over 62 m for each lane, 80 m at least. To keep the lines together, carriageways are shifted against the map near such places, half a metre or less in most and 6 m at most.
- Which interchanges are watered comes from the satellite. The beds and palms in them follow aerial pictures of the second interchange of Sheikh Zayed Road and of the Defence interchange, but their places are a rule.
- Gantries stand before about half of the turnings off main roads: where the map holds a destination and nothing is in their way. Three in ten turnings have another one 700 m ahead. Destinations, route numbers and exit numbers are the mapped ones; where the road ahead has none, E 11, E 311, E 611, E 66 and E 44 show the city they lead to and other roads their own name. Arabic that is missing comes from another sign, street or quarter with the same English name, for some seventy names from a list by hand (`gantries.py`).
- Parking bays follow the mapped car parks and their lanes; car parks without mapped lanes are filled with rows by rule. Numbers and positions of single bays are not mapped. `parking.ts` hands out every bay as a position, direction and size, so parked cars can be placed without touching the map.
- The decks of 25 clusters of Jumeirah Lakes Towers follow the vector drawing in the parking plan of its owner (DMCC, 2017), some 60 of its towers and the McDonald's in front of Cluster M are modelled from photos. Clusters M, D, R, I and a few more were seen from the street, the others only from the lake or in single photos.
- The promenade of Dubai Marina is modelled on its mapped line after photos. Those along the canal, the Creek and the lakes follow the mapped shore. Their bands of paving, railings and lamps copy what street pictures show in a few places and are repeated along the rest.
- The metro follows its mapped tracks, drawn as one viaduct with evenly spaced tracks because the mapped pairs wobble. Station positions, outlines, footbridges and tunnel entrances are mapped; heights above the street, piers and ramps follow rules. All elevated stations share a few shells modelled from photographs. The entrances of Gold Souq, Salah Al Din and Dubai Investment Park, the hall of Terminal 3 and the wings of Expo City are guesses. The Blue Line is under construction and left out.
- Flags fly from the 46 mapped flagpoles. No height is mapped: poles in a row are drawn 9 m tall, single ones 14 m and the one in Burj Park 40 m, all of them estimates. Four poles name their flag; the others carry that of the Emirates or, in a row, of Dubai.
- `PROGRESS.md` lists district by district what was compared with real pictures and what is still guessed.
- The Burj Al Arab, Museum of the Future, Ain Dubai, Al Wasl dome, Cayan Tower, Emirates Towers, Address Downtown and Dubai Opera are modelled by hand on their mapped positions. The Dubai Fountain's rings are drawn by eye.

## Sources and licences

- [Overture Maps](https://overturemaps.org) 2026-12-16.0: © OpenStreetMap contributors (ODbL) and Microsoft building footprints (ODbL). The derived files in `public/dubai` are therefore available under the [ODbL](https://opendatacommons.org/licenses/odbl/).
- Contains modified Copernicus Sentinel data 2026 (Sentinel-2, 13 and 16 December).
- The country round the map and its lights: NASA Blue Marble Next Generation and Black Marble 2016, from NASA's Global Imagery Browse Services (GIBS). NASA's imagery is free of rights; `around.py` fetches it.
- Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The [licence](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) asks for this notice.

The line below the game (`game.tsx`) names all of them in short and has to change with this list.

Google Maps data is not used: its terms forbid copying it into another map.
