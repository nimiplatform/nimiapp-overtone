import { openNimiLocalAppAssetMediaUrl, createNimiLocalAppStandardShellSurface } from '@nimiplatform/kit/shell/renderer/bridge';
import { mountOvertone } from './shell/mount-overtone.js';

const host = createNimiLocalAppStandardShellSurface();
const dispose = mountOvertone({ kind: 'shell' }, {
  kind: 'desktop',
  async openMedia(scope, path) { scope.signal.throwIfAborted(); return openNimiLocalAppAssetMediaUrl(path); },
  async deliver(scope, path) { scope.signal.throwIfAborted(); await host.storage.assets.reveal(path); },
});
if (import.meta.hot) import.meta.hot.dispose(dispose);
