import shutil, subprocess, tempfile
from pathlib import Path
from benchmark import SITE, configure, record, conditions

configure()
dest = Path(__file__).parent
with tempfile.TemporaryDirectory() as tmp:
    site = Path(tmp) / "site"
    shutil.copytree(SITE, site, ignore=shutil.ignore_patterns("node_modules", "dist"))
    (site / "node_modules").symlink_to(SITE / "node_modules")

    def edit(file, before, after):
        path = site / "src" / file
        source = path.read_text()
        assert source.count(before) == 1, before
        path.write_text(source.replace(before, after))

    edit("profile/profiler.js", "const lights = traceNoon || thermal ? ['noon'] : READY_TIMES;", "const lights = ['golden'];")
    for mode in ("passes", "off"):
        if mode == "passes":
            edit("render/postprocessing.js", "return composer;", """
    for (const pass of composer.passes.slice(1)) {
        const render = pass.render.bind(pass);
        pass.render = (...args) => {
            window.splitGpu?.();
            return render(...args);
        };
    }
    return composer;""")
            edit("profile/profiler.js", "const timer = createGpuTimer(gl);", """
    const timer = createGpuTimer(gl);
    let parts = [];
    window.splitGpu = () => {
        if (!samples || !began) return;
        const part = { gpu: null };
        timer.end(part);
        parts.push(part);
        timer.begin();
    };""")
            edit("profile/profiler.js", "timer.end(sample);", """
            const last = { gpu: null };
            timer.end(last);
            sample.parts = [...parts, last];
            parts = [];""")
            edit("profile/profiler.js", "runs.push({", """
        for (const sample of recorded) {
            if (sample.parts.every(p => p.gpu !== null))
                sample.gpu = sample.parts.reduce((sum,p) => sum + p.gpu, 0);
        }
        runs.push({""")
            edit("profile/recorder.js", "    'height',", "    'height', 'passes',")
            edit("profile/recorder.js", "sample.height,", "sample.height, sample.parts.map(p => round(p.gpu, 3)),")
        else:
            edit("ui/presets.js", "return time === 'golden' || time === 'dusk';", "return time === 'dusk';")
        subprocess.run(["node_modules/.bin/vite","build","--logLevel","error"],cwd=site,check=True)
        print(mode, conditions(), flush=True)
        record(site / "dist", dest / (mode + ".json"), "fixed", "window")
        print(mode, conditions(), flush=True)
