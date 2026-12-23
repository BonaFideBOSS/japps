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
  right one of eight sides, level or from an angle above, and lit by the sun of
  the moment (`foliage.ts`).
- Bridges, roads and houses come in pieces; what is out of view is not drawn.
- Furniture, railings and small parts of landmarks vanish by distance.
- The metro (`metro/`) is one small file of measured lines and places. Viaducts
  always stand, a few triangles per metre; rails and handrails are made only near
  the viewer. Stations of one kind share their golden shell.
- Tiles are asked for where the viewer will be in a few seconds.

## Hand-made models

Landmarks and the metro are code, up to a third of a second of it for a single
model. `landmarks/worker.ts` runs it, the nearest model first, and hands over
parcels (`parcel.ts`): numbers for the graphics card, and materials as the few
settings and shader edits that make them up (`recipes` in `shaders.ts`). The page
does not even load that code. `raiser.ts` asks for models and puts them up,
`unpack.ts` puts them together again, and `dock.ts` sends the largest ones to the
graphics card in helpings of 2 MB per frame before they come into view.

A model may use anything that `pack.ts` can describe: groups, meshes, levels made
by `fading`, instanced meshes, standard materials changed by `patch`, pictures
drawn on a canvas and `fileTexture`. Ground that is drawn anew when somebody comes
near uses `hasCloseUp`. Whatever else a model does (its own `onBeforeRender`, live
uniforms) makes `pack.ts` refuse it, and the page builds that one as it did before;
the console says so and a test fails. The page also takes over when workers or
`OffscreenCanvas` are missing or the worker fails (`yard.ts`).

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
