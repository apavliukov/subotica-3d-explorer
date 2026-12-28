// The renderer and the camera of the walk. They live apart from main.js
// because the loading posters show the same view: scripts/first-frame.mjs
// hashes this file with the scene to tell when the posters are out of date.
import { CustomToneMapping, PCFShadowMap, PerspectiveCamera, WebGLRenderer } from 'three';
import { installColorGrade } from './color-grade.js';

/**
 * What the visitor faces at the start: City Hall across the lawn, with the
 * Blue Fountain on the right.
 * @type {[number, number, number]}
 */
export const OPENING_TARGET = [-20.06, 0.72, -26.99];

export function createWalkCamera() {
    return new PerspectiveCamera(72, 1, 0.15, 620);
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {WebGL2RenderingContext} context
 */
export function createWalkRenderer(canvas, context) {
    const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    // The optional OutputPass reads the same settings as direct rendering.
    installColorGrade();
    renderer.toneMapping = CustomToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    return renderer;
}
