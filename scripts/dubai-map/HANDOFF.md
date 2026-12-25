# Handoff

State of 25 December 2026, 06:00 UTC, revision the commit that brings the new city. Read the owner's mission in short: every visible street of Dubai like the real one, seen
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

Real places missing or misplaced in the game: 253 in `ledger/gaps.csv`. The inventories of the owner (revision 8ae0d2c) count 111,223
names, 377,243 solids, 14,973 boards, 503,815 pieces of ways and 1,123 tiles: these are records of the game, not proof of anything real.

## Under way

- Palm Jumeirah after twelve pictures of the owner, each checked against today: villas and homes of the fronds, water, beaches and crescent; The Pointe is closed and torn down, its ground becomes the building site of Palm Crown. The owner's rule: the state of today counts, also against older pictures they send.
- KG Tower and the junction at the southern entrance of the Marina, after photographs of 25 December 2026.
- Petrol stations of all brands (about 220 mapped), McDonald's with drive-through, large Carrefour signs.
- Burj Lake, Dubai Marina, JBR with The Beach, from the ledger, one owner per file; shared street parts as one kit (KIT.md).
- Tall buildings nobody had looked at: real height and look of about 500, each part checked by a second reader.
- Slabs under roads that cross above cuttings; an index of free street pictures for the whole emirate.

## Next

- Large places without a model of their own, the most visible first: malls (Ibn Battuta, Dubai Hills, Mirdif, Festival City, Deira, Wafi, Dragon Mart, Outlet), parks (Global Village, IMG Worlds, Dubai Parks), World Trade Centre halls, hotels, hospitals, campuses.
- Road equipment: Salik gates (22 points), speed cameras (496 mapped), message signs, mesh fences.
- Rove hotels, VIVA fronts, Middlesex, City Walk, Airport Road, tunnels of the Palm: findings in `ledger/gaps.csv`.
- Areas of the ledger: downtown, Bluewaters, metro and tram, JLT, old Dubai, skyline, single districts.
- Review of every built scene by somebody else, in both driving directions, by day and night, labels off and on.
- Camera routes before and after each large change: triangles, draw calls, memory, load time.

## Open searches

- About 45 towers of Marina and JLT without a usable photograph; Latifa Tower's front; City Tower One; the back of McDonald's at Cluster M; the second tower of Viewz; entrances of the stations Red 23, 26, 29, 36, 39 and 41.

## Known faults

- Lanes of the map at McDonald's in Cluster M lie 9 m off; the slip road there is drawn 5 m wide instead of 14 to 16.
- Judged from the code, not yet from the running game: most states in the ledger. Cameras are good to 2 to 15 m, some stations to 60 m.
- Measured only with software graphics: frame rates on real computers and phones are unknown until the owner runs `#bench`.
- Crash barriers stand in front of a few shops (Al Wasl Road); the rule is changed, the street tiles are not built again yet.
- Some underpasses show the road above from below.
