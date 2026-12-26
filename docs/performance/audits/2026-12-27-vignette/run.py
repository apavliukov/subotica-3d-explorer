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
    for mode in ("separate", "merged"):
        if mode == "merged":
            # Read scene and bloom separately, write into the other composer target.
            file = "render/UnrealBloomPass.js"
            shutil.copyfile(site / "node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js", site / "src" / file)
            edit(file, "./Pass.js", "three/addons/postprocessing/Pass.js")
            for shader in ("CopyShader", "LuminosityHighPassShader"):
                edit(file, f"../shaders/{shader}.js", f"three/addons/shaders/{shader}.js")
            edit(file, "this.needsSwap = false", "this.needsSwap = true")
            edit(file, "blending: AdditiveBlending", "transparent: false")
            edit(file, "transparent: true", "toneMapped: false")
            edit(file, "renderer.setRenderTarget( readBuffer );", "renderer.setRenderTarget( writeBuffer );")
            edit(file, "this._fsQuad.material = this.blendMaterial;", """
            this.copyUniforms.sceneColor.value = readBuffer.texture;
            this._fsQuad.material = this.blendMaterial;""")
            post = "render/postprocessing.js"
            edit(post, "three/addons/postprocessing/UnrealBloomPass.js", "./UnrealBloomPass.js")
            source = (site / "src" / post).read_text()
            start = source.index("composer.addPass(\n            new ShaderPass")
            end = source.index("\n    }\n    // SMAA", start)
            shader = source[start:end].split("`")[1]
            shader = "uniform sampler2D sceneColor;" + shader.replace(
                "texture2D(tDiffuse, vUv)", "texture2D(sceneColor, vUv) + texture2D(tDiffuse, vUv)")
            edit(post, source[start:end], f"""bloom.copyUniforms.sceneColor = {{ value: null }};
        bloom.blendMaterial.fragmentShader = `{shader}`;""")
        subprocess.run(["node_modules/.bin/vite","build","--logLevel","error"],cwd=site,check=True)
        dist = dest / mode
        shutil.copytree(site / "dist", dist)
        print(mode, conditions(), flush=True)
        record(dist, dest / (mode + ".json"), "fixed", "window")
        print(mode, conditions(), flush=True)
