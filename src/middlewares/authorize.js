const errorCodes = require('../constants/error-codes');
const AppError = require('../utils/app-error');

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.role)) {
    return next(new AppError(
      403,
      errorCodes.AUTH_ROLE_NOT_ENOUGH,
      'Your account does not have sufficient permissions to access this API.',
      'authorize',
    ));
  }
  return next();
};

module.exports = authorize;
