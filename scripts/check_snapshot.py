"""Verify and open the retained OSM snapshot."""

import gzip
import hashlib
import sys
import xml.etree.ElementTree as ET
from pathlib import Path


SURVEY_DIR = Path(__file__).resolve().parents[1] / "docs" / "survey"
SNAPSHOT = SURVEY_DIR / "subotica-2026-12-18.osm.gz"


def read_snapshot():
    expected_hash, filename = (SURVEY_DIR / "SHA256SUMS").read_text(
        encoding="ascii"
    ).split()
    if filename != SNAPSHOT.name:
        raise ValueError(f"SHA256SUMS must name {SNAPSHOT.name}")

    with SNAPSHOT.open("rb") as source:
        actual_hash = hashlib.file_digest(source, "sha256").hexdigest()
        if actual_hash != expected_hash:
            raise ValueError(f"SHA-256 mismatch: expected {expected_hash}, got {actual_hash}")

        source.seek(0)
        with gzip.GzipFile(fileobj=source) as xml:
            root = ET.parse(xml).getroot()

    if root.tag != "osm" or root.get("version") != "0.6":
        raise ValueError("expected an OSM 0.6 XML document")
    return root, actual_hash


def main():
    try:
        root, actual_hash = read_snapshot()
    except (OSError, EOFError, ET.ParseError, ValueError) as error:
        print(f"Snapshot check failed: {error}", file=sys.stderr)
        return 1

    print(f"{SNAPSHOT.name}: SHA-256 verified ({actual_hash})")
    counts = [f"{len(root.findall(tag))} {tag}s" for tag in ("node", "way", "relation")]
    print(f"OSM 0.6 XML parsed: {', '.join(counts)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
