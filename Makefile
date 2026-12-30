.DEFAULT_GOAL := help

PORT ?= 8080
# make dev DEV_HOST=0.0.0.0 opens the dev server to the local network.
DEV_HOST ?= 127.0.0.1
PYTHON ?= python3
WRANGLER ?= npx --yes wrangler@4.176.0

# Everything that goes into the generated scene.
SCENE_INPUTS := Dockerfile requirements.txt $(wildcard scripts/*.py) \
  docs/survey/buildings.csv docs/survey/subotica-2026-12-18.osm.gz

.PHONY: help check-snapshot import lint test posters bundle build serve run dev verify deploy-dry-run deploy check-live

help:
	@printf '%s\n' \
	  'make dev             Start the dev server with hot reload at http://127.0.0.1:8080/' \
	  'make run             Build without tests and start the walk at http://127.0.0.1:8080/' \
	  'make build           Test and build the production walk into build/walk/' \
	  'make lint            Lint, type-check and format-check the client in Docker' \
	  'make test            Run the client tests in Docker' \
	  'make benchmark       Compare the working walk with BASE on the local GPU' \
	  'make benchmark DEVICE=iris|samsung  The same on the Windows laptop or the phone' \
	  'make benchmark-thermal Record ten minutes of fixed noon walking' \
	  'make benchmark-trace Trace two fixed noon passes in Chrome' \
	  'make benchmark-blank Measure Chrome pacing on a blank WebGL canvas' \
	  'make posters         Photograph the first frame for the loading page, in local Chrome' \
  'make verify          Build, test and check the local release over HTTP' \
	  'make deploy-dry-run  Verify and preview the Cloudflare upload' \
	  'make deploy          Verify and publish to subotica.pavliukov.com' \
	  'make check-live      Compare the public walk with build/walk/' \
	  'make serve           Serve an existing build without rebuilding' \
	  'make check-snapshot  Check the retained OSM snapshot' \
	  'make import          Generate the scene and survey reports in build/import/' \
	  'Override the server port with PORT=8081.'

check-snapshot:
	docker build --target snapshot-check --tag subotica-snapshot-check .
	docker run --rm --network none --read-only subotica-snapshot-check

import:
	mkdir -p build/import
	docker build --target import-buildings --tag subotica-building-import .
	docker run --rm --network none --read-only --user "$$(id -u):$$(id -g)" \
	  --mount "type=bind,source=$(CURDIR)/build/import,target=/output" \
	  subotica-building-import --output /output

lint:
	docker build --target walk-lint --output type=cacheonly .

# ALLOW_STALE_POSTERS=1 skips the poster fingerprint test on a release branch.
test:
	docker build --target walk-test --build-arg ALLOW_STALE_POSTERS=$(ALLOW_STALE_POSTERS) --output type=cacheonly .

# The images the page shows while the scene loads. make test fails when the
# scene or its rendering changed since they were taken.
posters: site/public/scene.json site/node_modules/.modules.yaml
	cd site && node scripts/posters.mjs

# The production build without its tests; make build runs both.
bundle:
	mkdir -p build
	@set -eu; \
	  output=$$(mktemp -d build/walk.XXXXXX); \
	  trap 'rm -rf "$$output"' EXIT; \
	  docker build --target walk-output --output "type=local,dest=$$output" .; \
	  rm -rf build/walk; \
	  mv "$$output" build/walk

build: test bundle

verify: check-snapshot import build
	cmp build/import/scene.json build/walk/scene.json
	cmp site/public/_headers build/walk/_headers
	cmp site/public/star-credits.txt build/walk/star-credits.txt
	cmp docs/survey/subotica-2026-12-18.osm.gz build/walk/data/subotica-2026-12-18.osm.gz
	$(PYTHON) scripts/check_walk_http.py --local

deploy-dry-run: verify
	$(WRANGLER) deploy --dry-run

deploy: verify
	$(WRANGLER) deploy

check-live:
	$(PYTHON) scripts/check_walk_http.py https://subotica.pavliukov.com/

serve:
	@test -f build/walk/index.html && test -f build/walk/scene.json || \
	  { printf '%s\n' 'No walk build found. Run make run first.' >&2; exit 1; }
	$(PYTHON) -u -m http.server "$(PORT)" --bind 127.0.0.1 --directory build/walk

run: bundle
	$(MAKE) serve

build/import/scene.json: $(SCENE_INPUTS)
	$(MAKE) import

site/public/scene.json: build/import/scene.json
	cp $< $@

site/node_modules/.modules.yaml: site/package.json site/pnpm-lock.yaml site/pnpm-workspace.yaml
	cd site && pnpm install --frozen-lockfile
	touch $@

dev: site/public/scene.json site/node_modules/.modules.yaml
	cd site && SCENE_INPUTS="$(SCENE_INPUTS)" node_modules/.bin/vite --host "$(DEV_HOST)" --port "$(PORT)" --strictPort

.PHONY: benchmark
benchmark: site/public/scene.json site/node_modules/.modules.yaml
	@mkdir -p build/bench
	@flock -n -E 75 build/bench/lock$(addprefix -,$(filter-out local,$(DEVICE))) $(PYTHON) -u scripts/performance/benchmark.py

.PHONY: benchmark-thermal
benchmark-thermal: site/public/scene.json site/node_modules/.modules.yaml
	@mkdir -p build/bench
	@flock -n -E 75 build/bench/lock $(PYTHON) -u scripts/performance/thermal.py

.PHONY: benchmark-trace
benchmark-trace: site/public/scene.json site/node_modules/.modules.yaml
	@mkdir -p build/bench
	@flock -n -E 75 build/bench/lock $(PYTHON) -u scripts/performance/trace_noon.py

.PHONY: benchmark-blank
benchmark-blank:
	@mkdir -p build/bench
	@flock -n -E 75 build/bench/lock $(PYTHON) -u scripts/performance/blank_canvas.py
