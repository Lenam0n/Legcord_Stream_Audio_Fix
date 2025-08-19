// src/userplugins/AppAudioOnly/index.tsx
import React from 'react';
import { installGetDisplayMediaPatch } from './patchGetDisplayMedia';
import { AppAudioButton } from './components/AppAudioButton';
import { AppAudioPicker } from './components/AppAudioPicker';
import { appAudioStore } from './store/useAppAudioStore';
import { logger } from './shared/logger';
import { injectStylesheetNonBlocking } from './shared/css';

async function mountUi(): Promise<() => void> {
  const container = document.createElement('div');
  container.id = 'aao-toolbar'; 
  document.body.appendChild(container);

  const { createRoot } = await import('react-dom/client');
  const root = createRoot(container);

  const Button = React.createElement(AppAudioButton);
  const Picker = React.createElement(AppAudioPicker);

  root.render(React.createElement(React.StrictMode, {}, Button, Picker));
  return () => {
    root.unmount();
    container.remove();
  };
}

// Plugin-Lebenszyklus
let uninstallPatch: (() => void) | null = null;
let unmountUi: (() => void) | null = null;
let removeCss: (() => void) | null = null;

export function start(): void {
  if (uninstallPatch) return;

  const rootHref = new URL('./styles/aao-root.css', import.meta.url).toString();
  const compHref = new URL('./styles/app-audio-only.css', import.meta.url).toString();

  removeCss = () => {
    rootRemove?.();
    compRemove?.();
  };
  const rootRemove = injectStylesheetNonBlocking(rootHref);
  const compRemove = injectStylesheetNonBlocking(compHref);

  uninstallPatch = installGetDisplayMediaPatch();
  void mountUi().then((u) => {
    unmountUi = u;
  });

  logger.info('AppAudioOnly plugin started');
}

export function stop(): void {
  uninstallPatch?.();
  uninstallPatch = null;
  unmountUi?.();
  unmountUi = null;
  removeCss?.();
  removeCss = null;

  // state zurücksetzen
  appAudioStore.enable(false);
  appAudioStore.setSelection(null);
  logger.info('AppAudioOnly plugin stopped');
}

// Autostart
try {
  start();
} catch (e) {
  console.error('[AppAudioOnly] failed to start', e);
}
