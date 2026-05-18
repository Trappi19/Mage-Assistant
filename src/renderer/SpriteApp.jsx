import React, { useEffect, useRef, useState } from 'react';
import MageSprite from './components/MageSprite';

const IDLE_TIMEOUT = 5 * 60 * 1000;

export default function SpriteApp() {
  const [spriteState, setSpriteState] = useState('idle');
  const idleTimer = useRef(null);

  function resetIdle() {
    clearTimeout(idleTimer.current);
    if (spriteState === 'sleep') setSpriteState('idle');
    idleTimer.current = setTimeout(() => setSpriteState('sleep'), IDLE_TIMEOUT);
  }

  useEffect(() => {
    resetIdle();
    window.addEventListener('mousemove', resetIdle);
    window.addEventListener('keydown', resetIdle);
    return () => {
      clearTimeout(idleTimer.current);
      window.removeEventListener('mousemove', resetIdle);
      window.removeEventListener('keydown', resetIdle);
    };
  }, []);

  function handleClick() {
    resetIdle();
    setSpriteState('spark');
    setTimeout(() => setSpriteState('idle'), 600);
    window.api.panel.toggle();
  }

  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'transparent',
    }}>
      <MageSprite onSpriteClick={handleClick} state={spriteState} />
    </div>
  );
}
