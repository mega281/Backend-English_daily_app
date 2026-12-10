// ============================================================================
// Barrel export — import any model with a single require:
//
//   const { User, Vocabulary, Grammar, ... } = require('./models');
//
// Or import individually:
//
//   const User = require('./models/User');
//   const Vocabulary = require('./models/Vocabulary');
// ============================================================================

const User = require('./User');
const Vocabulary = require('./Vocabulary');
const Grammar = require('./Grammar');
const Sentence = require('./Sentence');
const Listening = require('./Listening');
const TTSVoice = require('./TTSVoice');
const Speaking = require('./Speaking');
const Topic = require('./Topic');
const VocabularyProgress = require('./VocabularyProgress');
const GrammarProgress = require('./GrammarProgress');
const SentenceProgress = require('./SentenceProgress');
const ListeningProgress = require('./ListeningProgress');
const SpeakingProgress = require('./SpeakingProgress');

module.exports = {
  User,
  Vocabulary,
  Grammar,
  Sentence,
  Listening,
  TTSVoice,
  Speaking,
  Topic,
  VocabularyProgress,
  GrammarProgress,
  SentenceProgress,
  ListeningProgress,
  SpeakingProgress,
};
