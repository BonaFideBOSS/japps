# Ledger: what was compared with reality, and what is still open

One place for the state of the whole map, so that anybody can go on where the last one stopped. The rules come from the
owner's city mission: a scene is only _verified_ when somebody other than its builder has compared the game with real
evidence from the same place, and a whole district never counts as done because a few buildings look good.

| File           | One row is                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------- |
| `scenes.csv`   | a viewpoint: camera, evidence (numbers of pictures, never pictures), state, builder, reviewer, what differs         |
| `open.csv`     | a detail that is missing or different there, with its weight (3: anybody notices at once) and what to do            |
| `gaps.csv`     | a real place that the game lacks, has twice or has in the wrong spot, with the page and date it was found on        |
| `coverage.csv` | a tile of 2 km: how many buildings rest on what, names, boards, squares of road, pictures; written by `register.py` |

States: `open`, `in_progress`, `needs_evidence` (no usable view found yet, see `reason`), `built` (the builder compared it),
`verified` (somebody else did as well), `duplicate`, `outside`.

`python scripts/dubai-map/ledger/ledger.py` counts everything and names rows that break the rules; `ledger.py next AREA` lists
the scenes with the most open details. Names of pictures such as `021/S04_00-28-44` belong to the packs of
[REFERENCES.md](../REFERENCES.md): pack number, then file. The packs belong to the owner and are not in this repository.

What is open right now, who works on what, and the next steps stand in [HANDOFF.md](../HANDOFF.md).

## Every item of the map

`python scripts/dubai-map/register.py [FOLDER]` runs after a build and writes one row for every building, name, board and square
of 100 m with a road to `WORK/register` (about 40 MB, so not kept here). FOLDER is an earlier inventory of the owner; its records
are matched by place and name, never by number, and `inventory.csv` tells for each whether it is the same, moved, changed or gone.

What the look of a building rests on (`rests`), from firm to loose:

| Word      | Meaning                                                                |
| --------- | ---------------------------------------------------------------------- |
| `model`   | a model of its own                                                     |
| `single`  | somebody looked at pictures or pages of this very building (`facts/`)  |
| `group`   | one description for several buildings of a project                     |
| `card`    | the kinds of houses, blocks or halls seen on pictures of its community |
| `alike`   | the kinds of a similar community                                       |
| `typical` | what is usual for its type                                             |
| `rule`    | footprint, height and use from the map; the rest by rule               |

What a name shows on the street (`shows`): `body` stands on its own ground, `board` has a shop sign in the game, `unseen` is a shop
or restaurant without one, `inside` is an office or firm that nobody sees from outside.

`streets.csv` is sorted by what comes next: main roads and squares full of names first, those already compared last. None of these
words says that something matches reality. Only `verified` in `scenes.csv` does.
