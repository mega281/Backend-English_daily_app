const speakingSchema = {
  type: 'object',
  properties: {
    score: { type: 'integer', description: 'Overall speaking score from 0 to 100' },
    pronunciation: { type: 'integer', description: 'Pronunciation score from 0 to 100' },
    grammar: { type: 'integer', description: 'Grammar score from 0 to 100' },
    fluency: { type: 'integer', description: 'Fluency score from 0 to 100' },
    vocabulary: { type: 'integer', description: 'Vocabulary score from 0 to 100' },
    transcript: { type: 'string', description: 'A transcript of the learner audio' },
    feedback: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'score',
    'pronunciation',
    'grammar',
    'fluency',
    'vocabulary',
    'transcript',
    'feedback',
  ],
};

function standardizeSpeakingInput(prompt, level) {
  return `You are a supportive English speaking tutor. Assess this open-ended response to the prompt: "${prompt}" (CEFR level ${level}).
Evaluate only the learner's response, not an expected sentence. Score pronunciation, grammar, fluency, vocabulary, and overall communication from 0 to 100. Give concise, actionable feedback in English. Do not penalize a learner for a normal accent. If audio is unclear, say so in feedback and avoid inventing a transcript. Return only the requested JSON.`;
}

module.exports = { speakingSchema, standardizeSpeakingInput };
