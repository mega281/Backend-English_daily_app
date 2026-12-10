const { successResponse } = require('../../utils/api-response');
const sentenceProgressService = require('../../services/progress/sentenceProgress.service');

const sentenceProgressController = {
    getAll: async (req, res) => {
        const progress = await sentenceProgressService.getAll(req.userId);
        return successResponse(res, 200, progress, 'Get learned sentences successfully');
    },

    add: async (req, res) => {
        const progress = await sentenceProgressService.add(
            req.userId,
            req.body.sentenceId
        );
        return successResponse(res, 201, progress, 'Add learned sentence successfully');
    },

    deleteAll: async (req, res) => {
        const progress = await sentenceProgressService.deleteAll(req.userId);
        return successResponse(res, 200, progress, 'Delete all learned sentences successfully');
    }
};

module.exports = sentenceProgressController;