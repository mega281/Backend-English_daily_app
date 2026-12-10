const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');

// ============================================================================
// Vocabulary — learning content (NO user progress)
//
// Based on frontend data type: data/vocabulary.ts
//   Vocabulary = {
//     word, meaning, pronunciation?, audioUrl?, partOfSpeech?,
//     synonyms[], wordForms[], examples[], level, groups[]
//   }
//
// This is content only — progress is stored separately in
// VocabularyProgress (user-specific).
// ============================================================================

const vocabularySchema = new Schema(
  {
    word: {
      type: String,
      required: true,
      trim: true,
    },

    meaning: {
      type: String,
      required: true,
      trim: true,
    },

    pronunciation: {
      type: String,
      trim: true,
    },

    audioUrl: {
      type: String,
      default: null,
    },

    partOfSpeech: {
      type: String,
      enum: ['noun', 'verb', 'adjective', 'adverb'],
      trim: true,
    },

    synonyms: [
      {
        type: String,
        trim: true,
      },
    ],

    wordForms: [
      {
        word: {
          type: String,
          required: true,
          trim: true,
        },

        partOfSpeech: {
          type: String,
          enum: ['noun', 'verb', 'adjective', 'adverb'],
          required: true,
          trim: true,
        },

        meaning: {
          type: String,
          trim: true,
        },
      },
    ],

    examples: [
      {
        type: String,
        trim: true,
      },
    ],

    level: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2'],
      required: true,
    },

    groups: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Topic',
      },
    ],
  },
  schemaOptions
);

vocabularySchema.index({ groups: 1 });

module.exports = model('Vocabulary', vocabularySchema);
