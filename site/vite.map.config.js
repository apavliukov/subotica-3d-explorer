import { defineConfig } from 'vite';

// Build the map after the walk, so that the two share no chunks and the walk
// stays in one bundle.
export default defineConfig({
    base: './',
    build: {
        emptyOutDir: false,
        copyPublicDir: false,
        rollupOptions: { input: ['map.html'] },
    },
});
