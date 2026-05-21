import React, { useEffect, useRef, useState } from 'react';

// Palette pixel art
const P = {
  hat:    '#3b1f8c',
  hatRim: '#5b3fd4',
  robe:   '#4a1fa8',
  robeLt: '#6b3fd4',
  skin:   '#ffd9a8',
  eye:    '#1a0a3c',
  star:   '#ffe066',
  staff:  '#8b5e3c',
  orb:    '#a78bfa',
  orbGl:  '#ede9fe',
  shadow: 'rgba(0,0,0,0.18)',
  trans:  null,
};

// Grille 16x20 — null = transparent
const FRAMES = {
  idle1: [
    [null,null,null,null,P.hat,P.hat,P.hat,P.hat,null,null,null,null,null,null,null,null],
    [null,null,null,P.hat,P.hat,P.hat,P.hat,P.hat,P.hat,null,null,null,null,null,null,null],
    [null,null,P.hat,P.hat,P.hat,P.hat,P.hat,P.hat,P.hat,P.hat,null,null,null,null,null,null],
    [null,P.hat,P.hat,P.hat,P.hatRim,P.hatRim,P.hatRim,P.hatRim,P.hat,P.hat,P.hat,null,null,null,null,null],
    [null,P.hatRim,P.hatRim,P.hatRim,P.hatRim,P.hatRim,P.hatRim,P.hatRim,P.hatRim,P.hatRim,P.hatRim,null,null,null,null,null],
    [null,null,P.skin,P.skin,P.skin,P.skin,P.skin,P.skin,P.skin,P.skin,null,null,null,null,null,null],
    [null,null,P.skin,P.eye,P.skin,P.skin,P.skin,P.eye,P.skin,P.skin,null,null,null,null,null,null],
    [null,null,P.skin,P.skin,P.skin,P.skin,P.skin,P.skin,P.skin,P.skin,null,null,null,null,null,null],
    [null,null,null,P.skin,P.skin,P.skin,P.skin,P.skin,P.skin,null,null,null,null,null,null,null],
    [null,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.staff,null,null,null,null],
    [null,P.robe,P.robeLt,P.robe,P.robe,P.robe,P.robe,P.robe,P.robeLt,P.robe,P.robe,P.staff,P.orb,null,null,null],
    [null,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.staff,null,null,null,null],
    [null,null,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.staff,null,null,null,null,null],
    [null,null,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,null,null,null,null,null,null],
    [null,null,null,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,null,null,null,null,null,null,null],
    [null,null,null,P.robe,P.robe,P.robe,P.robe,P.robe,P.robe,null,null,null,null,null,null,null],
    [null,null,P.robe,P.robe,null,null,P.robe,P.robe,null,null,null,null,null,null,null,null],
    [null,null,P.robe,P.robe,null,null,P.robe,P.robe,null,null,null,null,null,null,null,null],
    [null,null,P.robe,P.robe,null,null,P.robe,P.robe,null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],
  ],
};

// Frame sleep : yeux fermés (tirets)
FRAMES.sleep = FRAMES.idle1.map((row, y) => {
  if (y === 6) return row.map((c, x) =>
    (x === 3 || x === 7) ? P.eye : (x === 4 || x === 8) ? P.eye : c
  );
  return [...row];
});
// On ferme les yeux : on remplace les pixels yeux par skin + trait horizontal
FRAMES.sleep[6] = FRAMES.idle1[6].map((c, x) => {
  if (x === 3) return P.skin;
  if (x === 7) return P.skin;
  return c;
});
// Ajout d'un trait fin (sourcils baissés)
FRAMES.sleep[5] = FRAMES.idle1[5].map((c, x) => {
  if (x === 3 || x === 4) return '#c9a070';
  if (x === 7 || x === 8) return '#c9a070';
  return c;
});

function drawFrame(ctx, frame, scale) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  frame.forEach((row, y) => {
    row.forEach((color, x) => {
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    });
  });
}

function drawSparks(ctx, scale) {
  const cx = 8 * scale;
  const cy = 10 * scale;
  const colors = [P.star, P.orb, '#ff9ef5', '#7efff5'];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const r = (20 + Math.random() * 20) * (scale / 4);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, 3 * (scale / 4), 0, Math.PI * 2);
    ctx.fill();
  }
}

const SCALE = 4; // 16px * 4 = 64px wide, 20px * 4 = 80px tall

export default function MageSprite({ onSpriteClick, state, prefs }) {
  const canvasRef = useRef(null);
  const animRef   = useRef(null);
  const tickRef   = useRef(0);
  const sparkTimerRef = useRef(null);
  const [showSpark, setShowSpark] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Float bob via requestAnimationFrame
    let frame = 0;
    let sparkFrames = 0;

    function loop() {
      frame++;
      const currentFrame = state === 'sleep' ? FRAMES.sleep : FRAMES.idle1;

      if (showSpark || state === 'spark') {
        drawFrame(ctx, currentFrame, SCALE);
        if (sparkFrames < 8) {
          drawSparks(ctx, SCALE);
          sparkFrames++;
        } else {
          sparkFrames = 0;
          setShowSpark(false);
        }
      } else {
        drawFrame(ctx, currentFrame, SCALE);
        sparkFrames = 0;
      }
      animRef.current = requestAnimationFrame(loop);
    }

    animRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animRef.current);
  }, [state, showSpark]);

  function handleClick() {
    setShowSpark(true);
    if (sparkTimerRef.current) clearTimeout(sparkTimerRef.current);
    sparkTimerRef.current = setTimeout(() => setShowSpark(false), 450);
    onSpriteClick();
  }

  // Désactiver les animations CSS selon les prefs
  const floatBob  = prefs?.floatBob  !== false;
  const sleepAnim = prefs?.sleepAnim !== false;

  let animClass = '';
  if (state === 'idle'  && floatBob)  animClass = 'idle';
  if (state === 'sleep' && sleepAnim) animClass = 'sleep';
  if (state === 'spark')              animClass = 'spark';
  if (state === 'close')              animClass = 'close';

  return (
    <div className="sprite-wrap" style={{ position: 'relative', display: 'inline-block' }}>
      {state === 'sleep' && sleepAnim && <span className="zzz">z z z</span>}
      <canvas
        ref={canvasRef}
        width={16 * SCALE}
        height={20 * SCALE}
        className={`mage-sprite ${animClass}`}
        onClick={handleClick}
        style={{ display: 'block', cursor: 'pointer' }}
      />
    </div>
  );
}
