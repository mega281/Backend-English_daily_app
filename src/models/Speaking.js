const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');

// ============================================================================
// Speaking — learning content (NO user progress, NO recording)
//
// Based on frontend data type: data/speaking.ts
//   Speaking = {
//     id, title, prompt, hint?, vocabularyHint[], level
//   }
//
// - vocabularyHint references Vocabulary._id
// - Does NOT store user audio recordings (progress is separate).
// ============================================================================

const speakingSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    prompt: {
      type: String,
      required: true,
      trim: true,
    },

    hint: {
      type: String,
      trim: true,
    },

    vocabularyHint: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Vocabulary',
      },
    ],

    level: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2'],
      required: true,
    },
  },
  schemaOptions
);

module.exports = model('Speaking', speakingSchema);
