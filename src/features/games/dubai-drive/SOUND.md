# How Dubai Drive sounds

No recording is played and nothing is downloaded but `public/dubai/sounds.json`
(22 KB, 8 KB packed). `sound/synth.ts` and `sound/synth-works.ts` make 45 strips from
noise and short rings the first time a place needs them, in the sound worker. People,
animals and vehicles are left out in phase 1, and so is the music of the Dubai Fountain,
which is not free.

1. `sound/places.ts` (worker) reads the tiles, roads and shores the map has anyway:
   plants in clumps of 25 m, roofs, louvres, corners of towers, quays, bridges,
   tunnels, sand, and the shore with the open water in front of it.
2. `sound/hearing.ts` works out how loud each of them is at the listener: distance,
   air, wind, night, what covers it. The loudest win, 8 at most, 5 on phones. Pure
   numbers, tested in `tests/dubai-drive-sound.test.mjs`.
3. `sound/mixer.ts` plays them in any audio context: one loop or single waves per
   voice, a filter for distance, a direction, beds for wind, city, tunnels, rain and
   dust storms that come from all around, and one echo for covered places. A loop
   never runs round: `sound/reading.ts` goes over to another place in the strip every
   few seconds. Only steady tones do, and their strips are longer than 20 s.
4. `sound/ambience.ts` starts with the first click or key, asks the worker for what
   comes next and stops when muted, hidden or out of view. It is loaded only then.

Wind, waves and fountains keep the clock of the picture: `gustAt` in `wind.ts` moves
palms and their rustle, a wave of `surf.ts` is heard as it runs up the sand, with
its own size, and the jets of the fountain roar when they stand. For driving, hand
`Ear` the speed; below the street or a deck it finds the echo by itself.

Building sites are heard where they are seen (`living/heard.ts`, `sound/works-voices.ts`): hammers and a cutter
take turns, a motor runs while its jib or hook moves, an arc crackles while it burns.
`rests` in `living/moves.ts` stops the picture and the sound at dusk, at night, in rain
and in a dust storm. Rain hisses on the paving, patters on leaves, drums on louvres and
runs in downpipes; thunder follows a flash by three seconds for every kilometre.

## Adding a sound

Write a function in `synth.ts` or beside it, add its name to `plain`, and a line to `kinds`
in `natures.ts`: level in decibels at `near` metres, where it ends, how fast it falls,
how much of it is wind, how many at once. Everything a `Strip` paints runs round its
end, so a loop has no seam. Places come from `places.ts`, or from
`scripts/dubai-map/sounds.py` if the tiles do not tell them apart.

## What was measured

Nobody has listened to the sounds of building sites and weather yet. They were rendered
with the real mixer and measured (loudness after ITU-R BS.1770):

| At the listener                          | Without | With          | Stands out by                                     |
| ---------------------------------------- | ------- | ------------- | ------------------------------------------------- |
| Building site, its hammers 50 m away     | -31.9   | -27.3         | hammer 10, cutter 12, crane 4 dB in their octaves |
| The same from 80 m, 170 m and 315 m      | -31     | -29, -30, -31 | fades into the city                               |
| Rain in a street with trees              | -30.5   | -19.5         | 11 dB                                             |
| Rain in an alley with louvres and pipes  | -29.1   | -16.9         | 12 dB                                             |
| Dust storm                               | -30.5   | -19.1         | 11 dB                                             |
| Thunder 2, 4 and 6 km away, in the rain  | -19.5   | -18.6         | 24, 21, 17 dB below 250 Hz                        |
| Waterfall at the canal bridge, 16 m away | -30.3   | -18.4         | 12 dB                                             |
| The same from 72 m                       | -30.3   | -25.2         | 5 dB                                              |

The highest true peak of all these is -3.3 dB, so nothing clips at full volume. Every
strip starts and ends without a step: loops join more smoothly than they run, single
sounds begin and end more than 80 dB below their peak. A strip in a plain loop is the
same again after 8 to 19 s (likeness 0.95 to 1); as it is played now the likeness with
any later moment is 0.1 to 0.2 for hammers, rain, leaves, drums and pipes, 0.4 for nets,
and 0.6 to 0.7 for wind and storm, whose gusts come and go every 15 s in the picture too.

## What it was compared with

Colour, wave periods and unrest were matched to these recordings, all marked public
domain by their authors. They are not part of the game. The Internet Archive has them
as `aporee_` and the number.

| Sound             | Recording                                                                  |
| ----------------- | -------------------------------------------------------------------------- |
| Breakers          | Jumeira Beach at 6 am, 13023_15251, 38 waves in 2 minutes, 3.1 s apart     |
| Surf, quays       | Leporano 21018_24411, Gdańsk 54710_62568, Portland Bill 17889_20794        |
| Date palms        | Sitra, Bahrain 33703_38773 (Chris Weaver)                                  |
| Trees             | aspen, Vyžuonos 46337_52637, Lone Pine 58287_66859                         |
| Dry bushes, sand  | Liwa, Abu Dhabi 33709_38779 (Chris Weaver)                                 |
| Wind              | Tissardmine 44293_50371, Wonder Valley 13595_15862                         |
| Fountains         | Lisbon 28824_33199 (Carlo Patrao), Malbork 24472_28400                     |
| Flags, flag ropes | Sharjah 35740_41014 (Chris Weaver), The Hague 17081_19889, 27306_31458     |
| Machines          | Transformer 33854_38945 (Peter Cusack), roof unit 41190_47004, 45581_51761 |

After 18 recordings from the streets of Dubai, supplied by the project owner, the water at
the Marina became less bright, the jets of the fountain brighter, and the murmur of the
city deeper. Those with traffic, horns and boat engines wait until vehicles are added.
