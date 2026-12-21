const Topic = require('../../models/Topic');
const Vocabulary = require('../../models/Vocabulary');
const vocabularyService = require('./vocabulary.service');
const AppError = require('../../utils/app-error');
const errorCodes = require('../../constants/error-codes');
const { getOrSet, invalidatePrefix } = require('../cache/redis-cache');

function createSlug(title) {
  return title.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
}

function validateTitle(title, source) {
  if (typeof title !== 'string' || title.trim().length === 0 || title.length > 191) {
    throw new AppError(400, errorCodes.TOPIC_OPERATION_FAILED, 'A topic title is required', source);
  }
  return title.trim();
}

const topicService = {
  getAll: () => getOrSet('topic:list', 900, Topic.findAll),

  create: async (rawTitle) => {
    const title = validateTitle(rawTitle, 'TopicService.create');
    const topic = await Topic.create({ title, titleSlug: createSlug(title) });
    await invalidatePrefix('topic:');
    return topic;
  },

  update: async (titleSlug, rawTitle) => {
    const title = validateTitle(rawTitle, 'TopicService.update');
    const topic = await Topic.update(titleSlug, {
      title,
      nextTitleSlug: createSlug(title),
    });
    if (!topic) {
      throw new AppError(404, errorCodes.TOPIC_NOT_FOUND, 'Topic not found', 'TopicService.update');
    }
    await invalidatePrefix('topic:');
    return topic;
  },

  delete: async (titleSlug) => {
    const deleted = await Topic.deleteBySlug(titleSlug);
    if (!deleted) {
      throw new AppError(404, errorCodes.TOPIC_NOT_FOUND, 'Topic not found', 'TopicService.delete');
    }
    await invalidatePrefix('topic:');
    await invalidatePrefix('vocabulary:');
  },

  getVocabularyBySlug: async (titleSlug, query) => {
    const topic = await getOrSet(`topic:entity:${titleSlug}`, 900, async () => {
      const topic = await Topic.findBySlug(titleSlug);
      if (!topic) {
        throw new AppError(404, errorCodes.TOPIC_NOT_FOUND, 'Topic not found', 'TopicService.getVocabularyBySlug');
      }
      return topic;
    });
    const page = await vocabularyService.getByTopicId(topic.id, query);
    const { items, ...pagination } = page;
    return { topic, vocabulary: items, pagination };
  },

  getVocabularyBySlugAndId: async (titleSlug, vocabularyId) => {
    const topic = await Topic.findBySlug(titleSlug);
    if (!topic) {
      throw new AppError(404, errorCodes.TOPIC_NOT_FOUND, 'Topic not found', 'TopicService.getVocabularyBySlugAndId');
    }
    const vocabulary = await Vocabulary.findByTopicAndId(titleSlug, vocabularyId);
    if (!vocabulary) {
      throw new AppError(404, errorCodes.VOCABULARY_NOT_FOUND, 'Vocabulary not found', 'TopicService.getVocabularyBySlugAndId');
    }
    return vocabulary;
  },
};

module.exports = topicService;
