const { Vocabulary } = require('../../models');

const AppError = require('../../utils/app-error');
const ErrorCodes = require('../../constants/error-codes');

function checkFieldVocabulary(vocabularyField, source) {
    if (!vocabularyField || typeof vocabularyField !== 'object' || Array.isArray(vocabularyField)) {
        throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_FIELDS, 'Invalid vocabulary data', source);
    }

    // kiểm tra các field có hợp lệ không
    const allowedFields = [
            'word', 'meaning', 'pronunciation', 'audioUrl', 'partOfSpeech',
            'synonyms', 'wordForms', 'examples', 'level', 'groups',
        ];
    // Lọc các trường hợp lệ từ req.body.
        const validateVocabulary = Object.fromEntries(
            allowedFields
                .filter((field) => Object.prototype.hasOwnProperty.call(vocabularyField, field))
                .map((field) => [field, vocabularyField[field]])
        );

        if (Object.keys(validateVocabulary).length === 0) {
            throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_FIELDS, 'No valid vocabulary fields', source);
        }
        return validateVocabulary;
}



const vocabularyService = {
    getAll: async()=>{
        const vocabularies = await Vocabulary.find().populate('groups', '_id title title_slug').lean();
        if (!vocabularies || vocabularies.length === 0) {
            throw new AppError(
                404, 
                ErrorCodes.VOCABULARY_NOT_FOUND, 
                'No vocabulary found', 
                'VocabularyService.getAll'
            );
        }
        return vocabularies;
    },



    get: async (vocabularyId) => {
        const vocabulary = await Vocabulary.findById(vocabularyId)
            .populate('groups', '_id')
            .lean();
        if (!vocabulary) {
            throw new AppError(
                404, 
                ErrorCodes.VOCABULARY_NOT_FOUND, 
                'Vocabulary not found', 
                'VocabularyService.getVocabularyById'
            );
        }
        return vocabulary;
    },  





    update: async (vocabularyId, updateData) => {
        const validatedUpdateData = checkFieldVocabulary(updateData, 'VocabularyService.updateVocabulary');
        

        const updatedVocabulary = await Vocabulary.findByIdAndUpdate(
            vocabularyId,
            { $set: validatedUpdateData },
            { new: true, runValidators: true }
        ).populate('groups', '_id title title_slug').lean();

        if (!updatedVocabulary) {
            throw new AppError(404, ErrorCodes.VOCABULARY_NOT_FOUND, 'Vocabulary not found', 'VocabularyService.updateVocabulary');
        }
        return updatedVocabulary;
    },



    delete: async (vocabularyId) => {
        const deletedVocabulary = await Vocabulary.findByIdAndDelete(vocabularyId);
        if (!deletedVocabulary) {
            throw new AppError(404, ErrorCodes.VOCABULARY_NOT_FOUND, 'Vocabulary not found', 'VocabularyService.deleteVocabulary');
        }
        return deletedVocabulary;
    },


    create: async (vocabularyData) => {
        const validatedVocabulary = checkFieldVocabulary(vocabularyData, 'VocabularyService.createVocabulary');
        // Kiểm tra xem từ vựng đã tồn tại chưa
        const existingVocabulary = await Vocabulary.findOne({ word: validatedVocabulary.word });
        if (existingVocabulary) {
            throw new AppError(400, ErrorCodes.VOCABULARY_DUPLICATE, 'Vocabulary with this word already exists', 'VocabularyService.createVocabulary');
        }
        const newVocabulary = new Vocabulary(validatedVocabulary);
        const savedVocabulary = await newVocabulary.save();
        return savedVocabulary;
    },

    createMany: async (vocabularyList) => {
        if (!Array.isArray(vocabularyList) || vocabularyList.length === 0) {
            throw new AppError(400, ErrorCodes.VOCABULARY_INVALID_LIST, 'Invalid vocabulary list', 'VocabularyService.createVocabularyList');
        }

        const validatedVocabularyList = vocabularyList.map((vocabulary) => (
            checkFieldVocabulary(vocabulary, 'VocabularyService.createVocabularyList')
        ));
        const existingWords = await Vocabulary.find({
            word: { $in: validatedVocabularyList.map((vocabulary) => vocabulary.word) },
        }).select('word').lean();
        const existingWordSet = new Set(existingWords.map((vocabulary) => vocabulary.word));
        const newVocabularyList = validatedVocabularyList.filter(
            (vocabulary) => !existingWordSet.has(vocabulary.word)
        );

        if (newVocabularyList.length === 0) {
            throw new AppError(400, ErrorCodes.VOCABULARY_ALL_EXIST, 'All vocabularies in the list already exist', 'VocabularyService.createVocabularyList');
        }

        const savedVocabularies = await Vocabulary.insertMany(newVocabularyList);
        return savedVocabularies;
    }

}

module.exports = vocabularyService;