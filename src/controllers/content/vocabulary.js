const { successResponse } = require('../../utils/api-response');
const vocabularyService = require('../../services/content/vocabulary.service');


const VocabularyController = {
    getAll: async (req, res) => {
        const vocabularies = await vocabularyService.getAll(req.query);
        return successResponse(res, 200, vocabularies);
    },




    get: async (req, res) => {
        const vocabulary = await vocabularyService.get(req.params.vocabularyId);
        return successResponse(res, 200, vocabulary);
    },





    update: async (req, res) => {
        const updated = await vocabularyService.update(req.params.vocabularyId, req.body);

        return successResponse(res, 200, updated);
    },

    delete: async (req, res) => {
        const deleted = await vocabularyService.delete(req.params.vocabularyId);
        return successResponse(res, 200, undefined, 'Vocabulary deleted successfully');
    },




    create: async (req, res) => {
        const newWord = await vocabularyService.create(req.body);
        return successResponse(res, 201, newWord);
    },




    createMany: async (req, res) => {
        const savedVocabularies = await vocabularyService.createMany(req.body);
        return successResponse(res, 201, savedVocabularies);

    }
    
}

module.exports = VocabularyController;