import gzip
import json
import unittest
from pathlib import Path

from benchmark_report import compare, sections, summarize


class BenchmarkTests(unittest.TestCase):
    def setUp(self):
        archive = Path("docs/performance/audits/2026-12-26-uhd620")
        with gzip.open(archive / "profile-uhd620-26-1.json.gz") as f:
            self.profile = json.load(f)
        self.run = self.profile["runs"][0]
        self.rows = [dict(zip(self.run["columns"], row)) for row in self.run["rows"]]

    def test_archive(self):
        result = summarize(self.rows)
        self.assertEqual(result["floor"], 11)
        for key in ("fps", "p95", "stalls", "cpuMean", "gpuP95"):
            self.assertAlmostEqual(result[key], self.run["summary"][key], delta=0.05)

    def test_pause_and_missing_timer(self):
        rows = [
            dict(
                self.rows[0],
                t=i * 50 + (10000 if i >= 30 else 0),
                interval=None if i in (0, 30) else 50,
                gpu=None,
            )
            for i in range(60)
        ]
        result = summarize(rows)
        self.assertEqual(result["floor"], 20)
        self.assertEqual(result["fps"], 20)
        self.assertIsNone(result["gpuMean"])
        self.assertEqual(result["stalls"], 0)
        rows[-1].update(t=15000, interval=2100)
        self.assertEqual(summarize(rows)["floor"], 1)
        self.assertEqual(summarize(rows)["stalls"], 1)

    def test_regression_and_budget_independent(self):
        a = dict(summarize(self.rows), fps=60, p95=33.4)
        b = dict(a, fps=50, scale=a["scale"] * 0.9)
        single = compare([(a, b)])
        self.assertIn("fps", single["alerts"])
        self.assertFalse(single["regressions"])
        result = compare([(a, b)] * 3)
        self.assertIn("fps", result["regressions"])
        self.assertIn("scale", result["regressions"])
        self.assertNotIn("fps", result["misses"])
        self.assertIn("p95", result["misses"])
        self.assertFalse(compare([(a, b), (b, a), (a, b)])["regressions"])

    def test_incomplete(self):
        with self.assertRaises(ValueError):
            sections(self.profile, "fixed", "window")
        for run in self.profile["runs"]:
            run.update(route="classic-v1", mode="fixed")
        self.profile["runs"] = [run for run in self.profile["runs"] for _ in range(2)]
        self.assertEqual(len(sections(self.profile, "fixed", "window")), 36)
        self.run["rows"].pop()
        self.run["rows"] = self.run["rows"][:20]
        with self.assertRaises(ValueError):
            sections(self.profile, "fixed", "window")
