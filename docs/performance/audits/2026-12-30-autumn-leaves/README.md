# Autumn leaves at night

On e5aad80, switching from winter to autumn after dark left falling leaves dim.
The one-time street light setup missed the material created during the switch.
Preparing one reusable leaf material at startup keeps the existing instanced
draw and releases its GPU resources on return to winter. No extra frame work.

| Winter to autumn before | Winter to autumn after |
| --- | --- |
| ![Dim leaves](before.webp) | ![Leaves in lamplight](after.webp) |

Local muted Chrome on Intel UHD 620, 1280 × 800, night, mixed clouds, full moon,
fixed pedestrians. Stand at (-25, -53) facing (-22.7, 1.45, -50). Hold the
breeze at 3.9 seconds in the capture harness to compare the same leaves.
After the fix the switched view and a fresh autumn start differed by one
channel level at one pixel on the left edge of the original captures.

Iris Xe and Samsung were not measured. Check the existing night shader on
the leaf instances in the release run.
