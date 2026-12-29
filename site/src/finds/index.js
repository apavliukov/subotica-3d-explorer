import { addFootShadows } from './foot-shadows.js';
import { eventsRun } from '../environment/square-events.js';
import { guide } from './guide.js';
import { visitor } from './visitor.js';
import { restorer } from './restorer.js';
import { wedding } from './wedding.js';
import { balloon } from './balloon.js';
import { glove } from './glove.js';
import { busker } from './busker.js';
import { cat } from './cat.js';
import { Sphere, Vector3 } from 'three';

// A person is under 20 px tall here, so nobody seems to appear from nowhere.
const SIGHT = 80;

export const definitions = [busker, cat, glove, balloon, wedding, restorer, visitor, guide];

/**
 * Small scenes that belong to the square. Nothing marks or counts them: a
 * visitor comes across them. All are built at once, before the walk starts, so
 * that none holds up a frame later.
 */
export function createFinds(scene, clock) {
    const entries = definitions.map((find) => {
        const model = find.build();
        model.name = `Find: ${find.id}`;
        model.position.set(find.x, 0, find.z);
        model.visible = false;
        scene.add(model);
        const bounds = new Sphere(new Vector3(find.x, find.height, find.z), find.radius);
        return { find, model, bounds, updateFeet: addFootShadows(model), nearby: false, time: 0 };
    });
    let stop;
    return {
        /**
         * @param {import('three').Frustum | null} view Null on the overhead map.
         * @param {{ x: number, z: number }} eye
         * @param {{ playing: boolean, delta: number, time: string, band?: number | null }} state
         *     Scenes move only while `playing`; `band` is seconds into its turn, null at rest.
         */
        show(view, eye, { playing, delta, time, band = null }) {
            const staged = eventsRun(time);
            let active = false;
            for (const entry of entries) {
                const { find, model, bounds } = entry;
                const present = staged || find === cat || find === glove;
                const distance = Math.hypot(eye.x - find.x, eye.z - find.z);
                model.visible = Boolean(
                    view && present && distance < SIGHT && view.intersectsSphere(bounds),
                );
                if (distance > find.trigger + 1) {
                    entry.nearby = false;
                    entry.time = 0;
                }
                if (!model.visible || !playing) continue;
                if (find.perform) active = find.perform(model, band, delta) || active;
                if (distance <= find.trigger && view?.containsPoint(bounds.center))
                    entry.nearby = true;
                const duration = find.duration ?? 6;
                if (entry.nearby && entry.time < duration) {
                    entry.time = Math.min(duration, entry.time + delta);
                    find.animate(model, entry.time);
                    entry.updateFeet?.();
                    active = entry.time < duration || active;
                }
            }
            if (active && !stop) stop = clock.add({});
            if (!active && stop) {
                stop();
                stop = undefined;
            }
        },
    };
}
