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
    for mode in ("visible", "hidden"):
        if mode == "hidden":
            anchor = "const plazaTree = detailGeometry(treeParts(false));"
            edit("environment/street-furniture.js", anchor, anchor + """
    // Keep both planter cylinders and both trunk rods in the merged buffer.
    for (const [tree, sides] of [[parkTree, 12], [plazaTree, 4]]) {
        const vertices = 12 * (2 * sides + 8 + 6);
        if (tree.attributes.position.count !== vertices + 7 * 32 * 12)
            throw new Error('Unexpected tree layout');
        tree.drawRange.count = vertices;
    }""")
        subprocess.run(["node_modules/.bin/vite","build","--logLevel","error"],cwd=site,check=True)
        dist = dest / mode
        shutil.copytree(site / "dist", dist)
        print(mode, conditions(), flush=True)
        record(dist, dest / (mode + ".json"), "fixed", "window")
        print(mode, conditions(), flush=True)
