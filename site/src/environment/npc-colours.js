// Each original shade identifies one swatch. Reuse its replacement across
// meshes (including moving hands) and rebuilds for the lifetime of the page.
export function palette(shades, random = Math.random) {
    const replacements = new Map();
    const remaining = [];
    return (original) => {
        if (replacements.has(original)) return replacements.get(original);
        // Draw without replacement so groups retain a range of colours.
        if (!remaining.length) remaining.push(...shades);
        const index = Math.floor(random() * remaining.length);
        const [shade] = remaining.splice(index, 1);
        replacements.set(original, shade);
        return shade;
    };
}

const params = new URLSearchParams(globalThis.location?.search);
const fixed = params.get('profile') === '1' || params.get('npc') === 'fixed';
const colours = (shades) => (fixed ? (original) => original : palette(shades));

export const complexion = colours([
    0xeac09f, 0xb67651, 0x724233, 0xd89f79, 0x945438, 0xe6b18a, 0xc98e69, 0xf1be97, 0x59372b,
    0xad704c, 0xcd916b, 0x895038, 0xe4af8b, 0xdba279, 0xba845f, 0xefbd95,
]);
export const hairColour = colours([
    0x302126, 0x66332a, 0x452815, 0xc4915c, 0x211d20, 0x965637, 0x66554a, 0x54301d, 0x382628,
    0xc9bca7, 0x753c28, 0x352f32, 0x877976, 0xb25d33, 0xd0b795, 0x63361d,
]);
export const outerwear = colours([
    0x32577c, 0x287766, 0xe5a535, 0x793854, 0x505f72, 0x957354, 0x4393a4, 0x9d4032, 0xe2c4a4,
    0x435889, 0x586b39, 0x245a71, 0xba6839, 0x6f3d59, 0x355e4d, 0xc14e35,
]);
export const tailoring = colours([0x1c2b46, 0x33333d, 0x3f4855, 0x293e3b, 0x493747]);
