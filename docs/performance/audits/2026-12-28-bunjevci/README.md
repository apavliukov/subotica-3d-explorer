# Bunjevci flag at City Hall

Base 53b927d. [Entrance view](entrance.jpg) from (-19.8, 1.65, -32)
toward (-18, 6.6, -26.5). Noon in muted Chrome, 900 × 660 under Xvfb,
Mesa Intel UHD 620 via ANGLE gl-egl. The bracket position along the
balcony is an estimate. The Serbian tricolour remains on its original pole.

The [council statute](https://bunjevci.org.rs/nacionalni-savit/statut)
and [flag reference by Fjana](https://commons.wikimedia.org/wiki/File:Flag_of_Bunjevci.png)
inform the design. The canvas draws a simplified original emblem at load time.
The three tabs are part of the mesh. No external image is loaded.

The second bracket reuses the first geometry and material. The cloth adds
231 vertices, 384 triangles and a 600 × 400 canvas texture. The pair of new
meshes adds two draws when visible. Each flag checks its own frustum and
65 m range before deforming. Tests cover the fly cuts, pinned hoist and
inactive states. Opening posters were regenerated.

Visual and functional checks only. Samsung and Iris Xe timing and power
measurements remain pending.
