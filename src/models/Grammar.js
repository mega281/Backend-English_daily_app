const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');
// ============================================================================
// Grammar — learning content (NO user progress)
//
// Based on frontend data type: data/grammar.ts
//   Grammar = { id, title, level, explanation, structure, examples[] }
// ============================================================================

const grammarSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    level: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2'],
      required: true,
    },

    explanation: {
      type: String,
      required: true,
      trim: true,
    },

    structure: {
      type: String,
      required: true,
      trim: true,
    },

    examples: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  schemaOptions
);

module.exports = model('Grammar', grammarSchema);
