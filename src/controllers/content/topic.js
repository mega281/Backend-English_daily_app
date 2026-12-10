const { Topic, Vocabulary } = require('../../models');
const topicService = require('../../services/content/topic.service')
const AppError = require('../../utils/app-error');
const { successResponse } = require('../../utils/api-response');
const errorCodes = require('../../constants/error-codes');

const TopicController = {
    getAll: async (req, res) => {
        const data = await topicService.getAll()
        return successResponse(res, 200, data);
    },

    


    create: async (req, res) => {
        const newTopic = topicService.create(req.body.title)
        return successResponse(res, 201, newTopic);
    },





    delete: async (req, res) => {
        const topic = await topicService.delete(req.params.title_slug)
        return successResponse(res, 200, undefined, 'Topic deleted successfully');
    },





    update: async (req, res) => {
        const { title } = req.body;
        const title_slug = title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
        const topic = await Topic.findOneAndUpdate(
            { title_slug: req.params.title_slug },
            { title, title_slug },
            { new: true }
        );

        if (!topic) {
            throw new AppError(404, errorCodes.TOPIC_NOT_FOUND, 'Topic not found', 'TopicController.updateTopic');
        }

        return successResponse(res, 200, topic);
    },






    
    getAllVocabularyTopicBySlug: async (req, res) => {
        const topic = await Topic.findOne({ title_slug: req.params.title_slug }).lean();

        if (!topic) {
            throw new AppError(404, errorCodes.TOPIC_NOT_FOUND, 'Topic not found', 'TopicController.getAllVocabularyTopicBySlug');
        }

        const vocabulary = await Vocabulary.find({ groups: topic._id })
            .populate('groups', '_id')
            .lean();

        return successResponse(res, 200, {
            topic,
            vocabulary: vocabulary.map(({ _id, groups, ...item }) => ({
                ...item,
                id: _id.toString(),
                groups: groups.map((group) => group._id.toString()),
            })),
        });
    },


    getVocabularyByTopicSlug: async (req, res) => {
        const topic = await Topic.findOne({ title_slug: req.params.title_slug });

        if (!topic) {
            throw new AppError(404, errorCodes.TOPIC_NOT_FOUND, 'Topic not found', 'TopicController.getVocabularyByTopicSlug');
        }

        const vocabulary = await Vocabulary.findOne({ _id: req.params.vocabularyId, groups: topic._id }).lean();

        if (!vocabulary) {
            throw new AppError(404, errorCodes.VOCABULARY_NOT_FOUND, 'Vocabulary not found', 'TopicController.getVocabularyByTopicSlug');
        }

        return successResponse(res, 200, vocabulary);
    },



};

module.exports = TopicController;