const topicService = require('../../services/content/topic.service');
const { successResponse } = require('../../utils/api-response');

const TopicController = {
  getAll: async (req, res) => {
    const topics = await topicService.getAll();
    return successResponse(res, 200, topics);
  },

  create: async (req, res) => {
    const topic = await topicService.create(req.body?.title);
    return successResponse(res, 201, topic);
  },

  delete: async (req, res) => {
    await topicService.delete(req.params.title_slug);
    return successResponse(res, 200, undefined, 'Topic deleted successfully');
  },

  update: async (req, res) => {
    const topic = await topicService.update(req.params.title_slug, req.body?.title);
    return successResponse(res, 200, topic);
  },

  getAllVocabularyTopicBySlug: async (req, res) => {
    const content = await topicService.getVocabularyBySlug(req.params.title_slug, req.query);
    return successResponse(res, 200, content);
  },

  getVocabularyByTopicSlug: async (req, res) => {
    const vocabulary = await topicService.getVocabularyBySlugAndId(
      req.params.title_slug,
      req.params.vocabularyId,
    );
    return successResponse(res, 200, vocabulary);
  },
};

module.exports = TopicController;
