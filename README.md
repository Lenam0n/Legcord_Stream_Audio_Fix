# Legcord – AppAudioOnly Plugin Dev Overlay

Dieses Setup liefert Type-Checking, ESLint und Formatierung für den Plugin-Code unter `src/userplugins/AppAudioOnly`.
Bauen/Starten von Legcord erfolgt wie gewohnt über das Hauptprojekt. Diese Dateien sind rein lokal für VS Code-Entwicklung.

## Nützliche Scripts

- `pnpm typecheck` – TypeScript ohne Emit
- `pnpm lint` – ESLint
- `pnpm format` – Prettier

> Optional: Für Linux `@equicord/equimic` installieren. Für Windows-Isolation braucht es ein natives WASAPI-Addon (`app-loopback.node`).
