import type { NimiAppScope, NimiAppSessionSnapshot } from '@nimiplatform/app-shell';
import type { RemoteRuntimeAppConnection } from '@nimiplatform/sdk/runtime/remote';
import type { OvertoneHost } from './app-session.js';

type WorkspaceView = { scope: NimiAppScope; viewKey: string; identityKey: string };

export function workspaceView(
  host: OvertoneHost['kind'],
  snapshot: NimiAppSessionSnapshot,
  previous?: WorkspaceView,
): WorkspaceView | undefined {
  const { identity, runtime, webView } = snapshot;
  if (identity.status !== 'signed-in' || snapshot.pendingRevocation) return;
  const identityKey = identity.viewKey;
  if (runtime.status !== 'connected') {
    if (previous?.identityKey !== identityKey || runtime.status === 'unavailable') return;
    if (host === 'mobile' || (host === 'web' && webView?.viewKey === previous.viewKey)) return previous;
    return;
  }
  const { scope } = runtime;
  if (host === 'web') {
    if (!webView) return;
    return { scope, viewKey: webView.viewKey, identityKey };
  }
  if (host === 'mobile') {
    // Android has no retained Web view. Only the same verified PC and source
    // may reuse the editor after foregrounding, always with the new scope.
    const client: Partial<Pick<RemoteRuntimeAppConnection, 'primary' | 'sourceRevision'>> & typeof scope.client = scope.client;
    if (client.primary?.bindingId && client.sourceRevision !== undefined) {
      return { scope, viewKey: JSON.stringify([identityKey, client.primary.bindingId, client.sourceRevision]), identityKey };
    }
  }
  return { scope, viewKey: scope.viewKey, identityKey };
}
