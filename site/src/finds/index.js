import { WEDDING_BAND } from '../environment/soundscape.js';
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

const { accents, loopStart, loopEnd } = WEDDING_BAND;
const SILENT_BEAT = (loopEnd - loopStart) / accents.length;

export function createFinds(scene, clock, definitions, showNote, storage) {
    const entries = definitions.map((find) => {
        const key = 'find.' + find.id;
        let found = false;
        try {
            found = storage().getItem(key) === '1';
        } catch {
            // Private browsing can disable storage.
        }
        const bounds = new Sphere(new Vector3(find.x, find.height, find.z), find.radius);
        return { find, key, found, bounds, model: null, nearby: false, time: 0 };
    });
    let stop;
    const night = entries.filter(({ find }) => find === cat || find === glove);
    let markers = entries;
    let lastNote;
    return {
        entries,
        get markers() {
            return markers;
        },
        /** @param {number | null} [beat] The music heard now, if any. */
        show(view, visitor, delta, time = 'noon', beat = null) {
            markers = eventsRun(time) ? entries : night;
            if (lastNote && !markers.includes(lastNote)) {
                showNote(null, 0, 0);
                lastNote = undefined;
            }
            let active = false;
            for (const entry of entries) {
                const { find, bounds } = entry;
                const distance =
                    visitor && (markers === entries || markers.includes(entry))
                        ? Math.hypot(visitor.x - find.x, visitor.z - find.z)
                        : Infinity;
                const visible = distance < 24 && view.intersectsSphere(bounds);
                if (visible && !entry.model) {
                    entry.model = find.build();
                    entry.model.position.set(find.x, 0, find.z);
                    scene.add(entry.model);
                }
                if (entry.model) entry.model.visible = visible;
                if (distance > find.trigger + 1) {
                    entry.nearby = false;
                    entry.time = 0;
                }
                if (!visible) continue;
                if (find.perform) {
                    // Without music the players keep its average time.
                    entry.beat = beat ?? (entry.beat ?? 0) + delta / SILENT_BEAT;
                    find.perform(entry.model, entry.beat);
                    active = true;
                }
                if (
                    !entry.nearby &&
                    distance <= find.trigger &&
                    view.containsPoint(bounds.center)
                ) {
                    entry.nearby = true;
                    if (!entry.found) {
                        entry.found = true;
                        try {
                            storage().setItem(entry.key, '1');
                        } catch {
                            // Progress still lasts for this visit.
                        }
                    }
                    lastNote = entry;
                    showNote(find.note, entries.filter((e) => e.found).length, entries.length);
                }
                const duration = find.duration ?? 6;
                if (entry.nearby && entry.time < duration) {
                    entry.time = Math.min(duration, entry.time + delta);
                    find.animate(entry.model, entry.time);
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

export const definitions = [busker, cat, glove, balloon, wedding, restorer, visitor, guide];

export function squareFinds(scene, clock, showNote) {
    return createFinds(scene, clock, definitions, showNote, () => localStorage);
}
