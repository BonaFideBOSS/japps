# Dubai map pipeline

Builds the static files in `public/dubai` that Dubai Drive streams in the browser. It only needs to run again to refresh the map; the site itself never runs it.

```bash
python3 -m venv .venv && .venv/bin/pip install -r scripts/dubai-map/requirements.txt
export DUBAI_WORK=/path/with/8GB/free
cd scripts/dubai-map
for step in download water terrain "imagery B02" "imagery B03" "imagery B04" "imagery B08" heights roads blocks tiles; do
  set -- $step; ../../.venv/bin/python $1.py $2 || break
done
```

| Stage                                  | Output                                                      |
| -------------------------------------- | ----------------------------------------------------------- |
| `download.py`                          | Raw open data for the emirate, including the Hatta exclave  |
| `water.py`, `terrain.py`, `imagery.py` | Shoreline distance field, bare-earth terrain, ground colour |
| `heights.py`                           | Mapped building heights, and estimates where none is mapped |
| `roads.py`                             | Widths, lanes, bridges, tunnels and junctions               |
| `blocks.py`, `tiles.py`                | The packed files in `public/dubai`                          |

## Accuracy

- Positions, footprints, roads and names come straight from the map data. A place missing from the sources is missing here.
- About 26,600 of 376,000 buildings have a mapped height or floor count. The rest are estimated from the surface model, footprint, land use, neighbours and shadows. On held-out buildings the mean error is 3.3 m, but towers over 60 m have a median error of 25 m. Correct an individual building with `FIX_HEIGHT` in `tiles.py`.
- Facades, balconies, roof equipment and shop fronts are generated from each building's type, size and mapped colour. They show what such a building looks like, not a photograph of that one.
- Trees that were mapped stand where they were mapped. Street trees along avenues and the undergrowth in parks are generated around them and keep clear of roads and buildings.
- The Burj Al Arab, Museum of the Future, Ain Dubai, Al Wasl dome, Cayan Tower, Emirates Towers, Address Downtown and Dubai Opera are modelled by hand on their mapped positions. The Dubai Fountain's rings are drawn by eye.

## Sources and licences

- [Overture Maps](https://overturemaps.org) 2026-12-16.0: © OpenStreetMap contributors (ODbL) and Microsoft building footprints (ODbL). The derived files in `public/dubai` are therefore available under the [ODbL](https://opendatacommons.org/licenses/odbl/).
- Contains modified Copernicus Sentinel data 2026 (Sentinel-2, 13 and 16 December).
- Copernicus DEM GLO-30: © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA.

Google Maps data is not used: its terms forbid copying it into another map.
