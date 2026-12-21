const Listening = require('../../models/Listening');
const AppError = require('../../utils/app-error');
const ErrorCodes = require('../../constants/error-codes');
const { getOrSet } = require('../cache/redis-cache');

const listeningService = {
  getAll: () => getOrSet('listening:list', 900, Listening.findAll),

  get: async (id) => {
    const lesson = await getOrSet(`listening:item:${id}`, 900, () => Listening.findById(id));
    if (!lesson) {
      throw new AppError(404, ErrorCodes.LISTENING_NOT_FOUND, 'Listening lesson not found', 'ListeningService.get');
    }
    return lesson;
  },

  submitAttempt: async (userId, id, input) => {
    if (!Array.isArray(input?.results)) {
      throw new AppError(400, ErrorCodes.LISTENING_INVALID_ATTEMPT, 'results must be an array', 'ListeningService.submitAttempt');
    }
    const lesson = await Listening.findById(id, true);
    if (!lesson) {
      throw new AppError(404, ErrorCodes.LISTENING_NOT_FOUND, 'Listening lesson not found', 'ListeningService.submitAttempt');
    }
    if (lesson.questions.length === 0 || input.results.length !== lesson.questions.length) {
      throw new AppError(400, ErrorCodes.LISTENING_INVALID_ATTEMPT, 'Submit one answer for every question', 'ListeningService.submitAttempt');
    }

    const submitted = new Map();
    for (const result of input.results) {
      if (!Number.isInteger(result?.questionIndex)
        || typeof result.answer !== 'string'
        || submitted.has(result.questionIndex)) {
        throw new AppError(400, ErrorCodes.LISTENING_INVALID_ATTEMPT, 'Each question requires one valid answer', 'ListeningService.submitAttempt');
      }
      const question = lesson.questions[result.questionIndex];
      if (!question || !question.options.some((option) => option === result.answer)) {
        throw new AppError(400, ErrorCodes.LISTENING_INVALID_ATTEMPT, 'Answer does not match a lesson option', 'ListeningService.submitAttempt');
      }
      submitted.set(result.questionIndex, result.answer);
    }

    const results = lesson.questions.map((question, questionIndex) => {
      const answer = submitted.get(questionIndex);
      return {
        questionIndex,
        answer,
        correctAnswer: question.answer,
        isCorrect: answer === question.answer,
      };
    });
    const score = results.filter((result) => result.isCorrect).length;
    const attempt = await Listening.createAttempt(userId, id, score, results);
    return {
      ...attempt,
      title: lesson.title,
      createdAt: new Date().toISOString(),
      totalQuestions: results.length,
      accuracy: Math.round((score / results.length) * 100),
    };
  },

  getAttempts: (userId) => Listening.findAttemptsByUser(userId),
};

module.exports = listeningService;
