# How Dubai Drive draws the city

Everything runs in the browser. No picture of a real place is used as a texture:
surfaces, leaves and signs are drawn by code when the game starts.

## Levels

`quality.ts` holds every number that costs time or memory. "Auto" picks a level
from the graphics card, and the player can choose another one in the side panel.

|                                | Low    | Medium           | High           | Ultra    |
| ------------------------------ | ------ | ---------------- | -------------- | -------- |
| Meant for                      | phones | tablets, laptops | gaming laptops | desktops |
| Most pixels drawn              | 0.95 M | 1.6 M            | 2.8 M          | 5.2 M    |
| Shadow maps                    | 2      | 2                | 3              | 3        |
| Corner shadows, glow, HDR      | no     | yes              | yes            | yes      |
| Live reflections of the city   | no     | 64 px            | 128 px         | 256 px   |
| Trees with every leaf up to    | 38 m   | 55 m             | 80 m           | 130 m    |
| Real balconies and signs up to | 90 m   | 140 m            | 200 m          | 280 m    |

`governor.ts` watches every frame. When frames come late, or the graphics card is
busy for more than about 15 ms, it goes down a ladder: resolution first, then
reflections, then corner shadows and distances. It climbs back when there is
room. A frame at 60 per second lasts 16.7 ms, so a few stay free for driving.

## One frame

1. `lamp-light.ts` (night): nearby lamps and shops are drawn once from above into
   a small map. Every material reads it, so walls and trees near a lamp light up.
2. `reflections.ts`: one of six sides of a small view of the city, for glass and
   water. Phase 2 can hand the same view to the paint of the car.
3. Shadow maps, at most one per frame: street, district and the metres around the
   viewer. `layers.ts` decides what throws shadows into which.
4. `pipeline.ts`: the city in high dynamic range, soft corner shadows, glow, tone
   mapping and sharpening.
5. `still-water.ts`: the towers upside down, only near the lakes and the Marina.

## What keeps it light

- Ground pictures and drawings are packed by the workers into the blocks that
  graphics cards read (`compress.ts`): a quarter to an eighth of the memory.
- A distant plant is one quad with a photograph of its own mesh, taken from the
  right one of eight sides and lit by the sun of the moment (`foliage.ts`).
- Bridges, roads and houses come in pieces; what is out of view is not drawn.
- Furniture, railings and small parts of landmarks vanish by distance.
- Tiles are asked for where the viewer will be in a few seconds.

## Measuring

Add `#bench` to the address of the game. The camera races along five streets at
up to 144 km/h and a report appears that can be copied: frame times, time on the
graphics card, draw calls, triangles, memory and gaps in streaming.

RESULTS
