const { successResponse } = require('../../utils/api-response');
const vocabularyProgressService = require('../../services/progress/vocabularyProgress.service');
const { deleteAll } = require('../auth');


const VocabularyProgressController = {
    getAll: async (req, res) => {
        // console.log('req.userId: ', req.userId)
        const learneds = await vocabularyProgressService.getAll(req.userId)
        return successResponse(res, 200, learneds, "get all vocabularies learned by userID")
    },




    get: async (req, res) => {
        return ""
    },





    update: async (req, res) => {
        return ""
    },

    delete: async (req, res) => {
        return ""
    },




    add: async (req, res) => {
        const addNewLearned = await vocabularyProgressService.add(req.userId, req.body.vocabularyId)
        return successResponse(res, 201, addNewLearned, 'addNewLearned successfully')
    },




    createMany: async (req, res) => {
        return ""

    },
    deleteAll: async (req, res) => {
        const deleteAllLearned = await vocabularyProgressService.deleteAll(req.userId)
        return successResponse(res, 200, deleteAllLearned, 'deleteAllLearned successfully')
    }
    
}

module.exports = VocabularyProgressController;