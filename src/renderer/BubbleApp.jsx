import React, { useEffect, useRef, useState } from 'react';

// ── Étapes du dialogue ──────────────────────────────────────────────────────
const STEP = {
  MENU:         'menu',
  NEW_TITRE:    'new_titre',
  NEW_CONTENU:  'new_contenu',
  NEW_CONFIRM:  'new_confirm',
  LIST_LOADING: 'list_loading',
  LIST_SHOW:    'list_show',
  NOTE_VIEW:    'note_view',
};

const PAGE_SIZE = 6;
const SPEED = 28;

// ── Composant typewriter ─────────────────────────────────────────────────────
function Typewriter({ text, speed = SPEED, onDone, resetKey }) {
  const [displayed, setDisplayed] = useState('');
  const idxRef   = useRef(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    setDisplayed('');
    idxRef.current = 0;
    if (!text) { onDoneRef.current && onDoneRef.current(); return; }
    const iv = setInterval(() => {
      idxRef.current++;
      setDisplayed(text.slice(0, idxRef.current));
      if (idxRef.current >= text.length) {
        clearInterval(iv);
        onDoneRef.current && onDoneRef.current();
      }
    }, speed);
    return () => clearInterval(iv);
  }, [text, resetKey]);

  return <span className="bubble-text">{displayed}<span className="bubble-cursor">&#9646;</span></span>;
}

// ── Styles inline (pixel art, jaune RPG) ────────────────────────────────────
function getStyles(position, align) {
  // position: 'above' | 'below'   align: 'left' | 'center' | 'right'
  const isBelow = position === 'below';

  // Queue : pointe vers le sprite
  // Si bulle au-dessus → queue en bas (pointe bas)
  // Si bulle en dessous → queue en haut (pointe haut)
  const tailBase = {
    position: 'absolute',
    width: 12,
    height: 10,
    background: '#fffde7',
    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
  };

  let tailStyle;
  if (isBelow) {
    // queue en haut, pointe vers le haut
    tailStyle = {
      ...tailBase,
      top: -11,
      bottom: 'auto',
      borderLeft:  '3px solid #1a0a3c',
      borderTop:   '3px solid #1a0a3c',
      borderBottom: 'none',
      clipPath: 'polygon(50% 0, 100% 100%, 0 100%)',
    };
  } else {
    // queue en bas, pointe vers le bas
    tailStyle = {
      ...tailBase,
      bottom: -11,
      top: 'auto',
      borderLeft:  '3px solid #1a0a3c',
      borderBottom:'3px solid #1a0a3c',
      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
    };
  }

  // Position horizontale de la queue
  if (align === 'left') {
    tailStyle = { ...tailStyle, left: 'auto', right: 16, transform: 'none' };
  } else if (align === 'right') {
    tailStyle = { ...tailStyle, left: 16, right: 'auto', transform: 'none' };
  } else {
    tailStyle = { ...tailStyle, left: '50%', transform: 'translateX(-50%)' };
  }

  // Root : si bulle en dessous → aligner en haut, sinon en bas
  const rootAlign = isBelow ? 'flex-start' : 'flex-end';

  return {
    root: {
      position: 'fixed', inset: 0,
      display: 'flex', alignItems: rootAlign, justifyContent: 'center',
      padding: isBelow ? '8px 10px' : '12px 10px',
      background: 'transparent',
      pointerEvents: 'none',
    },
    bubble: {
      position: 'relative',
      background: '#fffde7',
      border: '3px solid #1a0a3c',
      borderRadius: 0,
      padding: '16px 18px 14px',
      maxWidth: 300,
      width: '100%',
      boxShadow: '4px 4px 0 #1a0a3c',
      pointerEvents: 'all',
      fontFamily: '"Press Start 2P", "Courier New", monospace',
      fontSize: 11,
      lineHeight: 1.6,
      color: '#1a0a3c',
      imageRendering: 'pixelated',
      animation: 'bubbleIn 0.18s ease-out both',
    },
    tail: tailStyle,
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
      padding: '7px 6px',
      cursor: 'pointer',
      fontFamily: 'inherit',
      fontSize: 10,
      letterSpacing: 0,
      boxShadow: '2px 2px 0 #1a0a3c',
      imageRendering: 'pixelated',
    },
    btnSecondary: {
      background: '#4a1fa8',
    },
    btnDisabled: {
      opacity: 0.4,
      cursor: 'default',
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
      boxSizing: 'border-box',
    },
    searchInput: {
      width: '100%',
      background: '#e8e0f7',
      border: '2px solid #3b1f8c',
      padding: '4px 6px',
      fontFamily: 'inherit',
      fontSize: 8,
      color: '#1a0a3c',
      outline: 'none',
      marginBottom: 4,
      boxShadow: 'inset 2px 2px 0 #bdb4d4',
      boxSizing: 'border-box',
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
      maxHeight: 100,
      overflowY: 'auto',
      marginTop: 6,
    },
    paginationRow: {
      display: 'flex',
      gap: 4,
      marginTop: 6,
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    pageInfo: {
      fontSize: 7,
      color: '#3b1f8c',
      flex: 1,
      textAlign: 'center',
    },
  };
}

