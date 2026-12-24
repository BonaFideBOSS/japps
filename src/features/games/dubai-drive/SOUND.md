# How Dubai Drive sounds

No recording is played and nothing is downloaded but `public/dubai/sounds.json`
(22 KB, 8 KB packed). `sound/synth.ts` makes 29 sounds from noise and short rings the
first time a place needs them, in the sound worker. People, animals and vehicles are
left out in phase 1, and so is the music of the Dubai Fountain, which is not free.

1. `sound/places.ts` (worker) reads the tiles, roads and shores the map has anyway:
   plants in clumps of 25 m, roofs, louvres, corners of towers, quays, bridges,
   tunnels, sand, and the shore with the open water in front of it.
2. `sound/hearing.ts` works out how loud each of them is at the listener: distance,
   air, wind, night, what covers it. The loudest win, 8 at most, 5 on phones. Pure
   numbers, tested in `tests/dubai-drive-sound.test.mjs`.
3. `sound/mixer.ts` plays them in any audio context: one loop or single waves per
   voice, a filter for distance, a direction, beds for wind, city and tunnels that
   come from all around, and one echo for covered places.
4. `sound/ambience.ts` starts with the first click or key, asks the worker for what
   comes next and stops when muted, hidden or out of view. It is loaded only then.

Wind, waves and fountains keep the clock of the picture: `gustAt` in `wind.ts` moves
palms and their rustle, a wave of `surf.ts` is heard as it runs up the sand, with
its own size, and the jets of the fountain roar when they stand. For driving, hand
`Ear` the speed; below the street or a deck it finds the echo by itself.

## Adding a sound

Write a function in `synth.ts`, add its name to `plain`, and a line to `kinds` in
`hearing.ts`: level in decibels at `near` metres, where it ends, how fast it falls,
how much of it is wind, how many at once. Everything a `Strip` paints runs round its
end, so a loop has no seam. Places come from `places.ts`, or from
`scripts/dubai-map/sounds.py` if the tiles do not tell them apart.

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
