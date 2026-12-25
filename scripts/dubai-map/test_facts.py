"""Rules of facts.py on made-up buildings: python -m unittest test_facts"""
import json
import tempfile
import unittest
from pathlib import Path

import facts


def folder(*files):
    at = Path(tempfile.mkdtemp())
    for i, rows in enumerate(files):
        (at / f"{i}.json").write_text(json.dumps({"area": "", "buildings": rows}))
    return at


TOWER = {"name": "tower part", "add": True, "lat": 25.25, "lon": 55.29, "width": 30, "depth": 20, "floors": 20}


class Read(unittest.TestCase):
    def test_a_building_is_added_in_its_size(self):
        look, (tower,) = facts.read(folder([TOWER, {"id": "0123456789", "name": "a hotel", "floors": 8}]))
        self.assertAlmostEqual(tower["outline"].area, 600, delta=1)
        self.assertEqual((tower["height"], look["01234567"]["height"]), (70, 29.2))

    def test_nothing_is_added_twice_at_one_place(self):
        # Al Raffa Tower stood there three times, wall in wall.
        with self.assertRaisesRegex(AssertionError, "1.json: again is added where 0.json: tower part stands"):
            facts.read(folder([TOWER], [{**TOWER, "name": "again"}]))
        self.assertEqual(len(facts.read(folder([TOWER, {**TOWER, "lon": 55.291}]))[1]), 2)

    def test_a_building_has_one_entry(self):
        with self.assertRaisesRegex(AssertionError, "listed twice"):
            facts.read(folder([{"id": "0123456789", "name": "a"}], [{"id": "01234567", "name": "b"}]))


if __name__ == "__main__":
    unittest.main()
