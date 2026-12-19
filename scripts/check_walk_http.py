"""Check the walk's public files over HTTP without running a browser."""

import argparse
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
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


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", help="Walk home page URL")
    parser.add_argument("--scene", type=Path, default=Path("build/walk/scene.json"),
                        help="Scene from the expected release build")
    args = parser.parse_args()
    try:
        page = WalkPage()
        html = fetch(args.url, "text/html").decode("utf-8")
        page.feed(html)
        for text, link in (
            ("© OpenStreetMap contributors", "https://www.openstreetmap.org/copyright"),
            ("ODbL 1.0", "https://opendatacommons.org/licenses/odbl/1-0/"),
        ):
            if text not in html or link not in page.links:
                raise ValueError(f"Missing attribution: {text}")
        if not page.modules or not page.styles:
            raise ValueError("Missing JavaScript module or stylesheet")
        for paths, content_types in (
            (page.modules, ("text/javascript", "application/javascript")),
            (page.styles, ("text/css",)),
        ):
            for path in sorted(paths):
                url = urljoin(args.url, path)
                if urlsplit(url).netloc != urlsplit(args.url).netloc:
                    raise ValueError(f"Expected a local asset: {url}")
                fetch(url, *content_types)

        body = fetch(urljoin(args.url, "scene.json"), "application/json")
        scene = json.loads(body)
        if not all(scene.get(key) for key in ("buildings", "surfaces", "walkable")):
            raise ValueError("The scene is missing geometry")
        actual_hash = hashlib.sha256(body).hexdigest()
        expected_hash = hashlib.sha256(args.scene.read_bytes()).hexdigest()
        if actual_hash != expected_hash:
            raise ValueError(f"Scene SHA-256 mismatch: expected {expected_hash}, got {actual_hash}")
        print(f"Scene SHA-256 verified: {actual_hash}")
    except (OSError, ValueError) as error:
        parser.exit(1, f"Walk check failed: {error}\n")


if __name__ == "__main__":
    main()
