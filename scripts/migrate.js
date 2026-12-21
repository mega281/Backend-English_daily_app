require('dotenv').config();
const fs = require('node:fs/promises');
const path = require('node:path');
const { closeDatabase, connectDatabase, query } = require('../src/configs/database');

async function migrate() {
  await connectDatabase();
  const schemaPath = path.join(__dirname, '..', 'src', 'configs', 'schema.sql');
  const schema = await fs.readFile(schemaPath, 'utf8');
  const statements = schema
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const [index, statement] of statements.entries()) {
    await query(statement, [], `migration.statement_${index + 1}`);
  }
  await query(
    "ALTER TABLE vocabularies MODIFY level ENUM('A1', 'A2', 'B1', 'B2', 'C1') NOT NULL",
    [],
    'migration.vocabularies.addC1',
  );
  const speakingAttemptColumns = [
    ['ai_scored', 'BOOLEAN NOT NULL DEFAULT FALSE'],
    ['transcript', 'TEXT NULL'],
    ['feedback', 'JSON NULL'],
  ];
  for (const [column, definition] of speakingAttemptColumns) {
    const existing = await query(
      `SELECT 1 FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'speaking_attempts'
         AND COLUMN_NAME = ?
       LIMIT 1`,
      [column],
      `migration.speakingAttempts.check_${column}`,
    );
    if (existing.length === 0) {
      await query(
        `ALTER TABLE speaking_attempts ADD COLUMN ${column} ${definition}`,
        [],
        `migration.speakingAttempts.add_${column}`,
      );
    }
  }
}

migrate()
  .then(() => console.info('MySQL schema is ready'))
  .catch((error) => {
    console.error('MySQL migration failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
