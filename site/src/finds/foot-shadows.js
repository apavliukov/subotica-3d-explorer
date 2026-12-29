import { Matrix4 } from 'three';
import { contactShadows } from '../environment/contact-shadows.js';

// One batch per scene, in the same local space as the people. Keep the
// patches level even when the photographer leans forward.
export function addFootShadows(model) {
    const people = [];
    model.traverse((part) => {
        if (part.userData.feet) people.push(part);
    });
    if (!people.length) return;
    const shadows = contactShadows('Foot shadows', people.length * 2);
    model.add(shadows);
    const pose = new Matrix4();
    const patch = new Matrix4();
    function update() {
        let index = 0;
        for (const person of people) {
            pose.identity();
            for (let part = person; part !== model; part = part.parent) {
                part.updateMatrix();
                pose.premultiply(part.matrix);
            }
            pose.elements[1] = pose.elements[9] = 0;
            const { spacing, walking } = person.userData.feet;
            for (const side of [-1, 1]) {
                const leg = person.children[side < 0 ? 0 : 1];
                const angle = walking ? leg.rotation.x : 0;
                const z = 0.04 - 0.795 * Math.sin(angle);
                patch.makeScale(0.185, 1, 0.245).setPosition(side * spacing, 0.005, z);
                shadows.setMatrixAt(index++, patch.premultiply(pose));
            }
        }
        shadows.instanceMatrix.needsUpdate = true;
    }
    update();
    return people.some((person) => person.userData.feet.walking) ? update : undefined;
}
