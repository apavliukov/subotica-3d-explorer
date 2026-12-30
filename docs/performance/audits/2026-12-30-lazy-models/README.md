# Lazy library sculptures

30 December 2026, `release/1.3` at 622569b against the same commit with
[lazy models](../../../ARCHITECTURE.md#lazy-models). Production builds in Chrome under Xvfb
at 1280 × 800, Intel UHD 620, muted. Other programs kept the laptop busy (load average 3 to 13),
so times are indicative. Iris Xe and Samsung are pending: they belong to the release 1.3 run.

| | Before | After |
| --- | ---: | ---: |
| Main bundle, gzip | 621 KB | 261 KB |
| Sculptures after the first frame, gzip | none | 358 KB |
| Serbian flag | 185 KB | 49 KB |
| Start button works, cold cache, 10 Mbps, median of 4 | 3.29 s | 2.91 s |
| Triangles in the opening view, noon, `?life=0` | 317,400 | 283,300 |
| Draw calls in the opening view | 99 | 99 |

- **Picture.** Five views of the library and City Hall, before and after. At night they are
  identical. At noon no pixel differs by more than 6 of 255 in brightness.
- **Geometry.** Positions, normals, colors and finishes of every vertex are the same as before.
- **Arrival during the flight.** The figures unpack in tasks of 3 to 40 ms, and joining them takes 21 to
  33 ms. The frame that redraws the shadows takes 53 to 69 ms with its GPU work. Gaps of 300 to
  490 ms appeared in the flight at other moments, equally in control runs without the download.
- **Failure.** With the download blocked, one warning appears and the walk goes on.

| Door at noon and at night, before | After |
| --- | --- |
| ![Before](door-before.webp) | ![After](door-after.webp) |

| Flag at full size, before | After |
| --- | --- |
| ![Before](flag-before.webp) | ![After](flag-after.webp) |

## For the release run

1. On Iris Xe at golden hour, compare the opening view in three builds of one commit: figures always
   drawn (`range: Infinity`), the 150 m rule, and no figures (an empty list in `lazy-models.js`).
   Use a fixed scale and eight rounds in rotating order.
2. Keep the rule if GPU time falls in at least seven of the eight rounds. Otherwise set the range to
   `Infinity`. Lazy loading stays either way.
3. On both devices, look for intervals over 100 ms when the figures arrive during a walk and
   when the walk crosses 150 m.
