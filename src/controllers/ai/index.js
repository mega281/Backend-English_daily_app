const AppError = require('../../utils/app-error');
const { successResponse } = require('../../utils/api-response');
const errorCodes = require('../../constants/error-codes');


const {
    correctGrammar,
    correctPronunciation
} = require('../../services/ai/ai.service')

const AIController = {
    grammar: async(req,res)=>{
        const output = await correctGrammar(req.body.expectedSentence);
        if(!output){
            throw new AppError(401, errorCodes.AUTH_LOGIN_INVALID_TOKEN, 'output not found', 'AIController.grammar');
        }
        return successResponse(res, 200, {output})
    },



    pronunciation: async (req, res) => {

        const {expectedSentence} = req.body;
        console.log('pronunciation expectedSentence: ', expectedSentence)
        const audio = req.file;
        console.log('pronunciation audio: ', audio)
        if(!audio){
            throw new AppError(404, errorCodes.AUTH_LOGIN_INVALID_TOKEN, "audio not found", "AIController.pronunciation")
        }

        const result = await correctPronunciation({
            audioPath: audio.path,
            mimeType: audio.mimetype,
            expectedSentence
        });

        return successResponse(res, 200, {result})
    }
}

module.exports = {
    AIController,
}