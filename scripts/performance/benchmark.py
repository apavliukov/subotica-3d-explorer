"""Build two isolated walk snapshots and replay the same profiler on each."""

import functools
import hashlib
import json
import os
import shutil
import subprocess
import tempfile
import threading
import traceback
from datetime import UTC, datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

SITE = Path("site").resolve()
ENV = os.environ


def output(*args):
    return subprocess.check_output(args, text=True).strip()


def configure():
    if not ENV.get("PLAYWRIGHT_PACKAGE"):
        ENV["PLAYWRIGHT_PACKAGE"] = (
            output("npm", "root", "-g") + "/@playwright/cli/node_modules/playwright"
        )
    if not ENV.get("DISPLAY"):
        ENV.setdefault("XDG_RUNTIME_DIR", f"/run/user/{os.getuid()}")
        for line in output("systemctl", "--user", "show-environment").splitlines():
            key, _, value = line.partition("=")
            if key in ("DISPLAY", "XAUTHORITY"):
                ENV[key] = value
    for name in (
        "__GLX_VENDOR_LIBRARY_NAME",
        "__NV_PRIME_RENDER_OFFLOAD",
        "__VK_LAYER_NV_optimus",
    ):
        ENV.pop(name, None)
    mesa = "/usr/share/glvnd/egl_vendor.d/50_mesa.json"
    if Path(mesa).exists():
        ENV["__EGL_VENDOR_LIBRARY_FILENAMES"] = mesa


def build(root, base):
    with tempfile.TemporaryFile() as archive:
        subprocess.run(["git", "archive", base, "site"], stdout=archive, check=True)
        archive.seek(0)
        subprocess.run(["tar", "-x", "-C", root], stdin=archive, check=True)
    control = root / "site"
    candidate = root / "candidate"
    shutil.copytree(
        SITE, candidate, ignore=shutil.ignore_patterns("node_modules", "dist", ".vite")
    )
    for name in ("package.json", "pnpm-lock.yaml"):
        if (control / name).read_bytes() != (candidate / name).read_bytes():
            raise ValueError(
                f"Different {name}: choose a BASE with matching dependencies"
            )
    # Keep the route, instrumentation and generated snapshot identical.
    shutil.copytree(
        candidate / "src/profile", control / "src/profile", dirs_exist_ok=True
    )
    shutil.copyfile(candidate / "public/scene.json", control / "public/scene.json")
    for directory in (control, candidate):
        (directory / "node_modules").symlink_to(SITE / "node_modules")
        subprocess.run(
            ["node_modules/.bin/vite", "build", "--logLevel", "warn"],
            cwd=directory,
            check=True,
        )
    return {"control": control / "dist", "candidate": candidate / "dist"}


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def conditions():
    power = Path("/sys/class/power_supply/ADP1/online")
    return {
        "load": os.getloadavg(),
        "ac": power.read_text().strip() if power.exists() else None,
        "time": datetime.now(UTC).isoformat(),
    }


def record(directory, path, mode, screen):
    with ThreadingHTTPServer(
        ("127.0.0.1", 0), functools.partial(Handler, directory=directory)
    ) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            subprocess.run(
                [
                    "node",
                    "site/scripts/benchmark.cjs",
                    f"http://127.0.0.1:{server.server_port}/",
                    path,
                    mode,
                    screen,
                ],
                check=True,
                timeout=700,
                stderr=subprocess.PIPE,
                text=True,
            )
        except subprocess.CalledProcessError as error:
            raise RuntimeError(error.stderr or str(error)) from error
        finally:
            server.shutdown()


def run(dest):
    dirty = bool(output("git", "status", "--porcelain", "--", "site"))
    base = ENV.get("BASE") or ("HEAD" if dirty else "HEAD^")
    revision = output(
        "git", "rev-parse", "--verify", "--end-of-options", base + "^{commit}"
    )
    route = ENV.get("ROUTE", "classic")
    if route not in ("classic", "detail"):
        raise ValueError("Expected ROUTE=classic or detail")
    pairs = int(ENV.get("PAIRS", "1"))
    modes = ENV.get("MODES", "fixed adaptive").split()
    screens = ENV.get("SCREENS", "window").split()
    if (
        pairs < 1
        or not modes
        or not screens
        or len(modes) != len(set(modes))
        or len(screens) != len(set(screens))
        or set(modes) - {"fixed", "adaptive"}
        or set(screens) - {"window", "full"}
    ):
        raise ValueError(
            "Expected positive PAIRS, MODES='fixed adaptive', SCREENS='window full'"
        )
    data = {
        "control": revision,
        "candidate": output("git", "rev-parse", "HEAD"),
        "dirty": dirty,
        "scene": hashlib.sha256((SITE / "public/scene.json").read_bytes()).hexdigest(),
        "route": route + "-v1",
        "pairs": pairs,
        "modes": modes,
        "screens": screens,
        "runs": [],
    }

    def save():
        (dest / "manifest.json").write_text(json.dumps(data, indent=2))

    save()
    configure()
    data["display"] = ENV.get("DISPLAY")
    data["xvfb"] = ENV.get("XVFB_SESSION") == "1"
    with tempfile.TemporaryDirectory() as tmp:
        builds = build(Path(tmp), revision)
        data["bundles"] = {
            key: {
                path.name: hashlib.sha256(path.read_bytes()).hexdigest()
                for path in sorted((directory / "assets").glob("*.js"))
            }
            for key, directory in builds.items()
        }
        for screen in screens:
            for mode in modes:
                for i in range(pairs):
                    order = reversed(builds) if i % 2 else builds
                    for side in order:
                        name = f"{screen}-{mode}-{i + 1}-{side}.json"
                        print(name, flush=True)
                        entry = {"file": name, "before": conditions()}
                        data["runs"].append(entry)
                        save()
                        record(builds[side], dest / name, mode, screen)
                        entry["after"] = conditions()
                        save()
                        gpu = json.loads((dest / name).read_text())["environment"][
                            "gpu"
                        ]
                        print(gpu)
                        if (
                            "UHD Graphics 620" not in gpu
                            and ENV.get("ALLOW_OTHER_GPU") != "1"
                        ):
                            raise ValueError(
                                "Expected UHD Graphics 620. Check the renderer."
                            )
    from benchmark_report import report

    return report(dest)


def main(directory):
    try:
        return run(directory)
    except Exception:
        (directory / "report.md").write_text(
            "# Inconclusive benchmark\n\n```\n" + traceback.format_exc() + "\n```\n"
        )
        raise


if __name__ == "__main__":
    directory = Path("build/bench") / datetime.now(UTC).strftime("%Y%m%dT%H%M%SZ")
    directory.mkdir(parents=True)
    print(directory)
    raise SystemExit(main(directory))
