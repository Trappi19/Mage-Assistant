import React, { useCallback, useEffect, useRef, useState } from 'react';
import MageSprite from './components/MageSprite';

const IDLE_TIMEOUT  = 5 * 60 * 1000;
const DRIFT_SPEED   = 0.4;   // px/frame normalisé 60fps ≈ 24px/s
const DRIFT_CHANGE  = 3000;  // ms entre changements de direction
const SEND_INTERVAL = 64;    // ms entre envois IPC position

export default function SpriteApp() {
  const [spriteState, setSpriteState] = useState('idle');
  const [prefs, setPrefs]             = useState(null);
  const [bubbleOpen, setBubbleOpen]   = useState(false);
  const bubbleOpenRef                 = useRef(false);

  // Refs drift
  const screenInfo    = useRef(null);
  const posRef        = useRef({ x: 0, y: 0 });
  const velRef        = useRef({ vx: 0, vy: 0 });
  const driftRaf      = useRef(null);
  const driftInterval = useRef(null);
  const lastSendRef   = useRef(0);
  const lastTimeRef   = useRef(null);

  // Refs drag
  const dragging      = useRef(false);
  const dragStart     = useRef({ x: 0, y: 0 });

  // Ref idle
  const idleTimer     = useRef(null);
  const prefsRef      = useRef(null);
  prefsRef.current    = prefs;

  // ── Init ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    async function init() {
      const p   = await window.api.prefs.get();
      const inf = await window.api.window.getScreenInfo();
      screenInfo.current = inf;
      posRef.current     = { x: inf.winX, y: inf.winY };
      setPrefs(p);
    }
    init();

    window.api.prefs.onUpdate((p) => {
      setPrefs(p);
    });

    // Écoute la réponse du main sur l'état de la bulle
    window.api.bubble.onStateChange((isOpen) => {
      bubbleOpenRef.current = isOpen;
      setBubbleOpen(isOpen);
      if (isOpen) {
        stopDrift();
      } else {
        if (prefsRef.current?.autoDrift && !dragging.current) startDrift();
      }
    });
  }, []);

  // ── Inactivité ────────────────────────────────────────────────────────────
  const resetIdle = useCallback(() => {
    clearTimeout(idleTimer.current);
    setSpriteState(s => s === 'sleep' ? 'idle' : s);
    idleTimer.current = setTimeout(() => {
      if (prefsRef.current?.sleepAnim) setSpriteState('sleep');
    }, IDLE_TIMEOUT);
  }, []);

  useEffect(() => {
    resetIdle();
    // Pas de mousemove : ne pas réveiller au survol
    window.addEventListener('keydown', resetIdle);
    return () => {
      clearTimeout(idleTimer.current);
      window.removeEventListener('keydown', resetIdle);
    };
  }, [resetIdle]);

  // ── Drift ─────────────────────────────────────────────────────────────────
  function pickVelocity() {
    const angle = Math.random() * Math.PI * 2;
    velRef.current = {
      vx: Math.cos(angle) * DRIFT_SPEED,
      vy: Math.sin(angle) * DRIFT_SPEED,
    };
  }

  function startDrift() {
    stopDrift();
    pickVelocity();
    driftInterval.current = setInterval(pickVelocity, DRIFT_CHANGE);
    lastTimeRef.current   = null;

    function loop(ts) {
      if (lastTimeRef.current === null) lastTimeRef.current = ts;
      const dt = ts - lastTimeRef.current;
      lastTimeRef.current = ts;

      const inf = screenInfo.current;
      if (!inf) { driftRaf.current = requestAnimationFrame(loop); return; }

      let { x, y }   = posRef.current;
      let { vx, vy } = velRef.current;
      const step      = dt / 16.67;

      x += vx * step;
      y += vy * step;

      if (x < 0)                        { x = 0;                    velRef.current.vx =  Math.abs(vx); }
      if (x > inf.screenW - inf.winW)   { x = inf.screenW - inf.winW; velRef.current.vx = -Math.abs(vx); }
      if (y < 0)                        { y = 0;                    velRef.current.vy =  Math.abs(vy); }
      if (y > inf.screenH - inf.winH)   { y = inf.screenH - inf.winH; velRef.current.vy = -Math.abs(vy); }

      posRef.current = { x, y };

      if (ts - lastSendRef.current > SEND_INTERVAL) {
        window.api.window.setPosition({ x, y });
        lastSendRef.current = ts;
      }

      driftRaf.current = requestAnimationFrame(loop);
    }
    driftRaf.current = requestAnimationFrame(loop);
  }

  function stopDrift() {
    cancelAnimationFrame(driftRaf.current);
    clearInterval(driftInterval.current);
    lastTimeRef.current = null;
  }

  useEffect(() => {
    if (!prefs) return;
    if (prefs.autoDrift && !dragging.current) {
      startDrift();
    } else {
      stopDrift();
    }
    return stopDrift;
  }, [prefs?.autoDrift]);

  // ── Drag & drop ───────────────────────────────────────────────────────────
  function handleMouseDown(e) {
    if (e.button !== 0) return;
    dragging.current  = true;
    dragStart.current = { x: e.screenX, y: e.screenY };
    stopDrift(); // pause drift
    e.preventDefault();
  }

  useEffect(() => {
    function onMouseMove(e) {
      if (!dragging.current) return;
      const dx = e.screenX - dragStart.current.x;
      const dy = e.screenY - dragStart.current.y;
      dragStart.current = { x: e.screenX, y: e.screenY };
      posRef.current.x += dx;
      posRef.current.y += dy;
      window.api.window.move({ dx, dy });
    }

    async function onMouseUp() {
      if (!dragging.current) return;
      dragging.current = false;
      // Sync position puis relancer drift si activé
      const inf = await window.api.window.getScreenInfo();
      screenInfo.current = inf;
      posRef.current     = { x: inf.winX, y: inf.winY };
      if (prefsRef.current?.autoDrift) startDrift();
    }

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup',   onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup',   onMouseUp);
    };
  }, []);

  // ── Clic → bulle ──────────────────────────────────────────────────────────
  function handleSpriteClick() {
    resetIdle();
    if (prefs?.sparks) {
      if (bubbleOpenRef.current) {
        // Fermeture → animation close
        setSpriteState('close');
        setTimeout(() => setSpriteState('idle'), 400);
      } else {
        // Ouverture → animation spark
        setSpriteState('spark');
        setTimeout(() => setSpriteState('idle'), 450);
      }
    }
    window.api.bubble.toggle();
  }

  if (!prefs) return null;

  return (
    <div
      onMouseDown={handleMouseDown}
      style={{
        width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'transparent',
        cursor: dragging.current ? 'grabbing' : 'grab',
        userSelect: 'none',
      }}
    >
      <MageSprite
        onSpriteClick={handleSpriteClick}
        state={spriteState}
        prefs={prefs}
      />
    </div>
  );
}
