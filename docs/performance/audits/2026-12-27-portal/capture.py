"""Run under Xvfb with PYTHONPATH=scripts/performance and the benchmark lock."""
import functools
import shutil
import subprocess
import sys
import tempfile
import threading
from http.server import ThreadingHTTPServer
from pathlib import Path

from PIL import Image, ImageChops
from benchmark import SITE, Handler, configure

buffers = sys.argv[1:] == ["balcony", "--buffers"]
if buffers:
    sys.argv.pop()
else:
    configure()
audit = Path(__file__).resolve().parent
tinted = sys.argv[1:] == ["--relief"]
hem = tinted or sys.argv[1:] == ["--hem"]
cloak = hem or sys.argv[1:] == ["--cloak"]
garden_view = next((view for view in ("profile", "oblique")
                    if sys.argv[1:] in ([f"--{view}"], [f"--{view}-shoulders"])), None)
shoulders = sys.argv[1:] == ["--shoulders"] or (garden_view and sys.argv[1].endswith("-shoulders"))
gardens = garden_view or shoulders or sys.argv[1:] == ["--gardens"]
nenad = gardens or cloak or sys.argv[1:] == ["--nenad"]
if nenad:
    sys.argv.pop()
orbit = int(sys.argv.pop()[8:]) if sys.argv[-1].startswith("--orbit=") else None
assert orbit in (None, 720, 1080)
roof = sys.argv[-1].startswith("--roof=")
sample = sys.argv.pop().split("=")[1] if roof or sys.argv[-1].startswith("--windows=") else None
if roof:
    assert sample in ("6", "11") and sys.argv[1:] in (["full"], ["stripped"])
if sample is not None:
    assert orbit and sample in ("6", "11", "close", "live") and sys.argv[1:] in (["full"], ["stripped"], ["reordered"])
    detail_variant = sys.argv.pop()
upper = "--upper" in sys.argv
if upper:
    sys.argv[sys.argv.index("--upper")] = "--motion"
motion = "--motion" in sys.argv
if motion:
    sys.argv.remove("--motion")
assert sys.argv[1:] in ([], ["baked"], ["hybrid"], ["recess"], ["cornice"], ["balcony"])
variant = sys.argv[1] if len(sys.argv) > 1 else ""
dest = audit.with_name("2026-12-27-nenad") if nenad else audit / variant
if gardens:
    dest = audit.with_name("2026-12-27-gardens")
if shoulders:
    dest /= "shoulders"
if garden_view:
    dest /= garden_view
if cloak:
    dest /= "relief" if tinted else "hem" if hem else "cloak"
if motion:
    dest = audit / ("upper" if upper else "motion") / (variant or "control")
if orbit:
    assert not motion and variant in ("", "balcony")
    dest = audit / "orbit" / str(orbit) / (variant or "control")
if sample:
    dest = audit.with_name("2026-12-27-ceramic" if roof else "2026-12-27-windows") / str(sample) / str(orbit) / detail_variant
