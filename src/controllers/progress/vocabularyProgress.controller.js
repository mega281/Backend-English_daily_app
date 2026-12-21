const { successResponse } = require('../../utils/api-response');
const progressService = require('../../services/progress');

module.exports = {
  getAll: async (req, res) => {
    const isLearned = await progressService.getAll('vocabulary', req.userId);
    return successResponse(res, 200, { isLearned }, 'Get learned vocabulary successfully');
  },

  getLevelStats: async (req, res) => {
    const levels = await progressService.getVocabularyLevelStats(req.userId);
    return successResponse(res, 200, { levels }, 'Get vocabulary progress by level successfully');
  },

  add: async (req, res) => {
    const isLearned = await progressService.add('vocabulary', req.userId, req.body.vocabularyId);
    return successResponse(res, 200, { isLearned }, 'Add learned vocabulary successfully');
  },

  deleteAll: async (req, res) => {
    await progressService.clear('vocabulary', req.userId);
    return successResponse(res, 200, { isLearned: [] }, 'Delete learned vocabulary successfully');
  },
};
