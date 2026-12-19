.DEFAULT_GOAL := help

PORT ?= 8080
PYTHON ?= python3
WRANGLER ?= npx --yes wrangler@4.176.0

.PHONY: help check-snapshot import build serve run verify deploy-dry-run deploy check-live

help:
	@printf '%s\n' \
	  'make run             Build and start the walk at http://127.0.0.1:8080/' \
	  'make build           Build the walk into build/walk/' \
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

build:
	mkdir -p build
	@set -eu; \
	  output=$$(mktemp -d build/walk.XXXXXX); \
	  trap 'rm -rf "$$output"' EXIT; \
	  docker build --target walk-output --output "type=local,dest=$$output" .; \
	  rm -rf build/walk; \
	  mv "$$output" build/walk

verify: check-snapshot import build
	cmp build/import/scene.json build/walk/scene.json
	cmp site/public/_headers build/walk/_headers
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

run: build
	$(MAKE) serve
