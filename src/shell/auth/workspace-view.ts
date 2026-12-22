import type { NimiAppScope, NimiAppSessionSnapshot } from '@nimiplatform/app-shell';
import type { RemoteRuntimeAppConnection } from '@nimiplatform/sdk/runtime/remote';
import type { OvertoneHost } from './app-session.js';

export type WorkspaceView = {
  scope: NimiAppScope;
  viewKey: string;
  identityKey: string;
  webViewKey?: string;
};

export function workspaceView(
  host: OvertoneHost['kind'],
  snapshot: NimiAppSessionSnapshot,
  previous?: WorkspaceView,
): WorkspaceView | undefined {
  const { identity, runtime, view } = snapshot;
  if (identity.status !== 'signed-in' || snapshot.revoked) return;
  const accountId = identity.user?.accountId;
  const identityKey = accountId ? JSON.stringify([identity.viewKey, accountId]) : identity.viewKey;
  if (!view?.scope) {
    if (
      previous?.identityKey !== identityKey
      || runtime.status === 'unavailable'
      || (runtime.status === 'disconnected' && (runtime.reason === 'manual-disconnect' || runtime.reason === 'signed-out'))
    ) {
      return;
    }
    if (host === 'mobile' || (host === 'web' && view && view.viewKey === previous.webViewKey)) return previous;
    return;
  }
  const { scope } = view;
  if (host === 'web') {
    return {
      scope,
      viewKey: JSON.stringify([identityKey, view.viewKey]),
      identityKey,
      webViewKey: view.viewKey,
    };
  }
  if (host === 'mobile') {
    // Android has no retained Web view. Only the same verified PC and source
    // may reuse the editor after foregrounding, always with the new scope.
    const client: Partial<Pick<RemoteRuntimeAppConnection, 'primary' | 'sourceRevision'>> & typeof scope.client = scope.client;
    if (client.primary?.bindingId && client.sourceRevision !== undefined) {
      return {
        scope,
        viewKey: JSON.stringify([identityKey, client.primary.bindingId, client.sourceRevision]),
        identityKey,
      };
    }
  }
  return {
    scope,
    viewKey: JSON.stringify([identityKey, view.viewKey]),
    identityKey,
  };
}
