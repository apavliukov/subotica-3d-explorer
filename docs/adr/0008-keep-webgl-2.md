# Keep Three.js WebGL 2 for the browser walk

Accepted on 2026-12-27 for [stage 5](../performance/PLAN.md).

Keep the existing [WebGL 2 renderer](../../site/src/render/walk-view.js)
as the only production path. Preserve direct access by URL with ordinary
browser settings. Defer the WebGPU port and further engine trials.

## Evidence and cost

On the [reference laptop](0007-integrated-laptop-gpu-as-the-floor.md),
[desktop Chrome 159](../performance/audits/2026-12-27-browser/desktop.json)
returned no adapter and [automated Firefox 156](../performance/audits/2026-12-27-browser/firefox.txt)
exposed no navigator.gpu. Three.js r187 fell back to WebGL 2 in both
empty-scene probes. [Forcing Vulkan under Xvfb](../performance/audits/2026-12-27-browser/vulkan.json)
also broke the control. Do not require browser flags.

These checks establish fallback initialization only. We have no native
comparison of image quality, shader warm-up, input latency, frame tails,
transfer, cold start or memory. The [desktop pacing deficit](../performance/audits/2026-12-27-stage-2/README.md)
remains open. We cannot rank backend speed from these results.

Keeping WebGL 2 adds no download or startup work. A prototype would need
equivalents for the [water](../../site/src/environment/water.js) and
[sky](../../site/src/render/sky-shading.js) shader hooks. Shipping it would
also require validating the [effects stack](../../site/src/render/postprocessing.js),
profiling and maintaining two paths across browsers. No measured benefit
yet justifies that ongoing cost.

## When to reconsider

1. Review the [portable r187 exports](../performance/audits/2026-12-27-browser/README.md#portable-check-v1)
   from the stronger laptop and Samsung. Require secure context, working
   WebGL 2, a hardware adapter, actual WebGPU backend and no errors on
   each device used for a native pair. Repeat the desktop probe after a
   browser or driver change. A pass elsewhere cannot qualify UHD 620.
2. On qualifying hardware compare the [frozen dusk route](../performance/audits/2026-12-27-browser/README.md)
   with four test walkers and all 18 image poses. Measure the missing
   metrics above and check interactions and idle behavior. Separately
   verify touch, sustained refresh and heat on the phone.
3. Require repeatable gains beyond control variation at equal quality,
   the [acceptance checks](../performance/README.md) on the reference
   laptop and continued access in both browsers before changing defaults.

## Fallback and rollback

Keep any future prototype opt-in. If adapter acquisition or initialization
fails, start the existing WebGL 2 walk on a fresh canvas. Test this path
with WebGPU unavailable. For regressions disable the opt-in path and
restore the last accepted WebGL 2 bundle with its matching scene assets.
Verify loading, walking, pause and resume at the same URL in both browsers.
No runtime switch or asset migration is needed for today's decision.
