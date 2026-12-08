import { readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, mergeConfig } from 'vite';
import { parse as parseYaml } from 'yaml';
import { baseViteConfig } from './vite.config.js';
import { mobileAccess } from './capacitor.config';

function buildMobileShellBootstrap() {
  const manifest = parseYaml(readFileSync(path.join(import.meta.dirname, 'nimi.app.yaml'), 'utf8')) as {
    app_id: string;
    locales?: { en?: { display_name?: string } };
    surface_tone?: string;
    access_mode?: string;
    ai_slots?: Array<{
      slot_id: string;
      capability_contract: string;
      label?: string;
      description?: string;
      required?: boolean;
      local_only?: boolean;
      allowed_routes?: string[];
    }>;
  };
  return {
    appId: manifest.app_id,
    displayName: manifest.locales?.en?.display_name ?? 'Nimi Overtone',
    officialWebBaseUrl: mobileAccess.officialWebBaseUrl,
    accessMode: manifest.access_mode ?? 'auth-required',
    surfaceTone: manifest.surface_tone ?? 'auto',
    aiSlots: (manifest.ai_slots ?? []).map((slot) => ({
      slotId: slot.slot_id,
      capabilityContract: slot.capability_contract,
      ...(slot.label !== undefined ? { label: slot.label } : {}),
      ...(slot.description !== undefined ? { description: slot.description } : {}),
      ...(slot.required !== undefined ? { required: slot.required } : {}),
      ...(slot.local_only !== undefined ? { localOnly: slot.local_only } : {}),
      ...(slot.allowed_routes !== undefined ? { allowedRoutes: [...slot.allowed_routes] } : {}),
    })),
    remoteAccess: { mode: 'direct' as const },
  };
}

function serializeSafeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</gu, '\\u003c')
    .replace(/>/gu, '\\u003e')
    .replace(/&/gu, '\\u0026')
    .replace(/\u2028/gu, '\\u2028')
    .replace(/\u2029/gu, '\\u2029');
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
