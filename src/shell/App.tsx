import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  getNimiShell,
  waitForNimiShell,
  type NimiAppScope,
  type NimiAppSessionSnapshot,
  type NimiShellElement,
} from '@nimiplatform/app-shell';
import { OvertoneSessionProvider, type OvertoneHost } from './auth/app-session.js';
import { OvertoneProvider } from '../overtone/store.js';
import { bindProjectStorage } from '../overtone/session-storage.js';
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
  readonly scopeFromShell: NimiAppScope | null;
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
  const [scopeFromShell, setScopeFromShell] = useState<NimiAppScope | null>(() => {
    const existing = getNimiShell();
    return existing?.ready ? existing.scope : null;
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
      setScopeFromShell(next.runtime.status === 'connected' ? (target.scope ?? next.runtime.scope) : next.webView?.scope ?? null);
      if (isRevocationSnapshot(next) || next.identity.status !== 'signed-in') {
        setRevoked(isRevocationSnapshot(next));
      } else if (next.runtime.status === 'connected') {
        setRevoked(false);
      }
    };
    const onStateChange = (event: CustomEvent<{ readonly snapshot: NimiAppSessionSnapshot }>) => {
      if (disposed) return;
      const next = event.detail.snapshot;
      setSnapshot(next);
      setScopeFromShell(next.runtime.status === 'connected' ? next.runtime.scope : next.webView?.scope ?? null);
      if (isRevocationSnapshot(next)) {
        setRevoked(true);
      } else if (next.runtime.status === 'connected' && next.identity.status === 'signed-in') {
        setRevoked(false);
      }
    };
    const onScopeChange = (event: CustomEvent<{ readonly scope: NimiAppScope | null }>) => {
      if (disposed) return;
      setScopeFromShell(event.detail.scope);
    };
    const onReady = () => {
      if (disposed || !activeShell) return;
      syncFromTarget(activeShell);
    };
    const onRevoked = () => {
      if (disposed) return;
      setRevoked(true);
      setScopeFromShell(null);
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
      target.addEventListener('nimi:ready', onReady);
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
        activeShell.removeEventListener('nimi:ready', onReady);
        activeShell.removeEventListener('nimi:state-change', onStateChange);
        activeShell.removeEventListener('nimi:scope-change', onScopeChange);
        activeShell.removeEventListener('nimi:revoked', onRevoked);
        activeShell.removeEventListener('nimi:slot-change', onSlotChange);
      }
    };
  }, []);

  return {
    shell,
    snapshot,
    scopeFromShell,
    revoked,
    slotVersion,
  };
}

// @nimi-authority: rule.overtone.auth.r001
export function App({ host }: { host: OvertoneHost }) {
  const { t } = useTranslation();
  const { shell, snapshot, scopeFromShell, revoked, slotVersion } = useShellConnection();
  const signedIn = snapshot.identity.status === 'signed-in';
  const connected = snapshot.runtime.status === 'connected';
  const revokedOrPaused = revoked || isRevocationSnapshot(snapshot);
  const retained = useRef<{ readonly scope: NimiAppScope; readonly viewKey: string } | undefined>(undefined);

  let stableViewKey: string | null = null;
  if (revokedOrPaused || !signedIn) {
    if (revokedOrPaused || snapshot.identity.status !== 'checking') {
      retained.current = undefined;
    }
  } else if (host.kind === 'web') {
    stableViewKey = snapshot.webView?.viewKey ?? null;
    if (!stableViewKey) {
      retained.current = undefined;
    } else if (snapshot.runtime.status === 'connected') {
      retained.current = { scope: snapshot.runtime.scope, viewKey: stableViewKey };
    } else if (scopeFromShell) {
      retained.current = { scope: scopeFromShell, viewKey: stableViewKey };
    } else if (retained.current?.viewKey !== stableViewKey) {
      retained.current = undefined;
    }
  } else if (host.kind === 'mobile') {
    if (snapshot.runtime.status === 'unavailable') {
      retained.current = undefined;
    } else {
      stableViewKey = snapshot.identity.viewKey;
      if (snapshot.runtime.status === 'connected') {
        retained.current = { scope: snapshot.runtime.scope, viewKey: stableViewKey };
      } else if (scopeFromShell) {
        retained.current = { scope: scopeFromShell, viewKey: stableViewKey };
      } else if (retained.current?.viewKey !== stableViewKey) {
        retained.current = undefined;
      }
    }
  } else if (snapshot.runtime.status === 'connected') {
    stableViewKey = snapshot.runtime.scope.viewKey;
    retained.current = { scope: snapshot.runtime.scope, viewKey: stableViewKey };
  } else if (scopeFromShell) {
    stableViewKey = scopeFromShell.viewKey;
    retained.current = { scope: scopeFromShell, viewKey: stableViewKey };
  } else {
    retained.current = undefined;
  }

  const scope = retained.current?.scope;
  const viewKey = stableViewKey ?? retained.current?.viewKey ?? null;
  const storage = useMemo(() => (scope ? bindProjectStorage(scope) : undefined), [scope]);

  return (
    <div className="ot-session-shell">
      {!connected && scope ? (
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
