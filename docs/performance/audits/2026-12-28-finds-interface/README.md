# Finds and interface integration

Checked f37aa2a with ba79271 in muted Chrome on Intel UHD 620 (ANGLE
gl-egl, Xvfb, 900 × 660). Functional checks only. Samsung and Iris Xe
measurements and owner review are pending.

- With `?time=night`, the [cat](cat.jpg) at (-78.5, -83.7) and glove at
  (-45.55, -18.92) counted as 1/8 and 2/8. The map received two entries.
  This branch still uses noon lighting for the night preset.
- The cat's animation time stayed fixed at 0.867 s in photo mode. At
  (-17, -30), switching to noon in photo mode did not discover the wedding.
  Resuming the walk restored eight entries and counted the wedding as 3/8.
- In a fresh noon walk the [wedding and City Hall captions](wedding.jpg)
  occupied y = 123–161 and 446–536 px. At heights up to 460 px the find
  takes priority while its note is visible.
- The first-frame fingerprint matched. No poster regeneration was needed.

## With place signs, kiosks and night

`feature/seasons-interface` 0b05118 and `main` bdd4879 merged. The City Hall
sign stood 0.5 m in front of a wedding trumpeter, so two musicians now stand on
each side of it, at least 1 m away. The cyclist passes 0.9 m behind the nearest
one. The finds stay in view behind an open sign card.

Functional checks at 1100 × 700 in muted Chrome: the cat and the glove are
found at night and the wedding is absent, and the sign opens its card. No
timing. Iris Xe and Samsung have not measured this revision.

## Finds as part of the square

The owner dropped the `?` markers, the notes and the count of finds. The marks
also jumped: their label changed sides as the visitor came near. Models used
to appear at 24 m and vanish on a pause. Now all eight are built at start, about
130 ms in Node on the development laptop, and drawn within 80 m when in view:
at most 45 meshes and 36,000 triangles. They freeze on a pause.

The band stands in one line again, and the City Hall sign is to its right, 2 m
from the last drummer. Checked at noon in muted Chrome on the Intel GPU: a view
from the front, the sign card and a pause. Iris Xe and Samsung have not
measured this revision. Risky places: the City Hall entrance, and the start,
where most finds are within 80 m.

## Turns of the band and new cycling loops

The band now plays the tune twice, 18 s, and rests as long. In muted Chrome on
the Intel GPU the music started with the walk and stopped and started again on
time. The
bass drum hangs sideways, with a mallet on each skin. The bass drummer strikes
every measured stroke, where the old one struck every third. A test keeps the
arms outside the drum.

One cyclist circles the paving east of the Blue Fountain and passes in front
of the wedding, never behind it. The other circles the New Fountain and the
square north of it. Over 15 simulated minutes they stayed at least 2.7 m from
walkers and 6.6 m from every find. Iris Xe and Samsung have not measured this
revision.
