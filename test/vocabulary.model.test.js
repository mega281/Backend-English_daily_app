const { test } = require('node:test');
const assert = require('node:assert/strict');
const database = require('../src/configs/database');

test('Vocabulary pagination uses validated integer literals for TiDB LIMIT', async (t) => {
  const calls = [];
  t.mock.method(database, 'query', async (sql, values, label) => {
    calls.push({ sql, values, label });
    return label === 'vocabularies.countAll' || label === 'vocabularies.countByTopic'
      ? [{ total: 0 }]
      : [];
  });

  const modelPath = require.resolve('../src/models/Vocabulary');
  delete require.cache[modelPath];
  const Vocabulary = require(modelPath);
  t.after(() => delete require.cache[modelPath]);

  await Vocabulary.findAllPage(20, 10);
  await Vocabulary.findByTopicPage('topic_test', 25, 5);

  const allPageQuery = calls.find(({ label }) => label === 'vocabularies.findAllPage');
  assert.match(allPageQuery.sql, /LIMIT 20 OFFSET 10/);
  assert.doesNotMatch(allPageQuery.sql, /LIMIT \?/);
  assert.deepEqual(allPageQuery.values, []);

  const topicPageQuery = calls.find(({ label }) => label === 'vocabularies.findByTopicPage');
  assert.match(topicPageQuery.sql, /LIMIT 25 OFFSET 5/);
  assert.doesNotMatch(topicPageQuery.sql, /LIMIT \?/);
  assert.deepEqual(topicPageQuery.values, ['topic_test', 'topic_test']);

  await assert.rejects(Vocabulary.findAllPage(1, Number.MAX_SAFE_INTEGER + 1), RangeError);
});
