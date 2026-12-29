# Stars and Moon, 29 December 2026

[Previous crescent](before.webp) and [updated crescent](after.webp) from the
same camera with mixed clouds. The previous picture uses the prototype stars.
Only the illuminated crescent remains. A full moon keeps its halo.

## Rendering cost

One transparent Points draw with 235 vertices at night or five at dusk, none
at noon or golden hour. Each vertex samples the same gradient and two cloud
textures as the sky. No new textures, animation callbacks or continuous frames.
The catalogue takes 6.4 kB before compression. No frame timing comparison here.

## Local check

Chrome on Intel UHD 620, 1600 × 900, fixed camera at spawn facing 150° with
27° elevation. With bloom enabled, turn the camera in 0.0004 radian steps.
At each of 12 positions, subtract a frame with stars hidden from one with
stars visible. In a 24 × 24 sample around the bright point near (1013, 332),
the green-channel centroid moved right at every step. The peak stayed between
115 and 128 at full resolution and 57 and 65 at 55% resolution. The point
remained visible without a bright flare. Its maximum linear contribution is
below 0.7, against a bloom threshold of 1.05.

Also checked the first quarter, full and new Moon, dusk, a direct render
without bloom and a 390 × 844 viewport at DPR 3. These are local visual
checks. Iris Xe and Samsung timing, shader compilation and sustained motion
on physical devices remain for release testing.
