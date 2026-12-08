import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { build } from 'vite';
import { hostedWebViteConfig } from '@nimiplatform/app-tools/web/release';

const root = fileURLToPath(new URL('../', import.meta.url));
const workspaceYamlPath = path.join(root, 'pnpm-workspace.yaml');
const hasLocalNimiOverrides = existsSync(workspaceYamlPath)
  && /@nimiplatform\/[^\n]*file:/u.test(readFileSync(workspaceYamlPath, 'utf8'));

const EXPECTED_WEB_BUNDLE_MANIFEST = {
  format: 'nimi.web-bundle/v1',
  app_id: 'nimi.overtone',
  slug: 'overtone',
  version: '0.1.9',
  client_id: 'nimi.overtone.web',
  origin: 'https://overtone.nimi.xyz',
  redirect_uri: 'https://overtone.nimi.xyz/',
  official_web_url: 'https://nimi.ai',
  realm_environment_id: 'production',
  entry: 'index.html',
  carriers: ['managed-web', 'web', 'mobile'],
  surface_tone: 'auto',
  access_mode: 'auth-required',
  app_access: ['runtime.consume'],
  ai_slots: [
    {
      slot_id: 'text',
      capability_contract: 'text.generate',
      label: 'Text generation',
      description: 'Turns sparks into musical directions, song arrangements, and lyrics.',
      required: true,
    },
    {
      slot_id: 'music',
      capability_contract: 'music.generate',
      label: 'Music generation',
      description: 'Renders sketches, full songs, and score-conditioned tracks.',
      required: true,
    },
    {
      slot_id: 'transcribe',
      capability_contract: 'music.transcribe',
      label: 'Recording transcription',
      description: 'Estimates editable ABC scores from saved recordings.',
      required: false,
    },
    {
      slot_id: 'voice-convert',
      capability_contract: 'audio.voice.convert',
      label: 'Voice conversion',
      description: 'Converts a vocal track using a reference recording.',
      required: false,
    },
    {
      slot_id: 'separate',
      capability_contract: 'audio.separate',
      label: 'Stem separation',
      description: 'Separates recordings into vocals, background, and supported instrument stems.',
      required: false,
    },
  ],
  capability_contract_refs: [
    'text.generate',
    'music.generate',
    'music.transcribe',
    'audio.voice.convert',
    'audio.separate',
  ],
  shell_bootstrap: {
    appId: 'nimi.overtone',
    slug: 'overtone',
    displayName: 'Nimi Overtone',
    clientId: 'nimi.overtone.web',
    officialWebBaseUrl: 'https://nimi.ai',
    realmEnvironmentId: 'production',
    accessMode: 'auth-required',
    surfaceTone: 'auto',
    aiSlots: [
      {
        slotId: 'text',
        capabilityContract: 'text.generate',
        label: 'Text generation',
        description: 'Turns sparks into musical directions, song arrangements, and lyrics.',
        required: true,
      },
      {
        slotId: 'music',
        capabilityContract: 'music.generate',
        label: 'Music generation',
        description: 'Renders sketches, full songs, and score-conditioned tracks.',
        required: true,
      },
      {
        slotId: 'transcribe',
        capabilityContract: 'music.transcribe',
        label: 'Recording transcription',
        description: 'Estimates editable ABC scores from saved recordings.',
        required: false,
      },
      {
        slotId: 'voice-convert',
        capabilityContract: 'audio.voice.convert',
        label: 'Voice conversion',
        description: 'Converts a vocal track using a reference recording.',
        required: false,
      },
      {
        slotId: 'separate',
        capabilityContract: 'audio.separate',
        label: 'Stem separation',
        description: 'Separates recordings into vocals, background, and supported instrument stems.',
        required: false,
      },
    ],
    remoteAccess: {
      mode: 'direct',
    },
  },
};

