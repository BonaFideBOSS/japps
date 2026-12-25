# Ledger: what was compared with reality, and what is still open

One place for the state of the whole map, so that anybody can go on where the last one stopped. The rules come from the
owner's city mission: a scene is only _verified_ when somebody other than its builder has compared the game with real
evidence from the same place, and a whole district never counts as done because a few buildings look good.

| File         | One row is                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------ |
| `scenes.csv` | a viewpoint: camera, evidence (numbers of pictures, never pictures), state, builder, reviewer, what differs  |
| `open.csv`   | a detail that is missing or different there, with its weight (3: anybody notices at once) and what to do     |
| `gaps.csv`   | a real place that the game lacks, has twice or has in the wrong spot, with the page and date it was found on |

States: `open`, `in_progress`, `needs_evidence` (no usable view found yet, see `reason`), `built` (the builder compared it),
`verified` (somebody else did as well), `duplicate`, `outside`.

`python scripts/dubai-map/ledger/ledger.py` counts everything and names rows that break the rules; `ledger.py next AREA` lists
the scenes with the most open details. Names of pictures such as `021/S04_00-28-44` belong to the packs of
[REFERENCES.md](../REFERENCES.md): pack number, then file. The packs belong to the owner and are not in this repository.

What is open right now, who works on what, and the next steps stand in [HANDOFF.md](../HANDOFF.md).
