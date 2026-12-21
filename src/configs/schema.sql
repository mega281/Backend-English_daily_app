CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  google_id VARCHAR(191) NOT NULL UNIQUE,
  name VARCHAR(191) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  avatar TEXT NULL,
  role ENUM('admin', 'manager', 'user') NOT NULL DEFAULT 'user',
  refresh_token_hash CHAR(64) NULL,
  access_token_version INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS topics (
  id VARCHAR(80) PRIMARY KEY,
  title VARCHAR(191) NOT NULL,
  title_slug VARCHAR(191) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS vocabularies (
  id VARCHAR(80) PRIMARY KEY,
  word VARCHAR(191) NOT NULL UNIQUE,
  meaning TEXT NOT NULL,
  pronunciation VARCHAR(191) NULL,
  audio_url TEXT NULL,
  part_of_speech VARCHAR(32) NULL,
  synonyms JSON NOT NULL,
  word_forms JSON NOT NULL,
  examples JSON NOT NULL,
  level ENUM('A1', 'A2', 'B1', 'B2', 'C1') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_vocabularies_level_word (level, word)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS vocabulary_topics (
  vocabulary_id VARCHAR(80) NOT NULL,
  topic_id VARCHAR(80) NOT NULL,
  PRIMARY KEY (vocabulary_id, topic_id),
  INDEX idx_vocabulary_topics_topic (topic_id, vocabulary_id),
  CONSTRAINT fk_vocabulary_topics_vocabulary FOREIGN KEY (vocabulary_id)
    REFERENCES vocabularies(id) ON DELETE CASCADE,
  CONSTRAINT fk_vocabulary_topics_topic FOREIGN KEY (topic_id)
    REFERENCES topics(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS grammars (
  id VARCHAR(80) PRIMARY KEY,
  title VARCHAR(191) NOT NULL UNIQUE,
  level ENUM('A1', 'A2', 'B1', 'B2') NOT NULL,
  explanation TEXT NOT NULL,
  structure TEXT NOT NULL,
  examples JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_grammars_level_title (level, title)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS sentences (
  id VARCHAR(80) PRIMARY KEY,
  sentence TEXT NOT NULL,
  meaning TEXT NOT NULL,
  level ENUM('A1', 'A2', 'B1', 'B2') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_sentences_level (level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS sentence_vocabularies (
  sentence_id VARCHAR(80) NOT NULL,
  vocabulary_id VARCHAR(80) NOT NULL,
  PRIMARY KEY (sentence_id, vocabulary_id),
  CONSTRAINT fk_sentence_vocabularies_sentence FOREIGN KEY (sentence_id)
    REFERENCES sentences(id) ON DELETE CASCADE,
  CONSTRAINT fk_sentence_vocabularies_vocabulary FOREIGN KEY (vocabulary_id)
    REFERENCES vocabularies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS sentence_grammars (
  sentence_id VARCHAR(80) NOT NULL,
  grammar_id VARCHAR(80) NOT NULL,
  PRIMARY KEY (sentence_id, grammar_id),
  CONSTRAINT fk_sentence_grammars_sentence FOREIGN KEY (sentence_id)
    REFERENCES sentences(id) ON DELETE CASCADE,
  CONSTRAINT fk_sentence_grammars_grammar FOREIGN KEY (grammar_id)
    REFERENCES grammars(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS tts_voices (
  id VARCHAR(80) PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  language VARCHAR(64) NOT NULL,
  gender ENUM('male', 'female') NOT NULL,
  expo_voice_identifier VARCHAR(191) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS listenings (
  id VARCHAR(80) PRIMARY KEY,
  title VARCHAR(191) NOT NULL,
  level ENUM('A1', 'A2', 'B1', 'B2') NOT NULL,
  audio_url TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_listenings_level_title (level, title)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS listening_scripts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  listening_id VARCHAR(80) NOT NULL,
  line_order SMALLINT UNSIGNED NOT NULL,
  text TEXT NOT NULL,
  voice_id VARCHAR(80) NULL,
  UNIQUE KEY uq_listening_script_order (listening_id, line_order),
  CONSTRAINT fk_listening_scripts_listening FOREIGN KEY (listening_id)
    REFERENCES listenings(id) ON DELETE CASCADE,
  CONSTRAINT fk_listening_scripts_voice FOREIGN KEY (voice_id)
    REFERENCES tts_voices(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS listening_questions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  listening_id VARCHAR(80) NOT NULL,
  question_order SMALLINT UNSIGNED NOT NULL,
  question TEXT NOT NULL,
  answer VARCHAR(512) NOT NULL,
  UNIQUE KEY uq_listening_question_order (listening_id, question_order),
  CONSTRAINT fk_listening_questions_listening FOREIGN KEY (listening_id)
    REFERENCES listenings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS listening_question_options (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  question_id BIGINT UNSIGNED NOT NULL,
  option_order SMALLINT UNSIGNED NOT NULL,
  option_text VARCHAR(512) NOT NULL,
  UNIQUE KEY uq_listening_option_order (question_id, option_order),
  CONSTRAINT fk_listening_options_question FOREIGN KEY (question_id)
    REFERENCES listening_questions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS speaking (
  id VARCHAR(80) PRIMARY KEY,
  title VARCHAR(191) NOT NULL,
  prompt TEXT NOT NULL,
  hint TEXT NULL,
  level ENUM('A1', 'A2', 'B1', 'B2') NOT NULL,
  INDEX idx_speaking_level_title (level, title)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS speaking_vocabulary_hints (
  speaking_id VARCHAR(80) NOT NULL,
  vocabulary_id VARCHAR(80) NOT NULL,
  PRIMARY KEY (speaking_id, vocabulary_id),
  CONSTRAINT fk_speaking_hints_speaking FOREIGN KEY (speaking_id)
    REFERENCES speaking(id) ON DELETE CASCADE,
  CONSTRAINT fk_speaking_hints_vocabulary FOREIGN KEY (vocabulary_id)
    REFERENCES vocabularies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS vocabulary_progress (
  user_id CHAR(36) NOT NULL,
  vocabulary_id VARCHAR(80) NOT NULL,
  learned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, vocabulary_id),
  INDEX idx_vocabulary_progress_item (vocabulary_id, user_id),
  CONSTRAINT fk_vocabulary_progress_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_vocabulary_progress_vocabulary FOREIGN KEY (vocabulary_id)
    REFERENCES vocabularies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS grammar_progress (
  user_id CHAR(36) NOT NULL,
  grammar_id VARCHAR(80) NOT NULL,
  learned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, grammar_id),
  INDEX idx_grammar_progress_item (grammar_id, user_id),
  CONSTRAINT fk_grammar_progress_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_grammar_progress_grammar FOREIGN KEY (grammar_id)
    REFERENCES grammars(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS sentence_progress (
  user_id CHAR(36) NOT NULL,
  sentence_id VARCHAR(80) NOT NULL,
  learned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, sentence_id),
  INDEX idx_sentence_progress_item (sentence_id, user_id),
  CONSTRAINT fk_sentence_progress_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_sentence_progress_sentence FOREIGN KEY (sentence_id)
    REFERENCES sentences(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS listening_attempts (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  listening_id VARCHAR(80) NOT NULL,
  score SMALLINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_listening_attempts_user_date (user_id, created_at),
  CONSTRAINT fk_listening_attempts_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_listening_attempts_listening FOREIGN KEY (listening_id)
    REFERENCES listenings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS listening_attempt_answers (
  attempt_id CHAR(36) NOT NULL,
  question_index SMALLINT UNSIGNED NOT NULL,
  answer VARCHAR(512) NOT NULL,
  is_correct BOOLEAN NOT NULL,
  PRIMARY KEY (attempt_id, question_index),
  CONSTRAINT fk_listening_answers_attempt FOREIGN KEY (attempt_id)
    REFERENCES listening_attempts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS speaking_attempts (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  speaking_id VARCHAR(80) NOT NULL,
  average DECIMAL(5, 2) NOT NULL,
  pronunciation DECIMAL(5, 2) NOT NULL,
  grammar DECIMAL(5, 2) NOT NULL,
  fluency DECIMAL(5, 2) NOT NULL,
  vocabulary DECIMAL(5, 2) NOT NULL,
  ai_scored BOOLEAN NOT NULL DEFAULT FALSE,
  transcript TEXT NULL,
  feedback JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_speaking_attempts_user_date (user_id, created_at),
  CONSTRAINT fk_speaking_attempts_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_speaking_attempts_speaking FOREIGN KEY (speaking_id)
    REFERENCES speaking(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