export default function BubbleApp() {
  const [visible, setVisible]     = useState(false);
  const [step, setStep]           = useState(STEP.MENU);
  const [typed, setTyped]         = useState(false);
  const [titre, setTitre]         = useState('');
  const [contenu, setContenu]     = useState('');
  const [notes, setNotes]         = useState([]);
  const [message, setMessage]     = useState('Que souhaites-tu faire ?');
  const [bubblePos, setBubblePos] = useState({ position: 'above', align: 'center' });
  const [page, setPage]           = useState(0);
  const [search, setSearch]       = useState('');
  const [twKey, setTwKey]         = useState(0);
  const [selectedNote, setSelectedNote] = useState(null);
  const inputRef                  = useRef(null);

  // Reçoit l'ordre d'ouverture depuis main
  useEffect(() => {
    window.api.bubble.onOpen((payload) => {
      if (payload) setBubblePos(payload);
      setStep(STEP.MENU);
      setMessage('Que souhaites-tu faire ?');
      setTitre('');
      setContenu('');
      setTyped(false);
      setPage(0);
      setSearch('');
      setSelectedNote(null);
      setTwKey(k => k + 1);
      setVisible(true);
    });
    // Synchronise visible quand le main ferme la bulle (clic sprite ou externe)
    window.api.bubble.onStateChange((isOpen) => {
      if (!isOpen) setVisible(false);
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

  // Helper : change le message ET force un reset du typewriter
  function showMessage(msg) {
    setMessage(msg);
    setTyped(false);
    setTwKey(k => k + 1);
  }

  // ── Actions ────────────────────────────────────────────────────────────────
  function goNewNote() {
    setStep(STEP.NEW_TITRE);
    showMessage('Quel titre pour ta note ?');
  }

  async function goListNotes() {
    setStep(STEP.LIST_LOADING);
    showMessage('Chargement des notes…');
    const res = await window.api.notes.getAll();
    setNotes(Array.isArray(res) ? res : []);
    setPage(0);
    setSearch('');
    setStep(STEP.LIST_SHOW);
    showMessage(res.length ? 'Tes notes :' : "Aucune note pour l'instant.");
  }

  function confirmTitre() {
    if (!titre.trim()) return;
    setStep(STEP.NEW_CONTENU);
    showMessage('Contenu de la note ? (Entrée pour valider)');
  }

  async function confirmContenu() {
    setStep(STEP.NEW_CONFIRM);
    showMessage('Création en cours…');
    const res = await window.api.notes.create({ titre: titre.trim(), contenu: contenu.trim() });
    if (res?.error) {
      showMessage('Erreur : ' + res.error);
    } else {
      showMessage('✨ Note créée !');
    }
  }

  function openPanel() {
    close();
    window.api.panel.open();
  }

  function viewNote(note) {
    setSelectedNote(note);
    setStep(STEP.NOTE_VIEW);
    showMessage(note.titre);
  }

  // ── Render buttons selon l'étape ──────────────────────────────────────────
  function renderButtons(S) {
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
              <button style={{ ...S.btn, ...S.btnSecondary }} onClick={() => { setStep(STEP.MENU); showMessage('Que souhaites-tu faire ?'); }}>✕</button>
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
      case STEP.LIST_SHOW: {
        const filtered = notes.filter(n =>
          n.titre.toLowerCase().includes(search.toLowerCase())
        );
        const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
        const currentPage = Math.min(page, Math.max(0, totalPages - 1));
        const visible = filtered.slice(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE);
        const hasPrev = currentPage > 0;
        const hasNext = currentPage < totalPages - 1;

        return (
          <>
            <input
              style={S.searchInput}
              placeholder="🔍 Rechercher…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }}
            />
            {filtered.length > 0 && (
              <div style={S.noteList}>
                {visible.map(n => (
                  <div key={n.id} style={S.noteItem} title={n.titre} onClick={() => viewNote(n)}>
                    📄 {n.titre}
                  </div>
                ))}
              </div>
            )}
            {filtered.length > PAGE_SIZE && (
              <div style={S.paginationRow}>
                <button
                  style={{ ...S.btn, flex: 'none', fontSize: 8, padding: '4px 6px', ...(hasPrev ? {} : S.btnDisabled) }}
                  onClick={() => hasPrev && setPage(p => p - 1)}
                  disabled={!hasPrev}
                >◄ Préc</button>
                <span style={S.pageInfo}>{currentPage + 1}/{totalPages}</span>
                <button
                  style={{ ...S.btn, ...S.btnSecondary, flex: 'none', fontSize: 8, padding: '4px 6px', ...(hasNext ? {} : S.btnDisabled) }}
                  onClick={() => hasNext && setPage(p => p + 1)}
                  disabled={!hasNext}
                >Suiv ►</button>
              </div>
            )}
            <div style={S.btnRow}>
              <button style={S.btn} onClick={openPanel}>Ouvrir panel</button>
              <button style={{ ...S.btn, ...S.btnSecondary }} onClick={close}>Fermer</button>
            </div>
          </>
        );
      }
      case STEP.NOTE_VIEW:
        return (
          <>
            {selectedNote?.contenu ? (
              <div style={{
                marginTop: 6,
                fontSize: 8,
                lineHeight: 1.6,
                color: '#1a0a3c',
                maxHeight: 80,
                overflowY: 'auto',
                borderTop: '1px solid #c4b5fd',
                paddingTop: 4,
              }}>
                {selectedNote.contenu}
              </div>
            ) : (
              <div style={{ marginTop: 6, fontSize: 8, color: '#6b3fd4', fontStyle: 'italic' }}>
                (note sans contenu)
              </div>
            )}
            <div style={S.btnRow}>
              <button style={{ ...S.btn, ...S.btnSecondary }} onClick={goListNotes}>← Retour</button>
              <button style={S.btn} onClick={openPanel}>Panel</button>
            </div>
          </>
        );
      default:
        return null;
    }
  }

  if (!visible) return null;

  const S = getStyles(bubblePos.position, bubblePos.align);

  return (
    <div style={S.root}>
      <div style={S.bubble}>
        <button style={S.close} onClick={close} title="Fermer">✕</button>
        <Typewriter
          text={message}
          onDone={() => setTyped(true)}
          resetKey={twKey}
          key={twKey}
        />
        {renderButtons(S)}
        <div style={S.tail} />
      </div>
    </div>
  );
}
