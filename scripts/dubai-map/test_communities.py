"""Rules of communities.py and homes.py on made-up cards and houses: python -m unittest test_communities"""
import json
import tempfile
import unittest
from pathlib import Path

import numpy as np
import shapely

import communities as known
import homes


def box(x, y, w, d):
    return shapely.box(x - w / 2, y - d / 2, x + w / 2, y + d / 2)


def folder(*files):
    at = Path(tempfile.mkdtemp())
    for i, rows in enumerate(files):
        (at / f"{i}.json").write_text(json.dumps(rows))
    return at


class Read(unittest.TestCase):
    def test_all_cards_of_the_map_are_in_order(self):
        cards, bad = known.read()
        self.assertEqual(bad, [])
        self.assertTrue({"", "shed"} <= {c.get("zone") for c in cards}, "the guesses for unknown places are missing")

    def test_every_mistake_is_told_at_once(self):
        card = {"id": "a", "areas": ["way/1"], "colour": "red", "houses": [{"type": "x", "roof": {"kind": "onion", "pitch": 200}}]}
        _, bad = known.read(folder([card]))
        self.assertEqual(len(bad), 3, bad)
        self.assertTrue(any("colour: unknown field" in b for b in bad))
        self.assertTrue(any("onion" in b for b in bad))

    def test_a_card_needs_a_place(self):
        self.assertEqual(len(known.read(folder([{"id": "a"}]))[1]), 1)

    def test_cards_with_one_id_describe_one_place(self):
        # They are joined: the flats of Al Qusais once filled the industrial area that had the same id.
        ground = {}
        for path in sorted(known.HERE.glob("*.json")):
            for card in json.loads(path.read_text()):
                ground.setdefault(card["id"], []).append((f"{path.name}: {card['name']}", set(card.get("areas") or [])))
        for cards in ground.values():
            names, areas = zip(*cards)
            self.assertTrue(len(cards) == 1 or set.intersection(*areas), f"{' and '.join(names)} have no ground in common")

    def test_two_files_may_share_a_community_but_not_its_houses(self):
        a = {"id": "a", "areas": ["way/1"], "houses": [{"type": "x"}]}
        cards, bad = known.read(folder([a], [{"id": "a", "areas": ["way/2"], "blocks": [{"type": "y"}]}]))
        self.assertEqual((len(cards), cards[0]["areas"], bad), (1, ["way/1", "way/2"], []))
        self.assertEqual(len(known.read(folder([a], [a]))[1]), 1)


class Choice(unittest.TestCase):
    def test_the_smallest_area_with_such_buildings_wins(self):
        cards = [{"id": "town", "areas": ["a"], "houses": [{}], "blocks": [{}]}, {"id": "estate", "areas": ["b"], "houses": [{}]}]
        book = known.Book({"a": ("a", box(0, 0, 100, 100)), "b": ("b", box(0, 0, 10, 10))}, cards)
        x, y = np.array([0.0, 30, 80]), np.zeros(3)
        self.assertEqual(book.at(x, y, "houses").tolist(), [1, 0, -1])
        self.assertEqual(book.at(x, y, "blocks").tolist(), [0, 0, -1])

    def test_the_same_house_stays_the_same_and_shares_hold(self):
        kinds = [{"share": 0.7}, {"share": 0.3}]
        got = [known.kind_of(kinds, 200, "alone", k) for k in range(4000)]
        self.assertEqual(got, [known.kind_of(kinds, 200, "alone", k) for k in range(4000)])
        self.assertAlmostEqual(got.count(0) / 4000, 0.7, delta=0.03)

    def test_ground_area_and_roof_colour_decide_first(self):
        kinds = [{"when": {"area": [100, 200]}}, {"when": {"area": [200, 400]}, "roof": {"kind": "hip"}}, {"when": {"area": [200, 400]}}]
        self.assertEqual({known.kind_of(kinds, 150, "alone", k) for k in range(50)}, {0})
        self.assertEqual({known.kind_of(kinds, 300, "alone", k, True) for k in range(50)}, {1})
        self.assertEqual({known.kind_of(kinds, 300, "alone", k, False) for k in range(50)}, {2})

    def test_every_kind_fits_its_row_of_bytes(self):
        for card in known.read()[0]:
            rows = [known.row_of(h, card.get("plot") or {}, bool(card.get("series"))) for h in card.get("houses") or []]
            rows += [known.block_of(b) for b in card.get("blocks") or []] + [known.hall_of(h) for h in card.get("halls") or []]
            for row in rows:
                self.assertEqual(len(row), known.ROW)
                self.assertTrue(all(isinstance(int(v), int) and 0 <= v < 256 for v in row), card["id"])


class Types(unittest.TestCase):
    def test_a_name_tells_the_type_and_a_seen_colour_stays(self):
        plain = lambda **more: dict(key=7, fact={}, kind="", name="") | more
        row = lambda: (box(0, 0, 30, 20), 0, 9.0, 1, [1, 2, 3], (0, 0, 0, 0))
        built = [row() for _ in range(5)]
        info = {0: plain(name="Al Barsha Police Station"), 1: plain(name="Dubai Healthcare City 27"), 2: plain(kind="mosque"),
                3: plain(kind="school", fact={"wall": [1, 2, 3]}), 4: plain(name="Villa")}
        stat = homes.types(built, info)
        self.assertEqual((stat["police-station"], stat["mosque"], sum(stat.values())), (1, 1, 3))
        self.assertEqual([b[4] == [1, 2, 3] for b in built], [False, True, False, True, True])
        self.assertEqual([bool(v.get("typed")) for v in info.values()], [True, False, True, True, False])


class Rows(unittest.TestCase):
    def test_a_row_mapped_as_one_outline_becomes_houses(self):
        parts = homes.cut(box(0, 0, 60, 14), 7.5)
        self.assertEqual(len(parts), 8)
        self.assertAlmostEqual(sum(p.area for p in parts), 60 * 14, delta=0.1)


class Gardens(unittest.TestCase):
    def walls(self, street, width, *houses, mapped=()):
        """Metres from the four sides of every house to its walls; the street lies south of them."""
        kinds = [tuple(known.row_of({}, {"street_wall": {"kind": "high wall"}, "back_wall": 2.2}, False))] * len(houses)
        front = np.full(len(houses), 64)  # a quarter turn clockwise from the east
        lines = np.array([shapely.LineString([(-200, street), (200, street)])])
        nothing = np.array([], object), np.zeros(0)
        got = homes.gardens(np.array(houses), kinds, np.full(len(houses), 8.0), front, (lines, np.array([width])), nothing, np.array(mapped, object), {})
        return got / 4

    def test_neighbours_share_the_wall_between_them(self):
        a, b = self.walls(-16, 7.0, box(0, 0, 12, 12), box(20, 0, 12, 12))
        self.assertTrue((a > 0).all() and (b > 0).all())
        self.assertLess(min(a[1], a[3]) + min(b[1], b[3]), 8.01)
        self.assertGreater(min(a[1], a[3]) + min(b[1], b[3]), 7)

    def test_the_wall_stands_behind_the_pavement(self):
        for street in (-30, -16, -12):
            (a,) = self.walls(street, 7.0, box(0, 0, 12, 12))
            self.assertGreater(a[0], 0)
            self.assertLessEqual(6 + a[0], -street - 3.5 - 1, f"{street}: on the pavement")

    def test_a_house_at_the_kerb_is_its_own_wall(self):
        (a,) = self.walls(-10.6, 7.0, box(0, 0, 12, 12))
        self.assertTrue(0 < a[0] <= 0.25, a)


if __name__ == "__main__":
    unittest.main()
