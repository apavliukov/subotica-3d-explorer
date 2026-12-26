import json, shutil, subprocess, tempfile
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
    for mode in ("five", "three"):
        if mode == "three":
            edit("render/postprocessing.js", "clampBloomInput(bloom);", """
        clampBloomInput(bloom);
        bloom.nMips = 3;
        bloom.strength *= 3 / 1.86;
        const material = bloom.compositeMaterial;
        const shader = material.fragmentShader;
        const end = shader.indexOf("texture2D( blurTexture3, vUv ).rgb +");
        const close = shader.indexOf(");", end);
        if (end < 0 || close < 0) throw Error("Bloom shader changed");
        material.fragmentShader = shader.slice(0, end) +
            "texture2D( blurTexture3, vUv ).rgb" + shader.slice(close);""")
        subprocess.run(["node_modules/.bin/vite","build","--logLevel","error"],cwd=site,check=True)
        dist = dest / mode
        shutil.copytree(site / "dist", dist)
        print(mode, conditions(), flush=True)
        record(dist, dest / (mode + ".json"), "fixed", "window")
        print(mode, conditions(), flush=True)
