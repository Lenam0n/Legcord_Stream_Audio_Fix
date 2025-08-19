// src/userplugins/AppAudioOnly/shared/logger.ts
import type { Logger } from "./types";

const safeConsole = <T extends unknown[]>(fn: (...a: T) => void, ...a: T) => {
  try {
    fn(...a);
  } catch {
    /* noop */
  }
};

export const logger: Logger = {
  debug: (m, meta) =>
    safeConsole(console.debug, "[AppAudioOnly]", m, meta ?? {}),
  info: (m, meta) => safeConsole(console.info, "[AppAudioOnly]", m, meta ?? {}),
  warn: (m, meta) => safeConsole(console.warn, "[AppAudioOnly]", m, meta ?? {}),
  error: (m, meta) =>
    safeConsole(console.error, "[AppAudioOnly]", m, meta ?? {}),
};
