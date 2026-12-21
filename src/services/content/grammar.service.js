const Grammar = require('../../models/Grammar');
const AppError = require('../../utils/app-error');
const ErrorCodes = require('../../constants/error-codes');
const { getOrSet, invalidatePrefix } = require('../cache/redis-cache');

const allowedFields = new Set(['title', 'level', 'explanation', 'structure', 'examples']);
const levels = new Set(['A1', 'A2', 'B1', 'B2']);

function validateGrammar(input, source) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new AppError(400, ErrorCodes.GRAMMAR_INVALID_FIELDS, 'Invalid grammar data', source);
  }
  const data = Object.fromEntries(Object.entries(input).filter(([field]) => allowedFields.has(field)));
  if (Object.keys(data).length === 0) {
    throw new AppError(400, ErrorCodes.GRAMMAR_INVALID_FIELDS, 'No valid grammar fields', source);
  }
  if (data.level !== undefined && !levels.has(data.level)) {
    throw new AppError(400, ErrorCodes.GRAMMAR_INVALID_FIELDS, 'Unsupported grammar level', source);
  }
  if (data.examples !== undefined && !Array.isArray(data.examples)) {
    throw new AppError(400, ErrorCodes.GRAMMAR_INVALID_FIELDS, 'Examples must be an array', source);
  }
  return data;
}

const grammarService = {
  getAll: () => getOrSet('grammar:list', 900, Grammar.findAll),

  get: async (id) => {
    const grammar = await getOrSet(`grammar:item:${id}`, 900, () => Grammar.findById(id));
    if (!grammar) {
      throw new AppError(404, ErrorCodes.GRAMMAR_NOT_FOUND, 'Grammar not found', 'GrammarService.get');
    }
    return grammar;
  },

  create: async (input) => {
    const data = validateGrammar(input, 'GrammarService.create');
    for (const field of ['title', 'level', 'explanation', 'structure']) {
      if (typeof data[field] !== 'string' || !data[field].trim()) {
        throw new AppError(400, ErrorCodes.GRAMMAR_INVALID_FIELDS, `${field} is required`, 'GrammarService.create');
      }
    }
    const grammar = await Grammar.create(data);
    await invalidatePrefix('grammar:');
    return grammar;
  },

  createMany: async (input) => {
    if (!Array.isArray(input) || input.length === 0 || input.length > 500) {
      throw new AppError(400, ErrorCodes.GRAMMAR_INVALID_LIST, 'Grammar list must contain 1 to 500 items', 'GrammarService.createMany');
    }
    const created = [];
    for (const item of input) {
      const data = validateGrammar(item, 'GrammarService.createMany');
      for (const field of ['title', 'level', 'explanation', 'structure']) {
        if (typeof data[field] !== 'string' || !data[field].trim()) {
          throw new AppError(400, ErrorCodes.GRAMMAR_INVALID_FIELDS, `${field} is required`, 'GrammarService.createMany');
        }
      }
      created.push(await Grammar.create(data));
    }
    await invalidatePrefix('grammar:');
    return created;
  },

  update: async (id, input) => {
    const grammar = await Grammar.update(id, validateGrammar(input, 'GrammarService.update'));
    if (!grammar) {
      throw new AppError(404, ErrorCodes.GRAMMAR_NOT_FOUND, 'Grammar not found', 'GrammarService.update');
    }
    await invalidatePrefix('grammar:');
    return grammar;
  },

  delete: async (id) => {
    if (!await Grammar.deleteById(id)) {
      throw new AppError(404, ErrorCodes.GRAMMAR_NOT_FOUND, 'Grammar not found', 'GrammarService.delete');
    }
    await invalidatePrefix('grammar:');
  },
};

module.exports = grammarService;
