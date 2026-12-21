const speakingService = require('../../services/content/speaking.service');
const { successResponse } = require('../../utils/api-response');

module.exports = {
  getAll: async (req, res) => {
    const result = await speakingService.getAll();
    return successResponse(res, 200, result);
  },

  getAttempts: async (req, res) => {
    const attempts = await speakingService.getAttempts(req.userId);
    return successResponse(res, 200, attempts);
  },

  submitAttempt: async (req, res) => {
    const attempt = await speakingService.submitAttempt(
      req.userId,
      req.params.speakingId,
      req.file,
      req.body,
    );
    return successResponse(res, 201, attempt, 'Speaking attempt saved');
  },
};
