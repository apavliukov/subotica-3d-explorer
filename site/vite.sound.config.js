import { defineConfig } from 'vite';

// The sound page, built into dist/ after the walk. A build of its own keeps
// the walk in one bundle: together they would split the code they share.
export default defineConfig({
    base: './',
    build: {
        emptyOutDir: false,
        copyPublicDir: false,
        rollupOptions: { input: 'sound.html' },
    },
});
