# Shared plan and City Hall information sign

Base e3b1fd1. The map should preserve orientation between a walk, a sound
check and a caption review. The full map now draws SVG on first use instead
of rendering the overhead scene. All three SVGs and the cached minimap use
the same 190 paths. The marker remains separate.

A single sign should let a visitor choose when to read about City Hall.
The placement at (−23, −25.5) m is an interface choice. It adds one
260-triangle mesh without a shadow pass. The 7 m distance and front-side
checks precede projection. No background animation is needed. Photo mode
hides the mesh. Check close approaches and returns from the card, including
touch input. Compare first entry and warm returns to the full map.

In muted Chrome under Xvfb on Intel UHD 620, the SVG path groups matched
across all three views. The overhead map measured 646 × 646 CSS pixels in
an 1100 × 750 window. From (−24.77, −27.93), aiming and clicking opened the
card, and closing it restored pointer lock. In a 390 × 844 emulated touch
viewport, tapping the sign opened the card and closing resumed the walk.
The path test checks 120 seconds of pedestrian and bicycle positions at
10 Hz. The sign is outside those paths.

A second UHD 620 pass under Xvfb opened and closed the card with the longer
City Hall text. The language menu had the same measured size, colours and
type on the welcome card and the places page.

The owner accepted the City Hall sign, and five more followed: Blue Fountain,
New Fountain, theatre, library and monument. They share one geometry, with
one draw per sign in view and 1,560 triangles in all. Each opened its own card
at noon from 3 m. The hint now shows only the name, so it covers less of the
view. The path and paving tests cover all six.

At the owner's request the 3D overhead view and the earlier minimap then
came back, so the SVG plan serves only the sound and places pages. The
overhead view gained HTML labels for the six signs, positioned on resize
and not per frame. The SVG notes about the **M** view above describe the
intermediate version.

A north arrow, a 0–25–50 m scale bar and 300 m dimensions on the outline
replaced the sentence about north and the study square. They are HTML too,
placed from the same camera projection on resize. On touch screens, opening
the map folds the tool menu, which had covered the monument's name.

Functional review only. The UHD captures overlapped an existing device
run on other hardware. No timing conclusions. Iris Xe and Samsung have
not measured this revision. The owner
accepted the signs and the map on the development machine.
