const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');

// ============================================================================
// SentenceProgress — user-specific learning progress
//
// Based on frontend context: context/sentence-progress-context.tsx
//   { userId, isLearned: [sentenceId] }
//
// - One document per user (userId is unique).
// - isLearned references Sentence._id documents the user has learned.
// ============================================================================

const sentenceProgressSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },

    isLearned: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Sentence',
      },
    ],
  },
  schemaOptions
);

module.exports = model('SentenceProgress', sentenceProgressSchema);
