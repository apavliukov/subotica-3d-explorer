import unittest

from benchmark_report import STAGES
from thermal import thermal_report


def lap(interval):
    count = 50400 // interval
    return {
        "kind": "auto", "time": "noon", "mode": "fixed", "route": "classic-v1",
        "truncated": False, "fullscreen": False, "viewport": [1201, 650],
        "maxPixelRatio": 1, "stageNames": STAGES,
        "columns": "t interval stage cpu gpu scale width height calls triangles".split(),
        "rows": [
            [i * interval, interval if i else None, i * 5 // (count + 1),
             3, None, 1, 1201, 650, 100, 200000]
            for i in range(count + 1)
        ],
    }


class ThermalTests(unittest.TestCase):
    def setUp(self):
        self.profile = {
            "environment": {"devicePixelRatio": 1, "screen": [1280, 720]},
            "runs": [lap(20)] * 11 + [lap(40)],
        }

    def test_late_slowdown(self):
        report = thermal_report(self.profile)
        self.assertEqual(report["walkingMs"], 604800)
        laps = report["laps"]
        self.assertEqual([item["lap"] for item in laps], list(range(1, 13)))
        self.assertEqual([item["phase"] for item in laps], ["first"] + 11 * ["warm"])
        self.assertEqual(laps[0]["metrics"]["Entire route"]["fps"], 50)
        self.assertEqual(laps[-1]["metrics"]["Entire route"]["fps"], 25)
        for stage in STAGES:
            self.assertEqual(laps[-1]["metrics"][stage]["p95"], 40)

    def test_wrong_screen(self):
        self.profile["environment"]["screen"] = [1201, 650]
        with self.assertRaisesRegex(ValueError, "1280"):
            thermal_report(self.profile)

    def test_resized_walk(self):
        last = self.profile["runs"][-1]
        last["viewport"][0] = 1200
        for row in last["rows"]:
            row[6] = 1200
        with self.assertRaisesRegex(ValueError, "viewport changed"):
            thermal_report(self.profile)

    def test_incomplete(self):
        last = self.profile["runs"].pop()
        with self.assertRaisesRegex(ValueError, "12 laps"):
            thermal_report(self.profile)
        last["rows"].pop()
        self.profile["runs"].insert(0, last)
        with self.assertRaisesRegex(ValueError, "Interrupted"):
            thermal_report(self.profile)
