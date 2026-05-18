import React from 'react';
import NotesPanel from './components/NotesPanel';

export default function PanelApp() {
  return (
    <div style={{ width: '100%', height: '100%', background: '#140c28' }}>
      <NotesPanel onClose={() => window.api.panel.close()} />
    </div>
  );
}
