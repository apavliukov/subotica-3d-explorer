import sys
import shutil, subprocess, tempfile
from pathlib import Path
from benchmark import SITE, configure, record, conditions

checking = sys.argv[1:] == ["--check"]
if not checking:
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
    for mode in ("control", "segments"):
        if mode == "segments":
            edit("environment/street-furniture.js",
                 "if (posts.length) addInstances(scene, 'Garden rail posts', posts, railPostGeometry());",
                 """if (posts.length) {
        const geometry = railPostGeometry();
        const cells = new Map();
        for (const post of posts) {
            const [x, z] = post;
            const key = Math.floor(x / 16) + ',' + Math.floor(z / 16);
            if (!cells.has(key)) cells.set(key, []);
            cells.get(key).push(post);
        }
        for (const group of cells.values()) addInstances(scene, 'Garden rail posts', group, geometry);
    }""")
        if checking:
            shutil.copyfile(dest / "check.mjs", site / "check.mjs")
            matrices = subprocess.check_output(["node", "check.mjs"], cwd=site)
            if mode == "control":
                reference = matrices
            else:
                assert matrices == reference
            continue
        subprocess.run(["node_modules/.bin/vite","build","--logLevel","error"],cwd=site,check=True)
        dist = dest / mode
        shutil.copytree(site / "dist", dist)
        print(mode, conditions(), flush=True)
        record(dist, dest / (mode + ".json"), "fixed", "window")
        print(mode, conditions(), flush=True)
