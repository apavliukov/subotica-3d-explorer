FROM python:3.14.4-slim-trixie@sha256:2ca02f32b4d9d893863367ce07ec1972819f476dd38d8612f2a9cb6a41cbb727 AS python

WORKDIR /app
COPY scripts/check_snapshot.py scripts/
COPY docs/survey/README.md docs/survey/SHA256SUMS docs/survey/subotica-2026-12-18.osm.gz docs/survey/

FROM python AS import-buildings
COPY requirements.txt ./
RUN python -m pip install --no-cache-dir --only-binary=:all: --require-hashes -r requirements.txt
COPY scripts/import_buildings.py scripts/osm_geometry.py scripts/osm_surfaces.py scripts/
COPY docs/survey/buildings.csv docs/survey/
ENTRYPOINT ["python", "-B", "scripts/import_buildings.py"]

FROM python AS snapshot-check
ENTRYPOINT ["python", "scripts/check_snapshot.py"]
