// src/userplugins/AppAudioOnly/patchGetDisplayMedia.ts
import { appAudioStore } from './store/useAppAudioStore';
import { createBackend } from './backend';
import { logger } from './shared/logger';

type GetDisplayMedia = (constraints?: MediaStreamConstraints) => Promise<MediaStream>;

const backend = createBackend();

export function installGetDisplayMediaPatch(): () => void {
  const orig = navigator.mediaDevices.getDisplayMedia.bind(
    navigator.mediaDevices,
  ) as GetDisplayMedia;

  const patched: GetDisplayMedia = async (constraints) => {
    const active = appAudioStore.enabled;
    const selection = appAudioStore.selection;

    if (!active || !selection) {
      // normaler Flow
      return orig(constraints);
    }

    // 1) starte isolierten Audiotrack (kann null sein → Fallback ohne Audio)
    const isolatedTrack = await backend.startIsolatedCapture(selection).catch((e) => {
      logger.warn('isolated audio failed, falling back', { e });
      return null;
    });

    // 2) hole NUR Video (audio forcieren wir auf false, um System-Mix zu vermeiden)
    const stream = await orig({ video: true, audio: false, ...constraints });

    // 3) Audiotrack injizieren (wenn vorhanden)
    if (isolatedTrack) stream.addTrack(isolatedTrack);

    // Cleanup: Track beenden, wenn der Stream endet
    const onInactive = () => {
      void backend.stop();
      stream.removeEventListener('inactive', onInactive);
    };
    stream.addEventListener('inactive', onInactive);

    return stream;
  };

  // Patch setzen
  (navigator.mediaDevices.getDisplayMedia as unknown as GetDisplayMedia) = patched;

  // Unpatch-Funktion
  return () => {
    (navigator.mediaDevices.getDisplayMedia as unknown as GetDisplayMedia) = orig;
    void backend.stop();
  };
}