dest.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    site = Path(tmp) / "site"
    shutil.copytree(SITE, site, ignore=shutil.ignore_patterns("node_modules", "dist"))
    (site / "node_modules").symlink_to(SITE / "node_modules")

    def edit(file, before, after):
        path = site / "src" / file
        source = path.read_text()
        assert source.count(before) == 1, before
        path.write_text(source.replace(before, after))

    if shoulders:
        garden = "environment/northwest-garden.js"
        edit(garden, "import { BoxGeometry,", "import { Float32BufferAttribute, BoxGeometry,")
        head = "        oval(x, 1.8, z, 0.14, 0.19, 0.16, color);"
        edit(garden, head, (audit.with_name("2026-12-27-gardens") / "shoulders.js").read_text() + head)

    if cloak:
        monument = "environment/jovan-nenad.js"
        if hem:
            edit(monument, "    BoxGeometry,", "    BoxGeometry, BufferGeometry,")
            source = (site / "src" / monument).read_text()
            start = source.index("        for (let i = -2;")
            end = source.index("    }\n    for (const side", start)
            strip = (dest.parent / "hem.js").read_text()
            edit(monument, source[start:end], strip.replace("TINTED", str(tinted).lower()))
        else:
            edit(monument, "[i * 0.12, 0.07, -0.22]",
                 "[i * 0.17, 0.07 + 0.035 * Math.abs(i) + (i % 2 ? 0.055 : 0), i % 2 ? -0.28 : -0.34]")
        subprocess.run(["node", "--input-type=module", "-e", """
            import { addMonument } from './src/environment/jovan-nenad.js';
            addMonument({ add: ({ geometry }) => {
                if (geometry.index || geometry.attributes.position.count !== EXPECTED * 3)
                    throw Error('Unexpected monument triangle count');
            }});
        """.replace("EXPECTED", "5412" if hem else "5468")], cwd=site, check=True)

    facade = "buildings/city-hall-facade.js"
    if buffers:
        shutil.copy(site / "src" / facade, site / "src/buildings/control.js")
    if roof:
        if detail_variant == "stripped":
            edit("buildings/city-hall-roof.js", "if (!shade) {",
                 "if (!shade && !(sides === 4 && depthRatio === 0.9 && [20.5, 26.5].includes(height))) {")
        edit("world.js", "if (roof) scene.add(roof);",
             "if (roof) { globalThis.portal = { triangles: roof.geometry.attributes.position.count / 3 }; scene.add(roof); }")
    elif sample:
        if detail_variant != "full":
            subprocess.run(["node", audit.with_name("2026-12-27-windows") / "variant.mjs",
                            site / "src" / facade, detail_variant], check=True)
        edit("world.js", "if (facade) scene.add(facade);",
             "if (facade) { globalThis.portal = { triangles: facade.geometry.attributes.position.count / 3 }; scene.add(facade); }")
    if sample == "live":
        assert detail_variant in ("full", "reordered")
        edit("world.js", "globalThis.portal =", "globalThis.facade = facade; globalThis.portal =")
        edit("main.js", "        renderer.info.reset();", """
        const gl = renderer.getContext();
        if (!window.probe) {
            window.probe = { warm: [], draws: [], uploads: 0 };
            for (const key of ['drawArrays', 'bufferData', 'bufferSubData']) {
                const original = gl[key].bind(gl);
                gl[key] = (...args) => {
                    if (key !== 'drawArrays') probe.uploads++;
                    else if ([6986*3, 6822*3].includes(args[2]))
                        (flight ? probe.draws : probe.warm).push(args[2]/3);
                    return original(...args);
                };
            }
        }
        probe.draws = [];
        probe.uploads = 0;
        if (flight) facade.geometry.setDrawRange(0,
            (TRIAL && window.seconds < 11.4 ? 6822 : 6986) * 3);
        renderer.info.reset();""".replace("TRIAL", str(detail_variant == "reordered").lower()))
    if variant == "balcony":
        edit(facade, "rectangle(balconyStart, 4.65, 16.4, 0.49, masonry.stone, 0.13);",
             "block(polygon, center, 4.65, 16.4, 0.49, 0.02, 0.45, masonry.stone);")
        edit(facade, "rectangle(balconyStart, 5.14, 16.4, 0.13, masonry.trim, 0.14);",
             "block(polygon, center, 5.14, 16.4, 0.13, 0.02, 0.46, masonry.trim);")
        edit(facade, "rectangle(bay, 4.77, 0.19, 0.24, masonry.plinth, 0.15);",
             "rectangle(bay, 4.77, 0.19, 0.24, masonry.plinth, 0.47);")
    if variant in ("cornice", "balcony"):
        # Estimated projections. Seat the middle bracket on the arch face.
        edit(facade, "rectangle(balconyStart, 4.38, 16.4, 0.27, masonry.plinth, 0.13);",
             "block(polygon, center, 4.38, 16.4, 0.27, 0.02, 0.49, masonry.plinth);")
        edit(facade, "rectangle(bracket, 4.15, 0.28, 0.26, masonry.trim, 0.14);",
             "block(polygon, bracket + 0.14, 4.15, 0.28, 0.23, "
             "Math.abs(bracket - center) < 0.2 ? 0.37 : 0.02, 0.45, masonry.trim);")
    if variant in ("recess", "cornice", "balcony"):
        edit(facade, "        polygon(arch(x, 0.59, width + 1.08",
             "        if (offset === 0) recess(x, polygon);\n        else {\n        polygon(arch(x, 0.59, width + 1.08")
        edit(facade, "        polygon(arch(x, 0.045, width,",
             "        }\n        polygon(arch(x, 0.045, width,")
        with (site / "src" / facade).open("a") as out:
            out.write((audit / "recess.js").read_text())
        edit("world.js", "if (facade) scene.add(facade);",
             "if (facade) { globalThis.portal = { triangles: facade.geometry.attributes.position.count / 3 }; scene.add(facade); }")
    elif variant:
        trim = "portalTrim(center, polygon);" if variant == "hybrid" else ""
        edit(facade, "const x = center + offset;",
             "if (offset === 0) { " + trim + " continue; } const x = center + offset;")
        with (site / "src" / facade).open("a") as out:
            out.write((audit / "baked.js").read_text().replace("const hybrid = false;", f"const hybrid = {str(bool(trim)).lower()};"))
        edit("world.js", "    createCityHallFacade,", "    createCityHallFacade, bakedPortal,")
        edit("world.js", "if (facade) scene.add(facade);", "if (facade) scene.add(bakedPortal(facade), facade);")

    if buffers:
        shutil.copy(audit / "buffers.mjs", site)
        subprocess.run(["node", "buffers.mjs"], cwd=site, check=True)
        sys.exit()

    edit("main.js", "const fixed = Boolean(profiler?.touring);", "const fixed = true;")
    edit("main.js", "waterTime.value = elapsed;", "waterTime.value = 6;")
    edit("render/camera-flight.js", "const seconds = elapsed - from;", f"const seconds = {'window.seconds' if sample == 'live' else 6 if sample == 'close' else sample or 6};" if orbit else "const seconds = window.seconds;" if nenad else "const seconds = 17.5;")
    capture = """
    window.capture = (seconds) => {
        window.result = null;
        window.seconds = seconds;
        window.remaining = 1;
        if (!flight) startFlight();
        requestFrame();
    };
    """ if sample == "live" else """
    window.capture = (pose) => {
        window.result = null;
        window.remaining = 3;
        if (pose) {
            walking.position.set(pose.x, EYE_HEIGHT, pose.z);
            walking.rotation.set(pose.pitch ?? 0, pose.yaw, 0, 'YXZ');
        } else startFlight();
        requestFrame();
    };
    """
    if nenad:
        capture = capture.replace("if (pose) {", "window.seconds = pose.seconds; if (!pose.seconds) {")
    edit("main.js", "    intro.addEventListener", capture + "intro.addEventListener")
    edit("main.js", "        if (!drawn) {", """
        if (window.remaining && --window.remaining === 0) {
            const gl = renderer.getContext();
            const ext = gl.getExtension('WEBGL_debug_renderer_info');
            window.result = {
                portal: window.portal, time: presets.time, position: walking.position.toArray(),
                rotation: walking.quaternion.toArray(), fog, flight: Boolean(flight),
                gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
                image: renderer.domElement.toDataURL()
            };
        } else if (window.remaining) requestFrame();
        if (!drawn) {""")
    if sample == "live":
        edit("main.js", "portal: window.portal,", "portal: window.portal, probe: structuredClone(window.probe),")
    subprocess.run(["node_modules/.bin/vite", "build", "--logLevel", "error"], cwd=site, check=True)
    handler = functools.partial(Handler, directory=site / "dist")
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            subprocess.run(["node", audit / "capture.mjs", f"http://127.0.0.1:{server.server_port}/", tmp, f"orbit-{orbit}" if orbit else "motion" if motion else garden_view if garden_view else "gardens" if gardens else "cloak" if cloak else "nenad" if nenad else variant or "static", str(sample or 6)], check=True)
        finally:
            server.shutdown()
    frames = sorted(Path(tmp).glob("*.png"))
    assert len(frames) == (3 if garden_view else 6 if gardens else 12 if cloak else 18 if nenad else 9 if sample == "live" else 6 if sample == "close" else 3 if orbit else 21 if motion else 14 if variant == "balcony" else 12)
    for path in frames:
        frame = Image.open(path).convert("RGB")
        assert frame.size == ((1920, 1080) if orbit == 1080 else (1280, 720)), frame.size
        if motion:
            frame = frame.crop((320, 40, 1080, 270) if upper else (400, 350, 960, 370))
        target = dest / (path.stem + ".webp")
        frame.save(target, lossless=True)
        assert ImageChops.difference(frame, Image.open(target).convert("RGB")).getbbox() is None
    shutil.copy(Path(tmp) / "frames.json", dest)
