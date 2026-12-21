const fs = require('node:fs/promises');
const AppError = require('../../utils/app-error');
const { successResponse } = require('../../utils/api-response');
const errorCodes = require('../../constants/error-codes');


const {
    correctGrammar,
    correctPronunciation
} = require('../../services/ai/ai.service')

const AIController = {
    grammar: async(req,res)=>{
        if (typeof req.body?.expectedSentence !== 'string' || !req.body.expectedSentence.trim()) {
            throw new AppError(400, errorCodes.AI_INVALID_INPUT, 'expectedSentence is required', 'AIController.grammar');
        }
        const output = await correctGrammar(req.body.expectedSentence);
        if(!output){
            throw new AppError(502, errorCodes.AI_INVALID_OUTPUT, 'AI provider returned no output', 'AIController.grammar');
        }
        return successResponse(res, 200, {output})
    },



    pronunciation: async (req, res) => {

        const audio = req.file;
        if(!audio){
            throw new AppError(400, errorCodes.AI_INVALID_INPUT, "audio is required", "AIController.pronunciation")
        }

        try {
            const {expectedSentence} = req.body;
            if (typeof expectedSentence !== 'string' || !expectedSentence.trim()) {
                throw new AppError(400, errorCodes.AI_INVALID_INPUT, 'expectedSentence is required', 'AIController.pronunciation');
            }
            const result = await correctPronunciation({
                audioPath: audio.path,
                mimeType: audio.mimetype,
                expectedSentence
            });
            return successResponse(res, 200, {result})
        } finally {
            await fs.rm(audio.path, { force: true });
        }
    }
}

module.exports = {
    AIController,
}