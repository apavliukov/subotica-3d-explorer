"""Forces the same resolution steps in any build, so that every recording holds many of them.

steps.py SITE_DIR... edits src/render/render-scale.js of temporary clones, never of a work tree.
Then build them and record with ?profile=1&repeat=1&scale=adaptive."""
import sys
from pathlib import Path

STEPS = """
// Measuring patch: a step every 1.5 s through the usual scales.
export function createRenderScale() {
    const scales = [1, 0.85, 0.7225, 0.78, 0.8427, 0.91];
    let step = 0;
    let total = 0;
    return {
        get scale() {
            return scales[step % scales.length];
        },
        frame(interval) {
            total += interval;
            if (total < 1.5) return false;
            total = 0;
            step++;
            return true;
        },
        restart() {},
    };
}
"""
for site in sys.argv[1:]:
    file = Path(site) / "src/render/render-scale.js"
    source = file.read_text()
    name = "export function createRenderScale("
    assert source.count(name) == 1, file
    file.write_text(source.replace(name, "export function originalRenderScale(") + STEPS)
