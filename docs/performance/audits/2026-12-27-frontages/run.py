import sys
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
    for mode in ("control", "split"):
        if mode == "split":
            edit("kit/facade-relief.js", "    const mesh = new Mesh(reliefGeometry(frontages), facadeMaterial);", """
    if (name === 'City Hall facades') {
        return frontages.map((edge, i) => {
            const panel = new Mesh(reliefGeometry([edge]), facadeMaterial);
            panel.name = name + ' ' + i;
            return panel;
        });
    }
    const mesh = new Mesh(reliefGeometry(frontages), facadeMaterial);""")
            edit("world.js", "if (facade) scene.add(facade);\n            const roof", "if (facade) scene.add(...facade);\n            const roof")
        if sys.argv[1:] == ["--views"] and mode == "control":
            from capture import instrument
            instrument(edit)
        subprocess.run(["node_modules/.bin/vite","build","--logLevel","error"],cwd=site,check=True)
        dist = dest / mode
        if sys.argv[1:] == ["--views"]:
            shutil.copytree(site / "dist", dest / (mode + "-fixed"))
            continue
        shutil.copytree(site / "dist", dist)
        print(mode, conditions(), flush=True)
        record(dist, dest / (mode + ".json"), "fixed", "window")
        print(mode, conditions(), flush=True)
