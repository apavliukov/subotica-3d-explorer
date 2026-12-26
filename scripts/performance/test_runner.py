import json
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import benchmark
from benchmark_report import report


class RunnerTests(unittest.TestCase):
    def test_candidate_failure(self):
        for downloaded in (False, True):
            with self.subTest(downloaded=downloaded), tempfile.TemporaryDirectory() as tmp:
                self.check_failure(Path(tmp), downloaded)

    def check_failure(self, dest, downloaded):
        (dest / "public").mkdir()
        (dest / "public/scene.json").write_text("{}")
        builds = {side: dest / side for side in ("control", "candidate")}
        control = dest / "window-fixed-1-control.json"
        candidate = dest / "window-fixed-1-candidate.json"
        raw = '{"environment":{"gpu":"Intel UHD Graphics 620"}}'

        def simulate(command, **kwargs):
            path = command[3]
            if path == control:
                path.write_text(raw)
                return
            self.assertEqual(path, candidate)
            if downloaded:
                path.write_text('{"partial":true}')
            raise subprocess.CalledProcessError(1, command, stderr="simulated page error")

        with (
            patch.object(benchmark, "SITE", dest),
            patch.object(benchmark, "ENV", {}),
            patch.object(benchmark, "output", side_effect=["", "base", "head"]),
            patch.object(benchmark, "configure"),
            patch.object(benchmark, "build", return_value=builds),
            patch.object(benchmark, "conditions", return_value={"ac": "1"}),
            patch.object(benchmark, "ThreadingHTTPServer"),
            patch.object(subprocess, "run", side_effect=simulate),
            self.assertRaisesRegex(RuntimeError, "simulated page error"),
        ):
            benchmark.main(dest)

        self.assertEqual(control.read_text(), raw)
        if downloaded:
            self.assertEqual(candidate.read_text(), '{"partial":true}')
        else:
            self.assertFalse(candidate.exists())
        manifest = json.loads((dest / "manifest.json").read_text())
        power = {"ac": "1"}
        self.assertEqual(manifest["runs"], [
            {"file": control.name, "before": power, "after": power},
            {"file": candidate.name, "before": power},
        ])
        diagnostic = (dest / "report.md").read_text()
        self.assertIn("# Inconclusive benchmark", diagnostic)
        self.assertIn("RuntimeError: simulated page error", diagnostic)
        with self.assertRaisesRegex(ValueError, f"Incomplete recording: {candidate.name}"):
            report(dest)
        self.assertEqual((dest / "report.md").read_text(), diagnostic)
        self.assertFalse((dest / "report.json").exists())
