const { randomUUID } = require('node:crypto');
const { query, withTransaction } = require('../configs/database');

async function findAll() {
  return query(
    'SELECT id, sentence, meaning FROM sentences ORDER BY id',
    [],
    'sentences.findAll',
  );
}

async function findById(id) {
  const rows = await query(
    'SELECT id, sentence, meaning, level FROM sentences WHERE id = ? LIMIT 1',
    [id],
    'sentences.findById',
  );
  if (!rows[0]) {
    return null;
  }
  const [vocabularyRows, grammarRows] = await Promise.all([
    query(
      'SELECT vocabulary_id AS id FROM sentence_vocabularies WHERE sentence_id = ? ORDER BY vocabulary_id',
      [id],
      'sentences.findVocabularyReferences',
    ),
    query(
      'SELECT grammar_id AS id FROM sentence_grammars WHERE sentence_id = ? ORDER BY grammar_id',
      [id],
      'sentences.findGrammarReferences',
    ),
  ]);
  return {
    ...rows[0],
    vocabularyIds: vocabularyRows.map((row) => row.id),
    grammarIds: grammarRows.map((row) => row.id),
  };
}

async function insertReferences(transaction, sentenceId, data) {
  for (const vocabularyId of data.vocabularyIds || []) {
    await transaction.query(
      'INSERT INTO sentence_vocabularies (sentence_id, vocabulary_id) VALUES (?, ?)',
      [sentenceId, vocabularyId],
      'sentence_vocabularies.create',
    );
  }
  for (const grammarId of data.grammarIds || []) {
    await transaction.query(
      'INSERT INTO sentence_grammars (sentence_id, grammar_id) VALUES (?, ?)',
      [sentenceId, grammarId],
      'sentence_grammars.create',
    );
  }
}

async function create(data) {
  const id = data.id || randomUUID();
  await withTransaction(async (transaction) => {
    await transaction.query(
      'INSERT INTO sentences (id, sentence, meaning, level) VALUES (?, ?, ?, ?)',
      [id, data.sentence, data.meaning, data.level],
      'sentences.create',
    );
    await insertReferences(transaction, id, data);
  });
  return findById(id);
}

async function update(id, data) {
  const columns = { sentence: 'sentence', meaning: 'meaning', level: 'level' };
  const fields = Object.keys(data).filter((field) => columns[field]);
  await withTransaction(async (transaction) => {
    if (fields.length > 0) {
      const assignments = fields.map((field) => `${columns[field]} = ?`).join(', ');
      await transaction.query(
        `UPDATE sentences SET ${assignments} WHERE id = ?`,
        [...fields.map((field) => data[field]), id],
        'sentences.update',
      );
    }

    if (Object.prototype.hasOwnProperty.call(data, 'vocabularyIds')) {
      await transaction.query(
        'DELETE FROM sentence_vocabularies WHERE sentence_id = ?',
        [id],
        'sentence_vocabularies.clear',
      );
      for (const vocabularyId of data.vocabularyIds) {
        await transaction.query(
          'INSERT INTO sentence_vocabularies (sentence_id, vocabulary_id) VALUES (?, ?)',
          [id, vocabularyId],
          'sentence_vocabularies.create',
        );
      }
    }

    if (Object.prototype.hasOwnProperty.call(data, 'grammarIds')) {
      await transaction.query(
        'DELETE FROM sentence_grammars WHERE sentence_id = ?',
        [id],
        'sentence_grammars.clear',
      );
      for (const grammarId of data.grammarIds) {
        await transaction.query(
          'INSERT INTO sentence_grammars (sentence_id, grammar_id) VALUES (?, ?)',
          [id, grammarId],
          'sentence_grammars.create',
        );
      }
    }
  });
  return findById(id);
}

async function deleteById(id) {
  const result = await query(
    'DELETE FROM sentences WHERE id = ?',
    [id],
    'sentences.deleteById',
  );
  return result.affectedRows > 0;
}

module.exports = { create, deleteById, findAll, findById, update };
