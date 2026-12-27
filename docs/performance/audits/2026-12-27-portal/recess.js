// Temporary facade only. Estimated 30 cm reveal from the dark backing.
function recess(x, polygon) {
    const opening = arch(x, 0.045, 4.3, 2.54, 1.23);
    const rim = arch(x, 0.045, 4.58, 2.59, 1.34);
    const stone = arch(x, 0.045, 5.38, 2.64, 1.7);
    const at = (points, depth) => points.map(([u, y]) => [u, y, depth]);
    // Sweep from the outside to the inside. Leave the threshold open.
    function strip(a, b, shade) {
        for (let i = 1; i < a.length; i++) {
            const j = (i + 1) % a.length;
            polygon([a[i], a[j], b[j], b[i]], shade);
        }
    }
    strip(at(rim, 0.39), at(opening, 0.39), masonry.plinth);
    strip(at(opening, 0.39), at(opening, 0.09), masonry.stone);
    strip(at(rim, 0.37), at(rim, 0.39), masonry.plinth);
    strip(at(stone, 0.37), at(rim, 0.37), masonry.archStone);
    strip(at(stone, 0.03), at(stone, 0.37), masonry.archStone);
}
