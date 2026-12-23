import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
    // Use relative URLs, so the app can be deployed in any sub directory
    base: './',

    plugins: [
        react({ jsxRuntime: 'classic' }),
        // Only bundles src/sw.ts and injects the list of assets to precache.
        // The service worker is registered in src/index.ts and the manifest is in public/
        VitePWA({
            strategies: 'injectManifest',
            srcDir: 'src',
            filename: 'sw.ts',
            injectRegister: false,
            manifest: false,
            injectManifest: {
                rollupFormat: 'iife',
                globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
            },
        }),
    ],

    dev: {
        sourcemap: {
            css: true,
        },
    },

    server: {
        // Never fall back to another port, the account in localStorage is bound to the origin
        port: 8081,
        strictPort: true,
        watch: {
            ignored: ['**/upstream/**'],
        },
        fs: {
            deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/upstream/**'],
        },
    },
});
