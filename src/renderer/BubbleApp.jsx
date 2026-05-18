import React, { useEffect, useRef, useState } from 'react';

// ── Étapes du dialogue ──────────────────────────────────────────────────────
const STEP = {
  MENU:         'menu',        // "Que souhaites-tu faire ?"
  NEW_TITRE:    'new_titre',   // "Quel titre pour ta note ?"
  NEW_CONTENU:  'new_contenu', // "Contenu ?"
  NEW_CONFIRM:  'new_confirm', // "Note créée !" ou erreur
  LIST_LOADING: 'list_loading',
  LIST_SHOW:    'list_show',   // liste des notes
};

const SPEED = 28; // ms par caractère

// ── Composant typewriter ─────────────────────────────────────────────────────
function Typewriter({ text, speed = SPEED, onDone }) {
  const [displayed, setDisplayed] = useState('');
  const idxRef = useRef(0);

  useEffect(() => {
    setDisplayed('');
    idxRef.current = 0;
    if (!text) return;
    const iv = setInterval(() => {
      idxRef.current++;
      setDisplayed(text.slice(0, idxRef.current));
      if (idxRef.current >= text.length) {
        clearInterval(iv);
        onDone && onDone();
      }
    }, speed);
    return () => clearInterval(iv);
  }, [text]);

  return <span className="bubble-text">{displayed}<span className="bubble-cursor">▮</span></span>;
}

