const { successResponse } = require('../../utils/api-response');
const progressService = require('../../services/progress');

module.exports = {
  getAll: async (req, res) => {
    const isLearned = await progressService.getAll('sentence', req.userId);
    return successResponse(res, 200, { isLearned }, 'Get learned sentences successfully');
  },

  add: async (req, res) => {
    const isLearned = await progressService.add('sentence', req.userId, req.body.sentenceId);
    return successResponse(res, 200, { isLearned }, 'Add learned sentence successfully');
  },

  deleteAll: async (req, res) => {
    await progressService.clear('sentence', req.userId);
    return successResponse(res, 200, { isLearned: [] }, 'Delete learned sentences successfully');
  },
};
