const { errorResponse } = require('../utils/api-response');
const errorCodes = require('../constants/error-codes');

const errorHandler = (error, req, res, next) => {
    const statusCode = error.statusCode || (
        error.code === 'ER_DUP_ENTRY' ? 409 :
        ['ER_NO_REFERENCED_ROW_2', 'ER_ROW_IS_REFERENCED_2'].includes(error.code) ? 400 :
        error.name === 'ValidationError' ? 400 : 500
    );
    const code = error.code || errorCodes.INTERNAL_SERVER_ERROR;
    const source = error.source || 'unknown';
    const message = error.isOperational ? error.message : 'An unexpected error occurred';

    console.error(`[${code}] ${source}`, error.stack || error);

    return errorResponse(res, statusCode, code, message, source);
};

module.exports = errorHandler;