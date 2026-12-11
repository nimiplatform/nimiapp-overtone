import React from 'react';
import { createRoot } from 'react-dom/client';
import { NimiThemeProvider, TooltipProvider } from '@nimiplatform/kit/ui';
import type { OvertoneHost } from './auth/app-session.js';
import { resolveInitialOvertoneScheme } from '../overtone/theme-scheme.js';
import { applyOvertoneDocumentLocale, resolveInitialOvertoneLocale } from '../overtone/i18n.js';
import { App } from './App.js';
import '../styles.css';

// @nimi-authority: rule.overtone.auth.r002
export function mountOvertone(host: OvertoneHost) {
  applyOvertoneDocumentLocale(resolveInitialOvertoneLocale());
  const root = createRoot(document.getElementById('root')!);
  root.render(
    <React.StrictMode>
      <NimiThemeProvider defaultScheme={resolveInitialOvertoneScheme()}>
        <TooltipProvider>
          <App host={host} />
        </TooltipProvider>
      </NimiThemeProvider>
    </React.StrictMode>,
  );
  return () => root.unmount();
}
