const { query } = require('../configs/database');

const progressTables = {
  vocabulary: { table: 'vocabulary_progress', contentColumn: 'vocabulary_id' },
  grammar: { table: 'grammar_progress', contentColumn: 'grammar_id' },
  sentence: { table: 'sentence_progress', contentColumn: 'sentence_id' },
};

function getTable(type) {
  const mapping = progressTables[type];
  if (!mapping) {
    throw new Error(`Unknown progress type: ${type}`);
  }
  return mapping;
}

async function getAll(type, userId) {
  const { table, contentColumn } = getTable(type);
  const rows = await query(
    `SELECT ${contentColumn} AS contentId
     FROM ${table} WHERE user_id = ? ORDER BY learned_at`,
    [userId],
    `progress.${type}.getAll`,
  );
  return rows.map((row) => row.contentId);
}

async function getVocabularyLevelStats(userId) {
  const rows = await query(
    `SELECT v.level,
            COUNT(*) AS total,
            SUM(vp.vocabulary_id IS NOT NULL) AS learned
     FROM vocabularies v
     LEFT JOIN vocabulary_progress vp
       ON vp.vocabulary_id = v.id AND vp.user_id = ?
     GROUP BY v.level`,
    [userId],
    'progress.vocabulary.levelStats',
  );
  return rows.map((row) => ({
    level: row.level,
    total: Number(row.total),
    learned: Number(row.learned),
  }));
}

async function add(type, userId, contentId) {
  const { table, contentColumn } = getTable(type);
  await query(
    `INSERT IGNORE INTO ${table} (user_id, ${contentColumn}) VALUES (?, ?)`,
    [userId, contentId],
    `progress.${type}.add`,
  );
  return getAll(type, userId);
}

async function clear(type, userId) {
  const { table } = getTable(type);
  await query(
    `DELETE FROM ${table} WHERE user_id = ?`,
    [userId],
    `progress.${type}.clear`,
  );
  return [];
}

module.exports = { add, clear, getAll, getVocabularyLevelStats };
