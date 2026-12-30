"""Tells which part of a resolution step delays the third frame after it. The canvas never changes size.

variants.py SITE_DIR edits a temporary clone of 7fa6d5d, never a work tree. Every 1.2 s it does one of these in turn:
none (nothing), all (resize every effect target), main (the two full targets with depth), passes (bloom and SMAA),
pool (switch to a whole chain created before, so nothing is allocated).
Record with ?profile=1&repeat=1&scale=adaptive&time=golden, which walks golden, dusk and night without noon.
The scale column holds 10 × step + variant. variants_report.py reads it."""
import sys
from pathlib import Path

USE_RATIO = """    const probe = { step: 0, last: 0, mark: 9, base: null, pool: null, making: false, main: 0, passes: 0, chain: 0 };
    async function makePool(ratio) {
        const { createWalkComposer } = await import('./render/postprocessing.js');
        const pool = [];
        for (const level of [1, 0.85, 0.7225]) {
            const chain = await createWalkComposer(renderer, scene, walking, { gtao: false, lens: true });
            chain.setPixelRatio(ratio * level);
            chain.setSize(worldElement.clientWidth, worldElement.clientHeight);
            pool.push(chain);
        }
        probe.last = performance.now();
        probe.pool = pool;
    }
    function useRatio() {
        const ratio = motionRatio();
        if (renderer.getPixelRatio() !== ratio) {
            renderer.setPixelRatio(ratio);
            composer?.setPixelRatio(ratio);
        }
        if (!composer || !profiler) return;
        probe.base ??= composer;
        if (!probe.making) {
            probe.making = true;
            makePool(ratio);
        }
        const now = performance.now();
        if (!probe.pool || now - probe.last < 1200) return;
        probe.last = now;
        // The first use of each prepared chain allocates, so it counts as 5, warming up.
        const warming = probe.step < 3;
        const n = probe.step++;
        const variant = warming ? 4 : (n + Math.floor(n / 5)) % 5;
        const levels = [1, 0.85, 0.7225].map((level) => ratio * level);
        const { base } = probe;
        const [width, height] = [worldElement.clientWidth, worldElement.clientHeight];
        composer = base;
        if (variant === 1 || variant === 2) {
            const level = levels[(probe.main = (probe.main + 1) % 3)];
            base.renderTarget1.setSize(width * level, height * level);
            base.renderTarget2.setSize(width * level, height * level);
        }
        if (variant === 1 || variant === 3) {
            const level = levels[(probe.passes = (probe.passes + 1) % 3)];
            for (const pass of base.passes) pass.setSize(width * level, height * level);
        }
        if (variant === 4) composer = probe.pool[(probe.chain = (probe.chain + 1) % 3)];
        probe.mark = 10 * (n + 1) + (warming ? 5 : variant);
    }

"""
site = Path(sys.argv[1])
main = site / "src/main.js"
source = main.read_text()
start, end = source.index("    function useRatio("), source.index("    function placeMapMarker(")
source = source[:start] + USE_RATIO + source[end:]
mark = "            scale: sceneRatio / fullRatio(),\n            width"
assert source.count(mark) == 1
main.write_text(source.replace(mark, "            scale: probe.mark,\n            width"))
profiler = site / "src/profile/profiler.js"
source = profiler.read_text()
lights = "traceNoon || thermal ? ['noon'] : READY_TIMES;"
assert source.count(lights) == 1
profiler.write_text(source.replace(lights, "traceNoon || thermal ? ['noon'] : READY_TIMES.slice(1);"))
