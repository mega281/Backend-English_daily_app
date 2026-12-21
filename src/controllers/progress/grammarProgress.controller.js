const { successResponse } = require('../../utils/api-response');
const progressService = require('../../services/progress');

module.exports = {
  getAll: async (req, res) => {
    const isLearned = await progressService.getAll('grammar', req.userId);
    return successResponse(res, 200, { isLearned }, 'Get learned grammar successfully');
  },

  add: async (req, res) => {
    const isLearned = await progressService.add('grammar', req.userId, req.body.grammarId);
    return successResponse(res, 200, { isLearned }, 'Add learned grammar successfully');
  },

  deleteAll: async (req, res) => {
    await progressService.clear('grammar', req.userId);
    return successResponse(res, 200, { isLearned: [] }, 'Delete learned grammar successfully');
  },
};
