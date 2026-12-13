import { defineConfig, loadEnv, mergeConfig } from 'vite';
import { nimiAppVitePlugin } from '@nimiplatform/app-tools/vite';
import { baseViteConfig } from './vite.config.js';

const localWeb = process.env.NIMI_WEB_LOCAL_DEV === '1';

export default defineConfig(({ mode }) =>
  mergeConfig(baseViteConfig, {
    envDir: localWeb ? false : undefined,
    plugins: [
      nimiAppVitePlugin({
        root: import.meta.dirname,
        env: localWeb ? process.env : { ...loadEnv(mode, import.meta.dirname, ''), ...process.env },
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
