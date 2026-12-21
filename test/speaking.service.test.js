const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const Speaking = require('../src/models/Speaking');
const speakingService = require('../src/services/content/speaking.service');

const prompt = {
  id: 'speaking_test',
  title: 'Test prompt',
  prompt: 'Describe a place you enjoy.',
  level: 'A2',
};

test('Speaking saves an explicitly unscored attempt when AI is skipped', async (t) => {
  const previousApiKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  t.after(() => {
    if (previousApiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousApiKey;
  });

  t.mock.method(Speaking, 'findById', async () => prompt);
  t.mock.method(Speaking, 'createAttempt', async (userId, speakingId, evaluation) => ({
    id: 'speaking_attempt_test',
    speakingId,
    ...evaluation,
  }));

  const attempt = await speakingService.submitAttempt(
    'user_test',
    prompt.id,
    undefined,
    { skipAI: true },
  );

  assert.equal(attempt.aiScored, false);
  assert.equal(attempt.score, 0);
  assert.equal(attempt.transcript, null);
  assert.equal(attempt.title, prompt.title);
});

test('Speaking saves an unscored attempt when Gemini is not configured', async (t) => {
  const previousApiKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  t.after(() => {
    if (previousApiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousApiKey;
  });

  const audioPath = path.join(os.tmpdir(), `english-daily-test-${randomUUID()}.m4a`);
  await fs.writeFile(audioPath, 'temporary audio placeholder');
  t.mock.method(Speaking, 'findById', async () => prompt);
  t.mock.method(Speaking, 'createAttempt', async (userId, speakingId, evaluation) => ({
    id: 'speaking_attempt_without_ai',
    speakingId,
    ...evaluation,
  }));

  const attempt = await speakingService.submitAttempt(
    'user_test',
    prompt.id,
    { path: audioPath, mimetype: 'audio/mp4' },
    {},
  );

  assert.equal(attempt.aiScored, false);
  assert.equal(attempt.feedback, null);
  await assert.rejects(fs.access(audioPath), { code: 'ENOENT' });
});

test('Speaking removes uploaded audio when the prompt does not exist', async (t) => {
  const audioPath = path.join(os.tmpdir(), `english-daily-test-${randomUUID()}.m4a`);
  await fs.writeFile(audioPath, 'temporary audio placeholder');
  t.mock.method(Speaking, 'findById', async () => null);

  await assert.rejects(
    speakingService.submitAttempt(
      'user_test',
      'missing_prompt',
      { path: audioPath, mimetype: 'audio/mp4' },
      {},
    ),
    (error) => error.statusCode === 404,
  );
  await assert.rejects(fs.access(audioPath), { code: 'ENOENT' });
});

test('Speaking removes uploaded audio when database persistence fails', async (t) => {
  const audioPath = path.join(os.tmpdir(), `english-daily-test-${randomUUID()}.m4a`);
  await fs.writeFile(audioPath, 'temporary audio placeholder');
  t.mock.method(Speaking, 'findById', async () => prompt);
  t.mock.method(Speaking, 'createAttempt', async () => {
    throw new Error('Database unavailable');
  });

  await assert.rejects(
    speakingService.submitAttempt(
      'user_test',
      prompt.id,
      { path: audioPath, mimetype: 'audio/mp4' },
      { skipAI: true },
    ),
    /Database unavailable/,
  );
  await assert.rejects(fs.access(audioPath), { code: 'ENOENT' });
});
