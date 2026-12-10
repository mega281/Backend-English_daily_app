// const { VocabularyProgress, 
//         GrammarProgress, 
//         SentenceProgress, 
//         SpeakingProgress, 
//         ListeningProgress} = require('../../models');
// const AppError = require('../../utils/app-error');

// const AuthService = {
//     // createVocabularyProgress: async(userId)=>{
//     //     const newVocabularyProgress = await VocabularyProgress.findOneAndUpdate(
//     //         { userId },
//     //         {
//     //             $setOnInsert: {
//     //             isLearned: [],
//     //             },
//     //         },
//     //         {
//     //             new: true,
//     //             upsert: true,
//     //         }
//     //         );
//     //     return newVocabularyProgress
//     // },
//     createGrammarProgress: async(userId)=>{
//         const newGrammarProgress = await GrammarProgress.findOneAndUpdate(
//             { userId },
//             {
//                 $setOnInsert: {
//                 isLearned: [],
//                 },
//             },
//             {
//                 new: true,
//                 upsert: true,
//             }
//             );
//         return newGrammarProgress
//     },

//     createSentenceProgress: async(userId)=>{
//         const newSentenceProgress = await SentenceProgress.findOneAndUpdate(
//             { userId },
//             {    
//                 $setOnInsert: {
//                 isLearned: [],
//                 },
//             },
//             {
//                 new: true,
//                 upsert: true,
//             }
//             );
//         return newSentenceProgress
//     },

//     createProgress: async(userId)=>{
//         const v = await AuthService.createVocabularyProgress(userId)
//         const g = await AuthService.createGrammarProgress(userId)
//         const s = await AuthService.createSentenceProgress(userId)
//         console.log(v)
//         try {
            
//             return [v,g,s]
//         }catch(error){
//             throw new AppError(
//                 404,
//                 'errorCodes.',
//                 'create progress non successfully: ', error,
//                 'auth.service'
//             )
//         }
        
//     }

// }

// module.exports = AuthService