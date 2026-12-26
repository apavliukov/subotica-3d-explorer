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
    for mode in ("control", "lod"):
        if mode == "lod":
            furniture = "environment/street-furniture.js"
            edit(furniture, "    const parkTree = detailGeometry(treeParts(true));", """
    // Four fixed parts then seven rods per fork. Split the four terminal rods.
    const tip = (_, i) => i >= 4 && (i - 4) % 7 >= 3;
    const base = park => detailGeometry(treeParts(park).filter((p,i) => !tip(p,i)));
    const parkTree = base(true);
    const tips = detailGeometry(treeParts(true).filter(tip));
    const updates = [];
    scene.updateCrowns = (camera, height) => {
        const span = 4.16 * height * camera.projectionMatrix.elements[5] / 2;
        for (const update of updates) update(camera, span);
    };""")
            edit(furniture, "const plazaTree = detailGeometry(treeParts(false));", "const plazaTree = base(false);")
            edit(furniture, "if (square.trees.length)", "if (square.trees.length) {")
            anchor = "square.park ? parkTree : plazaTree);"
            edit(furniture, anchor, anchor + """
            const trees = square.trees;
            const mesh = new InstancedMesh(tips, detailMaterial, trees.length);
            mesh.name = 'Crown tips';
            scene.add(mesh);
            const matrix = new Matrix4();
            const near = new Uint8Array(trees.length);
            let initial = true;
            updates.push((camera, span) => {
                let changed = initial;
                const eye = camera.position;
                for (let i = 0; i < trees.length; i++) {
                    const [x,z] = trees[i];
                    const distance = camera.isOrthographicCamera ? 1 :
                        Math.hypot(x-eye.x, 4.7-eye.y, z-eye.z);
                    const show = Number(span >= distance * (near[i] ? 48 : 60));
                    if (show !== near[i]) changed = true;
                    near[i] = show;
                }
                if (!changed) return;
                initial = false;
                mesh.count = 0;
                for (let i = 0; i < trees.length; i++) {
                    if (!near[i]) continue;
                    const [x,z,angle] = trees[i];
                    mesh.setMatrixAt(mesh.count++, matrix.makeRotationY(angle).setPosition(x,0,z));
                }
                mesh.visible = mesh.count > 0;
                mesh.boundingSphere = null;
                mesh.instanceMatrix.needsUpdate = true;
            });
        }""")
            edit("main.js", "        renderer.info.reset();",
                 "        scene.updateCrowns(isOverhead ? overhead : walking, worldElement.clientHeight);\n        renderer.info.reset();")
        if checking:
            shutil.copyfile(dest / "check.mjs", site / "check.mjs")
            matrices = subprocess.check_output(["node", "check.mjs"], cwd=site)
            if mode == "control":
                reference = matrices
            else:
                assert matrices == reference
            continue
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
