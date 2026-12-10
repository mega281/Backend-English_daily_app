const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');

// ============================================================================
// ListeningProgress — per-attempt listening results
//
// Based on frontend context: context/practice-progress-context.tsx
//   ListeningAttempt = {
//     id, listeningId, score,
//     results: [{ questionIndex, answer, isCorrect }],
//     createdAt
//   }
//
// - A new document is created for each attempt (no unique constraint on
//   listeningId).
// - results[].answer stores the answer TEXT (String), not an option index,
//   because option order may change in the future.
// - Does NOT duplicate listening content (question text, options, script,
//   audio, or listening body) — only references listeningId.
// ============================================================================

const listeningProgressSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    listeningId: {
      type: Schema.Types.ObjectId,
      ref: 'Listening',
      required: true,
    },

    score: {
      type: Number,
      required: true,
    },

    results: [
      {
        questionIndex: {
          type: Number,
          required: true,
        },

        // TEXT of the option the user selected (not an index).
        answer: {
          type: String,
          required: true,
          trim: true,
        },

        isCorrect: {
          type: Boolean,
          required: true,
        },
      },
    ],
  },
  schemaOptions
);

module.exports = model('ListeningProgress', listeningProgressSchema);
