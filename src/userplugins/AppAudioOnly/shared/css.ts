// src/userplugins/AppAudioOnly/shared/css.ts
export type RemoveFn = () => void;

/**
 * Lädt ein Stylesheet non-blocking:
 * 1) <link rel="preload" as="style">, onload -> rel="stylesheet"
 * 2) Fallback: <link rel="stylesheet" media="print" onload -> media="all">
 * Gibt eine Remove-Funktion zurück.
 */
export function injectStylesheetNonBlocking(href: string): RemoveFn {
  const head = document.head || document.getElementsByTagName('head')[0];

  // Preload-Link
  const preload = document.createElement('link');
  preload.rel = 'preload';
  preload.as = 'style';
  preload.href = href;
  preload.onload = () => {
    preload.rel = 'stylesheet';
  };

  // Fallback-Link
  const sheet = document.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.href = href;
  sheet.media = 'print';
  sheet.onload = () => {
    sheet.media = 'all';
  };

  head.appendChild(preload);
  head.appendChild(sheet);

  return () => {
    try {
      preload.remove();
    } catch {
      /* noop */
    }
    try {
      sheet.remove();
    } catch {
      /* noop */
    }
  };
}
