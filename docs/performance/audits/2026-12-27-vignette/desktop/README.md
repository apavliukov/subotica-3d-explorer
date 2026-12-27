# Reversed golden hour pair on the desktop

[Issue 3](https://github.com/apavliukov/subotica-3d-explorer/issues/3), stage 2 exit.
Does the [Xvfb result](../README.md) of 0.43 ms less warm GPU time
survive a change of display and order? At da8e4c8 the site still matches
5c4650c. Reuse the original timed bundles and scene, without the camera
or water overrides used for the [visual comparison](../README.md).
Run merged (index-1y56grKD.js) before separate (index-Dcpowghh.js).
Chrome via X11 on the GNOME desktop, AC, classic-v1, fixed 1,
1280 × 720 window, golden only, lens on, GTAO off.

The [first attempt](interrupted.csv) ended before an export on December
26 at 23:57:49 UTC. Chrome reported `Stopped by a key or a click.`
Mutter idle was 45 ms at launch and zero at exit. No control started.

[Before retry](quiet.log) we waited for at least 60 seconds of Mutter
idle (UTC, milliseconds). The [retry log](desktop.csv) shows idle
falling from 67 s to 0.511 s within ten seconds and resetting again
during the candidate. One-minute load ranged from 4.37 to 8.59.
These samples cannot identify the input source. The [merged export](merged.json.gz)
completed at 00:01:03 UTC on December 27. The control stopped with the
same key or click error 20.7 s later, before export. Stop desktop
attempts during activity.

Ubuntu, i7-8550U, Chrome 159, ANGLE Mesa UHD 620 ES 3.2, DPR 1,
1201 × 650 canvas, 16.7 ms refresh. Four seconds settling.
[Per-leg results](report.md) show first and warm GPU means of 14.36
and 13.95 ms. Warm route CPU and GPU passed, but 31.81 FPS, floor 9,
p95 50 ms and seven gaps above 100 ms missed budget. Five gaps
occurred at Blue Fountain and two on the approach. Blue Fountain also
missed CPU mean at 6.31 ms.

**Inconclusive.** No paired delta or spread. Keep separate passes.
Do not compare directly with Xvfb or attribute stalls to this change.
Quiet alternating pairs, adaptive, other lights, fullscreen, temperature,
startup, uploads, memory, lifecycle, idle draws and map remain unchecked.

Replay only the available variant from the repository root.

```sh
set -e
d=docs/performance/audits/2026-12-27-vignette/desktop
gzip -t "$d/merged.json.gz"
tmp=$(mktemp -d build/bench/replay-XXXXXX)
cp "$d/merged.json.gz" "$tmp/"
sed "s/('separate', 'merged')/('merged',)/" "$d/../report.py" > "$tmp/report.py"
PYTHONPATH=scripts/performance python3 "$tmp/report.py" | diff - "$d/report.md"
```

For a quiet desktop repeat use a fresh output directory and the two
unchanged production directories from the parent experiment.

```sh
tmp=$(mktemp -d build/bench/desktop-XXXXXX)
cp "$d/pair.py" "$tmp/"
export XDG_RUNTIME_DIR=/run/user/$(id -u)
export DBUS_SESSION_BUS_ADDRESS=unix:path=$XDG_RUNTIME_DIR/bus
PYTHONPATH=scripts/performance flock -n build/bench/lock python3 "$tmp/pair.py" build/bench/vignette-DtCOHC > "$tmp/desktop.csv"
```
