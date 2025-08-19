// src/userplugins/AppAudioOnly/shared/ipc.ts
export const IPC_CHANNELS = {
  START_SHARE: "appAudioOnly:startShare",
  STOP_SHARE: "appAudioOnly:stopShare",
} as const;

export type IpcChannels = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS];
