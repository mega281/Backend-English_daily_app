const Vocabulary = require('../../models/Vocabulary');
const AppError = require('../../utils/app-error');
const ErrorCodes = require('../../constants/error-codes');
const { getOrSet, invalidatePrefix } = require('../cache/redis-cache');

const allowedFields = new Set([
  'word',
  'meaning',
  'pronunciation',
  'audioUrl',
  'partOfSpeech',
  'synonyms',
  'wordForms',
  'examples',
  'level',
  'groups',
]);
const levels = new Set(['A1', 'A2', 'B1', 'B2', 'C1']);
const partsOfSpeech = new Set(['noun', 'verb', 'adjective', 'adverb']);

function validateVocabulary(input, source) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_FIELDS, 'Invalid vocabulary data', source);
  }
  const data = Object.fromEntries(
    Object.entries(input).filter(([field]) => allowedFields.has(field)),
  );
  if (Object.keys(data).length === 0) {
    throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_FIELDS, 'No valid vocabulary fields', source);
  }
  if (data.word !== undefined && (typeof data.word !== 'string' || !data.word.trim())) {
    throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_FIELDS, 'Word must be a non-empty string', source);
  }
  if (data.meaning !== undefined && typeof data.meaning !== 'string') {
    throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_FIELDS, 'Meaning must be a string', source);
  }
  if (data.level !== undefined && !levels.has(data.level)) {
    throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_FIELDS, 'Unsupported vocabulary level', source);
  }
  if (data.partOfSpeech !== undefined && data.partOfSpeech !== null && !partsOfSpeech.has(data.partOfSpeech)) {
    throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_FIELDS, 'Unsupported part of speech', source);
  }
  for (const field of ['synonyms', 'wordForms', 'examples', 'groups']) {
    if (data[field] !== undefined && !Array.isArray(data[field])) {
      throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_FIELDS, `${field} must be an array`, source);
    }
  }
  return data;
}

function paginationFrom(query, source) {
  const limit = query.limit === undefined ? 20 : Number(query.limit);
  const offset = query.offset === undefined ? 0 : Number(query.offset);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100
    || !Number.isSafeInteger(offset) || offset < 0) {
    throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_FIELDS, 'limit must be 1-100 and offset must be a non-negative integer', source);
  }
  return { limit, offset };
}

const vocabularyService = {
  getAll: (query = {}) => {
    const pagination = paginationFrom(query, 'VocabularyService.getAll');
    const key = `vocabulary:list:${pagination.limit}:${pagination.offset}`;
    return getOrSet(key, 900, () => Vocabulary.findAllPage(pagination.limit, pagination.offset));
  },

  getByTopicId: (topicId, query = {}) => {
    const pagination = paginationFrom(query, 'VocabularyService.getByTopicSlug');
    const key = `topic:content:${topicId}:${pagination.limit}:${pagination.offset}`;
    return getOrSet(key, 900, () => Vocabulary.findByTopicPage(
      topicId,
      pagination.limit,
      pagination.offset,
    ));
  },

  get: async (id) => {
    const vocabulary = await getOrSet(`vocabulary:item:${id}`, 900, () => Vocabulary.findById(id));
    if (!vocabulary) {
      throw new AppError(404, ErrorCodes.VOCABULARY_NOT_FOUND, 'Vocabulary not found', 'VocabularyService.get');
    }
    return vocabulary;
  },

  update: async (id, input) => {
    const data = validateVocabulary(input, 'VocabularyService.update');
    const vocabulary = await Vocabulary.update(id, data);
    if (!vocabulary) {
      throw new AppError(404, ErrorCodes.VOCABULARY_NOT_FOUND, 'Vocabulary not found', 'VocabularyService.update');
    }
    await invalidatePrefix('vocabulary:');
    await invalidatePrefix('topic:');
    return vocabulary;
  },

  delete: async (id) => {
    const deleted = await Vocabulary.deleteById(id);
    if (!deleted) {
      throw new AppError(404, ErrorCodes.VOCABULARY_NOT_FOUND, 'Vocabulary not found', 'VocabularyService.delete');
    }
    await invalidatePrefix('vocabulary:');
    await invalidatePrefix('topic:');
  },

  create: async (input) => {
    const data = validateVocabulary(input, 'VocabularyService.create');
    for (const field of ['word', 'meaning', 'level']) {
      if (typeof data[field] !== 'string' || !data[field].trim()) {
        throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_FIELDS, `${field} is required`, 'VocabularyService.create');
      }
    }
    const vocabulary = await Vocabulary.create(data);
    await invalidatePrefix('vocabulary:');
    await invalidatePrefix('topic:');
    return vocabulary;
  },

  createMany: async (input) => {
    if (!Array.isArray(input) || input.length === 0 || input.length > 500) {
      throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_LIST, 'Vocabulary list must contain 1 to 500 items', 'VocabularyService.createMany');
    }
    const created = [];
    for (const item of input) {
      const data = validateVocabulary(item, 'VocabularyService.createMany');
      for (const field of ['word', 'meaning', 'level']) {
        if (typeof data[field] !== 'string' || !data[field].trim()) {
          throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_FIELDS, `${field} is required`, 'VocabularyService.createMany');
        }
      }
      created.push(await Vocabulary.create(data));
    }
    await invalidatePrefix('vocabulary:');
    await invalidatePrefix('topic:');
    return created;
  },
};

module.exports = vocabularyService;
