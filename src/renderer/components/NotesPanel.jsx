import React, { useEffect, useState } from 'react';

const emptyForm = { titre: '', contenu: '' };

function formatDate(raw) {
  if (!raw) return '';
  const d = new Date(raw);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function NotesPanel({ onClose }) {
  const [notes, setNotes]       = useState([]);
  const [form, setForm]         = useState(emptyForm);
  const [selected, setSelected] = useState(null); // note en cours d'édition
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  useEffect(() => {
    loadNotes();
  }, []);

  async function loadNotes() {
    setLoading(true);
    const res = await window.api.notes.getAll();
    setLoading(false);
    if (res?.error) { setError(res.error); return; }
    setNotes(res);
  }

  function selectNote(note) {
    setSelected(note.id);
    setForm({ titre: note.titre, contenu: note.contenu || '' });
    setError('');
  }

  function newNote() {
    setSelected(null);
    setForm(emptyForm);
    setError('');
  }

  async function handleSave() {
    if (!form.titre.trim()) { setError('Le titre est requis.'); return; }
    setLoading(true);
    let res;
    if (selected) {
      res = await window.api.notes.update({ id: selected, ...form });
    } else {
      res = await window.api.notes.create(form);
    }
    setLoading(false);
    if (res?.error) { setError(res.error); return; }
    setSelected(null);
    setForm(emptyForm);
    await loadNotes();
  }

  async function handleDelete(id) {
    if (!window.confirm('Supprimer cette note ?')) return;
    await window.api.notes.delete(id);
    if (selected === id) { setSelected(null); setForm(emptyForm); }
    await loadNotes();
  }

  return (
    <div className="notes-panel">
      <h2>📝 Mes notes</h2>

      {error && <div className="error-msg">{error}</div>}

      {/* Formulaire */}
      <div className="note-form">
        <input
          type="text"
          placeholder="Titre de la note"
          value={form.titre}
          onChange={e => setForm(f => ({ ...f, titre: e.target.value }))}
        />
        <textarea
          placeholder="Contenu..."
          value={form.contenu}
          onChange={e => setForm(f => ({ ...f, contenu: e.target.value }))}
        />
        <div className="btn-row">
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
            {selected ? 'Mettre à jour' : 'Ajouter'}
          </button>
          {selected && (
            <button className="btn btn-secondary" onClick={newNote}>Annuler</button>
          )}
        </div>
      </div>

      {/* Liste */}
      <div className="notes-list">
        {loading && <div style={{ color: '#94a3b8', fontSize: 11 }}>Chargement…</div>}
        {!loading && notes.length === 0 && (
          <div style={{ color: '#6b7280', fontSize: 11, textAlign: 'center', marginTop: 20 }}>
            Aucune note pour l'instant.<br />Crée-en une !
          </div>
        )}
        {notes.map(note => (
          <div
            key={note.id}
            className={`note-card${selected === note.id ? ' selected' : ''}`}
            onClick={() => selectNote(note)}
          >
            <h3>{note.titre}</h3>
            <p>{note.contenu || <em style={{ color: '#4b5563' }}>Vide</em>}</p>
            <div className="note-date">{formatDate(note.updated_at)}</div>
            <div className="note-actions">
              <button
                className="btn btn-danger"
                style={{ flex: 'none', padding: '3px 8px' }}
                onClick={e => { e.stopPropagation(); handleDelete(note.id); }}
              >
                Suppr.
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        className="btn btn-secondary"
        onClick={onClose}
        style={{ marginTop: 4, fontSize: 10, padding: '3px 8px', width: 'auto', alignSelf: 'flex-end' }}
      >
        ✕ Fermer
      </button>
    </div>
  );
}
