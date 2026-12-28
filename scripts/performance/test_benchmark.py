import gzip
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from benchmark_report import ROUTES, check_buffers, compare, report, sections, summarize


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

    def test_timestamp_order(self):
        first = dict(self.rows[0], t=20, interval=None)
        for t in (20, 19, float("nan"), float("inf")):
            with self.subTest(t=t), self.assertRaisesRegex(ValueError, "timestamp"):
                summarize([first, dict(first, t=t, interval=10)])

    def test_interval_rounding(self):
        first = dict(self.rows[0], t=100.1, interval=16)
        for dt in (16.6, 16.8):
            summarize([first, dict(first, t=116.8, interval=dt)])
        for dt in (16.59, 16.81):
            with self.subTest(dt=dt), self.assertRaisesRegex(ValueError, "disagrees"):
                summarize([first, dict(first, t=116.8, interval=dt)])

    def test_route_timing(self):
        for run in self.profile["runs"]:
            run.update(route="classic-v1", mode="fixed", viewport=[1201, 650])
        self.profile["runs"] = [run for run in self.profile["runs"] for _ in range(2)]
        rows = self.run["rows"]
        interval = self.run["columns"].index("interval")
        stage = self.run["columns"].index("stage")
        boundary = next(row for row in rows if row[stage] == 1)
        boundary[interval] += 1
        with self.assertRaisesRegex(ValueError, "disagrees"):
            sections(self.profile, "fixed", "window")
        rows[0][interval] = 10
        with self.assertRaisesRegex(ValueError, "Interrupted"):
            sections(self.profile, "fixed", "window")
        rows[0][interval] = None
        rows[0][self.run["columns"].index("t")] = 1
        with self.assertRaisesRegex(ValueError, "Interrupted"):
            sections(self.profile, "fixed", "window")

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
        self.assertNotIn("p95", result["misses"])
        self.assertFalse(compare([(a, b), (b, a), (a, b)])["regressions"])

    def test_median_paired_fps_cost(self):
        a = summarize(self.rows)
        pairs = [(dict(a, fps=x), dict(a, fps=y)) for x, y in
                 [(60, 57), (50, 47), (40, 39)]]
        self.assertEqual(compare(pairs)["fpsLossPercent"], 5)
        self.assertAlmostEqual(compare(pairs[:1])["fpsLossPercent"], 5)
        self.assertLess(compare([(dict(a, fps=58), dict(a, fps=60))])["fpsLossPercent"], 0)

    def test_budget_profiles_and_outliers(self):
        a = dict(summarize(self.rows), fps=40, floor=30, p95=33.5,
                 stalls=0, gpuMean=20, gpuP95=25, cpuMean=5)
        self.assertFalse(compare([(a, a)])["misses"])
        b = dict(a, fps=30, gpuMean=21)
        result = compare([(a, a), (a, b), (a, a)])
        self.assertEqual(result["missedRuns"], {"fps": [2], "gpuMean": [2]})
        self.assertFalse(result["compatibilityMisses"])
        c = dict(a, fps=29.99, floor=29, p95=33.51, stalls=1)
        pairs = [(a, a), (a, c), (a, a)]
        runs = {"fps": [2], "floor": [2], "p95": [2], "stalls": [2]}
        self.assertEqual(compare(pairs)["compatibilityMissedRuns"], runs)
        first = compare(pairs, "first")
        self.assertFalse(first["misses"])
        self.assertFalse(first["compatibilityMisses"])
        self.assertEqual(first["firstStalls"], [2])

    def test_fullscreen_requires_display_size(self):
        for run in self.profile["runs"]:
            run.update(route="classic-v1", mode="fixed", fullscreen=True)
        self.profile["runs"] = [run for run in self.profile["runs"] for _ in range(2)]
        with self.assertRaisesRegex(ValueError, "Fullscreen viewport"):
            sections(self.profile, "fixed", "full")
        self.run["viewport"] = [1201, 650]
        with self.assertRaisesRegex(ValueError, "Fullscreen viewport"):
            sections(self.profile, "fixed", "full")
        self.run["viewport"] = [1280, 720]
        with self.assertRaisesRegex(ValueError, "buffer width"):
            sections(self.profile, "fixed", "full")

    def test_fullscreen_scaled_buffers(self):
        environment = dict(screen=[1920, 1080], devicePixelRatio=2)
        run = dict(fullscreen=True, viewport=[1920, 1080], maxPixelRatio=1.5)
        rows = [
            dict(t=0, scale=1, width=2880, height=1620),
            # 0.7225 rounded to three decimals in the export.
            dict(t=20, scale=0.723, width=2080, height=1170),
        ]
        check_buffers(environment, run, rows)
        rows[-1]["height"] = 1100
        with self.assertRaisesRegex(ValueError, "buffer height"):
            check_buffers(environment, run, rows)

    def test_window_scaled_buffers(self):
        environment = dict(screen=[1280, 720], devicePixelRatio=1)
        run = dict(fullscreen=False, viewport=[1201, 650], maxPixelRatio=1.5)
        # At 0.7225 the width floors to 867, while the exported 0.723 gives 868.
        rows = [dict(t=20, scale=0.723, width=867, height=469)]
        check_buffers(environment, run, rows)
        for axis in ("width", "height"):
            with self.subTest(axis=axis), self.assertRaisesRegex(ValueError, axis):
                check_buffers(environment, run, rows + [dict(rows[0], **{axis: 999})])

    def test_window_viewport_coverage(self):
        for run in self.profile["runs"]:
            run.update(route="classic-v1", mode="fixed")
        self.profile["runs"] = [run for run in self.profile["runs"] for _ in range(2)]
        with self.assertWarnsRegex(UserWarning, "unverified"):
            sections(self.profile, "fixed", "window")
        self.run["viewport"] = [1201, 650]
        with self.assertRaisesRegex(ValueError, "Invalid viewport"):
            sections(self.profile, "fixed", "window")
        self.run["viewport"] = [1280, 720]
        with self.assertRaisesRegex(ValueError, "buffer width"):
            sections(self.profile, "fixed", "window")

    def test_incomplete(self):
        for run in self.profile["runs"]:
            run["viewport"] = [1201, 650]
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

    def test_window_pair_requires_matching_viewports(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = Path(tmp)
            self.write_pairs(dest, [2])
            candidate = dest / "window-fixed-1-candidate.json"
            profile = json.loads(candidate.read_text())
            for run in profile["runs"]:
                run["viewport"][0] += 10
                width = run["columns"].index("width")
                for row in run["rows"]:
                    row[width] += 10
            candidate.write_text(json.dumps(profile))
            with self.assertRaisesRegex(ValueError, "settings changed"):
                report(dest)

    def test_report_command(self):
        for controls, expected in [((2, 2, 2), 1), ((1, 2, 4), 0)]:
            with self.subTest(controls=controls), tempfile.TemporaryDirectory() as tmp:
                dest = Path(tmp)
                self.write_pairs(dest, controls)
                command = Path(__file__).with_name("benchmark_report.py")
                process = subprocess.run(
                    [sys.executable, command, dest], capture_output=True, text=True
                )
                self.assertEqual(process.returncode, expected, process.stderr)
                results = json.loads((dest / "report.json").read_text())
                self.assertEqual(len(results), 36)
                self.assertTrue(all(r["budgetVersion"] == 2 for r in results))
                affected = [r for r in results if r["pairedDelta"]["cpuMean"] != 0]
                leg = "New Fountain to Blue Fountain"
                self.assertEqual(
                    [(r["phase"], r["light"], r["stage"]) for r in affected],
                    [("warm", "golden", leg), ("warm", "golden", "Entire route")],
                )
                section = affected[0]
                self.assertEqual(section["values"]["cpuMean"], [2, 4])
                self.assertEqual(section["pairedDelta"]["cpuMean"], 2)
                self.assertIn("cpuMean", section["alerts"])
                flagged = [r for r in results if r["regressions"]]
                self.assertEqual(flagged, affected if expected else [])
                markdown = (dest / "report.md").read_text()
                if expected:
                    self.assertEqual(section["regressions"], ["cpuMean"])
                    self.assertIn(f"window fixed warm golden / {leg} — cpuMean", markdown)
                else:
                    self.assertNotIn("REGRESSION", markdown)

    def test_one_sided_gpu_timers(self):
        for missing in ("control", "candidate"):
            with self.subTest(missing=missing), tempfile.TemporaryDirectory() as tmp:
                dest = Path(tmp)
                self.write_pairs(dest, [2])
                for side in ("control", "candidate"):
                    path = dest / f"window-fixed-1-{side}.json"
                    profile = json.loads(path.read_text())
                    for run in profile["runs"]:
                        gpu = run["columns"].index("gpu")
                        for row in run["rows"]:
                            row[gpu] = None if side == missing else 30
                    path.write_text(json.dumps(profile))
                self.assertEqual(report(dest), 0)
                results = json.loads((dest / "report.json").read_text())
                self.assertEqual(len(results), 36)
                for row in results:
                    miss = missing == "control" and row["phase"] == "warm"
                    for key in ("gpuMean", "gpuP95"):
                        self.assertEqual(key in row["misses"], miss)
                        self.assertIn(key, row["unknown"])
                        for field in ("pairedDelta", "alerts", "regressions"):
                            self.assertNotIn(key, row[field])
                cell = "? → 30.0" if missing == "control" else "30.0 → ?"
                self.assertEqual((dest / "report.md").read_text().count(cell), 36)

    def test_detail_pair(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = Path(tmp)
            self.write_pairs(dest, [2], route="detail-v1")
            self.assertEqual(report(dest), 0)
            results = json.loads((dest / "report.json").read_text())
            stages = (
                "New Fountain, standing", "Yellow corner to Blue Fountain",
                "Blue Fountain, standing", "Portal approach", "Along the facade",
                "Tower clock", "Park to Strossmayerova", "Entire route",
            )
            self.assertCountEqual(
                [(r["phase"], r["light"], r["stage"]) for r in results],
                [(phase, light, stage)
                 for phase in ("first", "warm")
                 for light in ("noon", "golden", "dusk")
                 for stage in stages],
            )
            candidate = dest / "window-fixed-1-candidate.json"
            profile = json.loads(candidate.read_text())
            run = profile["runs"][-1]
            stage = run["columns"].index("stage")
            # Leave all seven legs present and the indices sorted.
            run["rows"][-1][stage] = 7
            candidate.write_text(json.dumps(profile))
            with self.assertRaisesRegex(ValueError, "Invalid stage"):
                report(dest)

    def test_invalid_configuration_preserves_diagnostic(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = Path(tmp)
            manifest = dict(control="a", candidate="b", dirty=False, runs=[],
                            pairs=1, modes=["fixed"], screens=["window"])
            diagnostic = dest / "report.md"
            diagnostic.write_text("inconclusive")
            for key, invalid in (
                ("pairs", [0, -1, True, 1.0, None]),
                ("modes", [[], "fixed", ["fixed", "fixed"], ["other"], None]),
                ("screens", [[], "window", ["full", "full"], ["other"], None]),
            ):
                for value in invalid:
                    with self.subTest(key=key, value=value):
                        data = {**manifest, key: value}
                        (dest / "manifest.json").write_text(json.dumps(data))
                        with self.assertRaisesRegex(ValueError, key.upper()):
                            report(dest)
                        self.assertEqual(diagnostic.read_text(), "inconclusive")
                        self.assertFalse((dest / "report.json").exists())

    def test_manifest_requires_exact_profile_coverage(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = Path(tmp)
            self.write_pairs(dest, [2])
            path = dest / "manifest.json"
            manifest = json.loads(path.read_text())
            control, candidate = manifest["runs"]
            diagnostic = dest / "report.md"
            for runs, error in (
                ([control], "Missing recording: window-fixed-1-candidate.json"),
                ([candidate, control, candidate], "Duplicate recording: window-fixed-1-candidate.json"),
                ([candidate, control, dict(control, file="extra.json")], "Unexpected recording: extra.json"),
            ):
                with self.subTest(error=error):
                    diagnostic.write_text("inconclusive")
                    path.write_text(json.dumps(dict(manifest, runs=runs)))
                    with self.assertRaisesRegex(ValueError, error):
                        report(dest)
                    self.assertEqual(diagnostic.read_text(), "inconclusive")
                    self.assertFalse((dest / "report.json").exists())

    def write_pairs(self, dest, controls, route="classic-v1"):
        manifest = dict(
            control="synthetic-a",
            candidate="synthetic-b",
            dirty=False,
            screens=["window"],
            modes=["fixed"],
            pairs=len(controls),
            runs=[],
        )
        power = {"ac": True}
        runs = [
            dict(source, viewport=[1201, 650], route="classic-v1", mode="fixed")
            for source in self.profile["runs"]
            for _ in range(2)
        ]
        if route == "detail-v1":
            manifest["route"] = route
            stages, duration = ROUTES[route]
            for run in runs:
                columns = run["columns"]
                template = dict(zip(columns, run["rows"][0]))
                run.update(route=route, stageNames=stages, rows=[])
                for t in range(0, duration + 100, 100):
                    row = dict(template, t=t, interval=100 if t else None,
                               stage=t // 8500)
                    run["rows"].append([row[key] for key in columns])
        warm = runs[3]
        self.assertEqual(warm["time"], "golden")
        warm["rows"] = [row.copy() for row in warm["rows"]]
        stage = warm["columns"].index("stage")
        cost = warm["columns"].index("cpu")
        for i, baseline in enumerate(controls, 1):
            for side, cpu in (("control", baseline), ("candidate", baseline + 2)):
                for row in warm["rows"]:
                    if row[stage] == 1:
                        row[cost] = cpu
                name = f"window-fixed-{i}-{side}.json"
                manifest["runs"].append(dict(file=name, before=power, after=power))
                (dest / name).write_text(json.dumps(dict(self.profile, runs=runs)))
        (dest / "manifest.json").write_text(json.dumps(manifest))
