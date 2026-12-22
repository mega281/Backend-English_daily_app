const fs = require('node:fs');
const mysql = require('mysql2/promise');
const { getRequestId } = require('../utils/request-context');

let pool;

function getPool() {
  if (!pool) {
    const host = process.env.MYSQL_HOST || '127.0.0.1';
    pool = mysql.createPool({
      host,
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      ...(process.env.MYSQL_SSL === 'true'
        ? {
            ssl: process.env.MYSQL_SSL_CA
              ? { ca: fs.readFileSync(process.env.MYSQL_SSL_CA, 'utf8') }
              : {},
          }
        : {}),
      // Public-key retrieval is limited to loopback, where the connection cannot cross an untrusted network.
      // allowPublicKeyRetrieval: ['localhost', '127.0.0.1', '::1'].includes(host),
      allowPublicKeyRetrieval: process.env.MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
      waitForConnections: true,
      connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT || 10),
      queueLimit: 0,
      supportBigNumbers: true,
      bigNumberStrings: true,
      timezone: 'Z',
    });
  }

  return pool;
}

function logQuery({ label, sql, startedAt, success, rowCount, errorCode }) {
  const entry = {
    type: 'database_query',
    requestId: getRequestId(),
    label,
    statement: sql.replace(/\s+/g, ' ').trim(),
    durationMs: Number((Number(process.hrtime.bigint() - startedAt) / 1e6).toFixed(2)),
    success,
  };

  if (rowCount !== undefined) {
    entry.rowCount = rowCount;
  }

  if (errorCode) {
    entry.errorCode = errorCode;
  }

  const output = success ? console.info : console.error;
  output(JSON.stringify(entry));
}

async function query(sql, values = [], label = 'unclassified') {
  const startedAt = process.hrtime.bigint();

  try {
    const [result] = await getPool().execute(sql, values);
    const rowCount = Array.isArray(result)
      ? result.length
      : result.affectedRows;
    logQuery({ label, sql, startedAt, success: true, rowCount });
    return result;
  } catch (error) {
    logQuery({
      label,
      sql,
      startedAt,
      success: false,
      errorCode: error.code || error.name,
    });
    throw error;
  }
}

async function withTransaction(callback) {
  const connection = await getPool().getConnection();

  try {
    await connection.beginTransaction();
    const transaction = {
      query: async (sql, values = [], label = 'transaction') => {
        const startedAt = process.hrtime.bigint();

        try {
          const [result] = await connection.execute(sql, values);
          const rowCount = Array.isArray(result)
            ? result.length
            : result.affectedRows;
          logQuery({ label, sql, startedAt, success: true, rowCount });
          return result;
        } catch (error) {
          logQuery({
            label,
            sql,
            startedAt,
            success: false,
            errorCode: error.code || error.name,
          });
          throw error;
        }
      },
    };

    const result = await callback(transaction);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function connectDatabase() {
  const requiredVariables = ['MYSQL_USER', 'MYSQL_DATABASE'];
  const missingVariables = requiredVariables.filter((name) => !process.env[name]);

  if (missingVariables.length > 0) {
    throw new Error(`Missing MySQL environment variables: ${missingVariables.join(', ')}`);
  }

  await query('SELECT 1 AS connected', [], 'database.startup');
  console.info('MySQL connected');
}

async function closeDatabase() {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}

module.exports = {
  closeDatabase,
  connectDatabase,
  getPool,
  query,
  withTransaction,
};
