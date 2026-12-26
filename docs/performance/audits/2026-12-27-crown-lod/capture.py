def instrument(edit):
    edit("main.js", "const fixed = Boolean(profiler?.touring);", "const fixed = true;")
    edit("main.js", "waterTime.value = elapsed;", "waterTime.value = 6;")
    edit("main.js", "    intro.addEventListener", """
    window.audit = {startFlight, setView, stop: () => flight.skip(), ready: () => !flight, height: () => worldElement.clientHeight};
    intro.addEventListener""")
    edit("main.js", "        renderer.info.reset();", """
        if (window.refreshShadow) {
            for (const o of scene.children) if (o.shadow) o.shadow.needsUpdate = true;
            window.refreshShadow = false;
        }
        window.tips = scene.children.filter(o => o.name === 'Crown tips').map(o => o.count);
        renderer.info.reset();""")
    edit("profile/profiler.js", "const pose = path.at(seconds);", "const pose = window.pose ?? path.at(seconds);")
    edit("render/camera-flight.js", "const seconds = elapsed - from;", "const seconds = window.seconds ?? elapsed - from;")
