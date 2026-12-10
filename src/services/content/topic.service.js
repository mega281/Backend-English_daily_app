const {Topic} = require('../../models')

const AppError = require('../../utils/app-error');
const ErrorCodes = require('../../constants/error-codes');
const errorCodes = require('../../constants/error-codes');


const topicService = {
    getAll: async()=>{
        const topics = await Topic.find()
            .populate('vocabularyCount')
            .sort({ title: 1 });
        if(! topics){
            throw new AppError(404, errorCodes.TOPIC_NOT_FOUND, "topic not found")
        }
        const data = topics.map((topic) => {
            const topicData = topic.toObject();
            const { vocabularyCount, ...topicWithoutCount } = topicData;

            return { ...topicWithoutCount, quantity: vocabularyCount ?? 0 };
        });
        return data;
    },

    create: async(title)=>{
        const title_slug = title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
        const topic = await Topic.create({ title, title_slug });
        return topic;
    },

    get: "",
    update: "",
    delete: async(title_slug)=>{
        const topic = await Topic.findOneAndDelete({ title_slug: title_slug });
        if (!topic) {
            throw new AppError(404, errorCodes.TOPIC_NOT_FOUND, 'Topic not found', 'TopicService.delete');
        }
        return topic
    },

    getAllVocabularyTopicBySlug: "",
    getVocabularyTopicBySlug: "",
}

module.exports = topicService