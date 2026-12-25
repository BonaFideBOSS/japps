# Handoff

State of 25 December 2026, 00:35 UTC, revision 101543a. Read the owner's mission in short: every visible street of Dubai like the real one, seen
from a driver's seat in both directions; McDonald's at Cluster M in JLT is the minimum standard; no people, animals, vehicles or
driving yet; the page must stay fast; report verified, provisional, unseen and missing places separately; do not stop at milestones.

## Counts

| Area           | Scenes | Verified | Built, not reviewed | Open | No evidence yet | Open details |
| -------------- | ------ | -------- | ------------------- | ---- | --------------- | ------------ |
| jlt-metro      | 150    | 2        | 17                  | 131  | 0               | 429          |
| marina         | 255    | 0        | 42                  | 213  | 0               | 699          |
| jbr-bluewaters | 192    | 0        | 0                   | 192  | 0               | 876          |
| burj-lake      | 142    | 0        | 2                   | 140  | 0               | 970          |
| boulevard      | 125    | 0        | 0                   | 125  | 0               | 606          |
| mall-evening   | 126    | 0        | 0                   | 126  | 0               | 587          |
| old-dubai      | 128    | 0        | 2                   | 126  | 0               | 589          |
| skyline        | 167    | 0        | 13                  | 154  | 0               | 529          |
| districts      | 233    | 0        | 59                  | 174  | 0               | 391          |

Real places missing or misplaced in the game: 0 in `ledger/gaps.csv`. The inventories of the owner (revision 8ae0d2c) count 111,223
names, 377,243 solids, 14,973 boards, 503,815 pieces of ways and 1,123 tiles: these are records of the game, not proof of anything real.

## Under way

- New city (houses, blocks, halls, highways of the whole emirate): repaired after a review, the last run of the street tiles is on its way. Then: whole-city build, tests, looking at every kind of district, publish.
- Shared street parts (furniture, exact lettering, plates, screens, shop fronts, planting) as one kit with a page KIT.md.
- First three areas are being built from the ledger, one owner per file: Burj Lake, Dubai Marina, JBR with The Beach.
- Research of the owner's named places and branches; results go into `ledger/gaps.csv`.

## Next

- Areas in this order as builders become free: downtown (boulevard, park, opera, towers), Bluewaters, metro and tram, JLT, old Dubai, skyline with the Palm and Sheikh Zayed Road, single districts.
- Review of every built scene by somebody else, in both driving directions, by day and night, labels off and on.
- Camera routes before and after each large change: work of the page per picture, draw calls, triangles, memory, load time.
- Suburbs, industrial areas, desert roads and Hatta: no pictures of the owner; public sources, then the same ledger.

## Open searches

- About 45 towers of Marina and JLT without a usable photograph; Latifa Tower's front; City Tower One; the back of McDonald's at Cluster M; the second tower of Viewz; entrances of the stations Red 23, 26, 29, 36, 39 and 41.

## Known faults

- Lanes of the map at McDonald's in Cluster M lie 9 m off; the slip road there is drawn 5 m wide instead of 14 to 16.
- Judged from the code, not yet from the running game: most states in the ledger. Cameras are good to 2 to 15 m, some stations to 60 m.
- Measured only with software graphics: frame rates on real computers and phones are unknown until the owner runs `#bench`.
