const successResponse = (res, statusCode = 200, data, message) => {
    const response = { success: true };

    if (data !== undefined) {
        response.data = data;
    }

    if (message) {
        response.message = message;
    }

    return res.status(statusCode).json(response);
};

const errorResponse = (res, statusCode, code, message, source) => {
    const response = {
        success: false,
        code,
        message,
    };

    if (process.env.NODE_ENV !== 'production' && source) {
        response.source = source;
    }

    return res.status(statusCode).json(response);
};

module.exports = { successResponse, errorResponse };