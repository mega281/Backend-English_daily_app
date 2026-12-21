const { test } = require('node:test');
const assert = require('node:assert/strict');
const Listening = require('../src/models/Listening');
const listeningService = require('../src/services/content/listening.service');

const lesson = {
  id: 'listening_test',
  title: 'Test lesson',
  questions: [
    { question: 'Where?', options: ['At home', 'At school'], answer: 'At home' },
    { question: 'When?', options: ['Today', 'Tomorrow'], answer: 'Tomorrow' },
  ],
};

test('Listening grades answers on the server and stores the calculated score', async (t) => {
  t.mock.method(Listening, 'findById', async () => lesson);
  t.mock.method(Listening, 'createAttempt', async (userId, listeningId, score, results) => ({
    id: 'attempt_test',
    userId,
    listeningId,
    score,
    results,
  }));

  const attempt = await listeningService.submitAttempt('user_test', lesson.id, {
    results: [
      { questionIndex: 0, answer: 'At home' },
      { questionIndex: 1, answer: 'Today' },
    ],
  });

  assert.equal(attempt.score, 1);
  assert.equal(attempt.totalQuestions, 2);
  assert.equal(attempt.accuracy, 50);
  assert.deepEqual(
    attempt.results.map((result) => result.isCorrect),
    [true, false],
  );
  assert.equal(attempt.results[1].correctAnswer, 'Tomorrow');
});

test('Listening rejects missing answers before saving an attempt', async (t) => {
  t.mock.method(Listening, 'findById', async () => lesson);
  const createAttempt = t.mock.method(Listening, 'createAttempt', async () => {
    throw new Error('Attempt should not be saved');
  });

  await assert.rejects(
    listeningService.submitAttempt('user_test', lesson.id, {
      results: [{ questionIndex: 0, answer: 'At home' }],
    }),
    (error) => error.statusCode === 400,
  );
  assert.equal(createAttempt.mock.callCount(), 0);
});

test('Listening rejects answers that are not lesson options', async (t) => {
  t.mock.method(Listening, 'findById', async () => lesson);
  const createAttempt = t.mock.method(Listening, 'createAttempt', async () => null);

  await assert.rejects(
    listeningService.submitAttempt('user_test', lesson.id, {
      results: [
        { questionIndex: 0, answer: 'At the beach' },
        { questionIndex: 1, answer: 'Tomorrow' },
      ],
    }),
    (error) => error.statusCode === 400,
  );
  assert.equal(createAttempt.mock.callCount(), 0);
});

test('Listening rejects duplicate question indexes', async (t) => {
  t.mock.method(Listening, 'findById', async () => lesson);
  const createAttempt = t.mock.method(Listening, 'createAttempt', async () => null);

  await assert.rejects(
    listeningService.submitAttempt('user_test', lesson.id, {
      results: [
        { questionIndex: 0, answer: 'At home' },
        { questionIndex: 0, answer: 'At school' },
      ],
    }),
    (error) => error.statusCode === 400,
  );
  assert.equal(createAttempt.mock.callCount(), 0);
});
