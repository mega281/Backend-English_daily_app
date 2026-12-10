const { successResponse } = require('../../utils/api-response');
const grammarProgressService = require('../../services/progress/grammarProgress.service');


const GrammarProgressController = {
    getAll: async (req, res) => {
        const learneds = await grammarProgressService.getAll(req.userId)
        return successResponse(res, 200, learneds, "get all grammar learned by userID")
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
        const addNewLearned = await grammarProgressService.add(req.userId, req.body.grammarId)
        return successResponse(res, 201, addNewLearned, 'addNewLearned successfully')
    },




    createMany: async (req, res) => {
        return ""

    },


    deleteAll: async (req, res) => {
        const deleteAllLearned = await grammarProgressService.deleteAll(req.userId)
        return successResponse(res, 200, deleteAllLearned, 'deleteAllLearned successfully')
    }
    
}

module.exports = GrammarProgressController;