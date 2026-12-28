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

FROM import-buildings AS walk-data
RUN python -B scripts/import_buildings.py --output /generated

FROM node:24.18.0-slim@sha256:6f7b03f7c2c8e2e784dcf9295400527b9b1270fd37b7e9a7285cf83b6951452d AS walk-source
WORKDIR /app
COPY site/package.json site/pnpm-lock.yaml site/pnpm-workspace.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile --ignore-scripts
COPY site/index.html site/sound.html site/places.html site/finds.html site/worker.js site/vite.config.js site/vite.sound.config.js ./
COPY site/src/ ./src/
COPY site/scripts/ ./scripts/
COPY site/public/_headers ./public/_headers
COPY site/public/favicon.ico site/public/favicon.svg site/public/favicon-96x96.png site/public/apple-touch-icon.png site/public/web-app-manifest-192x192.png site/public/web-app-manifest-512x512.png site/public/site.webmanifest site/public/social-preview.jpg ./public/
COPY docs/survey/subotica-2026-12-18.osm.gz ./public/data/
COPY --from=walk-data /generated/scene.json ./public/scene.json

FROM walk-source AS walk-lint
COPY site/.prettierrc.json site/.prettierignore site/eslint.config.js site/tsconfig.json ./
COPY site/test/ ./test/
# The tests import build/import/scene.json, so the type check resolves it too.
RUN mkdir -p /build/import && cp public/scene.json /build/import/scene.json
RUN pnpm lint && pnpm typecheck && pnpm format:check

FROM walk-source AS walk-test
COPY docs/performance/audits/2026-12-26-firefox/run.json.gz /docs/performance/audits/2026-12-26-firefox/
COPY site/test/ ./test/
RUN mkdir -p /build/import && cp public/scene.json /build/import/scene.json && pnpm test

FROM walk-source AS walk-build
RUN pnpm build

FROM scratch AS walk-output
COPY --from=walk-build /app/dist/ /

FROM python AS snapshot-check
ENTRYPOINT ["python", "scripts/check_snapshot.py"]
