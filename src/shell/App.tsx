import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  getNimiShell,
  waitForNimiShell,
  type NimiAppScope,
  type NimiAppSession,
  type NimiAppSessionSnapshot,
  type NimiShellElement,
} from '@nimiplatform/app-shell';
import { Button, InlineAlert, NimiText } from '@nimiplatform/kit/ui';
import { OvertoneSessionProvider, type OvertoneHost } from './auth/app-session.js';
import type { OvertoneSessionSource } from './mount-overtone.js';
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

function useShellConnection(source: OvertoneSessionSource): {
  readonly shell: NimiShellElement | null;
  readonly session: NimiAppSession | null;
  readonly snapshot: NimiAppSessionSnapshot;
  readonly scopeFromShell: NimiAppScope | null;
  readonly revoked: boolean;
  readonly slotVersion: number;
} {
  const [shell, setShell] = useState<NimiShellElement | null>(() => {
    if (source.kind !== 'shell') return null;
    const existing = getNimiShell();
    return existing?.ready ? existing : null;
  });
  const [snapshot, setSnapshot] = useState<NimiAppSessionSnapshot>(() => {
    if (source.kind === 'session') return source.session.getSnapshot();
    const existing = getNimiShell();
    return existing?.ready ? existing.snapshot : EMPTY_SNAPSHOT;
  });
  const [scopeFromShell, setScopeFromShell] = useState<NimiAppScope | null>(() => {
    if (source.kind === 'session') {
      const current = source.session.getSnapshot();
      return current.runtime.status === 'connected' ? current.runtime.scope : current.webView?.scope ?? null;
    }
    const existing = getNimiShell();
    return existing?.ready ? existing.scope : null;
  });
  const [revoked, setRevoked] = useState(false);
  const [slotVersion, setSlotVersion] = useState(0);

  useEffect(() => {
    if (source.kind === 'session') {
      const update = () => {
        const next = source.session.getSnapshot();
        setSnapshot(next);
        setScopeFromShell(next.runtime.status === 'connected' ? next.runtime.scope : next.webView?.scope ?? null);
        setRevoked(isRevocationSnapshot(next));
      };
      update();
      return source.session.subscribe(update);
    }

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
  }, [source]);

  return {
    shell,
    session: source.kind === 'session' ? source.session : shell?.session ?? null,
    snapshot,
    scopeFromShell,
    revoked,
    slotVersion,
  };
}

// @nimi-authority: rule.overtone.auth.r001
export function App({ source, host }: { source: OvertoneSessionSource; host: OvertoneHost }) {
  const { t } = useTranslation();
  const { shell, session, snapshot, scopeFromShell, revoked, slotVersion } = useShellConnection(source);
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
      {!connected && source.kind === 'shell' && scope ? (
        <section className="ot-session-disconnected">
          <p>{t('Overtone.session.offlineDraft')}</p>
          <nimi-status-pill variant="compact" align="end" />
        </section>
      ) : null}
      {!connected && source.kind === 'session' ? (
        <section className="ot-session-disconnected">
          <MobileSessionControls session={source.session} snapshot={snapshot} hasRetainedScope={Boolean(scope)} />
        </section>
      ) : null}
      {scope && storage && viewKey ? (
        <OvertoneProvider key={viewKey} storage={storage}>
          <OvertoneSessionProvider scope={scope} host={host} shell={shell} session={session} slotVersion={slotVersion}>
            <div className="ot-session-content" inert={!connected}>
              <AuthenticatedShell />
            </div>
          </OvertoneSessionProvider>
        </OvertoneProvider>
      ) : null}
    </div>
  );
}

function MobileSessionControls({
  session,
  snapshot,
  hasRetainedScope,
}: {
  session: NimiAppSession;
  snapshot: NimiAppSessionSnapshot;
  hasRetainedScope: boolean;
}) {
  const { t } = useTranslation();
  const signedIn = snapshot.identity.status === 'signed-in';
  const checking = snapshot.identity.status === 'checking';
  const connecting = snapshot.runtime.status === 'connecting' || snapshot.runtime.status === 'recovering';
  const appAccount = session.account.kind === 'app-session' ? session.account : null;

  return (
    <div className="overtone-section">
      <NimiText role="section-title">{t('Overtone.playground.wordmark')}</NimiText>
      {hasRetainedScope ? <p>{t('Overtone.session.offlineDraft')}</p> : null}
      <NimiText role="body">
        {checking
          ? t('Overtone.session.checking')
          : !signedIn
            ? t('Overtone.session.signedOut')
            : connecting
              ? t('Overtone.session.connecting')
              : t('Overtone.session.disconnected')}
      </NimiText>
      {snapshot.issue ? (
        <InlineAlert tone="warning">{snapshot.issue.actionHint || snapshot.issue.message}</InlineAlert>
      ) : null}
      <div className="overtone-row">
        {!signedIn && appAccount ? (
          <Button
            type="button"
            tone="primary"
            size="sm"
            disabled={checking || snapshot.busy !== 'none'}
            onClick={() => void appAccount.signIn()}
          >
            {t('Overtone.session.signIn')}
          </Button>
        ) : null}
        {signedIn ? (
          <Button
            type="button"
            tone="primary"
            size="sm"
            disabled={connecting}
            onClick={() => void session.connectRuntime()}
          >
            {t('Overtone.session.connect')}
          </Button>
        ) : null}
        {signedIn && appAccount ? (
          <Button
            type="button"
            tone="secondary"
            size="sm"
            disabled={snapshot.busy !== 'none'}
            onClick={() => void appAccount.signOut()}
          >
            {t('Overtone.session.signOut')}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
