import { createContext, useContext, type ReactNode } from 'react';
import type { NimiAppScope, NimiAppSession, NimiShellElement } from '@nimiplatform/app-shell';

export type AssetMediaHandle = { readonly url: string; readonly revoke: () => Promise<void> };
export type OvertoneHost = {
  readonly kind: 'desktop' | 'web' | 'mobile';
  openMedia(scope: NimiAppScope, path: string): Promise<AssetMediaHandle>;
  deliver(scope: NimiAppScope, path: string, name: string): Promise<void>;
};

export type OvertoneSessionContextValue = {
  readonly scope: NimiAppScope;
  readonly host: OvertoneHost;
  readonly shell: NimiShellElement | null;
  readonly session: NimiAppSession | null;
  readonly slotVersion: number;
};

const Context = createContext<OvertoneSessionContextValue | null>(null);

export function OvertoneSessionProvider({
  scope,
  host,
  shell = null,
  session = null,
  slotVersion = 0,
  children,
}: {
  scope: NimiAppScope;
  host: OvertoneHost;
  shell?: NimiShellElement | null;
  session?: NimiAppSession | null;
  slotVersion?: number;
  children: ReactNode;
}) {
  return (
    <Context.Provider value={{ scope, host, shell, session, slotVersion }}>
      {children}
    </Context.Provider>
  );
}

export function useOvertoneSession() {
  const value = useContext(Context);
  if (!value) throw new Error('OvertoneSessionProvider required');
  return value;
}
