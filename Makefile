.DEFAULT_GOAL := help

PORT ?= 8080
PYTHON ?= python3

.PHONY: help check-snapshot import build serve run

help:
	@printf '%s\n' \
	  'make run             Build and start the walk at http://127.0.0.1:8080/' \
	  'make build           Build the walk into build/walk/' \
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
	docker build --target walk-output --output type=local,dest=build/walk .

serve:
	@test -f build/walk/index.html && test -f build/walk/scene.json || \
	  { printf '%s\n' 'No walk build found. Run make run first.' >&2; exit 1; }
	$(PYTHON) -u -m http.server "$(PORT)" --bind 127.0.0.1 --directory build/walk

run: build
	$(MAKE) serve
