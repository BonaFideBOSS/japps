# Handoff

State of 26 December 2026, morning, revision the commit that brings morning, afternoon and dusk, palms after photographs, Jannah Place, Rove Dubai Marina and fourteen building sites. Read the owner's mission in short: every visible street of Dubai like the real one, seen
from a driver's seat in both directions; McDonald's at Cluster M in JLT is the minimum standard; no people, animals, vehicles or
driving yet; the page must stay fast; report verified, provisional, unseen and missing places separately; do not stop at milestones.

## Counts

| Area           | Scenes | Verified | Built, not reviewed | Open | No evidence yet | Open details |
| -------------- | ------ | -------- | ------------------- | ---- | --------------- | ------------ |
| jlt-metro      | 150    | 2        | 17                  | 131  | 0               | 422          |
| marina         | 255    | 0        | 138                 | 117  | 0               | 281          |
| jbr-bluewaters | 192    | 0        | 39                  | 153  | 0               | 587          |
| burj-lake      | 142    | 0        | 33                  | 109  | 0               | 403          |
| boulevard      | 125    | 0        | 0                   | 125  | 0               | 587          |
| mall-evening   | 126    | 0        | 9                   | 117  | 0               | 535          |
| old-dubai      | 128    | 0        | 4                   | 124  | 0               | 582          |
| skyline        | 167    | 0        | 14                  | 153  | 0               | 527          |
| districts      | 233    | 0        | 59                  | 174  | 0               | 391          |

Real places missing or misplaced in the game: 253 in `ledger/gaps.csv`. The inventories of the owner (revision 8ae0d2c) count 111,223
names, 377,243 solids, 14,973 boards, 503,815 pieces of ways and 1,123 tiles: these are records of the game, not proof of anything real.

## Under way