// ── Styles inline (pixel art, jaune RPG) ────────────────────────────────────
const S = {
  root: {
    position: 'fixed', inset: 0,
    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
    padding: '12px 10px',
    background: 'transparent',
    pointerEvents: 'none',
  },
  bubble: {
    position: 'relative',
    background: '#fffde7',
    border: '3px solid #1a0a3c',
    borderRadius: 0,                    // pixel art = pas de border-radius
    padding: '12px 14px 10px',
    maxWidth: 240,
    width: '100%',
    boxShadow: '4px 4px 0 #1a0a3c',
    pointerEvents: 'all',
    fontFamily: '"Press Start 2P", "Courier New", monospace',
    fontSize: 9,
    lineHeight: 1.6,
    color: '#1a0a3c',
    imageRendering: 'pixelated',
    animation: 'bubbleIn 0.18s ease-out both',
  },
  // Petite flèche pixel art vers le bas (pointe vers le sprite)
  tail: {
    position: 'absolute',
    bottom: -11,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 12,
    height: 10,
    background: '#fffde7',
    borderLeft:  '3px solid #1a0a3c',
    borderBottom:'3px solid #1a0a3c',
    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
  },
  btnRow: {
    display: 'flex',
    gap: 6,
    marginTop: 10,
  },
  btn: {
    flex: 1,
    background: '#3b1f8c',
    color: '#fffde7',
    border: '2px solid #1a0a3c',
    padding: '5px 4px',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 8,
    letterSpacing: 0,
    boxShadow: '2px 2px 0 #1a0a3c',
    imageRendering: 'pixelated',
  },
  btnSecondary: {
    background: '#4a1fa8',
  },
  input: {
    width: '100%',
    background: '#e8e0f7',
    border: '2px solid #3b1f8c',
    padding: '5px 6px',
    fontFamily: 'inherit',
    fontSize: 8,
    color: '#1a0a3c',
    outline: 'none',
    marginTop: 8,
    boxShadow: 'inset 2px 2px 0 #bdb4d4',
  },
  close: {
    position: 'absolute',
    top: 4, right: 4,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#3b1f8c',
    fontFamily: 'inherit',
    fontSize: 8,
    lineHeight: 1,
    padding: 2,
  },
  noteItem: {
    padding: '4px 0',
    borderBottom: '1px solid #c4b5fd',
    cursor: 'pointer',
    fontSize: 8,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  noteList: {
    maxHeight: 80,
    overflowY: 'auto',
    marginTop: 6,
  },
};

export default function BubbleApp() {
  const [visible, setVisible]   = useState(false);
  const [step, setStep]         = useState(STEP.MENU);
  const [typed, setTyped]       = useState(false);
  const [titre, setTitre]       = useState('');
  const [contenu, setContenu]   = useState('');
  const [notes, setNotes]       = useState([]);
  const [message, setMessage]   = useState('Que souhaites-tu faire ?');
  const inputRef                = useRef(null);

  // Reçoit l'ordre d'ouverture depuis main
  useEffect(() => {
    window.api.bubble.onOpen(() => {
      setStep(STEP.MENU);
      setMessage('Que souhaites-tu faire ?');
      setTitre('');
      setContenu('');
      setTyped(false);
      setVisible(true);
    });
  }, []);

  function close() {
    setVisible(false);
    window.api.bubble.close();
  }

  // Focus auto sur l'input quand une étape de saisie apparaît
  useEffect(() => {
    if (typed && inputRef.current) inputRef.current.focus();
  }, [step, typed]);

  // ── Actions ────────────────────────────────────────────────────────────────
  function goNewNote() {
    setStep(STEP.NEW_TITRE);
    setMessage('Quel titre pour ta note ?');
    setTyped(false);
  }

  async function goListNotes() {
    setStep(STEP.LIST_LOADING);
    setMessage('Chargement des notes…');
    setTyped(false);
    const res = await window.api.notes.getAll();
    setNotes(Array.isArray(res) ? res : []);
    setStep(STEP.LIST_SHOW);
    setMessage(res.length ? 'Tes notes :' : 'Aucune note pour l\'instant.');
    setTyped(false);
  }

  function confirmTitre() {
    if (!titre.trim()) return;
    setStep(STEP.NEW_CONTENU);
    setMessage('Contenu de la note ? (Entrée pour valider)');
    setTyped(false);
  }

  async function confirmContenu() {
    setStep(STEP.NEW_CONFIRM);
    setMessage('Création en cours…');
    setTyped(false);
    const res = await window.api.notes.create({ titre: titre.trim(), contenu: contenu.trim() });
    if (res?.error) {
      setMessage('Erreur : ' + res.error);
    } else {
      setMessage('✨ Note créée !');
    }
    setTyped(false);
  }

  function openPanel() {
    close();
    window.api.panel.open();
  }

  // ── Render buttons selon l'étape ──────────────────────────────────────────
  function renderButtons() {
    if (!typed) return null;

    switch (step) {
      case STEP.MENU:
        return (
          <div style={S.btnRow}>
            <button style={S.btn} onClick={goNewNote}>📝 Nouvelle</button>
            <button style={{ ...S.btn, ...S.btnSecondary }} onClick={goListNotes}>📋 Mes notes</button>
          </div>
        );
      case STEP.NEW_TITRE:
        return (
          <>
            <input
              ref={inputRef}
              style={S.input}
              placeholder="Titre…"
              value={titre}
              onChange={e => setTitre(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') confirmTitre(); }}
              autoFocus
            />
            <div style={S.btnRow}>
              <button style={S.btn} onClick={confirmTitre} disabled={!titre.trim()}>Suivant →</button>
              <button style={{ ...S.btn, ...S.btnSecondary }} onClick={() => { setStep(STEP.MENU); setMessage('Que souhaites-tu faire ?'); setTyped(false); }}>✕</button>
            </div>
          </>
        );
      case STEP.NEW_CONTENU:
        return (
          <>
            <textarea
              ref={inputRef}
              style={{ ...S.input, minHeight: 50, resize: 'none' }}
              placeholder="Contenu (optionnel)…"
              value={contenu}
              onChange={e => setContenu(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); confirmContenu(); } }}
              autoFocus
            />
            <div style={S.btnRow}>
              <button style={S.btn} onClick={confirmContenu}>✔ Créer</button>
              <button style={{ ...S.btn, ...S.btnSecondary }} onClick={goNewNote}>← Retour</button>
            </div>
          </>
        );
      case STEP.NEW_CONFIRM:
        return (
          <div style={S.btnRow}>
            <button style={S.btn} onClick={goNewNote}>+ Autre note</button>
            <button style={{ ...S.btn, ...S.btnSecondary }} onClick={close}>Fermer</button>
          </div>
        );
      case STEP.LIST_SHOW:
        return (
          <>
            {notes.length > 0 && (
              <div style={S.noteList}>
                {notes.slice(0, 5).map(n => (
                  <div key={n.id} style={S.noteItem} title={n.titre}>
                    📄 {n.titre}
                  </div>
                ))}
              </div>
            )}
            <div style={S.btnRow}>
              <button style={S.btn} onClick={openPanel}>Ouvrir panel</button>
              <button style={{ ...S.btn, ...S.btnSecondary }} onClick={close}>Fermer</button>
            </div>
          </>
        );
      default:
        return null;
    }
  }

  if (!visible) return null;

  return (
    <div style={S.root}>
      <div style={S.bubble}>
        <button style={S.close} onClick={close} title="Fermer">✕</button>
        <Typewriter
          text={message}
          onDone={() => setTyped(true)}
          key={message}
        />
        {renderButtons()}
        <div style={S.tail} />
      </div>
    </div>
  );
}
