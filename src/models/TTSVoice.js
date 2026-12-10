const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');

// ============================================================================
// TTSVoice — text-to-speech voice metadata
//
// Based on frontend data type: data/tts-voice.ts
//   TTSVoice = { id, name, language, gender, expoVoiceIdentifier }
//
// - expoVoiceIdentifier uniquely maps a stored voice to the device's
//   Speech.SynthesisVoice (Expo Speech) on the frontend.
// ============================================================================

const ttsVoiceSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    language: {
      type: String,
      required: true,
    },

    gender: {
      type: String,
      enum: ['male', 'female'],
      required: true,
    },

    expoVoiceIdentifier: {
      type: String,
      required: true,
      unique: true,
    },
  },
  schemaOptions
);

module.exports = model('TTSVoice', ttsVoiceSchema);
