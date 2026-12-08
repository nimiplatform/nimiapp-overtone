import React from 'react';
import { createRoot } from 'react-dom/client';
import type { NimiAppSession } from '@nimiplatform/app-shell';
import { NimiThemeProvider, TooltipProvider } from '@nimiplatform/kit/ui';
import type { OvertoneHost } from './auth/app-session.js';
import { resolveInitialOvertoneScheme } from '../overtone/theme-scheme.js';
import { applyOvertoneDocumentLocale, resolveInitialOvertoneLocale } from '../overtone/i18n.js';
import { App } from './App.js';
import '../styles.css';

export type OvertoneSessionSource =
  | { readonly kind: 'shell' }
  | { readonly kind: 'session'; readonly session: NimiAppSession };

// @nimi-authority: rule.overtone.auth.r002
export function mountOvertone(source: OvertoneSessionSource, host: OvertoneHost) {
  applyOvertoneDocumentLocale(resolveInitialOvertoneLocale());
  const root = createRoot(document.getElementById('root')!);
  root.render(
    <React.StrictMode>
      <NimiThemeProvider defaultScheme={resolveInitialOvertoneScheme()}>
        <TooltipProvider>
          <App source={source} host={host} />
        </TooltipProvider>
      </NimiThemeProvider>
    </React.StrictMode>,
  );
  if (source.kind === 'session') {
    void source.session.start();
  }
  return () => {
    if (source.kind === 'session') {
      source.session.dispose();
    }
    root.unmount();
  };
}
