const grammarService = require('../../services/content/grammar.service')
const AppError = require('../../utils/app-error');
const { successResponse } = require('../../utils/api-response');
const errorCodes = require('../../constants/error-codes');

const grammarController = {
    getAll: async(req, res)=>{
        const grammars = await grammarService.getAll()
        return successResponse(res, 200, grammars, "getAll grammars successful")
    },
    get: async(req, res)=>{
        const grammar = await grammarService.get(req.params.id)
        return successResponse(res, 200, grammar)
    },
    update: async(req, res)=>{
        const grammar = await grammarService.update(req.params.id, req.body)
        return successResponse(res, 200, grammar)
    },
    delete: async(req, res)=>{
        await grammarService.delete(req.params.id)
        return successResponse(res, 200, undefined, 'Grammar deleted successfully')
    },
    create: async(req, res)=>{
        const newGrammar = await grammarService.create(req.body);
        return successResponse(res, 200, newGrammar)
    },
    createMany: async(req, res)=>{
        const savedGrammars = await grammarService.createMany(req.body);
        return successResponse(res, 201, savedGrammars);
    },
}

module.exports = grammarController