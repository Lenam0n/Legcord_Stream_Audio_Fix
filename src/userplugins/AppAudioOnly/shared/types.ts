// src/userplugins/AppAudioOnly/shared/types.ts
export type Platform = "linux" | "win32" | "darwin" | "unknown";

export interface AppWindowSource {
  id: string; // desktopCapturer sourceId, e.g. "window:123:0"
  title: string;
  thumbnailDataUrl?: string;
  pid?: number; // falls ermittelbar (Linux/equimic liefert oft app info)
}

export interface AppSelection {
  sourceId: string;
  pid?: number;
  title: string;
}

export interface AudioBackend {
  readonly kind: "linux-equimic" | "win-wasapi" | "mac-loopback" | "none";
  canIsolate(): boolean;
  listCandidates(): Promise<AppWindowSource[]>;
  startIsolatedCapture(sel: AppSelection): Promise<MediaStreamTrack | null>;
  stop(): Promise<void>;
}

export interface PickerResult {
  selection: AppSelection | null;
}

export interface Logger {
  debug(msg: string, meta?: Record<string, unknown>): void;
  info(msg: string, meta?: Record<string, unknown>): void;
  warn(msg: string, meta?: Record<string, unknown>): void;
  error(msg: string, meta?: Record<string, unknown>): void;
}