async function withEnv(overrides, fn) {
  const previous = new Map();
  for (const [key, value] of Object.entries(overrides)) {
    previous.set(key, process.env[key]);
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    return await fn();
  } finally {
    for (const [key, value] of previous.entries()) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test('web local-dev build starts from its remote session entry without leaking shell runtime', async () => {
  const result = await withEnv({ NIMI_DEV_REALM: 'local' }, () =>
    build({
      root,
      configFile: path.join(root, 'vite.web.config.ts'),
      mode: 'web',
      logLevel: 'silent',
      build: { write: false, minify: false },
    }),
  );
  const bundles = Array.isArray(result) ? result : [result];
  const chunks = bundles.flatMap(bundle => bundle.output).filter(item => item.type === 'chunk');
  const modules = chunks.flatMap(chunk => Object.keys(chunk.modules)).map(id => id.replaceAll('\\', '/'));
  assert.ok(modules.some(id => id.endsWith('/src/main.web.tsx')), 'web session entry was not bundled');
  assert.ok(!modules.some(id => id.endsWith('/src/main.tsx')), 'Desktop session entry leaked into the remote bundle');
  for (const chunk of chunks) {
    assert.doesNotMatch(chunk.code, /@nimiplatform\/app-shell\/runtime(?:-loaded)?\b/u, `${chunk.fileName} leaked app-shell/runtime`);
    assert.doesNotMatch(chunk.code, /\bNimiShellCustomElement\b/u, `${chunk.fileName} leaked NimiShellCustomElement`);
    assert.doesNotMatch(chunk.code, /\bcustomElements\.define\s*\(\s*['"`]nimi-shell['"`]/u, `${chunk.fileName} leaked customElements.define('nimi-shell')`);
  }
});

test('web hosted release build enforces published dependencies and projects overtone bundle identity', async () => {
  if (hasLocalNimiOverrides) {
    await assert.rejects(
      withEnv(
        { NIMI_DEV_REALM: undefined, NIMI_WEB_VERSION: '0.1.9', NIMI_WEB_ARCHIVE: undefined },
        () =>
          build({
            root,
            configFile: path.join(root, 'vite.web.config.ts'),
            mode: 'web-release',
            logLevel: 'silent',
            build: { write: false, minify: false },
          }),
      ),
      /Production release preflight requires published Nimi dependencies/,
    );
    const manifestYaml = readFileSync(path.join(root, 'nimi.app.yaml'), 'utf8');
    const releaseConfig = hostedWebViteConfig(manifestYaml, { NIMI_WEB_VERSION: '0.1.9' }, 'same-origin-cookie', { production: false });
    assert.equal(releaseConfig.build.assetsDir, '_releases/0.1.9/assets');
    let emitted = null;
    releaseConfig.plugins[0].generateBundle.call({
      emitFile(file) { emitted = file; },
    });
    assert.equal(emitted?.fileName, 'nimi-web-bundle.json');
    assert.deepEqual(JSON.parse(emitted.source), EXPECTED_WEB_BUNDLE_MANIFEST);
    return;
  }

  const result = await withEnv(
    { NIMI_DEV_REALM: undefined, NIMI_WEB_VERSION: '0.1.9', NIMI_WEB_ARCHIVE: undefined },
    () =>
      build({
        root,
        configFile: path.join(root, 'vite.web.config.ts'),
        mode: 'web-release',
        logLevel: 'silent',
        build: { write: false, minify: false },
      }),
  );
  const bundles = Array.isArray(result) ? result : [result];
  const output = bundles.flatMap(bundle => bundle.output);
  const modules = output
    .filter(item => item.type === 'chunk')
    .flatMap(chunk => Object.keys(chunk.modules))
    .map(id => id.replaceAll('\\', '/'));
  assert.ok(modules.some(id => id.endsWith('/src/main.web.tsx')), 'web-release session entry was not bundled');
  assert.ok(!modules.some(id => id.endsWith('/src/main.tsx')), 'Desktop session entry leaked into the hosted Web bundle');

  const manifestAsset = output.find(item => item.type === 'asset' && item.fileName === 'nimi-web-bundle.json');
  assert.ok(manifestAsset && typeof manifestAsset.source === 'string', 'nimi-web-bundle.json missing');
  assert.deepEqual(JSON.parse(manifestAsset.source), EXPECTED_WEB_BUNDLE_MANIFEST);
  assert.ok(
    output.some(item => item.fileName.startsWith('_releases/0.1.9/assets/') && item.fileName.endsWith('.js')),
    'versioned JS asset missing under _releases/0.1.9/assets/',
  );
});

test('mobile build starts from its remote session entry and injects shell bootstrap for all declared ai_slots', async () => {
  const result = await build({
    root,
    configFile: path.join(root, 'vite.mobile.config.ts'),
    mode: 'mobile',
    logLevel: 'silent',
    build: { write: false, minify: false },
  });
  const bundles = Array.isArray(result) ? result : [result];
  const output = bundles.flatMap(bundle => bundle.output);
  const modules = output
    .filter(item => item.type === 'chunk')
    .flatMap(chunk => Object.keys(chunk.modules))
    .map(id => id.replaceAll('\\', '/'));
  assert.ok(modules.some(id => id.endsWith('/src/main.mobile.tsx')), 'mobile session entry was not bundled');
  assert.ok(!modules.some(id => id.endsWith('/src/main.tsx')), 'Desktop session entry leaked into the remote bundle');
  const htmlAsset = output.find(item => item.type === 'asset' && item.fileName === 'index.html');
  assert.ok(htmlAsset && typeof htmlAsset.source === 'string', 'mobile index.html missing');
  const bootstrapMatch = /<script type="application\/json" id="nimi-shell-bootstrap">([\s\S]*?)<\/script>/u.exec(htmlAsset.source);
  assert.ok(bootstrapMatch, 'mobile index.html missing #nimi-shell-bootstrap');
  const bootstrap = JSON.parse(bootstrapMatch[1]);
  assert.equal(bootstrap.appId, 'nimi.overtone');
  assert.equal(bootstrap.accessMode, 'auth-required');
  assert.equal(bootstrap.clientId, undefined, 'mobile bootstrap must not auto-start a web session');
  assert.deepEqual(bootstrap.aiSlots.map(slot => slot.slotId), ['text', 'music', 'transcribe', 'voice-convert', 'separate']);
});
