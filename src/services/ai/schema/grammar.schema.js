const grammarSchema = {
    type: 'object',
    properties: {
        correct: {
            type: 'boolean',
        },

        correctedSentence: {
            type: 'string',
        },

        mistakes: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    type: {
                        type: 'string',
                    },
                    original: {
                        type: 'string',
                    },
                    correction: {
                        type: 'string',
                    },
                    explanation: {
                        type: 'string',
                    },
                },
                required: [
                    'type',
                    'original',
                    'correction',
                    'explanation',
                ],
            },
        },

        level: {
            type: 'string',
        },
    },

    required: [
        'correct',
        'correctedSentence',
        'mistakes',
        'level',
    ],
};


function standardizeGrammarInput (sentence){
    const a =  `You are an English grammar teacher.

            Analyze this sentence:

            "${sentence}"

            Determine:
            1. Whether it is grammatically correct.
            2. The corrected sentence.
            3. Every grammar mistake.
            4. An explanation for each mistake.
            5. The estimated CEFR level.

            Return the result according to the provided JSON schema.
            Giải thích bằng tiếng Việt
            `;
    // console.log("a:",a)
    return a.toString()
}

module.exports = {
    grammarSchema,
    standardizeGrammarInput
}