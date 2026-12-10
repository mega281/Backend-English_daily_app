const { Sentence } = require('../../models');
const AppError = require('../../utils/app-error');
const ErrorCodes = require('../../constants/error-codes');

function checkFieldSentence(sentenceField, source) {
    if (!sentenceField || typeof sentenceField !== 'object' || Array.isArray(sentenceField)) {
        throw new AppError(400, ErrorCodes.SENTENCE_INVALID_FIELDS, 'Invalid sentence data', source);
    }

    const allowedFields = [
        'sentence', 'meaning', 'level', 'vocabularyIds', 'grammarIds',
    ];
    const validatedSentence = Object.fromEntries(
        allowedFields
            .filter((field) => Object.prototype.hasOwnProperty.call(sentenceField, field))
            .map((field) => [field, sentenceField[field]])
    );

    if (Object.keys(validatedSentence).length === 0) {
        throw new AppError(400, ErrorCodes.SENTENCE_INVALID_FIELDS, 'No valid sentence fields', source);
    }

    return validatedSentence;
}

const sentenceService = {
    getAll: async () => {
        const sentences = await Sentence.find()
            .select("_id sentence meaning")
            // .populate('vocabularyIds', '_id')
            // .populate('grammarIds', '_id')
            .lean();
        // console.log('sentences: ',sentences)
        if (!sentences || sentences.length === 0) {
            throw new AppError(
                404,
                ErrorCodes.SENTENCE_NOT_FOUND,
                'No sentence found',
                'SentenceService.getAll'
            );
        }

        return sentences;
    },

    get: async (sentenceId) => {
        const sentence = await Sentence.findById(sentenceId)
            .populate('vocabularyIds', '_id')
            .populate('grammarIds', '_id')
            .lean();

        if (!sentence) {
            throw new AppError(
                404,
                ErrorCodes.SENTENCE_NOT_FOUND,
                'Sentence not found',
                'SentenceService.get'
            );
        }

        return sentence;
    },

    update: async (sentenceId, updateData) => {
        const validatedUpdateData = checkFieldSentence(
            updateData,
            'SentenceService.update'
        );

        const updatedSentence = await Sentence.findByIdAndUpdate(
            sentenceId,
            { $set: validatedUpdateData },
            { new: true, runValidators: true }
        )
            .populate('vocabularyIds', '_id')
            .populate('grammarIds', '_id')
            .lean();

        if (!updatedSentence) {
            throw new AppError(
                404,
                ErrorCodes.SENTENCE_NOT_FOUND,
                'Sentence not found',
                'SentenceService.update'
            );
        }

        return updatedSentence;
    },

    delete: async (sentenceId) => {
        const deletedSentence = await Sentence.findByIdAndDelete(sentenceId);

        if (!deletedSentence) {
            throw new AppError(
                404,
                ErrorCodes.SENTENCE_NOT_FOUND,
                'Sentence not found',
                'SentenceService.delete'
            );
        }

        return deletedSentence;
    },

    create: async (sentenceData) => {
        const validatedSentence = checkFieldSentence(
            sentenceData,
            'SentenceService.create'
        );
        const existingSentence = await Sentence.findOne({ sentence: validatedSentence.sentence });

        if (existingSentence) {
            throw new AppError(
                400,
                ErrorCodes.SENTENCE_DUPLICATE,
                'Sentence already exists',
                'SentenceService.create'
            );
        }

        const newSentence = new Sentence(validatedSentence);
        return newSentence.save();
    },

    createMany: async (sentenceList) => {
        if (!Array.isArray(sentenceList) || sentenceList.length === 0) {
            throw new AppError(
                400,
                ErrorCodes.SENTENCE_INVALID_LIST,
                'Invalid sentence list',
                'SentenceService.createMany'
            );
        }

        const validatedSentenceList = sentenceList.map((sentence) => (
            checkFieldSentence(sentence, 'SentenceService.createMany')
        ));
        const sentenceTexts = validatedSentenceList.map((sentence) => sentence.sentence);
        const existingSentences = await Sentence.find({
            sentence: { $in: sentenceTexts },
        }).select('sentence').lean();
        const existingSentenceSet = new Set(
            existingSentences.map((sentence) => sentence.sentence)
        );
        const newSentenceList = validatedSentenceList.filter(
            (sentence) => !existingSentenceSet.has(sentence.sentence)
        );

        if (newSentenceList.length === 0) {
            throw new AppError(
                400,
                ErrorCodes.SENTENCE_ALL_EXIST,
                'All sentences already exist',
                'SentenceService.createMany'
            );
        }

        return Sentence.insertMany(newSentenceList);
    },
};

module.exports = sentenceService;
