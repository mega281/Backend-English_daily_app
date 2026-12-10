const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');

// ============================================================================
// Listening — learning content (NO user progress)
//
// Based on frontend data type: data/listening.ts
//   Listening = {
//     id, title, level, audioUrl,
//     script: [{ text, voiceId }],      // voiceId → TTSVoice._id
//     questions: [{ question, options[], answer }]  // answer is TEXT
//   }
//
// - script[].voiceId references TTSVoice._id (null = device default voice)
// - questions[].answer stores the answer TEXT (String), not an option index,
//   because option order may change in the future.
// ============================================================================

const listeningSchema = new Schema(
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

    audioUrl: {
      type: String,
      default: null,
    },

    script: [
      {
        text: {
          type: String,
          required: true,
          trim: true,
        },

        // null = use device default voice (Expo Speech).
        voiceId: {
          type: Schema.Types.ObjectId,
          ref: 'TTSVoice',
          default: null,
        },
      },
    ],

    questions: [
      {
        question: {
          type: String,
          required: true,
          trim: true,
        },

        options: [
          {
            type: String,
            trim: true,
          },
        ],

        answer: {
          type: String,
          required: true,
          trim: true,
        },
      },
    ],
  },
  schemaOptions
);

module.exports = model('Listening', listeningSchema);
