const { randomUUID } = require('node:crypto');
const { query, withTransaction } = require('../configs/database');

async function findAll() {
  const [lessons, scripts, questions] = await Promise.all([
    query(
      `SELECT id, title, level, audio_url AS audioUrl
       FROM listenings ORDER BY level, title, id`,
      [],
      'listenings.findAll',
    ),
    query(
      `SELECT listening_id AS listeningId, line_order AS lineOrder,
              text, voice_id AS voiceId
       FROM listening_scripts ORDER BY listening_id, line_order`,
      [],
      'listeningScripts.findAll',
    ),
    query(
      `SELECT q.listening_id AS listeningId, q.question_order AS questionOrder,
              q.question, o.option_order AS optionOrder, o.option_text AS optionText
       FROM listening_questions q
       LEFT JOIN listening_question_options o ON o.question_id = q.id
       ORDER BY q.listening_id, q.question_order, o.option_order`,
      [],
      'listeningQuestions.findAllPublic',
    ),
  ]);
  return assembleLessons(lessons, scripts, questions);
}

function assembleLessons(lessons, scripts, questionRows) {
  const byId = new Map(lessons.map((lesson) => [
    lesson.id,
    { ...lesson, script: [], questions: [] },
  ]));
  for (const line of scripts) {
    byId.get(line.listeningId)?.script.push({
      text: line.text,
      voiceId: line.voiceId,
    });
  }
  for (const row of questionRows) {
    const lesson = byId.get(row.listeningId);
    if (!lesson) continue;
    let question = lesson.questions[row.questionOrder];
    if (!question) {
      question = {
        question: row.question,
        options: [],
      };
      lesson.questions[row.questionOrder] = question;
    }
    if (row.optionText !== null) question.options.push(row.optionText);
  }
  return [...byId.values()];
}

async function findById(id, includeAnswers = false) {
  const answerColumn = includeAnswers ? ', q.answer' : '';
  const [lessons, scripts, questions] = await Promise.all([
    query(
      `SELECT id, title, level, audio_url AS audioUrl
       FROM listenings WHERE id = ? LIMIT 1`,
      [id],
      'listenings.findById',
    ),
    query(
      `SELECT listening_id AS listeningId, line_order AS lineOrder,
              text, voice_id AS voiceId
       FROM listening_scripts WHERE listening_id = ? ORDER BY line_order`,
      [id],
      'listeningScripts.findByListeningId',
    ),
    query(
      `SELECT q.listening_id AS listeningId, q.question_order AS questionOrder,
              q.question${answerColumn},
              o.option_order AS optionOrder, o.option_text AS optionText
       FROM listening_questions q
       LEFT JOIN listening_question_options o ON o.question_id = q.id
       WHERE q.listening_id = ?
       ORDER BY q.question_order, o.option_order`,
      [id],
      includeAnswers ? 'listeningQuestions.findByListeningIdWithAnswers' : 'listeningQuestions.findByListeningIdPublic',
    ),
  ]);
  if (!lessons[0]) return null;
  const lesson = assembleLessons(lessons, scripts, questions)[0];
  if (includeAnswers) {
    for (const row of questions) {
      lesson.questions[row.questionOrder].answer = row.answer;
    }
  }
  return lesson;
}

async function createAttempt(userId, listeningId, score, results) {
  const id = randomUUID();
  await withTransaction(async (transaction) => {
    await transaction.query(
      `INSERT INTO listening_attempts (id, user_id, listening_id, score)
       VALUES (?, ?, ?, ?)`,
      [id, userId, listeningId, score],
      'listeningAttempts.create',
    );
    for (const result of results) {
      await transaction.query(
        `INSERT INTO listening_attempt_answers
         (attempt_id, question_index, answer, is_correct)
         VALUES (?, ?, ?, ?)`,
        [id, result.questionIndex, result.answer, result.isCorrect],
        'listeningAttemptAnswers.create',
      );
    }
  });
  return { id, listeningId, score, results };
}

async function findAttemptsByUser(userId) {
  const rows = await query(
    `SELECT a.id, a.listening_id AS listeningId, l.title, a.score,
            a.created_at AS createdAt,
            COUNT(aa.question_index) AS totalQuestions
     FROM listening_attempts a
     INNER JOIN listenings l ON l.id = a.listening_id
     LEFT JOIN listening_attempt_answers aa ON aa.attempt_id = a.id
     WHERE a.user_id = ?
     GROUP BY a.id, l.id
     ORDER BY a.created_at DESC, a.id DESC`,
    [userId],
    'listeningAttempts.findByUser',
  );
  return rows.map((row) => {
    const score = Number(row.score);
    const totalQuestions = Number(row.totalQuestions);
    return {
      id: row.id,
      listeningId: row.listeningId,
      title: row.title,
      score,
      totalQuestions,
      accuracy: totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0,
      createdAt: row.createdAt,
    };
  });
}

module.exports = { createAttempt, findAll, findAttemptsByUser, findById };
