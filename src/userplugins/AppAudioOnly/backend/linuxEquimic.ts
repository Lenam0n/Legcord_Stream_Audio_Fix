// src/userplugins/AppAudioOnly/backend/linuxEquimic.ts
import type { AudioBackend, AppWindowSource, AppSelection } from '../shared/types';
import { logger } from '../shared/logger';
import { desktopCapturer } from 'electron';

// Lokales Interface – kompatibel zu env.d.ts
interface EquimicModule {
  init?: () => Promise<void> | void;
  link: (opts: {
    include: Array<Record<string, string | number | boolean>>;
    ignore_devices?: boolean;
    only_speakers?: boolean;
    only_default_speakers?: boolean;
  }) => Promise<void>;
  unlink: () => Promise<void>;
  getMediaDeviceId?: () => Promise<string | null>;
}

async function loadEquimic(): Promise<EquimicModule | null> {
  try {
    const mod = await import('@equicord/equimic');
    return mod as unknown as EquimicModule;
  } catch {
    return null;
  }
}

export function createLinuxEquimic(): AudioBackend {
  let equimic: EquimicModule | null = null;
  let currentTrack: MediaStreamTrack | null = null;

  return {
    kind: 'linux-equimic',
    canIsolate: () => true,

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
      equimic ??= await loadEquimic();
      if (!equimic) {
        logger.warn('equimic not available; did you bundle it?', { selection: sel });
        return null;
      }

      try {
        await equimic.init?.();
      } catch {
        /* ignore */
      }

      await equimic.link({
        include: [{ 'node.name': sel.title }],
        ignore_devices: true,
        only_speakers: true,
        only_default_speakers: false,
      });

      const deviceId = await equimic.getMediaDeviceId?.();
      if (!deviceId) {
        logger.error('equimic: no deviceId available');
        return null;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: { exact: deviceId },
          channelCount: 2,
          sampleRate: 48000,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      });

      currentTrack = stream.getAudioTracks()[0] ?? null;
      return currentTrack;
    },

    async stop(): Promise<void> {
      try {
        await (await loadEquimic())?.unlink();
      } catch {
        /* ignore */
      }
      if (currentTrack) {
        currentTrack.stop();
        currentTrack = null;
      }
    },
  };
}
