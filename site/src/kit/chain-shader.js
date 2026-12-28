/**
 * Adds a shader edit to a material and keeps the edits it already has.
 * Material changes from several modules can stack this way in any order.
 * @param {import('three').Material} material
 * @param {() => string} prefix Names the current variant in the program key.
 *   Return an empty string while the edit leaves the shader alone.
 * @param {(shader: import('three').WebGLProgramParametersWithUniforms) => void} edit
 */
export function chainShader(material, prefix, edit) {
    const compile = material.onBeforeCompile;
    // The default key is the source of onBeforeCompile, which changes below.
    // A key of the material's own can change later, so read it every time.
    const fixed = material.customProgramCacheKey();
    const key = Object.hasOwn(material, 'customProgramCacheKey')
        ? material.customProgramCacheKey
        : () => fixed;
    material.onBeforeCompile = (shader, renderer) => {
        compile.call(material, shader, renderer);
        edit(shader);
    };
    material.customProgramCacheKey = () => prefix() + key.call(material);
    material.needsUpdate = true;
}
