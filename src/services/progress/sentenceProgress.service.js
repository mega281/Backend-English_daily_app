const {SentenceProgress } = require('../../models');
const AppError = require('../../utils/app-error');
const ErrorCodes = require('../../constants/error-codes');

const sentenceProgressService = {
    getAll: async(userId)=>{
        const learnedSentences = await SentenceProgress.findOne({userId}).select('-userId')
            .select('-userId -createdAt -updatedAt -__v')
            .lean();
        if(!learnedSentences){
            throw new AppError(
                404, 
                "ErrorCodes.", 
                'No Sentence progress not found', 
                'SentenceProgressService.getAll'
            );
        }
        console.log('learnedSentences: ', learnedSentences)
        return learnedSentences
    },

    add: async(userId, sentenceId)=>{
        const progress = await SentenceProgress.findOneAndUpdate(
            { userId },
            {
                $addToSet: {
                    isLearned: sentenceId,
                },
            },
            {
                new: true,
            }
        );

        if(!progress){
            throw new AppError(
                404,
                ErrorCodes.SENTENCE_PROGRESS_NOT_FOUND,
                'Sentence progress not found',
                'SentenceProgressService.add'
            );
        }

        return progress;
    },




    create: async(userId)=>{
        const newSentenceProgress = await SentenceProgress.findOneAndUpdate(
            { userId },
            {
                $setOnInsert: {
                isLearned: [],
                },
            },
            {
                new: true,
                upsert: true,
            }
            );
        return newSentenceProgress
    },
    deleteAll: async(userId)=>{
        const progress = await SentenceProgress.findOneAndUpdate(
            { userId },
            {
                $set: {
                    isLearned: [],
                },
            },
            {
                new: true,
            }
        );
        return progress;
    }
};

module.exports = sentenceProgressService