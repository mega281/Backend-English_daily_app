const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');

// ============================================================================
// SpeakingProgress — speaking assessment scores
//
// Based on frontend data type: data/speaking.ts (comment) +
// testDB/user_db.ts → ISpeakingProgress
//   {
//     userId, speakingId,
//     score: { average, pronunciation, grammar, fluency, vocabulary }
//   }
//
// - Only stores the 5 score components — NO recording / audio file.
// - Each attempt creates a new document (no unique constraint).
// ============================================================================

const speakingProgressSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    speakingId: {
      type: Schema.Types.ObjectId,
      ref: 'Speaking',
      required: true,
    },

    score: {
      average: {
        type: Number,
        required: true,
      },

      pronunciation: {
        type: Number,
        required: true,
      },

      grammar: {
        type: Number,
        required: true,
      },

      fluency: {
        type: Number,
        required: true,
      },

      vocabulary: {
        type: Number,
        required: true,
      },
    },
  },
  schemaOptions
);

module.exports = model('SpeakingProgress', speakingProgressSchema);
