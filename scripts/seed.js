require('dotenv').config();
const fs = require('node:fs/promises');
const path = require('node:path');
const { closeDatabase, connectDatabase, withTransaction } = require('../src/configs/database');
const { vocabularyExpansion } = require('../src/data/vocabulary-expansion');
const listeningExpansion = require('../src/data/listening-expansion');

function chunks(items, size) {
  const result = [];
  for (let index = 0; index < items.length; index += size) {
    result.push(items.slice(index, index + size));
  }
  return result;
}

async function seedVocabularies(transaction, vocabularies) {
  for (const batch of chunks(vocabularies, 100)) {
    const values = batch.flatMap((item) => [
      item.id,
      item.word,
      item.meaning,
      item.pronunciation || null,
      item.audioUrl || null,
      item.partOfSpeech || null,
      JSON.stringify(item.synonyms || []),
      JSON.stringify(item.wordForms || []),
      JSON.stringify(item.examples || []),
      item.level,
    ]);
    const placeholders = batch.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').join(', ');
    await transaction.query(
      `INSERT INTO vocabularies
       (id, word, meaning, pronunciation, audio_url, part_of_speech,
        synonyms, word_forms, examples, level)
       VALUES ${placeholders}
       ON DUPLICATE KEY UPDATE
         word = VALUES(word), meaning = VALUES(meaning),
         pronunciation = VALUES(pronunciation), audio_url = VALUES(audio_url),
         part_of_speech = VALUES(part_of_speech), synonyms = VALUES(synonyms),
         word_forms = VALUES(word_forms), examples = VALUES(examples), level = VALUES(level)`,
      values,
      'seed.vocabulary.batch',
    );

    const ids = batch.map((item) => item.id);
    await transaction.query(
      `DELETE FROM vocabulary_topics WHERE vocabulary_id IN (${ids.map(() => '?').join(', ')})`,
      ids,
      'seed.vocabularyTopics.clearBatch',
    );
    const relations = batch.flatMap((item) => (
      (item.groups || []).map((topicId) => [item.id, topicId])
    ));
    if (relations.length > 0) {
      await transaction.query(
        `INSERT IGNORE INTO vocabulary_topics (vocabulary_id, topic_id)
         VALUES ${relations.map(() => '(?, ?)').join(', ')}`,
        relations.flat(),
        'seed.vocabularyTopics.addBatch',
      );
    }
  }
}

async function seed() {
  await connectDatabase();
  const dataPath = path.join(__dirname, '..', 'src', 'data', 'initial-content.json');
  const data = JSON.parse(await fs.readFile(dataPath, 'utf8'));
  const listenings = [...data.listenings, ...listeningExpansion];

  await withTransaction(async (transaction) => {
    for (const topic of data.topics) {
      await transaction.query(
        `INSERT INTO topics (id, title, title_slug) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), title_slug = VALUES(title_slug)`,
        [topic.id, topic.title, topic.title_slug],
        'seed.topic',
      );
    }

    await seedVocabularies(transaction, [...data.vocabularies, ...vocabularyExpansion]);

    for (const item of data.grammars) {
      await transaction.query(
        `INSERT INTO grammars (id, title, level, explanation, structure, examples)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title), level = VALUES(level),
           explanation = VALUES(explanation), structure = VALUES(structure),
           examples = VALUES(examples)`,
        [item.id, item.title, item.level, item.explanation, item.structure, JSON.stringify(item.examples || [])],
        'seed.grammar',
      );
    }

    for (const item of data.sentences) {
      await transaction.query(
        `INSERT INTO sentences (id, sentence, meaning, level)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           sentence = VALUES(sentence), meaning = VALUES(meaning), level = VALUES(level)`,
        [item.id, item.sentence, item.meaning, item.level],
        'seed.sentence',
      );
      await transaction.query(
        'DELETE FROM sentence_vocabularies WHERE sentence_id = ?',
        [item.id],
        'seed.sentenceVocabularies.clear',
      );
      await transaction.query(
        'DELETE FROM sentence_grammars WHERE sentence_id = ?',
        [item.id],
        'seed.sentenceGrammars.clear',
      );
      for (const vocabularyId of item.vocabularyIds || []) {
        await transaction.query(
          'INSERT IGNORE INTO sentence_vocabularies (sentence_id, vocabulary_id) VALUES (?, ?)',
          [item.id, vocabularyId],
          'seed.sentenceVocabulary',
        );
      }
      for (const grammarId of item.grammarIds || []) {
        await transaction.query(
          'INSERT IGNORE INTO sentence_grammars (sentence_id, grammar_id) VALUES (?, ?)',
          [item.id, grammarId],
          'seed.sentenceGrammar',
        );
      }
    }

    for (const item of listenings) {
      await transaction.query(
        `INSERT INTO listenings (id, title, level, audio_url)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), level = VALUES(level), audio_url = VALUES(audio_url)`,
        [item.id, item.title, item.level, item.audioUrl || null],
        'seed.listening',
      );
      await transaction.query(
        'DELETE FROM listening_scripts WHERE listening_id = ?',
        [item.id],
        'seed.listeningScripts.clear',
      );
      await transaction.query(
        'DELETE FROM listening_questions WHERE listening_id = ?',
        [item.id],
        'seed.listeningQuestions.clear',
      );

      for (const [lineOrder, line] of (item.script || []).entries()) {
        await transaction.query(
          `INSERT INTO listening_scripts (listening_id, line_order, text, voice_id)
           VALUES (?, ?, ?, ?)`,
          [item.id, lineOrder, line.text, line.voiceId || null],
          'seed.listeningScript',
        );
      }

      for (const [questionOrder, question] of (item.questions || []).entries()) {
        const result = await transaction.query(
          `INSERT INTO listening_questions (listening_id, question_order, question, answer)
           VALUES (?, ?, ?, ?)`,
          [item.id, questionOrder, question.question, question.answer],
          'seed.listeningQuestion',
        );
        for (const [optionOrder, optionText] of question.options.entries()) {
          await transaction.query(
            `INSERT INTO listening_question_options (question_id, option_order, option_text)
             VALUES (?, ?, ?)`,
            [result.insertId, optionOrder, optionText],
            'seed.listeningOption',
          );
        }
      }
    }

    for (const item of data.speaking) {
      await transaction.query(
        `INSERT INTO speaking (id, title, prompt, hint, level)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title), prompt = VALUES(prompt),
           hint = VALUES(hint), level = VALUES(level)`,
        [item.id, item.title, item.prompt, item.hint || null, item.level],
        'seed.speaking',
      );
      await transaction.query(
        'DELETE FROM speaking_vocabulary_hints WHERE speaking_id = ?',
        [item.id],
        'seed.speakingHints.clear',
      );
      for (const vocabularyId of item.vocabularyHint || []) {
        await transaction.query(
          `INSERT IGNORE INTO speaking_vocabulary_hints (speaking_id, vocabulary_id)
           VALUES (?, ?)`,
          [item.id, vocabularyId],
          'seed.speakingHint',
        );
      }
    }
  });
}

seed()
  .then(() => console.info('Initial learning content has been seeded'))
  .catch((error) => {
    console.error('Content seeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
