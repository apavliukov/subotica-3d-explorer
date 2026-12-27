import { createTourPath, DETAIL_TOUR, yawAlong } from '../../../../site/src/profile/tour.js';
import { duration, pose } from '../2026-12-27-pedestrians/walk.mjs';

const detail = createTourPath(DETAIL_TOUR.slice(0, 5));
export const stages = [
    { name: 'Westbound walkers', start: 0, end: duration },
    ...detail.stages.map(({ name, start, end }) => ({
        name, start: start + duration, end: end + duration,
    })),
];

// Seconds from replay start. Camera rotation is YXZ in radians.
export function cameraAt(t) {
    if (t >= duration) return { pitch: 0, ...detail.at(t - duration) };
    const { x, z, bearing, pitch } = pose(t);
    const angle = bearing * Math.PI / 180;
    return {
        stage: stages[0].name, x, z,
        yaw: yawAlong(Math.cos(angle), Math.sin(angle)),
        pitch: pitch * Math.PI / 180,
    };
}

export const captures = stages.flatMap(({ start, end }) => [start, (start + end) / 2, end - 1 / 60]);
