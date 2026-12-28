# Light transitions, place captions and photo mode

Base c722f28. The initial view and scene geometry are unchanged. A manual
light change draws the old view once into a temporary canvas. After the new
effects and frame are ready, the browser fades the copy over 800 ms and
removes it. Reduced motion skips the extra draw. Automated profiler runs
bypass the fade, so their timings cannot measure this interaction.

Place captions use six distance checks at most per walking frame and a timer
to dismiss the text. They add no scene geometry. Photo mode stops advancement
of the animation clock. Export draws once at the still pixel ratio and
copies the canvas before the browser discards the WebGL drawing buffer.

## Functional check

Muted Chrome under Xvfb reported ANGLE on Intel UHD Graphics 620. On a
1050 × 700 viewport with Russian text, the camera shortcut opened the tools.
With the thirds grid enabled, changing the field of view to 46°, switching
from golden to noon and dragging the camera produced a 985 × 630 PNG.
The exported view contained the site and OpenStreetMap credit without the
grid or controls. The transition canvas appeared and was removed. At a
390 × 844 desktop viewport the toolbar fit on two rows. Escape returned to
the welcome screen. With reduced motion, the next light change used one
canvas. Walking showed the Blue Fountain caption. Opening the camera while
walking released pointer lock. No page exceptions occurred.

No paired timing or target-device acceptance. Samsung touch and download
behaviour remain unverified. Iris Xe frame times remain unmeasured.
