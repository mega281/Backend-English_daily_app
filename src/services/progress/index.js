const Progress = require('../../models/Progress');

const progressTypes = ['vocabulary', 'grammar', 'sentence'];

const ProgressService = {
  getAll: (type, userId) => Progress.getAll(type, userId),
  getVocabularyLevelStats: (userId) => Progress.getVocabularyLevelStats(userId),
  add: (type, userId, contentId) => Progress.add(type, userId, contentId),
  clear: (type, userId) => Progress.clear(type, userId),

  getUser: async (userId) => {
    const entries = await Promise.all(
      progressTypes.map(async (type) => [type, { isLearned: await Progress.getAll(type, userId) }]),
    );
    return Object.fromEntries(entries);
  },

  createProgress: async () => ({ vocabulary: [], grammar: [], sentence: [] }),
};

module.exports = ProgressService;
