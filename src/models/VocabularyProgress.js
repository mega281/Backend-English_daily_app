const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');

// ============================================================================
// VocabularyProgress — user-specific learning progress
//
// Based on frontend context: context/vocabulary-context.tsx
//   { userId, isLearned: [vocabularyId] }
//
// - One document per user (userId is unique).
// - isLearned references Vocabulary._id documents the user has learned.
// - Content (Vocabulary) does NOT embed progress — fully separated.
// ============================================================================

const vocabularyProgressSchema = new Schema(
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
        ref: 'Vocabulary',
      },
    ],
  },
  schemaOptions
);

module.exports = model('VocabularyProgress', vocabularyProgressSchema);
