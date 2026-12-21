const { randomUUID } = require('node:crypto');
const { query } = require('../configs/database');

const publicColumns = `
  id,
  google_id AS googleId,
  name,
  email,
  avatar,
  role
`;

async function findByGoogleId(googleId) {
  const rows = await query(
    `SELECT ${publicColumns}, access_token_version AS accessTokenVersion
     FROM users WHERE google_id = ? LIMIT 1`,
    [googleId],
    'users.findByGoogleId',
  );
  return rows[0] || null;
}

async function upsertGoogleProfile({ googleId, name, email, avatar }) {
  const id = randomUUID();
  await query(
    `INSERT INTO users (id, google_id, name, email, avatar)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       name = VALUES(name),
       email = VALUES(email),
       avatar = VALUES(avatar),
       access_token_version = access_token_version + 1`,
    [id, googleId, name, email, avatar],
    'users.upsertGoogleProfile',
  );
  return findByGoogleId(googleId);
}

async function findPublicById(id) {
  const rows = await query(
    `SELECT ${publicColumns} FROM users WHERE id = ? LIMIT 1`,
    [id],
    'users.findPublicById',
  );
  return rows[0] || null;
}

async function findAuthStateById(id) {
  const rows = await query(
    `SELECT id, role, access_token_version AS accessTokenVersion
     FROM users WHERE id = ? LIMIT 1`,
    [id],
    'users.findAuthStateById',
  );
  return rows[0] || null;
}

async function setRefreshToken(id, refreshTokenHash) {
  await query(
    'UPDATE users SET refresh_token_hash = ? WHERE id = ?',
    [refreshTokenHash, id],
    'users.setRefreshToken',
  );
}

async function rotateRefreshToken(id, currentHash, nextHash) {
  const result = await query(
    `UPDATE users
     SET refresh_token_hash = ?,
         access_token_version = access_token_version + 1
     WHERE id = ? AND refresh_token_hash = ?`,
    [nextHash, id, currentHash],
    'users.rotateRefreshToken',
  );

  if (result.affectedRows !== 1) {
    return null;
  }

  const rows = await query(
    `SELECT ${publicColumns}, access_token_version AS accessTokenVersion
     FROM users WHERE id = ? LIMIT 1`,
    [id],
    'users.findAfterRefreshRotation',
  );
  return rows[0] || null;
}

async function revokeRefreshToken(id) {
  await query(
    `UPDATE users
     SET refresh_token_hash = NULL,
         access_token_version = access_token_version + 1
     WHERE id = ?`,
    [id],
    'users.revokeRefreshToken',
  );
}

module.exports = {
  findAuthStateById,
  findByGoogleId,
  findPublicById,
  revokeRefreshToken,
  rotateRefreshToken,
  setRefreshToken,
  upsertGoogleProfile,
};
