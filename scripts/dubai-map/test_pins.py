"""Rules of pins.py: python -m unittest test_pins"""
import unittest

import pins
from common import PROJ


def there(row):
    return PROJ(row["at"][1], row["at"][0])


class Pins(unittest.TestCase):
    def test_every_row_can_be_read(self):
        for r in pins.ROWS:
            self.assertIn(r["do"], ("add", "move", "rename", "remove"), r)
            self.assertTrue(r["name"] and r["why"], r)
            self.assertEqual("to" in r, r["do"] == "move", r)
            self.assertTrue(24.6 < r["at"][0] < 25.5 and 54.8 < r["at"][1] < 56.3, r)

    def test_what_is_gone_goes_only_there(self):
        r = next(r for r in pins.ROWS if r["do"] == "remove")
        x, y = there(r)
        self.assertIsNone(pins.right(r["name"].upper(), x + 9, y))
        far = 40_000
        self.assertEqual(pins.right(r["name"], x + far, y + far), (r["name"], x + far, y + far))

    def test_a_name_moves_to_its_place(self):
        r = next(r for r in pins.ROWS if r["do"] == "move" and "as" in r)
        name, x, y = pins.right(r["name"], *there(r))
        self.assertEqual(name, r["as"])
        self.assertAlmostEqual(x, PROJ(r["to"][1], r["to"][0])[0])

    def test_a_board_seen_on_a_photograph_stays(self):
        r = next(r for r in pins.ROWS if r["do"] == "remove" and len(r["name"]) > 12)
        self.assertFalse(pins.board(r["name"][:14], *there(r)))
        self.assertTrue(pins.board("\t#fff#000" + r["name"], *there(r)))
        self.assertTrue(pins.board("Another shop", *there(r)))


if __name__ == "__main__":
    unittest.main()
