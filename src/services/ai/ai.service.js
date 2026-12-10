// ai.service.js

const {correctGrammar, correctPronunciation} = require('./providers/gemini.provider');

// const correctSentence = async (sentence) => {
//     return gemini.correctSentence(sentence);
// };

module.exports = {
    // 
    correctGrammar,
    correctPronunciation,
};