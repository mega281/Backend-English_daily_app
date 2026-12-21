const { query } = require('../configs/database');
const { randomUUID } = require('node:crypto');

async function findAll() {
  return query(
    `SELECT t.id, t.title, t.title_slug,
            COUNT(vt.vocabulary_id) AS quantity
     FROM topics t
     LEFT JOIN vocabulary_topics vt ON vt.topic_id = t.id
     GROUP BY t.id, t.title, t.title_slug
     ORDER BY t.title`,
    [],
    'topics.findAll',
  );
}

async function findBySlug(titleSlug) {
  const rows = await query(
    'SELECT id, title, title_slug FROM topics WHERE title_slug = ? LIMIT 1',
    [titleSlug],
    'topics.findBySlug',
  );
  return rows[0] || null;
}

async function create({ title, titleSlug }) {
  const id = randomUUID();
  await query(
    'INSERT INTO topics (id, title, title_slug) VALUES (?, ?, ?)',
    [id, title, titleSlug],
    'topics.create',
  );
  return { id, title, title_slug: titleSlug };
}

async function update(titleSlug, { title, nextTitleSlug }) {
  const result = await query(
    'UPDATE topics SET title = ?, title_slug = ? WHERE title_slug = ?',
    [title, nextTitleSlug, titleSlug],
    'topics.update',
  );
  if (result.affectedRows === 0) {
    return findBySlug(titleSlug);
  }
  return findBySlug(nextTitleSlug);
}

async function deleteBySlug(titleSlug) {
  const result = await query(
    'DELETE FROM topics WHERE title_slug = ?',
    [titleSlug],
    'topics.deleteBySlug',
  );
  return result.affectedRows > 0;
}

module.exports = { create, deleteBySlug, findAll, findBySlug, update };
