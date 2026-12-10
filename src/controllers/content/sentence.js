const { successResponse } = require('../../utils/api-response');
const sentenceService = require('../../services/content/sentence.service');

const sentenceController = {
    getAll: async (req, res) => {
        const sentences = await sentenceService.getAll();
        return successResponse(res, 200, sentences);
    },

    get: async (req, res) => {
        const sentence = await sentenceService.get(req.params.sentenceId);
        return successResponse(res, 200, sentence);
    },

    update: async (req, res) => {
        const updatedSentence = await sentenceService.update(
            req.params.sentenceId,
            req.body
        );
        return successResponse(res, 200, updatedSentence);
    },

    delete: async (req, res) => {
        await sentenceService.delete(req.params.sentenceId);
        return successResponse(res, 200, undefined, 'Sentence deleted successfully');
    },

    create: async (req, res) => {
        const newSentence = await sentenceService.create(req.body);
        return successResponse(res, 201, newSentence);
    },

    createMany: async (req, res) => {
        const savedSentences = await sentenceService.createMany(req.body);
        return successResponse(res, 201, savedSentences);
    },
};

module.exports = sentenceController;
