import assert from 'node:assert/strict';
import test from 'node:test';
import { ShaderChunk } from 'three';
import { installColorGrade } from '../../src/render/color-grade.js';

test('the tone curve replaces the Three.js placeholder once', () => {
    installColorGrade();
    const chunk = ShaderChunk.tonemapping_pars_fragment;
    assert.equal(chunk.split('vec3 CustomToneMapping').length, 2);
    assert.match(chunk, /color \*= bent \/ peak/);
    installColorGrade();
    assert.equal(ShaderChunk.tonemapping_pars_fragment, chunk);
});
