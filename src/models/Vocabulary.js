const { randomUUID } = require('node:crypto');
const { query, withTransaction } = require('../configs/database');

const vocabularyColumns = `
  v.id,
  v.word,
  v.meaning,
  v.pronunciation,
  v.audio_url AS audioUrl,
  v.part_of_speech AS partOfSpeech,
  v.synonyms,
  v.word_forms AS wordForms,
  v.examples,
  v.level,
  vt.topic_id AS topicId
`;

function parseJson(value, fallback = []) {
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value === 'string') {
    return JSON.parse(value);
  }
  return fallback;
}

function groupVocabularyRows(rows) {
  const byId = new Map();
  for (const row of rows) {
    let vocabulary = byId.get(row.id);
    if (!vocabulary) {
      vocabulary = {
        id: row.id,
        word: row.word,
        meaning: row.meaning,
        pronunciation: row.pronunciation,
        audioUrl: row.audioUrl,
        partOfSpeech: row.partOfSpeech,
        synonyms: parseJson(row.synonyms),
        wordForms: parseJson(row.wordForms),
        examples: parseJson(row.examples),
        level: row.level,
        groups: [],
      };
      byId.set(row.id, vocabulary);
    }
    if (row.topicId && !vocabulary.groups.includes(row.topicId)) {
      vocabulary.groups.push(row.topicId);
    }
  }
  return [...byId.values()];
}

function paginationSql(limit, offset) {
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100
    || !Number.isSafeInteger(offset) || offset < 0) {
    throw new RangeError('Invalid vocabulary pagination parameters');
  }
  return `LIMIT ${limit} OFFSET ${offset}`;
}

async function findAll() {
  const rows = await query(
    `SELECT ${vocabularyColumns}
     FROM vocabularies v
     LEFT JOIN vocabulary_topics vt ON vt.vocabulary_id = v.id
     ORDER BY v.word, vt.topic_id`,
    [],
    'vocabularies.findAll',
  );
  return groupVocabularyRows(rows);
}

async function findAllPage(limit, offset) {
  const [rows, countRows] = await Promise.all([
    query(
      `SELECT ${vocabularyColumns}
       FROM (
         SELECT id FROM vocabularies
         ORDER BY word, id
         ${paginationSql(limit, offset)}
       ) page
       INNER JOIN vocabularies v ON v.id = page.id
       LEFT JOIN vocabulary_topics vt ON vt.vocabulary_id = v.id
       ORDER BY v.word, v.id, vt.topic_id`,
      [],
      'vocabularies.findAllPage',
    ),
    query(
      'SELECT COUNT(*) AS total FROM vocabularies',
      [],
      'vocabularies.countAll',
    ),
  ]);
  const items = groupVocabularyRows(rows);
  const total = Number(countRows[0].total);
  return { items, total, limit, offset, hasMore: offset + items.length < total };
}

async function findById(id) {
  const rows = await query(
    `SELECT ${vocabularyColumns}
     FROM vocabularies v
     LEFT JOIN vocabulary_topics vt ON vt.vocabulary_id = v.id
     WHERE v.id = ?
     ORDER BY vt.topic_id`,
    [id],
    'vocabularies.findById',
  );
  return groupVocabularyRows(rows)[0] || null;
}

async function findByTopicSlug(titleSlug) {
  const rows = await query(
    `SELECT ${vocabularyColumns}
     FROM topics t
     INNER JOIN vocabulary_topics topic_items ON topic_items.topic_id = t.id
     INNER JOIN vocabulary_topics vt ON vt.vocabulary_id = topic_items.vocabulary_id
     INNER JOIN vocabularies v ON v.id = vt.vocabulary_id
     WHERE t.title_slug = ?
     ORDER BY v.word, vt.topic_id`,
    [titleSlug],
    'vocabularies.findByTopicSlug',
  );

  return groupVocabularyRows(rows);
}

