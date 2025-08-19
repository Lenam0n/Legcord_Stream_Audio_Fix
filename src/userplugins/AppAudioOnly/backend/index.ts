// src/userplugins/AppAudioOnly/backend/index.ts
import type { AudioBackend } from "../shared/types";
import { createLinuxEquimic } from "./linuxEquimic";
import { createWindowsWasapi } from "./windowsWasapi";
import { createMacLoopback } from "./macLoopback";

export function createBackend(): AudioBackend {
  const p = process.platform;
  if (p === "linux") return createLinuxEquimic();
  if (p === "win32") return createWindowsWasapi();
  if (p === "darwin") return createMacLoopback();
  return {
    kind: "none",
    canIsolate: () => false,
    listCandidates: async () => [],
    startIsolatedCapture: async () => null,
    stop: async () => {},
  };
}
