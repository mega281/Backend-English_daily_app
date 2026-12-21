const Sentence = require('../../models/Sentence');
const AppError = require('../../utils/app-error');
const ErrorCodes = require('../../constants/error-codes');
const { getOrSet, invalidatePrefix } = require('../cache/redis-cache');

const allowedFields = new Set(['sentence', 'meaning', 'level', 'vocabularyIds', 'grammarIds']);
const levels = new Set(['A1', 'A2', 'B1', 'B2']);

function validateSentence(input, source) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new AppError(400, ErrorCodes.SENTENCE_INVALID_FIELDS, 'Invalid sentence data', source);
  }
  const data = Object.fromEntries(Object.entries(input).filter(([field]) => allowedFields.has(field)));
  if (Object.keys(data).length === 0) {
    throw new AppError(400, ErrorCodes.SENTENCE_INVALID_FIELDS, 'No valid sentence fields', source);
  }
  if (data.level !== undefined && !levels.has(data.level)) {
    throw new AppError(400, ErrorCodes.SENTENCE_INVALID_FIELDS, 'Unsupported sentence level', source);
  }
  for (const field of ['vocabularyIds', 'grammarIds']) {
    if (data[field] !== undefined && !Array.isArray(data[field])) {
      throw new AppError(400, ErrorCodes.SENTENCE_INVALID_FIELDS, `${field} must be an array`, source);
    }
  }
  return data;
}

function validateRequiredFields(data, source) {
  for (const field of ['sentence', 'meaning', 'level']) {
    if (typeof data[field] !== 'string' || !data[field].trim()) {
      throw new AppError(400, ErrorCodes.SENTENCE_INVALID_FIELDS, `${field} is required`, source);
    }
  }
}

const sentenceService = {
  getAll: () => getOrSet('sentence:list', 900, Sentence.findAll),

  get: async (id) => {
    const sentence = await getOrSet(`sentence:item:${id}`, 900, () => Sentence.findById(id));
    if (!sentence) {
      throw new AppError(404, ErrorCodes.SENTENCE_NOT_FOUND, 'Sentence not found', 'SentenceService.get');
    }
    return sentence;
  },

  create: async (input) => {
    const data = validateSentence(input, 'SentenceService.create');
    validateRequiredFields(data, 'SentenceService.create');
    const sentence = await Sentence.create(data);
    await invalidatePrefix('sentence:');
    return sentence;
  },

  createMany: async (input) => {
    if (!Array.isArray(input) || input.length === 0 || input.length > 500) {
      throw new AppError(400, ErrorCodes.SENTENCE_INVALID_LIST, 'Sentence list must contain 1 to 500 items', 'SentenceService.createMany');
    }
    const created = [];
    for (const item of input) {
      const data = validateSentence(item, 'SentenceService.createMany');
      validateRequiredFields(data, 'SentenceService.createMany');
      created.push(await Sentence.create(data));
    }
    await invalidatePrefix('sentence:');
    return created;
  },

  update: async (id, input) => {
    const sentence = await Sentence.update(id, validateSentence(input, 'SentenceService.update'));
    if (!sentence) {
      throw new AppError(404, ErrorCodes.SENTENCE_NOT_FOUND, 'Sentence not found', 'SentenceService.update');
    }
    await invalidatePrefix('sentence:');
    return sentence;
  },

  delete: async (id) => {
    if (!await Sentence.deleteById(id)) {
      throw new AppError(404, ErrorCodes.SENTENCE_NOT_FOUND, 'Sentence not found', 'SentenceService.delete');
    }
    await invalidatePrefix('sentence:');
  },
};

module.exports = sentenceService;
