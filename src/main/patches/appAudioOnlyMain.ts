// src/main/patches/appAudioOnlyMain.ts
import { app, desktopCapturer, session } from "electron";

export function installMediaHandler(): void {
  const ses = session.defaultSession;
  ses.setDisplayMediaRequestHandler(async (_req, cb) => {
    const sources = await desktopCapturer.getSources({
      types: ["window", "screen"],
    });
    const primary = sources[0];
    cb({
      video: primary,
      audio: process.platform === "win32" ? "loopbackWithMute" : undefined,
    });
  });
}

app.whenReady().then(() => {
  if (process.platform === "win32") installMediaHandler();
});
