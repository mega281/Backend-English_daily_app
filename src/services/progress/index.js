const { VocabularyProgress, 
        GrammarProgress,
        SentenceProgress,
        SpeakingProgress,
        ListeningProgress
    } = require('../../models')

const vocabularyProgressService = require('./vocabularyProgress.service')
const grammarProgressService = require('./grammarProgress.service')
const sentenceProgressService = require('./sentenceProgress.service')


const ProgressService = {
    vocabGetAll: async(userId)=>vocabularyProgressService.getAll(userId),
    vocabAdd: async(userId, vocabularyId)=> vocabularyProgressService.add(userId, vocabularyId),
    vocabCreate: async(userId)=> vocabularyProgressService.create(userId),


    grammarGetAll: async(userId)=> grammarProgressService.create(userId),
    grammarAdd: async(userId, grammarId)=> grammarProgressService.add(userId, grammarId),
    grammarCreate: async(userId)=> grammarProgressService.create(userId),


    sentenceGetAll: async(userId)=> sentenceProgressService.create(userId),
    sentenceAdd: async(userId, sentenceId)=> sentenceProgressService.add(userId, sentenceId),
    sentenceCreate: async(userId)=> sentenceProgressService.create(userId),




    getUser: async (userId) => {

        const [
            vocabulary,
            grammar,
            sentence,
            // speaking,
            // listening
        ] = await Promise.all([
            ProgressService.vocabGetAll(userId),
            ProgressService.grammarGetAll(userId),
            ProgressService.sentenceGetAll(userId),
            // SpeakingProgress.findOne({ userId }).lean(),
            // ListeningProgress.findOne({ userId }).lean(),
        ]);
        console.log('vocabulary: ', vocabulary)
        return {
            vocabulary, 
            grammar, 
            sentence
            // vocabulary: {
            //     learned: vocabulary?.isLearned?.length ?? 0,
            // },

            // grammar: {
            //     learned: grammar?.isLearned?.length ?? 0,
            // },

            // sentence: {
            //     learned: sentence?.isLearned?.length ?? 0,
            // },

            // speaking: {
            //     completed: speaking?.isCompleted?.length ?? 0,
            // },

            // listening: {
            //     completed: listening?.isCompleted?.length ?? 0,
            // },
        };
    },

    createProgress: async(userId)=>{
        const v = await ProgressService.vocabCreate(userId)
        const g = await ProgressService.grammarCreate(userId)
        const s = await ProgressService.sentenceCreate(userId)
        console.log(v)
        try {
            
            return [v,g,s]
        }catch(error){
            throw new AppError(
                404,
                'errorCodes.',
                'create progress non successfully: ', error,
                'auth.service'
            )
        }
        
    }


};

module.exports = ProgressService