- Foot of the Burj Khalifa after twenty pictures: terraces with their black pools, plaza with the round opening, wings, entry drums, offices, sickle house and entry side stand in this revision. Next: hotel side and town side from the ground, dusk, fewer triangles from far away (56,000 of the tower alone), the steel pavilion mirrors too much, trunks of the olive grove are too bright at night.
- Jumeirah Lakes Towers after 101 photographs of December 2026: deck edges, paving, winding stairs, promenade, plot and mosque at Cluster M, entrances of 21 clusters in the common design, Almas Tower with its island and the plaza at the metro station DMCC stand in this revision. Next: fronts of Clusters C and E at street level, the court of Cluster C, the street to Almas, the remaining entrances.
- Streets of the southern Marina at eye level, judged on 26 December by six reviewers who built nothing of it: 89 photographs beside the revision before this one, 54 close, 14 not yet, 21 with a camera that stood wrong, none the same place yet; 1,205 findings, 433 of them heavy. Four builders work through them by weight. Done since: pavement at the junction Al Marsa Street and Al Sayorah Street, Jannah Place, Rove Dubai Marina, bricks, palms, windows, paving far away.
- Towers described as data (`towers/`, TOWERS.md): the kit works, the towers of Jumeirah Village come first, then Business Bay, Sheikh Zayed Road and the old city.
- Palm Jumeirah: the fronds at street level, hotel gardens on the crescent, villas of XXII Carat and Grandeur. The trunk road with its median, lamps and underpass stands in this revision.
- Petrol stations of all brands (about 220 mapped), McDonald's with drive-through, large Carrefour signs.
- Large places without a model of their own, the most visible first: west (Outlet Village, Circle Mall, Me'aisem, Skylight Mall as a site) and east (Dragon Mart, Outlet Mall, Arabian Center).
- What changed in Dubai since 2023: 178 dated findings (bridges, building sites, Blue Line, Dubai Islands, renamed and closed places). Clearances and names are in, the new structures are not built yet; a second reader has not checked the list.

- Structures in the lanes of streets, reported by the owner on 26 December with three pictures of Jumeirah Lakes Towers. Cause: the squares before the clusters were fitted between the kerbs of the map, and a carriageway that climbs to a flyover has none. `onroad.mjs` builds every hand-made model and lists what of it stands in lanes; H and I are free since 032fb04. A second round went through 223 more models by area: what stood in streets is moved, cut back, raised to 4.5 m or explained (building sites with a fence, car parks above their own lanes, bridges that are the road). Service roads inside hotels, malls and car parks still run through some podiums as the map draws them. Run it after every model that stands beside a road. Walls, fences and trees of the map data in lanes, and single roads that lie wrong, are the next step.

## Next

- Marina first, photograph by photograph: nothing generic may be left in a place of which photographs exist, houses behind the first row included; then the same for the five Marina packs.
- Times of day: morning, day, afternoon, sunset, dusk and night (`suns` in `world.ts`). Night, third round: crowns and edges of single towers after pictures, palms wound with lamps, judges who have not built it. Dusk and afternoon were compared with one photograph each only.
- Weather (`weather.ts`): compare summer with photographs of Dubai; sounds of rain, thunder and dust storms.
- Living city (`living/`): 111 cranes, 7 hoists, 14 building plots with nets and welders, two road works and the site at Lake D of Jumeirah Lakes Towers stand, with sounds that nobody has listened to yet. Next: screens, sprinklers, the next cranes when their towers are in the map.
- New foot and cycle bridges, boards of the renamed metro stations, sites of the Blue Line, Dubai Islands, the closed Floating Bridge.
- Parks and halls (Global Village, IMG Worlds, Dubai Parks, World Trade Centre), hotels, hospitals, campuses.
- Road equipment: Salik gates (22 points), speed cameras (496 mapped), message signs, mesh fences.
- Rove hotels, VIVA fronts, Middlesex, City Walk, Airport Road, tunnels of the Palm: findings in `ledger/gaps.csv`.
- Areas of the ledger: downtown, Bluewaters, metro and tram, old Dubai, skyline, single districts.
- Review of every built scene by somebody else, in both driving directions, by day and night, labels off and on.
- Camera routes before and after each large change: triangles, draw calls, memory, load time.

## Open searches

- About 45 towers of Marina and JLT without a usable photograph; Latifa Tower's front; City Tower One; the back of McDonald's at Cluster M; the second tower of Viewz; entrances of the stations Red 23, 26, 29, 36, 39 and 41.

## Owner's road audit of 26 December

144 numbered cameras 48 m above the roads, five highway approaches and 37a Street, by day and night. Findings and what became of them:

- Asphalt lost triangles along folds of the ground (`clip` in `solid.ts`): whole again since 032fb04, with tests in `dubai-drive-clip.test.mjs` and `dubai-drive-streets.test.mjs`. The first metres of ramps follow the ground (`roads.ts`), which closed 44 more places.
- Seven street squares without furniture were asked for without end: `dubai-drive-sparse.test.mjs`. Whatever fails now waits four seconds.
- A texture error while going from one landmark to another came from the material that three.js shares between all shadows: `close-up.ts`, `pictures.ts`, `dock.ts`, `dubai-drive-uploads.test.mjs`.
- The repeated streaks on desert roads are sand in the wind (`sandAt` in `wind.ts`), not part of the road; softened and rarer since.
- Open: the number of lanes of Dubai - Al Ain Road at Bukadra (three one way, five the other) needs dated pictures of every branch; one slip road of Sheikh Zayed Road at (-12966,12030) lies 15 cm below the lanes beside it.
- The preview refuses requests for a while when one address loads thousands of files within minutes. Map files carry the stamp of their content (`stamped` in `format.ts`, `next.config.ts`), so that browsers keep them.

## Owner's checks of the preview, 26 December (light, weather, districts, drives)

- Rain and wet asphalt stop under roofs (`weather.ts`, shelter from the shadow maps of the street): Infinity Bridge 25.2791854,55.3032981, an arcade at Bay Square and a canopy in Academic City are dry, the open Marina quay stays wet.
- Lamps on a bridge no longer light its underside, and pale walls beside lamps have an upper limit (`strayOn` and `lampLight` in `shaders.ts`). Cameras: 25.2791854,55.3032981; 25.0697165,55.1332604; 25.069598,55.135199.
- Still water went back to lines of light made by chance whenever the automatic quality saved work, and mirrored the sky of the hour before. It keeps its mirror near a quay now, the reflections follow a change of the hour, and lines appear only where lamps stand (`reflect` and `mirrorCity` in `world.ts`, `outOfDate` in `reflections.ts`). Camera: 25.265613,55.301557, headings 201, 216 and 25.
- Museum of the Future: the script glows, the steel between stays dark (`museum.ts`).
- From high up: the ground round the emirate is no longer grey, gaps of the satellite are filled from round about (`blocks.py`), beyond the map follow NASA's pictures of the region by day and night, and streets glow from the air by the length and class of the roads (`around.py`, `cityLights` in `materials.ts`).
- The automatic quality took a graphics card for overloaded that only slowed its clock: at an even 60 frames a second the picture fell to 62 %. It goes by late frames now (`governor.ts`).
- Drives: what lies within the next three seconds of a drive loads first (`way` in `raiser.ts`, scores in `plan` of `world.ts`), and `#bench` reports the road 150 m ahead apart from the whole city.
- No faults: the long shapes in the air at 5 m over Al Ras are the balconies of the house in which that camera stands; the pins inside The Myriad, Design District, the airport and Mall of the Emirates lie inside buildings.
- Open: a model of the forecourts of Terminals 1 and 3 and a second menu entry for them; the signal at Marina Diamond 2 flashes only if a dated clip shows it; the shore and pontoons at Hatta need dated pictures; approaches of Dragon Mart, Dubai Hills and Silicon Oasis.

## Known faults

- Ramps that still stand in lanes: 54 places, about 950 m, among them the service ramps east of the Dubai Mall. In 220 places (930 m, mostly service roads) the room under a crossing is too small.
- Raised roads: 2.3 km are still steeper than 13 %, mostly ramps of car parks; the ramp of Hessa Street ends with 19 %. 162 free spans are longer than 45 m, most of them decks of car parks. Barriers cross a lane at some joints of decks, for example (-9800,10192). Where a ramp joins Al Seyahi Street (-13327,12307) the road has a step of 0.8 m.
- Still open from an independent review: the inflatable water park at The Beach is missing, picture boards at Dubai Hills Mall, shops on the ground floor of the Dubai Mall and light lines on Burj Lake by night, the sea under a golden sky, arched windows of the JBR podium.
- About 170 km of main roads are drawn as sand because the map data call them under construction or unpaved (E911, Al Fay Road).
- Opposite carriageways of Sheikh Mohammed bin Zayed Road lie up to 2.7 m inside each other near (-2610,15667).
- Shop names along the Marina walk come from walks filmed after July 2024 and were not checked against December 2026.
- Fronts of some buildings of the Palm (Six Senses, Serenia Living, Orla, SLS) follow descriptions, not pictures; plots of the fronds have their kind of house by rule.
- Lanes of the map at McDonald's in Cluster M lie 9 m off; the slip road there is drawn 5 m wide instead of 14 to 16.
- Cameras of the ledger are good to 2 to 15 m, some stations to 60 m.
- Measured only with software graphics: frame rates on real computers and phones are unknown until the owner runs `#bench`.
- Mapped raised footpaths can still stand on top of a bridge that a model brings (found in Cluster M): `bridged` in a site file takes them away. 1,469 such paths exist, those of Jumeirah Lakes Towers and the Marina are checked.
- In the southern Marina single streets take 140,000 to 200,000 triangles near by, more than planned (120,000).
