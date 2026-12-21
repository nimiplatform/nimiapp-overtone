import type { NimiAppScope, NimiAppSessionSnapshot, NimiShellEvents } from '@nimiplatform/app-shell';
import type { RemoteRuntimeAppConnection } from '@nimiplatform/sdk/runtime/remote';
import type { OvertoneHost } from './app-session.js';

export const REVOCATION_REASON_CODES = new Set([
  'RUNTIME_CLIENT_SOURCE_PAUSED',
  'RUNTIME_CLIENT_NOT_ADMITTED',
  'SOURCE_NOT_ALLOWED',
  'RUNTIME_CLIENT_CONTEXT_INVALID',
  'PRIMARY_RUNTIME_BINDING_CHANGED',
  'RUNTIME_CLIENT_SOURCE_CHANGED',
]);

export type ShellLifecycleState = {
  readonly revoked: boolean;
  readonly allowRetain: boolean;
};

export function isRevocationSnapshot(snapshot: NimiAppSessionSnapshot): boolean {
  return snapshot.pendingRevocation
    || REVOCATION_REASON_CODES.has(snapshot.issue?.reasonCode ?? '');
}

export function isExplicitSignOut(snapshot: NimiAppSessionSnapshot): boolean {
  return snapshot.identity.status === 'signed-out'
    && snapshot.runtime.status === 'disconnected'
    && snapshot.runtime.reason === 'signed-out';
}

export function isManualDisconnect(snapshot: NimiAppSessionSnapshot): boolean {
  return snapshot.runtime.status === 'disconnected'
    && snapshot.runtime.reason === 'manual-disconnect';
}

export function reduceShellSnapshot(
  current: ShellLifecycleState,
  snapshot: NimiAppSessionSnapshot,
): ShellLifecycleState {
  if (isRevocationSnapshot(snapshot)) {
    return { revoked: true, allowRetain: false };
  }
  if (isExplicitSignOut(snapshot)) {
    return { revoked: false, allowRetain: false };
  }
  if (isManualDisconnect(snapshot)) {
    return { revoked: current.revoked, allowRetain: false };
  }
  if (snapshot.runtime.status === 'connected' && snapshot.identity.status === 'signed-in') {
    return { revoked: false, allowRetain: true };
  }
  return current;
}

export function reduceShellScopeChange(
  current: ShellLifecycleState,
  detail: NimiShellEvents['nimi:scope-change']['detail'] | undefined,
  snapshot?: NimiAppSessionSnapshot,
  host: OvertoneHost['kind'] = 'web',
): ShellLifecycleState {
  if (!detail) return current;
  switch (detail.reason) {
    case 'revoked':
      return { revoked: true, allowRetain: false };
    case 'signed-out':
      return { revoked: false, allowRetain: false };
    case 'manual-disconnect':
      return { revoked: current.revoked, allowRetain: false };
    case 'session-changed':
      if (snapshot && isRevocationSnapshot(snapshot)) {
        return { revoked: true, allowRetain: false };
      }
      if (snapshot && isExplicitSignOut(snapshot)) {
        return { revoked: false, allowRetain: false };
      }
      if (snapshot && isManualDisconnect(snapshot)) {
        return { revoked: current.revoked, allowRetain: false };
      }
      // Mobile has no webView, so backgrounding / transient peer loss emits
      // `session-changed` with `retained: false`; workspaceView still clears on
      // unavailable, manual-disconnect, signed-out, revocation, or PC/source change.
      return { revoked: current.revoked, allowRetain: host === 'mobile' ? !current.revoked : false };
    case 'transient-disconnect':
      return { revoked: current.revoked, allowRetain: !current.revoked && Boolean(detail.retained) };
    case 'connected':
      if (snapshot && isRevocationSnapshot(snapshot)) {
        return { revoked: true, allowRetain: false };
      }
      return { revoked: false, allowRetain: true };
    default:
      return current;
  }
}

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
  const { identity, runtime, webView } = snapshot;
  if (identity.status !== 'signed-in' || snapshot.pendingRevocation) return;
  const accountId = identity.user?.accountId;
  const identityKey = accountId ? JSON.stringify([identity.viewKey, accountId]) : identity.viewKey;
  if (runtime.status !== 'connected') {
    if (
      previous?.identityKey !== identityKey
      || runtime.status === 'unavailable'
      || (runtime.status === 'disconnected' && (runtime.reason === 'manual-disconnect' || runtime.reason === 'signed-out'))
    ) {
      return;
    }
    if (host === 'mobile' || (host === 'web' && webView?.viewKey === previous.webViewKey)) return previous;
    return;
  }
  const { scope } = runtime;
  if (host === 'web') {
    if (!webView) return;
    return {
      scope,
      viewKey: JSON.stringify([identityKey, webView.viewKey]),
      identityKey,
      webViewKey: webView.viewKey,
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
    viewKey: JSON.stringify([identityKey, scope.viewKey]),
    identityKey,
  };
}
