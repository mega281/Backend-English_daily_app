const errorCodes = require("../constants/error-codes")
const AppError = require("../utils/app-error")

const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        try {
            const role = req.role;
            console.log('role: ', role)
            console.log('allow role: ', allowedRoles)
            if (!allowedRoles.includes(role)) {
                throw new AppError(
                    403,
                    errorCodes.AUTH_ROLE_NOT_ENOUGH,
                    "Your account does not have sufficient permissions to access this API.",
                    "Middlewares.authorize"
                );
            }

            next();
        } catch (error) {
            if (error.isOperational) {
                throw error;
            }

            throw new AppError(
                500,
                errorCodes.INTERNAL_SERVER_ERROR,
                error,
                "Middlewares.authorize"
            );
        }
    };
};

module.exports = authorize