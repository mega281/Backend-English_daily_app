const fs = require('node:fs/promises');
const Speaking = require('../../models/Speaking');
const AppError = require('../../utils/app-error');
const ErrorCodes = require('../../constants/error-codes');
const { evaluateSpeaking } = require('../ai/ai.service');
const { getOrSet } = require('../cache/redis-cache');

function validateEvaluation(result) {
  const scoreFields = ['score', 'pronunciation', 'grammar', 'fluency', 'vocabulary'];
  const validScores = result && scoreFields.every((field) => (
    Number.isInteger(result[field]) && result[field] >= 0 && result[field] <= 100
  ));
  if (!validScores || typeof result.transcript !== 'string'
    || !Array.isArray(result.feedback)
    || !result.feedback.every((item) => typeof item === 'string')) {
    throw new AppError(502, ErrorCodes.AI_INVALID_OUTPUT, 'Gemini returned an invalid speaking evaluation', 'SpeakingService');
  }
  return result;
}

const speakingService = {
  getAll: async () => ({
    prompts: await getOrSet('speaking:list', 900, Speaking.findAll),
    aiAvailable: Boolean(process.env.GEMINI_API_KEY),
  }),

  getAttempts: (userId) => Speaking.findAttemptsByUser(userId),

  submitAttempt: async (userId, id, audio, input) => {
    try {
      const prompt = await Speaking.findById(id);
      if (!prompt) {
        throw new AppError(404, ErrorCodes.SPEAKING_NOT_FOUND, 'Speaking prompt not found', 'SpeakingService.submitAttempt');
      }

      const skipAI = input?.skipAI === true || input?.skipAI === 'true';
      let evaluation = {
        score: 0,
        pronunciation: 0,
        grammar: 0,
        fluency: 0,
        vocabulary: 0,
        aiScored: false,
        transcript: null,
        feedback: null,
      };

      if (audio && !skipAI && process.env.GEMINI_API_KEY) {
        const result = validateEvaluation(await evaluateSpeaking({
          audioPath: audio.path,
          mimeType: audio.mimetype,
          prompt: prompt.prompt,
          level: prompt.level,
        }));
        evaluation = { ...result, aiScored: true };
      }
      const attempt = await Speaking.createAttempt(userId, id, evaluation);
      return { ...attempt, title: prompt.title };
    } finally {
      if (audio?.path) {
        await fs.rm(audio.path, { force: true });
      }
    }
  },
};

module.exports = speakingService;
