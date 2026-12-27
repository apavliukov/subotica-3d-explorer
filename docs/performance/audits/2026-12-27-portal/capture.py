"""Run under Xvfb with PYTHONPATH=scripts/performance and the benchmark lock."""
import functools
import shutil
import subprocess
import tempfile
import threading
from http.server import ThreadingHTTPServer
from pathlib import Path

from PIL import Image, ImageChops
from benchmark import SITE, Handler, configure

configure()
dest = Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as tmp:
    site = Path(tmp) / "site"
    shutil.copytree(SITE, site, ignore=shutil.ignore_patterns("node_modules", "dist"))
    (site / "node_modules").symlink_to(SITE / "node_modules")

    def edit(file, before, after):
        path = site / "src" / file
        source = path.read_text()
        assert source.count(before) == 1, before
        path.write_text(source.replace(before, after))

    edit("main.js", "const fixed = Boolean(profiler?.touring);", "const fixed = true;")
    edit("main.js", "waterTime.value = elapsed;", "waterTime.value = 6;")
    edit("render/camera-flight.js", "const seconds = elapsed - from;", "const seconds = 17.5;")
    edit("main.js", "    intro.addEventListener", """
    window.capture = (pose) => {
        window.result = null;
        window.remaining = 3;
        if (pose) {
            walking.position.set(pose.x, EYE_HEIGHT, pose.z);
            walking.rotation.set(pose.pitch ?? 0, pose.yaw, 0, 'YXZ');
        } else startFlight();
        requestFrame();
    };
    intro.addEventListener""")
    edit("main.js", "        if (!drawn) {", """
        if (window.remaining && --window.remaining === 0) {
            const gl = renderer.getContext();
            const ext = gl.getExtension('WEBGL_debug_renderer_info');
            window.result = {
                time: presets.time, position: walking.position.toArray(),
                rotation: walking.quaternion.toArray(), fog, flight: Boolean(flight),
                gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
                image: renderer.domElement.toDataURL()
            };
        } else if (window.remaining) requestFrame();
        if (!drawn) {""")
    subprocess.run(["node_modules/.bin/vite", "build", "--logLevel", "error"], cwd=site, check=True)
    handler = functools.partial(Handler, directory=site / "dist")
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            subprocess.run(["node", dest / "capture.mjs", f"http://127.0.0.1:{server.server_port}/", tmp], check=True)
        finally:
            server.shutdown()
    frames = sorted(Path(tmp).glob("*.png"))
    assert len(frames) == 12
    for path in frames:
        frame = Image.open(path).convert("RGB")
        assert frame.size == (1280, 720), frame.size
        target = dest / (path.stem + ".webp")
        frame.save(target, lossless=True)
        assert ImageChops.difference(frame, Image.open(target).convert("RGB")).getbbox() is None
    shutil.copy(Path(tmp) / "frames.json", dest)
