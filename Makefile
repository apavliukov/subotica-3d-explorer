.DEFAULT_GOAL := check-snapshot

.PHONY: check-snapshot import

check-snapshot:
	docker build --target snapshot-check --tag subotica-snapshot-check .
	docker run --rm --network none --read-only subotica-snapshot-check

import:
	mkdir -p build/import
	docker build --target import-buildings --tag subotica-building-import .
	docker run --rm --network none --read-only --user "$$(id -u):$$(id -g)" \
	  --mount "type=bind,source=$(CURDIR)/build/import,target=/output" \
	  subotica-building-import --output /output
