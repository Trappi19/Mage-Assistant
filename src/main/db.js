require('dotenv').config();
const mysql = require('mysql2/promise');

let pool = null;

async function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host:     process.env.DB_HOST     || 'localhost',
      port:     parseInt(process.env.DB_PORT) || 3306,
      user:     process.env.DB_USER     || 'sevan',
      password: process.env.DB_PASSWORD || 'rootroot',
      database: process.env.DB_NAME     || 'mage_assistant',
      waitForConnections: true,
      connectionLimit:    10,
    });
  }
  return pool;
}

// --- CRUD Notes ---

async function getAllNotes() {
  const db = await getPool();
  const [rows] = await db.query(
    'SELECT id, titre, contenu, created_at, updated_at FROM notes ORDER BY created_at DESC'
  );
  return rows;
}

async function createNote({ titre, contenu }) {
  const db = await getPool();
  const [result] = await db.query(
    'INSERT INTO notes (titre, contenu) VALUES (?, ?)',
    [titre, contenu || '']
  );
  const [rows] = await db.query('SELECT * FROM notes WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function updateNote({ id, titre, contenu }) {
  const db = await getPool();
  await db.query(
    'UPDATE notes SET titre = ?, contenu = ? WHERE id = ?',
    [titre, contenu || '', id]
  );
  const [rows] = await db.query('SELECT * FROM notes WHERE id = ?', [id]);
  return rows[0];
}

async function deleteNote(id) {
  const db = await getPool();
  await db.query('DELETE FROM notes WHERE id = ?', [id]);
  return { success: true };
}

module.exports = { getAllNotes, createNote, updateNote, deleteNote };
