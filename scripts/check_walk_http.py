"""Check the walk's public files over HTTP without running a browser."""

import argparse
from contextlib import contextmanager, nullcontext
from functools import partial
import hashlib
from http.server import HTTPServer, SimpleHTTPRequestHandler
from html.parser import HTMLParser
import json
from pathlib import Path
from threading import Thread
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen


class WalkPage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = set()
        self.modules = set()
        self.styles = set()

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "a" and attrs.get("href"):
            self.links.add(attrs["href"])
        if tag == "script" and attrs.get("type") == "module" and attrs.get("src"):
            source = attrs["src"]
            url = urlsplit(source)
            # Cloudflare Web Analytics injects a module script into the public page.
            if url.scheme == "https" and url.netloc == "static.cloudflareinsights.com" and (
                url.path == "/beacon.min.js" or url.path.startswith("/beacon.min.js/")
            ):
                return
            self.modules.add(source)
        if tag == "link" and attrs.get("href"):
            relation = attrs.get("rel")
            if relation == "stylesheet":
                self.styles.add(attrs["href"])
            if relation == "modulepreload":
                self.modules.add(attrs["href"])


def fetch(url, *content_types):
    request = Request(url, headers={"User-Agent": "SuboticaWalkCheck/1.0"})
    with urlopen(request, timeout=10) as response:
        content_type = response.headers.get_content_type()
        if response.status != 200 or content_type not in content_types:
            raise ValueError(f"{url}: HTTP {response.status}, content type {content_type}")
        body = response.read()
        if not body:
            raise ValueError(f"{url}: empty response")
        print(f"{url}: HTTP 200, {content_type}, {len(body)} bytes")
        return body


@contextmanager
def local_walk(root):
    files = [path for path in root.rglob("*") if path.is_file()]
    print(f"{len(files)} static assets")
    if len(files) > 20000:
        raise ValueError("More than 20,000 static assets")
    for path in files:
        if path.stat().st_size > 25 * 1024 * 1024:
            raise ValueError(f"Asset exceeds 25 MiB: {path}")

    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    with HTTPServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            thread.join()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    target = parser.add_mutually_exclusive_group(required=True)
    target.add_argument("--local", action="store_true", help="Check asset limits and serve the build locally")
    target.add_argument("url", nargs="?", help="Walk home page URL")
    parser.add_argument("--scene", type=Path, default=Path("build/walk/scene.json"),
                        help="Scene from the expected release build")
    parser.add_argument("--uptime", action="store_true", help="Check availability without a release build")
    args = parser.parse_args()
    try:
        target_url = local_walk(args.scene.parent) if args.local else nullcontext(args.url)
        with target_url as base_url:
            check_walk(base_url, None if args.uptime else args.scene)
    except (OSError, ValueError) as error:
        parser.exit(1, f"Walk check failed: {error}\n")


def check_assets(base_url, page, html_path):
    """Check a page's scripts and styles, against the release build if given."""
    if not page.modules or not page.styles:
        raise ValueError("Missing JavaScript module or stylesheet")
    if html_path:
        expected = WalkPage()
        expected.feed(html_path.read_text(encoding="utf-8"))
        for kind in ("modules", "styles"):
            actual = getattr(page, kind)
            wanted = getattr(expected, kind)
            if actual != wanted:
                raise ValueError(f"Client {kind} mismatch: expected {sorted(wanted)}, got {sorted(actual)}")
    for paths, content_types in (
        (page.modules, ("text/javascript", "application/javascript")),
        (page.styles, ("text/css",)),
    ):
        for path in sorted(paths):
            url = urljoin(base_url, path)
            if urlsplit(url).netloc != urlsplit(base_url).netloc:
                raise ValueError(f"Expected a local asset: {url}")
            content = fetch(url, *content_types)
            if html_path:
                local = (html_path.parent / urlsplit(path).path.lstrip("/")).resolve()
                if html_path.parent.resolve() not in local.parents:
                    raise ValueError(f"Asset outside release directory: {path}")
                if content != local.read_bytes():
                    raise ValueError(f"Client asset content mismatch: {path}")


def check_retired_pages(base_url):
    """Check that the pages /map replaced still lead to their layers."""
    for name, layer in (("sound", "sounds"), ("places", "places"), ("finds", "scenes")):
        url = urljoin(base_url, name)
        request = Request(url, headers={"User-Agent": "SuboticaWalkCheck/1.0"})
        with urlopen(request, timeout=10) as response:
            expected = urljoin(base_url, f"map?layer={layer}")
            if response.status != 200 or response.url != expected:
                raise ValueError(f"{url}: expected a redirect to {expected}, got {response.url}")
        print(f"{url}: leads to {expected}")


def check_walk(base_url, scene_path):
    page = WalkPage()
    html = fetch(base_url, "text/html").decode("utf-8")
    page.feed(html)
    for text, link in (
        ("© OpenStreetMap contributors", "https://www.openstreetmap.org/copyright"),
        ("ODbL 1.0", "https://opendatacommons.org/licenses/odbl/1-0/"),
    ):
        if text not in html or link not in page.links:
            raise ValueError(f"Missing attribution: {text}")
    check_assets(base_url, page, scene_path and scene_path.parent / "index.html")
    if scene_path:
        for name in ("map.html",):
            companion = WalkPage()
            companion.feed(fetch(urljoin(base_url, name), "text/html").decode("utf-8"))
            check_assets(base_url, companion, scene_path.parent / name)
        # site/worker.js redirects them, and a local file server does not run it.
        if urlsplit(base_url).scheme == "https":
            check_retired_pages(base_url)

    body = fetch(urljoin(base_url, "scene.json"), "application/json")
    scene = json.loads(body)
    if not all(scene.get(key) for key in ("buildings", "surfaces", "walkable")):
        raise ValueError("The scene is missing geometry")
    if not scene_path:
        print("Walk available")
        return
    actual_hash = hashlib.sha256(body).hexdigest()
    expected_hash = hashlib.sha256(scene_path.read_bytes()).hexdigest()
    if actual_hash != expected_hash:
        raise ValueError(f"Scene SHA-256 mismatch: expected {expected_hash}, got {actual_hash}")
    print(f"Scene SHA-256 verified: {actual_hash}")


if __name__ == "__main__":
    main()
