import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  getNimiShell,
  waitForNimiShell,
  type NimiAppSessionSnapshot,
  type NimiShellElement,
  type NimiShellEvents,
} from '@nimiplatform/app-shell';
import { OvertoneSessionProvider, type OvertoneHost } from './auth/app-session.js';
import { OvertoneProvider } from '../overtone/store.js';
import { bindProjectStorage } from '../overtone/session-storage.js';
import {
  isRevocationSnapshot,
  reduceShellScopeChange,
  reduceShellSnapshot,
  workspaceView,
  type ShellLifecycleState,
} from './auth/workspace-view.js';
import { AuthenticatedShell } from './authenticated-shell.js';

const EMPTY_SNAPSHOT: NimiAppSessionSnapshot = Object.freeze({
  identity: { status: 'checking' as const },
  runtime: { status: 'disconnected' as const },
  busy: 'none' as const,
  issue: null,
  pendingRevocation: false,
  webView: null,
});

const INITIAL_LIFECYCLE: ShellLifecycleState = Object.freeze({
  revoked: false,
  allowRetain: true,
});

function useShellConnection(hostKind: OvertoneHost['kind']): {
  readonly shell: NimiShellElement | null;
  readonly snapshot: NimiAppSessionSnapshot;
  readonly lifecycle: ShellLifecycleState;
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
  const [lifecycle, setLifecycle] = useState<ShellLifecycleState>(() => {
    const existing = getNimiShell();
    return existing?.ready ? reduceShellSnapshot(INITIAL_LIFECYCLE, existing.snapshot) : INITIAL_LIFECYCLE;
  });
  const [slotVersion, setSlotVersion] = useState(0);

  useEffect(() => {
    let disposed = false;
    let activeShell: NimiShellElement | null = null;
    const controller = new AbortController();

    const syncFromTarget = (target: NimiShellElement) => {
      const next = target.snapshot;
      setSnapshot(next);
      setLifecycle((current) => reduceShellSnapshot(current, next));
    };
    const onStateChange = () => {
      if (!disposed && activeShell) syncFromTarget(activeShell);
    };
    const onScopeChange = (event: NimiShellEvents['nimi:scope-change']) => {
      if (disposed) return;
      const nextSnapshot = activeShell?.snapshot;
      setLifecycle((current) => reduceShellScopeChange(current, event.detail, nextSnapshot, hostKind));
      if (nextSnapshot) setSnapshot(nextSnapshot);
    };
    const onRevoked = () => {
      if (disposed) return;
      setLifecycle({ revoked: true, allowRetain: false });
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
      target.addEventListener('nimi:scope-change', onScopeChange);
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
        activeShell.removeEventListener('nimi:scope-change', onScopeChange);
        activeShell.removeEventListener('nimi:revoked', onRevoked);
        activeShell.removeEventListener('nimi:slot-change', onSlotChange);
      }
    };
  }, [hostKind]);

  return {
    shell,
    snapshot,
    lifecycle,
    slotVersion,
  };
}

// @nimi-authority: rule.overtone.auth.r001
export function App({ host }: { host: OvertoneHost }) {
  const { t } = useTranslation();
  const { shell, snapshot, lifecycle, slotVersion } = useShellConnection(host.kind);
  const connected = snapshot.runtime.status === 'connected';
  const retained = useRef<ReturnType<typeof workspaceView>>(undefined);
  retained.current = lifecycle.revoked || isRevocationSnapshot(snapshot)
    ? undefined
    : workspaceView(host.kind, snapshot, lifecycle.allowRetain ? retained.current : undefined);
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
