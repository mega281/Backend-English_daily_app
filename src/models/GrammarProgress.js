const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');

// ============================================================================
// GrammarProgress — user-specific learning progress
//
// Based on frontend context: context/grammar-progress-context.tsx
//   { userId, isLearned: [grammarId] }
//
// - One document per user (userId is unique).
// - isLearned references Grammar._id documents the user has learned.
// ============================================================================

const grammarProgressSchema = new Schema(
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
        ref: 'Grammar',
      },
    ],
  },
  schemaOptions
);

module.exports = model('GrammarProgress', grammarProgressSchema);
