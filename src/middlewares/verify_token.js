const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { extractBearerToken } = require('../utils/auth');
const AppError = require('../utils/app-error');
const errorCodes = require('../constants/error-codes');

const verifyToken = async (req, res, next) => {
  const accessToken = extractBearerToken(req.headers.authorization);
  if (!accessToken) {
    return next(new AppError(
      401,
      errorCodes.AUTH_ACCESS_TOKEN_REQUIRED,
      'A Bearer access token is required',
      'verifyToken',
    ));
  }

  let decodedToken;
  try {
    decodedToken = jwt.verify(accessToken, process.env.JWT_SECRET_ACCESS);
  } catch (error) {
    const code = error.name === 'TokenExpiredError'
      ? errorCodes.AUTH_ACCESS_TOKEN_EXPIRED
      : errorCodes.AUTH_ACCESS_TOKEN_INVALID;
    const message = error.name === 'TokenExpiredError'
      ? 'Access token expired'
      : 'Invalid access token';
    return next(new AppError(401, code, message, 'verifyToken'));
  }

  if (
    typeof decodedToken !== 'object' ||
    decodedToken.tokenType !== 'access' ||
    !decodedToken.userId ||
    !Number.isInteger(decodedToken.accessTokenVersion)
  ) {
    return next(new AppError(
      401,
      errorCodes.AUTH_ACCESS_TOKEN_INVALID,
      'Invalid access token',
      'verifyToken',
    ));
  }

  try {
    const user = await User.findAuthStateById(decodedToken.userId);
    if (!user || user.accessTokenVersion !== decodedToken.accessTokenVersion) {
      return next(new AppError(
        401,
        errorCodes.AUTH_ACCESS_TOKEN_INVALID,
        'Access token has been revoked',
        'verifyToken',
      ));
    }

    req.userId = user.id;
    req.role = user.role;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = verifyToken;
