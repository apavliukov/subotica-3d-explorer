# Eight walkers on each side of City Hall

Base 07eec1c. The first eight pedestrians retain their northern routes.
Eight follow the east facade in two directions. The guide and visitors are
separate. The same two instanced batches now hold 256 body parts and 32
foot shadows, up from 192 and 24. No additional pedestrian draw calls.

The two-minute test samples every 100 ms. It checks the split, walkable
ground, furniture and separation from walkers and cyclists. Minimum sampled
east-to-east separation was 1.399 m. The initial view changed and the
posters were regenerated.

[East facade](east.jpg) from (59, 1.65, -39) toward (46, 1.8, -30).
Muted Chrome on Intel UHD 620 under Xvfb, ANGLE gl-egl, noon, 900 × 660.
The guide stands between the two walking lanes. Visual check only.
Samsung and Iris Xe timing and power measurements remain pending.
