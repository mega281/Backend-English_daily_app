const {VocabularyProgress} = require('../../models')

const AppError = require('../../utils/app-error');
const ErrorCodes = require('../../constants/error-codes');


const vocabularyProgressService = {
    getAll: async(userId)=>{
        const learnedVocabularies = await VocabularyProgress.findOne({userId})
            .select('-userId -createdAt -updatedAt -__v')
            .lean();
        if(!learnedVocabularies){
            throw new AppError(
                404, 
                "ErrorCodes.", 
                'No vocabulary progress not found', 
                'VocabularyProgressService.getAll'
            );
        }
        console.log('learnedVocabularies: ', learnedVocabularies)
        return learnedVocabularies
    },


    add: async(userId, vocabularyId)=>{
        const progress = await VocabularyProgress.findOneAndUpdate(
            { userId },
            {
                $addToSet: {
                isLearned: vocabularyId,
            },
            },
            {
                new: true,
            }
        );
        if(!progress){
            throw new AppError(
                404,
                'errorCodes.',
                'VocabularyProgress not found',
                'vocabularyProgress.service'
            )
        }

        return progress;
    },

    create: async(userId)=>{
        const newVocabularyProgress = await VocabularyProgress.findOneAndUpdate(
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
        return newVocabularyProgress
    },
    deleteAll: async(userId)=>{
        const progress = await VocabularyProgress.findOneAndUpdate(
            { userId },
            {
                $set: {
                    isLearned: []
                }
            },
            {
                new: true
            }
        );
        return progress;
    }
}

module.exports = vocabularyProgressService