async function findByTopicPage(topicId, limit, offset) {
  const [rows, countRows] = await Promise.all([
    query(
      `SELECT ${vocabularyColumns}
       FROM (
         SELECT v.id
         FROM vocabulary_topics topic_items
         INNER JOIN vocabularies v ON v.id = topic_items.vocabulary_id
         WHERE topic_items.topic_id = ?
         ORDER BY v.word, v.id
         ${paginationSql(limit, offset)}
       ) page
       INNER JOIN vocabularies v ON v.id = page.id
       LEFT JOIN vocabulary_topics vt
         ON vt.vocabulary_id = v.id AND vt.topic_id = ?
       ORDER BY v.word, v.id, vt.topic_id`,
      [topicId, topicId],
      'vocabularies.findByTopicPage',
    ),
    query(
      'SELECT COUNT(*) AS total FROM vocabulary_topics WHERE topic_id = ?',
      [topicId],
      'vocabularies.countByTopic',
    ),
  ]);
  const items = groupVocabularyRows(rows);
  const total = Number(countRows[0].total);
  return { items, total, limit, offset, hasMore: offset + items.length < total };
}

async function findByTopicAndId(titleSlug, id) {
  const rows = await query(
    `SELECT v.id, v.word, v.meaning, v.pronunciation,
            v.audio_url AS audioUrl, v.part_of_speech AS partOfSpeech,
            v.synonyms, v.word_forms AS wordForms, v.examples, v.level
     FROM topics t
     INNER JOIN vocabulary_topics vt ON vt.topic_id = t.id
     INNER JOIN vocabularies v ON v.id = vt.vocabulary_id
     WHERE t.title_slug = ? AND v.id = ?
     LIMIT 1`,
    [titleSlug, id],
    'vocabularies.findByTopicAndId',
  );
  if (!rows[0]) {
    return null;
  }
  const row = rows[0];
  return {
    ...row,
    synonyms: parseJson(row.synonyms),
    wordForms: parseJson(row.wordForms),
    examples: parseJson(row.examples),
  };
}

const columnMap = {
  word: 'word',
  meaning: 'meaning',
  pronunciation: 'pronunciation',
  audioUrl: 'audio_url',
  partOfSpeech: 'part_of_speech',
  synonyms: 'synonyms',
  wordForms: 'word_forms',
  examples: 'examples',
  level: 'level',
};

function toDatabaseValue(field, value) {
  return ['synonyms', 'wordForms', 'examples'].includes(field)
    ? JSON.stringify(value)
    : value;
}

async function create(data) {
  const id = data.id || randomUUID();
  await withTransaction(async (transaction) => {
    await transaction.query(
      `INSERT INTO vocabularies
       (id, word, meaning, pronunciation, audio_url, part_of_speech,
        synonyms, word_forms, examples, level)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        data.word,
        data.meaning,
        data.pronunciation || null,
        data.audioUrl || null,
        data.partOfSpeech || null,
        JSON.stringify(data.synonyms || []),
        JSON.stringify(data.wordForms || []),
        JSON.stringify(data.examples || []),
        data.level,
      ],
      'vocabularies.create',
    );

    for (const topicId of data.groups || []) {
      await transaction.query(
        'INSERT INTO vocabulary_topics (vocabulary_id, topic_id) VALUES (?, ?)',
        [id, topicId],
        'vocabulary_topics.create',
      );
    }
  });
  return findById(id);
}

async function update(id, data) {
  const fields = Object.keys(data).filter((field) => columnMap[field]);
  await withTransaction(async (transaction) => {
    if (fields.length > 0) {
      const assignments = fields.map((field) => `${columnMap[field]} = ?`).join(', ');
      const values = fields.map((field) => toDatabaseValue(field, data[field]));
      await transaction.query(
        `UPDATE vocabularies SET ${assignments} WHERE id = ?`,
        [...values, id],
        'vocabularies.update',
      );
    }

    if (Object.prototype.hasOwnProperty.call(data, 'groups')) {
      await transaction.query(
        'DELETE FROM vocabulary_topics WHERE vocabulary_id = ?',
        [id],
        'vocabulary_topics.deleteForVocabulary',
      );
      for (const topicId of data.groups) {
        await transaction.query(
          'INSERT INTO vocabulary_topics (vocabulary_id, topic_id) VALUES (?, ?)',
          [id, topicId],
          'vocabulary_topics.create',
        );
      }
    }
  });
  return findById(id);
}

async function deleteById(id) {
  const result = await query(
    'DELETE FROM vocabularies WHERE id = ?',
    [id],
    'vocabularies.deleteById',
  );
  return result.affectedRows > 0;
}

module.exports = {
  create,
  deleteById,
  findAll,
  findAllPage,
  findById,
  findByTopicAndId,
  findByTopicSlug,
  findByTopicPage,
  update,
};
