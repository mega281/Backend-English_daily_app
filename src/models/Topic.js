const { Schema, model } = require('mongoose');
const schemaOptions = require('../utils/schema-option');

const topicSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    title_slug: {
      type: String,
      required: true,
      unique: true
    },
    
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
  schemaOptions
);

topicSchema.virtual('vocabularyCount', {
  ref: 'Vocabulary',
  localField: '_id',
  foreignField: 'groups',
  count: true,
});

module.exports = model('Topic', topicSchema);