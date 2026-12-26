"""Rules of lanes.py on made-up roads: python -m unittest test_lanes"""
import unittest

import shapely

import lanes as known


def road(line, lanes=None, kind=2, oneway=False, link=False, con=()):
    return dict(row=0, span=(0.0, 1.0), line=shapely.LineString(line), lanes=lanes, kind=kind, oneway=oneway, link=link, con=list(con), levels=[], tunnels=[])


class Read(unittest.TestCase):
    def test_oneway_total_is_the_forward_count(self):
        self.assertEqual(known.read({"lanes": "6"}, True), (6, 0, (), (), known.TAGGED))

    def test_two_way_total_is_shared_not_doubled(self):
        self.assertEqual(known.read({"lanes": "4"}, False)[:2], (2, 2))

    def test_odd_total_keeps_its_sum_and_says_so(self):
        f, b, _, _, trust = known.read({"lanes": "3"}, False)
        self.assertEqual((f + b, trust), (3, known.SPLIT))

    def test_asymmetric_road(self):
        self.assertEqual(known.read({"lanes": "3", "lanes:backward": "1"}, False)[:2], (2, 1))
        self.assertEqual(known.read({"lanes": "3", "lanes:forward": "1", "lanes:backward": "2"}, False)[:2], (1, 2))

    def test_single_shared_lane(self):
        self.assertEqual(known.read({"lanes": "1"}, False)[:2], (1, 0))

    def test_nothing_is_made_up(self):
        self.assertIsNone(known.read({"highway": "primary"}, True))
        self.assertIsNone(known.read({"lanes": "2;3"}, True))

    def test_arrows(self):
        t = {"lanes": "4", "turn:lanes": "reverse;left|through|through;slight_right|"}
        self.assertEqual(known.read(t, True)[2], (8, 1, 5, 0))
        self.assertEqual(known.read({**t, "lanes": "3"}, True)[2], (), "arrows at odds with the count are left out")


class Divide(unittest.TestCase):
    def test_pieces_keep_joints_levels_and_place(self):
        s = road([(0, 0), (100, 0)], con=[("a", 0), ("m", 0.25), ("b", 1)])
        s["levels"] = [(0.2, 0.6, 1)]
        a, b = known.divide(s, [0.5])
        self.assertAlmostEqual(a["line"].length, 50)
        self.assertEqual([c for c, _ in a["con"]][:2], ["a", "m"])
        self.assertAlmostEqual(dict(a["con"])["m"], 0.5)
        shared = {c for c, _ in a["con"]} & {c for c, _ in b["con"]}
        self.assertEqual(len(shared), 1, "one new joint holds the two together")
        self.assertAlmostEqual(a["levels"][0][0], 0.4)
        self.assertAlmostEqual(b["levels"][0][1], 0.2)
        self.assertEqual((a["span"], b["span"]), ((0.0, 0.5), (0.5, 1.0)))


class Fill(unittest.TestCase):
    def test_carried_on_until_something_joins(self):
        tagged = (3, 0, (), (), known.TAGGED)
        seg = [road([(0, 0), (1, 0)], tagged, oneway=True, con=[("a", 0), ("b", 1)]),
               road([(1, 0), (2, 0)], oneway=True, con=[("b", 0), ("c", 1)]),
               road([(2, 0), (3, 0)], oneway=True, con=[("c", 0), ("d", 1)]),
               road([(2, 0), (2, 1)], (1, 0, (), (), known.TAGGED), kind=5, oneway=True, con=[("c", 0), ("e", 1)])]
        known.fill(seg)
        self.assertEqual((seg[1]["lanes"][0], seg[1]["lanes"][4]), (3, known.CARRIED))
        self.assertEqual(seg[2]["lanes"][4], known.USUAL, "not across a junction")

    def test_directions_swap_on_a_road_drawn_the_other_way(self):
        seg = [road([(0, 0), (1, 0)], (2, 1, (), (), known.TAGGED), con=[("a", 0), ("b", 1)]),
               road([(2, 0), (1, 0)], con=[("c", 0), ("b", 1)])]
        known.fill(seg)
        self.assertEqual(seg[1]["lanes"][:2], (1, 2))


if __name__ == "__main__":
    unittest.main()
