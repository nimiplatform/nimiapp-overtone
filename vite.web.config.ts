import { defineConfig, loadEnv, mergeConfig } from 'vite';
import { nimiAppVitePlugin } from '@nimiplatform/app-tools/vite';
import { baseViteConfig } from './vite.config.js';

export default defineConfig(({ mode }) =>
  mergeConfig(baseViteConfig, {
    plugins: [
      nimiAppVitePlugin({
        root: import.meta.dirname,
        env: { ...loadEnv(mode, import.meta.dirname, ''), ...process.env },
        release: mode === 'web-release',
      }),
      {
        name: 'overtone-web-entry',
        transformIndexHtml: {
          order: 'pre' as const,
          handler: (html: string) => html.replace('/src/main.tsx', '/src/main.web.tsx'),
        },
      },
    ],
    build: { outDir: 'dist-web' },
  }),
);
