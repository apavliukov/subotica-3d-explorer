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
