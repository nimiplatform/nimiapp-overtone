import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  getNimiShell,
  waitForNimiShell,
  type NimiAppSessionSnapshot,
  type NimiShellElement,
} from '@nimiplatform/app-shell';
import { OvertoneSessionProvider, type OvertoneHost } from './auth/app-session.js';
import { OvertoneProvider } from '../overtone/store.js';
import { bindProjectStorage } from '../overtone/session-storage.js';
import { workspaceView } from './auth/workspace-view.js';
import { AuthenticatedShell } from './authenticated-shell.js';

const REVOCATION_REASON_CODES = new Set([
  'RUNTIME_CLIENT_SOURCE_PAUSED',
  'RUNTIME_CLIENT_NOT_ADMITTED',
  'SOURCE_NOT_ALLOWED',
  'RUNTIME_CLIENT_CONTEXT_INVALID',
  'PRIMARY_RUNTIME_BINDING_CHANGED',
  'RUNTIME_CLIENT_SOURCE_CHANGED',
]);

const EMPTY_SNAPSHOT: NimiAppSessionSnapshot = Object.freeze({
  identity: { status: 'checking' as const },
  runtime: { status: 'disconnected' as const },
  busy: 'none' as const,
  issue: null,
  pendingRevocation: false,
  webView: null,
});

function isRevocationSnapshot(snapshot: NimiAppSessionSnapshot): boolean {
  return snapshot.pendingRevocation
    || REVOCATION_REASON_CODES.has(snapshot.issue?.reasonCode ?? '');
}

function useShellConnection(): {
  readonly shell: NimiShellElement | null;
  readonly snapshot: NimiAppSessionSnapshot;
  readonly revoked: boolean;
  readonly slotVersion: number;
} {
  const [shell, setShell] = useState<NimiShellElement | null>(() => {
    const existing = getNimiShell();
    return existing?.ready ? existing : null;
  });
  const [snapshot, setSnapshot] = useState<NimiAppSessionSnapshot>(() => {
    const existing = getNimiShell();
    return existing?.ready ? existing.snapshot : EMPTY_SNAPSHOT;
  });
  const [revoked, setRevoked] = useState(false);
  const [slotVersion, setSlotVersion] = useState(0);

  useEffect(() => {
    let disposed = false;
    let activeShell: NimiShellElement | null = null;
    const controller = new AbortController();

    const syncFromTarget = (target: NimiShellElement) => {
      const next = target.snapshot;
      setSnapshot(next);
      if (isRevocationSnapshot(next)) setRevoked(true);
      else if (next.runtime.status === 'connected' && next.identity.status === 'signed-in') setRevoked(false);
    };
    const onStateChange = () => {
      if (!disposed && activeShell) syncFromTarget(activeShell);
    };
    const onRevoked = () => {
      if (disposed) return;
      setRevoked(true);
      if (activeShell) setSnapshot(activeShell.snapshot);
    };
    const onSlotChange = () => {
      if (disposed) return;
      setSlotVersion((value) => value + 1);
    };

    const bind = (target: NimiShellElement) => {
      if (disposed) return;
      activeShell = target;
      setShell(target);
      syncFromTarget(target);
      target.addEventListener('nimi:ready', onStateChange);
      target.addEventListener('nimi:state-change', onStateChange);
      target.addEventListener('nimi:revoked', onRevoked);
      target.addEventListener('nimi:slot-change', onSlotChange);
    };

    const existing = getNimiShell();
    if (existing?.ready) {
      bind(existing);
    } else {
      void waitForNimiShell({ signal: controller.signal, timeoutMs: 0 })
        .then(bind)
        .catch(() => undefined);
    }

    return () => {
      disposed = true;
      controller.abort();
      if (activeShell) {
        activeShell.removeEventListener('nimi:ready', onStateChange);
        activeShell.removeEventListener('nimi:state-change', onStateChange);
        activeShell.removeEventListener('nimi:revoked', onRevoked);
        activeShell.removeEventListener('nimi:slot-change', onSlotChange);
      }
    };
  }, []);

  return {
    shell,
    snapshot,
    revoked,
    slotVersion,
  };
}

// @nimi-authority: rule.overtone.auth.r001
export function App({ host }: { host: OvertoneHost }) {
  const { t } = useTranslation();
  const { shell, snapshot, revoked, slotVersion } = useShellConnection();
  const connected = snapshot.runtime.status === 'connected';
  const retained = useRef<ReturnType<typeof workspaceView>>(undefined);
  retained.current = revoked || isRevocationSnapshot(snapshot)
    ? undefined
    : workspaceView(host.kind, snapshot, retained.current);
  const { scope, viewKey } = retained.current ?? {};
  const storage = useMemo(() => (scope ? bindProjectStorage(scope) : undefined), [scope]);

  return (
    <div className="ot-session-shell">
      {host.kind === 'mobile' && !connected && scope ? (
        <section className="ot-session-disconnected">
          <p>{t('Overtone.session.offlineDraft')}</p>
        </section>
      ) : null}
      {scope && storage && viewKey ? (
        <OvertoneProvider key={viewKey} storage={storage}>
          <OvertoneSessionProvider scope={scope} host={host} shell={shell} slotVersion={slotVersion}>
            <div className="ot-session-content" inert={!connected}>
              <AuthenticatedShell />
            </div>
          </OvertoneSessionProvider>
        </OvertoneProvider>
      ) : null}
    </div>
  );
}
