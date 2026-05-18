import React, { useEffect, useRef, useState } from 'react';
import MageSprite from './components/MageSprite';
import NotesPanel from './components/NotesPanel';

const IDLE_TIMEOUT = 5 * 60 * 1000; // 5 minutes → sleep

export default function App() {
  const [panelOpen, setPanelOpen] = useState(false);
  const [spriteState, setSpriteState] = useState('idle'); // idle | sleep | spark
  const idleTimer = useRef(null);

  // Gestion inactivité
  function resetIdleTimer() {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    if (spriteState !== 'idle') setSpriteState('idle');
    idleTimer.current = setTimeout(() => setSpriteState('sleep'), IDLE_TIMEOUT);
  }

  useEffect(() => {
    resetIdleTimer();
    window.addEventListener('mousemove', resetIdleTimer);
    window.addEventListener('keydown', resetIdleTimer);
    return () => {
      clearTimeout(idleTimer.current);
      window.removeEventListener('mousemove', resetIdleTimer);
      window.removeEventListener('keydown', resetIdleTimer);
    };
  }, []);

  function handleSpriteClick() {
    resetIdleTimer();
    setSpriteState('spark');
    setTimeout(() => setSpriteState('idle'), 600);
    setPanelOpen(v => !v);
  }

  return (
    <>
      <div className="mage-container">
        <MageSprite
          onSpriteClick={handleSpriteClick}
          state={spriteState}
        />
      </div>

      {panelOpen && (
        <NotesPanel onClose={() => setPanelOpen(false)} />
      )}
    </>
  );
}
