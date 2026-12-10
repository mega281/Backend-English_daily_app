const {Grammar} = require('../../models')

const AppError = require('../../utils/app-error');
const ErrorCodes = require('../../constants/error-codes');

// viết hàm checkFieldGrammar 
function checkFieldGrammar(grammarField, source){
    if (!grammarField || typeof grammarField !== 'object' || Array.isArray(grammarField)) {
        throw new AppError(400, ErrorCodes.GRAMMAR_INVALID_FIELDS, 'Invalid grammar data', source);
    }

    // kiểm tra các field có hợp lệ không
    const allowedFields = [
            'title', 'level', 'explanation', 'structure', 'examples'
        ];
    // Lọc các trường hợp lệ từ req.body.
        const validateGrammar = Object.fromEntries(
            allowedFields
                .filter((field) => Object.prototype.hasOwnProperty.call(grammarField, field))
                .map((field) => [field, grammarField[field]])
        );

        if (Object.keys(validateGrammar).length === 0) {
            throw new AppError(400, ErrorCodes.GRAMMAR_INVALID_FIELDS, 'No valid grammar fields', source);
        }
        return validateGrammar;
}

// ///////////////////////////////////////////////////////////////////////

const grammarService = {
    getAll: async()=>{
        const grammars = await Grammar.find().lean()
        // console.log('grammars: ', grammars)
        // console.log('length: ', grammars.length)
        if(!grammars || grammars.length === 0 ){
            throw new AppError(
                404,
                ErrorCodes.GRAMMAR_NOT_FOUND, 
                "grammars is not generate",
                "grammarService.getAll"
            )
        }
        return grammars
    },






    get: async(id)=>{
        const grammar = await Grammar.findById(id)
        if(!grammar){
            throw new AppError(
                404, 
                ErrorCodes.GRAMMAR_NOT_FOUND, 
                "Grammar by ID not found", 
                "grammarService.get")
        }
        return grammar
    },










    update: "",






    delete: "",







    create: async(data)=>{
        const validatedGrammar = checkFieldGrammar(data, 'grammarService.creategrammar');
        // Kiểm tra xem từ vựng đã tồn tại chưa
        const existingGrammar = await Grammar.findOne({ title: validatedGrammar.title });
        if (existingGrammar) {
            throw new AppError(400, ErrorCodes.GRAMMAR_DUPLICATE, 'Grammar is already exists', 'GrammarService.createGrammar');
        }
        const newGrammar = new Grammar(validatedGrammar);
        const savedGrammar = await newGrammar.save();
        return savedGrammar;
    },










    createMany: async(grammarList)=>{
        if (!Array.isArray(grammarList) || grammarList.length === 0) {
            throw new AppError(400, ErrorCodes.GRAMMAR_INVALID_LIST, 'Invalid Grammar list', 'GrammarService.createGrammarList');
        }

        const validatedGrammarList = grammarList.map((grammar) => (
            checkFieldGrammar(grammar, 'grammarService.createGrammarList')
        ));
        const existingGrammars = await Grammar.find({
            title: { $in: validatedGrammarList.map((grammar) => grammar.title) },
        }).select('title').lean();
        const existingGrammarSet = new Set(existingGrammars.map((grammar) => grammar.title));
        const newGrammarList = validatedGrammarList.filter(
            (grammar) => !existingGrammarSet.has(grammar.title)
        );

        if (newGrammarList.length === 0) {
            throw new AppError(400, ErrorCodes.GRAMMAR_ALL_EXIST, 'All vocabularies in the list already exist', 'VocabularyService.createVocabularyList');
        }

        const savedGrammars = await Grammar.insertMany(newGrammarList);
        return savedGrammars;
    },
}

module.exports = grammarService