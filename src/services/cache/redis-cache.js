const { createClient } = require('redis');
const { getRequestId } = require('../../utils/request-context');

let client;

function logCacheFailure(operation, error) {
  console.warn(JSON.stringify({
    type: 'redis_cache_fallback',
    requestId: getRequestId(),
    operation,
    errorCode: error.code || error.name || 'REDIS_ERROR',
  }));
}

async function connectCache() {
  if (!process.env.REDIS_URL) {
    console.warn('REDIS_URL is not set; content caching is disabled');
    return;
  }

  client = createClient({ url: process.env.REDIS_URL });
  client.on('error', (error) => logCacheFailure('connection', error));
  try {
    await client.connect();
  } catch (error) {
    logCacheFailure('connect', error);
  }
}

async function getOrSet(key, ttlSeconds, loadValue) {
  if (!client || !client.isReady) {
    return loadValue();
  }

  try {
    const cachedValue = await client.get(key);
    if (cachedValue !== null) {
      return JSON.parse(cachedValue);
    }
  } catch (error) {
    logCacheFailure('read', error);
    return loadValue();
  }

  const value = await loadValue();

  try {
    await client.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch (error) {
    logCacheFailure('write', error);
  }

  return value;
}

async function invalidatePrefix(prefix) {
  if (!client || !client.isReady) {
    return;
  }

  try {
    let cursor = '0';
    do {
      const result = await client.scan(cursor, {
        MATCH: `${prefix}*`,
        COUNT: 100,
      });
      cursor = result.cursor;
      if (result.keys.length > 0) {
        await client.del(result.keys);
      }
    } while (cursor !== '0');
  } catch (error) {
    logCacheFailure('invalidate', error);
  }
}

async function closeCache() {
  if (client?.isOpen) {
    await client.quit();
  }
  client = undefined;
}

module.exports = { closeCache, connectCache, getOrSet, invalidatePrefix };
