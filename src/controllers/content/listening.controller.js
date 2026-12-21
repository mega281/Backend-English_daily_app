const listeningService = require('../../services/content/listening.service');
const { successResponse } = require('../../utils/api-response');

module.exports = {
  getAll: async (req, res) => {
    const lessons = await listeningService.getAll();
    return successResponse(res, 200, lessons);
  },

  get: async (req, res) => {
    const lesson = await listeningService.get(req.params.listeningId);
    return successResponse(res, 200, lesson);
  },

  submitAttempt: async (req, res) => {
    const attempt = await listeningService.submitAttempt(
      req.userId,
      req.params.listeningId,
      req.body,
    );
    return successResponse(res, 201, attempt, 'Listening attempt saved');
  },

  getAttempts: async (req, res) => {
    const attempts = await listeningService.getAttempts(req.userId);
    return successResponse(res, 200, attempts);
  },
};
