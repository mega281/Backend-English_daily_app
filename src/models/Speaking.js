const { randomUUID } = require('node:crypto');
const { query } = require('../configs/database');

function assemblePrompts(rows) {
  const prompts = new Map();
  for (const row of rows) {
    let prompt = prompts.get(row.id);
    if (!prompt) {
      prompt = {
        id: row.id,
        title: row.title,
        prompt: row.prompt,
        hint: row.hint,
        level: row.level,
        vocabularyHints: [],
      };
      prompts.set(row.id, prompt);
    }
    if (row.vocabularyId) {
      prompt.vocabularyHints.push({
        id: row.vocabularyId,
        word: row.word,
        meaning: row.meaning,
      });
    }
  }
  return [...prompts.values()];
}

async function findAll() {
  const rows = await query(
    `SELECT s.id, s.title, s.prompt, s.hint, s.level,
            v.id AS vocabularyId, v.word, v.meaning
     FROM speaking s
     LEFT JOIN speaking_vocabulary_hints h ON h.speaking_id = s.id
     LEFT JOIN vocabularies v ON v.id = h.vocabulary_id
     ORDER BY s.level, s.title, s.id`,
    [],
    'speaking.findAll',
  );
  return assemblePrompts(rows);
}

async function findById(id) {
  const rows = await query(
    `SELECT s.id, s.title, s.prompt, s.hint, s.level,
            v.id AS vocabularyId, v.word, v.meaning
     FROM speaking s
     LEFT JOIN speaking_vocabulary_hints h ON h.speaking_id = s.id
     LEFT JOIN vocabularies v ON v.id = h.vocabulary_id
     WHERE s.id = ?
     ORDER BY v.word`,
    [id],
    'speaking.findById',
  );
  return assemblePrompts(rows)[0] || null;
}

async function createAttempt(userId, speakingId, evaluation) {
  const id = randomUUID();
  await query(
    `INSERT INTO speaking_attempts
     (id, user_id, speaking_id, average, pronunciation, grammar, fluency,
      vocabulary, ai_scored, transcript, feedback)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      userId,
      speakingId,
      evaluation.score,
      evaluation.pronunciation,
      evaluation.grammar,
      evaluation.fluency,
      evaluation.vocabulary,
      evaluation.aiScored,
      evaluation.transcript,
      evaluation.feedback === null ? null : JSON.stringify(evaluation.feedback),
    ],
    'speakingAttempts.create',
  );
  return {
    id,
    speakingId,
    ...evaluation,
    createdAt: new Date().toISOString(),
  };
}

async function findAttemptsByUser(userId) {
  const rows = await query(
    `SELECT a.id, a.speaking_id AS speakingId, s.title, a.average AS score,
            a.ai_scored AS aiScored,
            a.created_at AS createdAt
     FROM speaking_attempts a
     INNER JOIN speaking s ON s.id = a.speaking_id
     WHERE a.user_id = ?
     ORDER BY a.created_at DESC, a.id DESC`,
    [userId],
    'speakingAttempts.findByUser',
  );
  return rows.map((row) => ({
    ...row,
    score: Number(row.score),
    aiScored: Number(row.aiScored) === 1,
  }));
}

module.exports = { createAttempt, findAll, findAttemptsByUser, findById };
