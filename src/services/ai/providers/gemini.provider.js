const { GoogleGenAI } = require('@google/genai');
const AppError = require('../../../utils/app-error');
const errorCodes = require('../../../constants/error-codes');
const { grammarSchema, standardizeGrammarInput } = require('../schema/grammar.schema');
const { pronunciationSchema, standardizePronunciationInput } = require('../schema/pronunciation.schema');
const { speakingSchema, standardizeSpeakingInput } = require('../schema/speaking.schema');

const geminiModel = 'gemini-3.5-flash-lite';
let aiClient;

function getAIClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new AppError(503, errorCodes.AI_NOT_CONFIGURED, 'AI service is not configured', 'GeminiProvider');
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

function parseGeminiJson(text) {
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function correctGrammar(sentence) {
  const ai = getAIClient();
  const response = await ai.interactions.create({
    model: geminiModel,
    input: standardizeGrammarInput(sentence),
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: grammarSchema,
    },
  });
  return parseGeminiJson(response.output_text);
}

async function correctPronunciation({ audioPath, mimeType, expectedSentence }) {
  const ai = getAIClient();
  const uploadedFile = await ai.files.upload({
    file: audioPath,
    config: { mimeType },
  });
  try {
    const response = await ai.interactions.create({
      model: geminiModel,
      input: [
        { type: 'text', text: standardizePronunciationInput(expectedSentence) },
        { type: 'audio', uri: uploadedFile.uri, mime_type: uploadedFile.mimeType },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: pronunciationSchema,
      },
    });
    return parseGeminiJson(response.output_text);
  } finally {
    await ai.files.delete({ name: uploadedFile.name });
  }
}

async function evaluateSpeaking({ audioPath, mimeType, prompt, level }) {
  const ai = getAIClient();
  const uploadedFile = await ai.files.upload({
    file: audioPath,
    config: { mimeType },
  });
  try {
    const response = await ai.interactions.create({
      model: geminiModel,
      input: [
        { type: 'text', text: standardizeSpeakingInput(prompt, level) },
        { type: 'audio', uri: uploadedFile.uri, mime_type: uploadedFile.mimeType },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: speakingSchema,
      },
    });
    return parseGeminiJson(response.output_text);
  } finally {
    await ai.files.delete({ name: uploadedFile.name });
  }
}

module.exports = { correctGrammar, correctPronunciation, evaluateSpeaking };
