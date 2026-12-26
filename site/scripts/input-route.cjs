const version = 'south-v2';
const heading = -Math.PI;
const distance = 32;

function reached(spawn, position, leg) {
    const target = spawn[1] + (leg % 2 ? 0 : distance);
    return Math.hypot(position[0] - spawn[0], position[1] - target) < 0.6;
}

module.exports = { version, heading, distance, reached };
