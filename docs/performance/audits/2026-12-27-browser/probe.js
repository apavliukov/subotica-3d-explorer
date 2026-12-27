export async function probeBackend() {
    function describe(info) {
        if (!info) return null;
        const {
            vendor,
            architecture,
            device,
            description,
            isFallbackAdapter,
        } = info;
        return {
            vendor,
            architecture,
            device,
            description,
            isFallbackAdapter,
        };
    }
    function glInfo(gl) {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        return {
            version: gl.getParameter(gl.VERSION),
            renderer:
                ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        };
    }
    const { WebGLRenderer, REVISION } =
        await import('/three.module.js');
    const data = {
        revision: REVISION,
        secure: isSecureContext,
        gpu: !!navigator.gpu,
    };
    try {
        const control = new WebGLRenderer({ antialias: true });
        data.control = glInfo(control.getContext());
        control.dispose();
    } catch (error) {
        data.controlError = error.message;
    }
    try {
        const { WebGPURenderer, Scene, PerspectiveCamera } =
            await import('/three.webgpu.js');
        const renderer = new WebGPURenderer({ antialias: true });
        await renderer.init();
        const backend = renderer.backend;
        data.backend = backend.isWebGPUBackend
            ? 'WebGPU'
            : backend.isWebGLBackend
              ? 'WebGL'
              : 'unknown';
        if (backend.isWebGLBackend) data.fallback = glInfo(backend.gl);
        if (backend.isWebGPUBackend)
            data.device = describe(backend.device.adapterInfo);
        renderer.render(new Scene(), new PerspectiveCamera());
        renderer.dispose();
    } catch (error) {
        data.candidateError = error.message;
    }
    try {
        const adapter = await navigator.gpu?.requestAdapter();
        data.adapterAvailable = !!adapter;
        data.adapter = describe(adapter?.info);
    } catch (error) {
        data.adapterError = error.message;
    }
    return data;
}
