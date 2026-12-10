const {GoogleGenAI} = require('@google/genai')
const {grammarSchema, standardizeGrammarInput} = require('../schema/grammar.schema')
const {pronunciationSchema, standardizePronunciationInput} = require('../schema/pronunciation.schema')
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    
})

const parseGeminiJson = (text) => {
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  return JSON.parse(cleaned);
};

// const geminiModel = 'gemini-3.8-flash'
const geminiModel = 'gemini-3.5-flash-lite';

const correctGrammar = async (prompt) =>{
    // console.log('gemini provider: prompt: ', prompt)
    console.log('gemini provider: prompt: ', standardizeGrammarInput(prompt))
    const response = await ai.interactions.create({
        model: geminiModel,
        input: standardizeGrammarInput(prompt),
        // response_format: {
        //     type: 'text',
        //     mime_type: 'application/json',
        //     schema: grammarSchema,
        // },
    })
    // return JSON.parse(response.output_text);
    return parseGeminiJson(response.output_text);

    // return response.output_text
}


/**
 * Analyze pronunciation from audio
 */
const correctPronunciation = async ({
    audioPath,
    mimeType,
    expectedSentence
}) => {

    const uploadedFile = await ai.files.upload({
        file: audioPath,

        config: {
            mimeType
        }
    });

    const prompt = standardizePronunciationInput(expectedSentence);
    const response = await ai.interactions.create({

        model: geminiModel,

        input: [
            {
                type: 'text',
                text: prompt
            },

            {
                type: 'audio',
                uri: uploadedFile.uri,
                mime_type: uploadedFile.mimeType
            }
        ],

        response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: pronunciationSchema
        }
    });


    return JSON.parse(response.output_text);
};



module.exports = {
    correctGrammar,
    correctPronunciation,
}