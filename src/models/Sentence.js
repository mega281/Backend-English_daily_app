const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');

// ============================================================================
// Sentence — learning content (NO user progress)
//
// Based on frontend data type: data/sentence.ts
//   Sentence = {
//     id, sentence, meaning, level,
//     vocabularyIds[], grammarIds[]
//   }
//
// - vocabularyIds: references Vocabulary._id
// - grammarIds:    references Grammar._id
//
// References (not duplicates) related content.
// ============================================================================

const sentenceSchema = new Schema(
  {
    sentence: {
      type: String,
      required: true,
      trim: true,
    },

    meaning: {
      type: String,
      required: true,
      trim: true,
    },

    level: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2'],
      required: true,
    },

    vocabularyIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Vocabulary',
      },
    ],

    grammarIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Grammar',
      },
    ],
  },
  schemaOptions
);

module.exports = model('Sentence', sentenceSchema);
