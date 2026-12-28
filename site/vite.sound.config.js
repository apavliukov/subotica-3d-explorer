import { defineConfig } from 'vite';

// Build the maps after the walk so they can share their street plan without
// splitting the main walk bundle.
export default defineConfig({
    base: './',
    build: {
        emptyOutDir: false,
        copyPublicDir: false,
        rollupOptions: { input: ['sound.html', 'places.html', 'finds.html'] },
    },
});
