const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');

// ============================================================================
// User — Google-only authentication
//
// Based on frontend data type: data/user.ts
//   User = { id, googleId, name, email, avatar, role }
//
// - googleId: stable identity from Google (primary identifier, NOT email)
// - Only Google sign-in is supported (no password, no other providers)
// - avatar may be null when Google does not return a photo
// ============================================================================

const userSchema = new Schema(
  {
    googleId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    avatar: {
      type: String,
      default: null,
    },

    role: {
      type: String,
      enum: ['admin', 'manager', 'user'],
      default: 'user',
      required: true,
    },

    refreshTokenHash: {
      type: String,
      default: null,
    },

    accessTokenVersion: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  schemaOptions
);

module.exports = model('User', userSchema);
