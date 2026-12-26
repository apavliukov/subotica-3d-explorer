def instrument(edit):
    edit("main.js", "const fixed = Boolean(profiler?.touring);", "const fixed = true;")
    edit("main.js", "waterTime.value = elapsed;", "waterTime.value = 6;")
    edit("buildings/city-hall-facade.js", "    return createFacadeRelief(part,", """
    if (typeof window !== 'undefined') window.edges = [...north, ...elevations].map(([a,b]) => [a,b]);
    return createFacadeRelief(part,""")
    edit("main.js", "    intro.addEventListener", """
    window.audit = {startFlight, setView, stop: () => flight.skip(), ready: () => !flight};
    for (const mesh of scene.children) {
        if (!mesh.name.startsWith('City Hall facades')) continue;
        mesh.onBeforeRender = () => {
            window.panels[mesh.name.slice('City Hall facades'.length).trim() || 'all'] =
                mesh.geometry.attributes.position.count / 3;
        };
    }
    intro.addEventListener""")
    edit("main.js", "        renderer.info.reset();", """
        window.panels = {};
        renderer.info.reset();""")
    edit("profile/profiler.js", "const pose = path.at(seconds);", "const pose = window.pose ?? path.at(seconds);")
    edit("render/camera-flight.js", "const seconds = elapsed - from;", "const seconds = window.seconds ?? elapsed - from;")
