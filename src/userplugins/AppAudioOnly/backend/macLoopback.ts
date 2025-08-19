// src/userplugins/AppAudioOnly/backend/macLoopback.ts
import type {
  AudioBackend,
  AppWindowSource,
  AppSelection,
} from "../shared/types";
import { desktopCapturer } from "electron";

export function createMacLoopback(): AudioBackend {
  return {
    kind: "mac-loopback",
    canIsolate: () => false,
    async listCandidates(): Promise<AppWindowSource[]> {
      const sources = await desktopCapturer.getSources({ types: ["window"] });
      return sources.map((s) => ({
        id: s.id,
        title: s.name,
        thumbnailDataUrl: s.thumbnail?.toDataURL(),
      }));
    },
    async startIsolatedCapture(
      _sel: AppSelection
    ): Promise<MediaStreamTrack | null> {
      return null; // kein isoliertes App-Audio via Legcord/Equicord
    },
    async stop(): Promise<void> {
      /* noop */
    },
  };
}
