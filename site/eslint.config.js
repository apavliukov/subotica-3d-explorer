import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

export default defineConfig([
    globalIgnores(['dist/', 'public/']),
    js.configs.recommended,
    {
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: globals.browser,
        },
        rules: {
            'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
            'prefer-const': 'error',
            eqeqeq: ['error', 'smart'],
        },
    },
    {
        files: [
            'test/**',
            'scripts/**',
            'vite.config.js',
            'vite.sound.config.js',
            'eslint.config.js',
        ],
        languageOptions: { globals: globals.node },
    },
    {
        files: ['scripts/**/*.cjs'],
        languageOptions: { sourceType: 'commonjs' },
    },
    {
        files: ['worker.js'],
        languageOptions: { globals: globals.serviceworker },
    },
    prettier,
]);
