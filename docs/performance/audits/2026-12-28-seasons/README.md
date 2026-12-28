# Winter opening and tower clock

Base 934f001. Winter reuses the square's bare branch geometry for six garden
trees. It omits the animated crowns and falling leaves. Autumn keeps both
with the original stems. The flag and fountain remain independent of season.
The tower still uses one mesh. Its minute update marks 144 position components
(576 bytes) for upload and requests a frame on a visible page.

The [golden opening](../../../../site/src/assets/posters/golden.webp) shows
bare branches, green lawns and the open Blue Fountain. The poster script
captured all three lights and the shared view in muted Chrome under Xvfb
with the Intel UHD 620 selected. The season tests check scene membership and
URL persistence. The clock tests cover all four dials and the hourly bell
with a visitor in Asia/Kathmandu.

Visual and functional checks only. No paired timing runs on Iris Xe or
Samsung. Both target devices remain pending for the combined review.
