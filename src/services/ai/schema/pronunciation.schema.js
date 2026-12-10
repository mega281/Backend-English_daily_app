const pronunciationSchema = {
    type: 'object',

    properties: {
        score: {
            type: 'integer',
            description: 'Overall pronunciation score from 0 to 100'
        },

        transcript: {
            type: 'string',
            description: 'What the user actually said'
        },

        accuracy: {
            type: 'integer',
            description: 'Speech accuracy score from 0 to 100'
        },

        fluency: {
            type: 'integer',
            description: 'Fluency score from 0 to 100'
        },

        pronunciation: {
            type: 'integer',
            description: 'Pronunciation quality score from 0 to 100'
        },

        intonation: {
            type: 'integer',
            description: 'Intonation score from 0 to 100'
        },

        weaknesses: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    word: {
                        type: 'string'
                    },

                    expected: {
                        type: 'string'
                    },

                    issue: {
                        type: 'string'
                    },

                    severity: {
                        type: 'string',
                        enum: ['low', 'medium', 'high']
                    }
                },

                required: [
                    'word',
                    'expected',
                    'issue',
                    'severity'
                ]
            }
        },

        feedback: {
            type: 'array',
            items: {
                type: 'string'
            }
        },

        recommendedPractice: {
            type: 'array',
            items: {
                type: 'string'
            }
        }
    },

    required: [
        'score',
        'transcript',
        'accuracy',
        'fluency',
        'pronunciation',
        'intonation',
        'weaknesses',
        'feedback',
        'recommendedPractice'
    ]
};


function standardizePronunciationInput(expectedSentence){
    return `
        You are an English pronunciation teacher.

        Expected sentence:

        "${expectedSentence}"

        Analyze the learner's audio.

        Evaluate:

        1. What the learner actually said.
        2. Pronunciation accuracy.
        3. Fluency.
        4. Intonation.
        5. Specific pronunciation weaknesses.
        6. Words or sounds that need more practice.
        7. Practical recommendations.

        Scoring:
        - Overall score: 0-100
        - Accuracy: 0-100
        - Fluency: 0-100
        - Pronunciation: 0-100
        - Intonation: 0-100

        Important:
        - Focus on intelligibility.
        - Do not penalize normal accents.
        - Only identify pronunciation problems when there is reasonable evidence.
        - Return only the requested JSON.
        - Giải thích bằng tiếng Việt
    `;


}

module.exports = {
    pronunciationSchema,
    standardizePronunciationInput,
};