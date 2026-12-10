const {GrammarProgress, } = require('../../models');
const AppError = require('../../utils/app-error');

const grammarProgressService = {
    getAll: async(userId)=>{
        const learnedGrammars = await GrammarProgress.findOne({userId}).select('-userId')
            .select('-userId -createdAt -updatedAt -__v')
            .lean();
        if(!learnedGrammars){
            throw new AppError(
                404, 
                "ErrorCodes.", 
                'No Grammar progress not found', 
                'GrammarProgressService.getAll'
            );
        }
        console.log('learnedGrammars: ', learnedGrammars)
        return learnedGrammars
    },




    add: async(userId, grammarId)=>{
        const progress = await GrammarProgress.findOneAndUpdate(
            { userId },
            {
                $addToSet: {
                isLearned: grammarId,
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
                'grammarProgress not found',
                'grammarProgress.service'
            )
        }

        return progress;
    },



    

    create: async(userId)=>{
        const newGrammarProgress = await GrammarProgress.findOneAndUpdate(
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
        return newGrammarProgress
    },

    deleteAll: async(userId)=>{
        const progress = await GrammarProgress.findOneAndUpdate(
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

module.exports = grammarProgressService