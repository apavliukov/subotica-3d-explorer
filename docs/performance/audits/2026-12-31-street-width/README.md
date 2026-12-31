# Republic Square width

Compare c6a6578 with 24c2100 on the December 18 snapshot. The 19 m
[section](../../../v1.4/WIDTH.md) should leave room for both rows of the
future fair while keeping the fountain court and opening camera fixed.

Local visual check in muted Chrome, development server, 1200 × 720, noon,
fixed people, map hidden. Each row shows calls / triangles in a settled frame
before and after. Positions and targets are in scene metres.

| Eye → target | Autumn before | Autumn after | Winter before | Winter after |
| --- | --- | --- | --- | --- |
| (−55, 1.7, −94.5) → (0, 1, −78) | 182 / 523051 | 183 / 522137 | 181 / 504654 | 182 / 503740 |
| (8, 1.7, −76) → (−43, 1, −91) | 72 / 328434 | 73 / 327520 | 67 / 244947 | 68 / 244033 |
| (−28, 2.1, −72) → (−24, 1.2, −95) | 38 / 267008 | 39 / 266094 | 38 / 191000 | 39 / 190086 |
| (−23, 58, −76) → (−23, 0, −85) | 96 / 358457 | 97 / 357543 | 94 / 276802 | 95 / 275888 |

The new paving reads as trodden snow in winter. No visible gaps in the
rail or paving. The first tall lawn row crossed the camera path. Lower
crowns clear it with independent pit scales. Combining the two parks
in 8a5fe51 drew 20,160 extra triangles compared with the final layout
in the last three views. Keep separate culling and one extra draw for
the northern pits on the existing material.

Production start code grew from 274,245 to 274,491 bytes gzip.
No device timing, memory or thermal measurements here. Iris Xe geometry
risk remains for the release check. Samsung unmeasured.
