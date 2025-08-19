// env.d.ts – Minimaltypen für genau das, was wir benutzen
declare module 'electron' {
  // stark gekürzt auf das, was das Plugin braucht
  export interface DesktopCapturerSource {
    id: string;
    name: string;
    thumbnail?: { toDataURL(): string };
  }
  export interface DesktopCapturer {
    getSources(opts: { types: Array<'window' | 'screen'> }): Promise<DesktopCapturerSource[]>;
  }

  export interface Session {
    setDisplayMediaRequestHandler(
      handler: (
        request: unknown,
        callback: (selection: {
          video?: DesktopCapturerSource | 'screen' | 'window' | 'none';
          audio?: 'loopback' | 'loopbackWithMute' | 'none' | undefined;
        }) => void,
      ) => void,
    ): void;
  }

  export const desktopCapturer: DesktopCapturer;
  export const session: { defaultSession: Session };
}
// ---- equimic (Linux) ----
declare module '@equicord/equimic' {
  export interface LinkFilter {
    [key: string]: string | number | boolean;
  }

  export function init(): Promise<void> | void;
  export function link(opts: {
    include: LinkFilter[];
    ignore_devices?: boolean;
    only_speakers?: boolean;
    only_default_speakers?: boolean;
  }): Promise<void>;
  export function unlink(): Promise<void>;
  export function getMediaDeviceId(): Promise<string | null>;
}

// ---- natives WASAPI-Addon (Windows, optional) ----
declare module 'app-loopback.node' {
  export interface WasapiBridge {
    start(pid: number, sampleRate: number, channels: number): Promise<ReadableStream<Uint8Array>>;
    stop(): Promise<void>;
    isAvailable(): boolean;
  }
  const bridge: WasapiBridge;
  export = bridge;
}

// ---- fehlende DOM-Typen für getDisplayMedia ----
// (Falls deine TS-Version/lib-dom das noch nicht mitbringt.)
interface DisplayMediaStreamConstraints {
  video?: boolean | MediaTrackConstraints;
  audio?: boolean | MediaTrackConstraints;
  // optionale Felder wie in modernen Browsern:
  preferCurrentTab?: boolean;
  selfBrowserSurface?: 'include' | 'exclude' | 'include-if-activated';
  systemAudio?: 'include' | 'exclude';
  surfaceSwitching?: 'include' | 'exclude';
  monitorTypeSurfaces?: 'include' | 'exclude';
}
