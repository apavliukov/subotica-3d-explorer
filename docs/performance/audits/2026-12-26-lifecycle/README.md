# Pause, tab visibility and resumed walking

[Issue 2](https://github.com/apavliukov/subotica-3d-explorer/issues/2), step 1.1.
Check whether Escape and switching tabs stop movement and WebGL submissions,
and whether the walk responds again after each interruption.

Reused the [input smoke](../2026-12-26-input/README.md) production output
(index-DrQtt1hp.js, d34a547, unchanged through b21e34a). Only the harness
changed. Linux, Chrome 159.0.8154.112, Xvfb, ANGLE Vulkan SwiftShader,
480 × 400, DPR 1, default scene. Serve the same build at 127.0.0.1:18086
and run from the repository root with a unique output prefix.

```sh
PLAYWRIGHT_PACKAGE="$(npm root -g)/@playwright/cli/node_modules/playwright" \
WALK_RESULT=build/bench/lifecycle VW=480 VH=400 WALK_LIFECYCLE=1 \
XVFB_SESSION=1 \
flock -n -E 75 build/bench/lock xvfb-run -a -s "-screen 0 1920x1080x24" \
bash docs/performance/audits/2026-12-26-lifecycle/chrome.sh
```

The final probe uses one fresh profile and one scene load. Face south as on
south-v2 and hold W until z increases by more than 0.1 m. Disable Chromium
focus emulation and use a real second tab. Count WebGL calls directly
because the frame sampler can stop in a background tab.

The sandbox denied loopback sockets before measurement. The [first
run](first.txt) outside the sandbox passed Escape but timed out waiting
for movement after recapture. The retry waits for the welcome card to
disappear before pressing W. The application's pointerlockchange handler
clears held keys before hiding the card.

The [second page](focus.txt), [popup](popup.txt) and [Ctrl+T](shortcut.txt)
trials resumed walking but timed out after five seconds without a hidden
event. Focus loss and pointer release alone cannot verify visibility.
Playwright enables focus emulation in new contexts. A blank-page probe
with a dedicated Chrome and connectOverCDP using noDefaults on its original
context reported hidden then visible. Keep this setup for the opt-in test.
Use only a disposable profile because the harness installs context scripts.

## Result

[Passing log](passed.txt) and [street screenshot](street.png). Exit 0.
The initial two idle seconds recorded zero frames. Escape released capture
twice. Each row compares cumulative WebGL calls across at least two seconds.

| State | Calls before and after | z (m) |
| --- | --- | --- |
| First pause | 963 → 963 | −54.83 |
| Hidden | 1089 → 1089 | −54.63 |
| Visible again | 1152 → 1152 | −54.63 |
| Second pause | 1530 → 1530 | −53.83 |

Chrome reported hidden for 2019 ms and released capture. Returning added
63 calls before settling. Position stayed fixed until recapture and fresh
input. Both resumes advanced south. No page errors. This tests the combined
blur, visibility and pointer release path. It cannot isolate each handler.
No application change or timing comparison. UHD 620 and Firefox coverage
remain open.

## UHD 620 under Xvfb

Reused the [Intel input build](../2026-12-26-input/README.md#uhd-620-under-xvfb)
at edb7b1b with the harness at 5e09b18. Repeat the command above with
VW=1280, VH=720 and a copy of chrome.sh replacing
`--enable-unsafe-swiftshader` with `--ignore-gpu-blocklist --use-angle=gl-egl`.
Chrome failed before CDP connected inside the sandbox. The locked retry
outside it passed on AC with one-minute load rising from 1.39 to 1.73.
Chrome 159.0.8154.112 reported ANGLE Mesa Intel UHD Graphics 620 (KBL GT2),
OpenGL ES 3.2. [Log](uhd620.txt) and [street screenshot](uhd620.png).

Independent replay confirmed zero initial idle frames and no position or
draw count changes across four settled intervals of at least two seconds.

| State | Calls before and after | z (m) |
| --- | --- | --- |
| First pause | 1130 → 1130 | −55.3636 |
| Hidden | 1364 → 1364 | −55.1636 |
| Visible again | 1442 → 1442 | −55.1636 |
| Second pause | 1910 → 1910 | −54.8300 |

The tab stayed hidden for 2043 ms. Returning added 78 calls before
settling without movement. Fresh input after each recapture advanced
0.20 m and 0.33 m respectively. Chrome passes this lifecycle check on
Intel under Xvfb. Desktop presentation and Firefox remain unverified here.
