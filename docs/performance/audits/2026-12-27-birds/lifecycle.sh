#!/usr/bin/env bash
set -eu
profile=$(mktemp -d)
google-chrome --user-data-dir="$profile" --remote-debugging-port=0 --no-first-run --no-default-browser-check --mute-audio --ignore-gpu-blocklist --use-angle=gl-egl --ozone-platform=x11 about:blank >"$profile/log" 2>&1 &
pid=$!
trap 'kill "$pid"' EXIT
for i in {1..100}; do test -s "$profile/DevToolsActivePort" && break; sleep .1; done
export WALK_CDP="http://127.0.0.1:$(head -1 "$profile/DevToolsActivePort")"
node "$(dirname "$0")/idle.cjs" --lifecycle "$@"
