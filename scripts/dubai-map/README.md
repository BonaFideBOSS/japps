# Dubai map pipeline

Builds the static files in `public/dubai` that Dubai Drive streams in the browser. It only needs to run again to refresh the map; the site itself never runs it.

What was compared with reality and what is still open stands in the [ledger](ledger/README.md), the next steps in [HANDOFF.md](HANDOFF.md).

```bash
python3 -m venv .venv && .venv/bin/pip install -r scripts/dubai-map/requirements.txt
export DUBAI_WORK=/path/with/8GB/free
cd scripts/dubai-map
# Raw road tags: https://download.geofabrik.de/asia/gcc-states.html, or the smaller
# https://download.openstreetmap.fr/extracts/asia/united_arab_emirates-latest.osm.pbf
for step in download "osm $PWD/uae.osm.pbf" water terrain "imagery B02" "imagery B03" "imagery B04" "imagery B08" places heights roads metro rise signs blocks relief street decks quays street_tiles tiles; do
  set -- $step; ../../.venv/bin/python $1.py $2 || break
done
node --experimental-strip-types bodies.mjs # last, once all tiles and models are there
```

| Stage                                   | Output                                                                      |
| --------------------------------------- | --------------------------------------------------------------------------- |
| `download.py`                           | Raw open data for the emirate, including the Hatta exclave                  |
| `osm.py`                                | Lane, turn and direction tags of all roads from OpenStreetMap               |
| `water.py`, `terrain.py`, `imagery.py`  | Shoreline distance field, bare-earth terrain, ground colour                 |
| `heights.py`                            | Mapped building heights, and estimates where none is mapped                 |
| `places.py`, `facts.py`, `facts/`       | What businesses reveal, and checked facts about real buildings              |
| `roads.py`                              | Widths, lanes, curves, bridges and tunnels                                  |
| `lanes.py`, `test_lanes.py`             | Rules for lanes, used by `roads.py`, and their tests                        |
| `lanecheck.py`                          | Compares the lanes in the finished tiles with OpenStreetMap                 |
| `metro.py`                              | Metro lines, piers, stations and footbridges (`metro.json`)                 |
| `rise.py`                               | Heights, courses and lanes of roads as pictures show them                   |
| `street.py`                             | Junctions, signals, crossings, stop lines and lane markings                 |
| `street_tiles.py`                       | Kerbs, pavements, signs and furniture near the camera                       |
| `decks.py`                              | Raised parking decks of Jumeirah Lakes Towers, ways to them                 |
| `quays.py`                              | Promenades of the Marina, the canal, the Creek and the lakes                |
| `flags.py`                              | Mapped flagpoles (`flags.json`); takes the same file as `osm.py`            |
| `carparks.py`                           | Parking bays where a car park has no mapped lanes                           |
| `signs.py`                              | Street-level businesses, placed on the wall facing a street                 |
| `looks.py`, `plots.py`                  | Used by `tiles.py`: facades, podiums, garden walls, streets                 |
| `blocks.py`, `tiles.py`, `roadtiles.py` | The packed files in `public/dubai`                                          |
| `relief.py`                             | Where dunes and rock are sculpted; run it after `blocks.py`                 |
| `still.py`                              | Where the water lies still and where it has surf; run it after `relief.py`  |
| `sites.py`, `sites/`                    | Places modelled as a whole, their plants and what they replace              |
| `nature.py`                             | Planting and park furniture placed by rule for `tiles.py`                   |
| `sounds.py`                             | Fountains, substations, escalators and pontoons for the sound               |
| `bodies.mjs`                            | Plain bodies that stand until a model is built (`bodies.json`); run it last |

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
number; `tiles.py` stops with a list when some are older. In `facts/` a building, or one part of it by
its own id, is described by hand; `common.py` holds street names that are newer than the map.

## Accuracy

- Positions, footprints, roads and names come straight from the map data. A place missing from the sources is missing here.
- About 26,600 of 376,000 buildings have a mapped height or floor count. The rest are estimated from the surface model, footprint, land use, neighbours and shadows. On held-out buildings the mean error is 3.3 m, but towers over 60 m have a median error of 25 m. Correct an individual building with `FIX_HEIGHT` in `tiles.py`.
- Facades, balconies, roof equipment and shop fronts are generated from each building's type, size and mapped colour. They show what such a building looks like, not a photograph of that one. Facts in `facts/` always win over them.
- Trees that were mapped stand where they were mapped. Street trees, medians, hedges, gardens and the undergrowth in parks are generated around them and keep clear of roads and buildings.
- Beach parasols, goals, playgrounds, date-farm rows, graves and car-park shades are placed by rule inside the mapped areas; the real ones differ in number and position. The same holds for the shape of single dunes and rocks: the elevation model only says where and how high they are.
- Shop boards carry the names of real businesses, but which wall and which shop window each one belongs to is estimated from its map point.
- Bridges, crossings, signals, speed limits, bus stops, hydrants and the texts on direction signs are mapped. Kerbs, pavements, paving patterns, lay-bys, lamp spacing, stop lines and sign positions follow rules.
- Direction, lanes per direction and turn lanes come from the OpenStreetMap way each road was made of, matched by way id, and stay apart all the way into the tiles (`r_l`, `r_g`) together with how far they can be trusted: 3 mapped, 2 mapped total with an assumed split, 1 carried on along the road up to the next junction, 0 the usual count of that class. `lanecheck.py` reads the finished tiles and prints how many kilometres agree. Lane and shoulder widths are not mapped; where mapped lanes do not fit between mapped neighbours the place is listed in `cache/lane-review.json`. Turn arrows follow the mapped turn lanes, and the ways out of the junction where there are none.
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
- Copernicus DEM GLO-30: © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA.

Google Maps data is not used: its terms forbid copying it into another map.
