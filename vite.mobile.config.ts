import { readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, mergeConfig } from 'vite';
import { parseAppManifestV2, projectShellBootstrapFromManifest, serializeSafeJsonForScript } from '@nimiplatform/app-tools/vite';
import { baseViteConfig } from './vite.config.js';
import { mobileAccess } from './capacitor.config';

function buildMobileShellBootstrap() {
  const manifest = parseAppManifestV2(readFileSync(path.join(import.meta.dirname, 'nimi.app.yaml'), 'utf8'));
  return projectShellBootstrapFromManifest(manifest, {
    carrier: 'mobile',
    officialWebBaseUrl: mobileAccess.officialWebBaseUrl,
  });
}

export default defineConfig(mergeConfig(baseViteConfig, {
  plugins: [{
    name: 'overtone-mobile-entry',
    transformIndexHtml: {
      order: 'pre',
      handler: (html: string) => {
        const withEntry = html.replace('/src/main.tsx', '/src/main.mobile.tsx');
        const bootstrapTag = `<script type="application/json" id="nimi-shell-bootstrap">${serializeSafeJsonForScript(buildMobileShellBootstrap())}</script>`;
        return withEntry.replace(/<head(?:\s[^>]*)?>/iu, (match) => `${match}\n    ${bootstrapTag}`);
      },
    },
  }],
  define: { __NIMI_APP_MOBILE_CONFIG__: JSON.stringify(mobileAccess) },
  build: { outDir: 'dist-mobile' },
}));
