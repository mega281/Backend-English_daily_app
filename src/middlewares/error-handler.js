const { errorResponse } = require('../utils/api-response');
const errorCodes = require('../constants/error-codes');

const errorHandler = (error, req, res, next) => {
    const statusCode = error.statusCode || (
        error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500
    );
    const code = error.code || errorCodes.INTERNAL_SERVER_ERROR;
    const source = error.source || 'unknown';
    const message = error.isOperational ? error.message : 'An unexpected error occurred';

    console.error(`[${code}] ${source}`, error.stack || error);

    return errorResponse(res, statusCode, code, message, source);
};

module.exports = errorHandler;