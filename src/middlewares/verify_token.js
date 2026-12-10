const jwt = require('jsonwebtoken');
const { extractBearerToken } = require('../utils/auth');
const AppError = require('../utils/app-error');
const errorCodes = require('../constants/error-codes');

const verifyToken = (req, res, next) => {
    const accessToken = extractBearerToken(req.headers.authorization);

    if (!accessToken) {
        console.log('ko có access token')
        throw new AppError(401, errorCodes.AUTH_ACCESS_TOKEN_REQUIRED, 'A Bearer access token is required', 'verifyToken');
    }

    try {
        const decodedToken = jwt.verify(accessToken, process.env.JWT_SECRET_ACCESS);
        console.log('decodedToken: ', decodedToken)
        if (
            typeof decodedToken !== 'object' ||
            decodedToken.tokenType !== 'access' ||
            !decodedToken.userId ||
            !Number.isInteger(decodedToken.accessTokenVersion)
        ) {
            console.log('access token ko chính xác')
            throw new AppError(401, errorCodes.AUTH_ACCESS_TOKEN_INVALID, 'Invalid access token', 'verifyToken');
        }

        req.userId = decodedToken.userId;
        req.role = decodedToken.role
        next();
    } catch (error) {
        if (error.isOperational) {
            throw error;
        }

        if (error.name === 'TokenExpiredError') {
            throw new AppError(401, errorCodes.AUTH_ACCESS_TOKEN_EXPIRED, 'Access token expired', 'verifyToken');
        }

        throw new AppError(401, errorCodes.AUTH_ACCESS_TOKEN_INVALID, 'Invalid access token', 'verifyToken');
    }
};

module.exports = verifyToken;