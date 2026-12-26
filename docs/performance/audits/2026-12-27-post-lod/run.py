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
            edit("environment/northwest-garden.js", "function railPostGeometry()", "function railPostGeometry(far = false)")
            edit("environment/northwest-garden.js", "    // A square stone shoe", """    if (far) return detailGeometry([
        [new BoxGeometry(0.19, 0.065, 0.19).translate(0, 0.0325, 0), '#77736a'],
        [new CylinderGeometry(0.035, 0.05, 0.375, 4, 1, true).translate(0, 0.2525, 0), blackIron],
        [new CylinderGeometry(0.05, 0.067, 0.08, 4).translate(0, 0.48, 0), blackIron],
    ]);
    // A square stone shoe""")
            edit("environment/street-furniture.js",
                 "if (posts.length) addInstances(scene, 'Garden rail posts', posts, railPostGeometry());",
                 """if (posts.length) {
        const batches = [false, true].map(far => {
            const mesh = new InstancedMesh(railPostGeometry(far), detailMaterial, posts.length);
            mesh.name = 'Garden rail posts';
            mesh.frustumCulled = false;
            scene.add(mesh);
            return mesh;
        });
        const levels = new Uint8Array(posts.length);
        const matrix = new Matrix4();
        let initial = true;
        scene.updatePosts = ({x, z}) => {
            let changed = initial;
            for (let i = 0; i < posts.length; i++) {
                const [px, pz] = posts[i];
                const radius = levels[i] ? 24 : 28;
                const level = Number((px-x)**2 + (pz-z)**2 > radius**2);
                if (level !== levels[i]) changed = true;
                levels[i] = level;
            }
            if (!changed) return;
            initial = false;
            for (const mesh of batches) mesh.count = 0;
            for (let i = 0; i < posts.length; i++) {
                const [x, z, angle] = posts[i];
                const mesh = batches[levels[i]];
                mesh.setMatrixAt(mesh.count++, matrix.makeRotationY(angle).setPosition(x, 0, z));
            }
            for (const mesh of batches) {
                mesh.visible = mesh.count > 0;
                mesh.instanceMatrix.needsUpdate = true;
            }
        };
        scene.updatePosts({x: 0, z: 0});
    }""")
            edit("main.js", "        renderer.info.reset();", "        scene.updatePosts?.(walking.position);\n        renderer.info.reset();")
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
