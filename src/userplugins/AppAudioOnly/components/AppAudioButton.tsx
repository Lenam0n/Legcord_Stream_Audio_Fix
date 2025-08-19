// src/userplugins/AppAudioOnly/components/AppAudioButton.tsx
import React from 'react';
import { appAudioStore } from '../store/useAppAudioStore';

export const AppAudioButton: React.FC = () => {
  const [enabled, setEnabled] = React.useState(appAudioStore.enabled);

  React.useEffect(() => appAudioStore.subscribe(() => setEnabled(appAudioStore.enabled)), []);

  return (
    <button
      className={`aao-btn ${enabled ? 'aao-btn--on' : ''}`}
      onClick={() => appAudioStore.enable(!enabled)}
      title="Nur App-Audio streamen"
      type="button"
    >
      App-Audio {enabled ? 'ON' : 'OFF'}
    </button>
  );
};
