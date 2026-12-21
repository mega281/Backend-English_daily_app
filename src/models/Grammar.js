const { randomUUID } = require('node:crypto');
const { query } = require('../configs/database');

function parseExamples(value) {
  return Array.isArray(value) ? value : JSON.parse(value || '[]');
}

function normalize(row) {
  if (!row || row.examples === undefined) {
    return row || null;
  }
  return { ...row, examples: parseExamples(row.examples) };
}

async function findAll() {
  const rows = await query(
    `SELECT id, title, level, explanation, structure
     FROM grammars ORDER BY level, title`,
    [],
    'grammars.findAll',
  );
  return rows.map(normalize);
}

async function findById(id) {
  const rows = await query(
    `SELECT id, title, level, explanation, structure, examples
     FROM grammars WHERE id = ? LIMIT 1`,
    [id],
    'grammars.findById',
  );
  return normalize(rows[0]);
}

async function create(data) {
  const id = data.id || randomUUID();
  await query(
    `INSERT INTO grammars (id, title, level, explanation, structure, examples)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, data.title, data.level, data.explanation, data.structure, JSON.stringify(data.examples || [])],
    'grammars.create',
  );
  return findById(id);
}

async function update(id, data) {
  const columns = {
    title: 'title',
    level: 'level',
    explanation: 'explanation',
    structure: 'structure',
    examples: 'examples',
  };
  const fields = Object.keys(data).filter((field) => columns[field]);
  if (fields.length > 0) {
    const assignments = fields.map((field) => `${columns[field]} = ?`).join(', ');
    const values = fields.map((field) => (
      field === 'examples' ? JSON.stringify(data[field]) : data[field]
    ));
    await query(
      `UPDATE grammars SET ${assignments} WHERE id = ?`,
      [...values, id],
      'grammars.update',
    );
  }
  return findById(id);
}

async function deleteById(id) {
  const result = await query(
    'DELETE FROM grammars WHERE id = ?',
    [id],
    'grammars.deleteById',
  );
  return result.affectedRows > 0;
}

module.exports = { create, deleteById, findAll, findById, update };
