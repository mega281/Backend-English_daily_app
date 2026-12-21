const { AsyncLocalStorage } = require('node:async_hooks');
const { randomUUID } = require('node:crypto');

const requestStorage = new AsyncLocalStorage();

function requestContext(req, res, next) {
  const requestId = randomUUID();
  res.setHeader('X-Request-Id', requestId);
  requestStorage.run({ requestId }, next);
}

function getRequestId() {
  return requestStorage.getStore()?.requestId || 'startup';
}

module.exports = { getRequestId, requestContext };
