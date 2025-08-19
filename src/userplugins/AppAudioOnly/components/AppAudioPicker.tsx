// src/userplugins/AppAudioOnly/components/AppAudioPicker.tsx
import React from 'react';
import type { AppWindowSource, AppSelection } from '../shared/types';
import { createBackend } from '../backend';
import { appAudioStore } from '../store/useAppAudioStore';

const backend = createBackend();

export const AppAudioPicker: React.FC = () => {
  const [list, setList] = React.useState<AppWindowSource[]>([]);
  const [sel, setSel] = React.useState<AppSelection | null>(null);

  React.useEffect(() => {
    void backend.listCandidates().then(setList);
  }, []);

  return (
    <div className="aao-picker">
      <h3>App für isoliertes Audio wählen</h3>

      {!backend.canIsolate() && (
        <p className="aao-warning">Isolierung auf diesem OS/Setup begrenzt.</p>
      )}

      <ul className="aao-list">
        {list.map((s) => (
          <li key={s.id} className="aao-list__item">
            {s.thumbnailDataUrl ? (
              <img className="aao-thumb" src={s.thumbnailDataUrl} alt="" width={64} height={40} />
            ) : null}
            <button
              className="aao-btn aao-btn--ghost"
              onClick={() => setSel({ sourceId: s.id, pid: s.pid, title: s.title })}
              type="button"
            >
              {s.title}
            </button>
          </li>
        ))}
      </ul>

      <div className="aao-actions">
        <button
          className="aao-btn"
          disabled={!sel}
          onClick={() => appAudioStore.setSelection(sel)}
          type="button"
        >
          Übernehmen
        </button>
        <button
          className="aao-btn aao-btn--ghost"
          onClick={() => appAudioStore.setSelection(null)}
          type="button"
        >
          Zurücksetzen
        </button>
      </div>
    </div>
  );
};
