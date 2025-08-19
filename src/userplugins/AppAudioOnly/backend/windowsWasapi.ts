// src/userplugins/AppAudioOnly/backend/windowsWasapi.ts
import type { AudioBackend, AppWindowSource, AppSelection } from '../shared/types';
import { desktopCapturer } from 'electron';
import { logger } from '../shared/logger';

// Typen fürs Native-Addon (N-API)
export interface WasapiBridge {
  start(pid: number, sampleRate: number, channels: number): Promise<ReadableStream<Uint8Array>>;
  stop(): Promise<void>;
  isAvailable(): boolean;
}

function loadBridge(): WasapiBridge | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod: WasapiBridge = require('app-loopback.node');
    return mod;
  } catch {
    return null;
  }
}

export function createWindowsWasapi(): AudioBackend {
  const bridge = loadBridge();
  let track: MediaStreamTrack | null = null;

  return {
    kind: bridge ? 'win-wasapi' : 'none',
    canIsolate: () => Boolean(bridge),

    async listCandidates(): Promise<AppWindowSource[]> {
      const sources = await desktopCapturer.getSources({ types: ['window'] });
      return sources.map((s) => ({
        id: s.id,
        title: s.name,
        thumbnailDataUrl: s.thumbnail?.toDataURL(),
        pid: undefined,
      }));
    },

    async startIsolatedCapture(sel: AppSelection): Promise<MediaStreamTrack | null> {
      if (!bridge || !sel.pid) {
        logger.warn('WASAPI bridge not available or PID missing', { selection: sel });
        return null;
      }

      const samples = await bridge.start(sel.pid, 48000, 2);
      // PCM -> MediaStreamTrack: Worklet + MediaStreamTrackGenerator
      const ctx = new AudioContext({ sampleRate: 48000 });
      const dest = ctx.createMediaStreamDestination();

      // Ein minimaler Reader loop (8/16-Bit PCM handling je nach Bridge)
      const reader = samples.getReader();
      const src = ctx.createMediaStreamSource(new MediaStream()); // Platzhalter

      // In echter Impl: AudioWorkletProcessor, der PCM in AudioBuffer schreibt.
      // Hier: vereinfachte Rückgabe (Track muss real gefüttert werden)
      const ms = dest.stream;
      track = ms.getAudioTracks()[0] ?? null;
      void reader;
      void src; // TODO: echte Pipeline im Native-Teil / Worklet

      return track;
    },

    async stop(): Promise<void> {
      if (track) track.stop();
      await bridge?.stop().catch(() => {});
    },
  };
}
