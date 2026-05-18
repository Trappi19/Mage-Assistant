// Sprite "Mage" — format standard Mage Assistant
// Exporte { frames, palette, width, height }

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
  _:      null, // transparent
};

const { hat: H, hatRim: R, robe: B, robeLt: L, skin: S, eye: E, star: T,
        staff: W, orb: O, orbGl: G, _: _ } = P;

const idle1 = [
  [_,_,_,_,H,H,H,H,_,_,_,_,_,_,_,_],
  [_,_,_,H,H,H,H,H,H,_,_,_,_,_,_,_],
  [_,_,H,H,H,H,H,H,H,H,_,_,_,_,_,_],
  [_,H,H,H,R,R,R,R,H,H,H,_,_,_,_,_],
  [_,R,R,R,R,R,R,R,R,R,R,_,_,_,_,_],
  [_,_,S,S,S,S,S,S,S,S,_,_,_,_,_,_],
  [_,_,S,E,S,S,S,E,S,S,_,_,_,_,_,_],
  [_,_,S,S,S,S,S,S,S,S,_,_,_,_,_,_],
  [_,_,_,S,S,S,S,S,S,_,_,_,_,_,_,_],
  [_,B,B,B,B,B,B,B,B,B,B,W,_,_,_,_],
  [_,B,L,B,B,B,B,B,L,B,B,W,O,_,_,_],
  [_,B,B,B,B,B,B,B,B,B,B,W,_,_,_,_],
  [_,_,B,B,B,B,B,B,B,B,W,_,_,_,_,_],
  [_,_,B,B,B,B,B,B,B,B,_,_,_,_,_,_],
  [_,_,_,B,B,B,B,B,B,_,_,_,_,_,_,_],
  [_,_,_,B,B,B,B,B,B,_,_,_,_,_,_,_],
  [_,_,B,B,_,_,B,B,_,_,_,_,_,_,_,_],
  [_,_,B,B,_,_,B,B,_,_,_,_,_,_,_,_],
  [_,_,B,B,_,_,B,B,_,_,_,_,_,_,_,_],
  [_,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],
];

// idle2 — orbe légèrement brillant (clignotement)
const idle2 = idle1.map((row, y) =>
  y === 10 ? row.map((c, x) => x === 12 ? G : c) : [...row]
);

// sleep — yeux fermés
const sleep = idle1.map((row, y) => {
  if (y === 5) return row.map((c, x) => (x === 3 || x === 4 || x === 7 || x === 8) ? '#c9a070' : c);
  if (y === 6) return row.map((c, x) => (x === 3 || x === 7) ? S : c);
  return [...row];
});

const frames = { idle1, idle2, sleep };

module.exports = { frames, palette: P, width: 16, height: 20 };
