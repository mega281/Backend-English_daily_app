const { OAuth2Client } = require('google-auth-library');
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const jwt = require('jsonwebtoken');
const { User, VocabularyProgress } = require('../../models');
// const authService = require('../../services/auth/index.service')
const progressService = require('../../services/progress')
const AppError = require('../../utils/app-error');
const { successResponse } = require('../../utils/api-response');
const errorCodes = require('../../constants/error-codes');
const {
    extractBearerToken,
    toPublicUser,
    createAccessToken,
    createRefreshToken,
    hashRefreshToken,
} = require('../../utils/auth');

const AuthController = {
    login: async (req, res) => {
        const idToken = extractBearerToken(req.headers.authorization);
        console.log('controller auth login idToken: ', idToken)
        if (!idToken) {
            // throw là gì, giải thích:
            // các contribute trong AppError
            throw new AppError(401, errorCodes.AUTH_LOGIN_TOKEN_REQUIRED, 'A Google ID token is required', 'AuthController.login');
        }

        if (!process.env.GOOGLE_CLIENT_ID) {
            throw new AppError(500, errorCodes.AUTH_LOGIN_NOT_CONFIGURED, 'Google authentication is not configured', 'AuthController.login');
        }

        let ticket;
        try {
            ticket = await googleClient.verifyIdToken({
                idToken,
                audience: process.env.GOOGLE_CLIENT_ID,
            });
        } catch (error) {
            throw new AppError(401, errorCodes.AUTH_LOGIN_INVALID_TOKEN, 'Invalid or expired Google ID token', 'AuthController.login');
        }

        const payload = ticket.getPayload();

        if (!payload?.sub || !payload.email || payload.email_verified !== true) {
            throw new AppError(401, errorCodes.AUTH_LOGIN_INVALID_ACCOUNT, 'Invalid Google account information', 'AuthController.login');
        }

        const user = await User.findOneAndUpdate(
            { googleId: payload.sub },
            {
                $set: {
                    name: payload.name || payload.email,
                    email: payload.email,
                    avatar: payload.picture || null,
                },
                $inc: { accessTokenVersion: 1 },
                $setOnInsert: { googleId: payload.sub },
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true,
            }
            
        );

        const createProgress = await progressService.createProgress(user._id)
        console.log('isCreateProgress in auth controller: ', createProgress)
        const accessToken = createAccessToken(user._id, user.role, user.accessTokenVersion);
        const refreshToken = createRefreshToken(user._id, user.role);
        user.refreshTokenHash = hashRefreshToken(refreshToken);
        await user.save();

        return successResponse(res, 200, {
            accessToken,
            refreshToken,
            user: toPublicUser(user),
        });
    },




















    getMe: async (req, res) => {
        const user = await User.findById(req.userId).lean();

        if (!user) {
            throw new AppError(404, errorCodes.AUTH_USER_NOT_FOUND, 'User not found', 'AuthController.getMe');
        }
        const progress = await progressService.getUser(req.userId)
        // const progress = await VocabularyProgress.findOne({userId: user._id})
        // .select('-createdAt -updatedAt -__v')
        // .lean()
        return successResponse(res, 200, { user: toPublicUser(user), progress });
    },



















    renewAccessToken: async (req, res) => {
        const refreshToken = req.body?.refreshToken;

        if (!refreshToken) {
            throw new AppError(401, errorCodes.AUTH_RENEW_TOKEN_REQUIRED, 'A refresh token is required', 'AuthController.renewAccessToken');
        }

        try {
            const decodedRefreshToken = jwt.verify(refreshToken, process.env.JWT_SECRET_REFRESH);
            if (
                typeof decodedRefreshToken !== 'object' ||
                decodedRefreshToken.tokenType !== 'refresh' ||
                !decodedRefreshToken.userId
            ) {
                throw new AppError(401, errorCodes.AUTH_RENEW_TOKEN_INVALID, 'Invalid refresh token', 'AuthController.renewAccessToken');
            }

            const user = await User.findOne({
                _id: decodedRefreshToken.userId,
                refreshTokenHash: hashRefreshToken(refreshToken),
            });

            if (!user) {
                throw new AppError(401, errorCodes.AUTH_RENEW_TOKEN_INVALID, 'Invalid refresh token', 'AuthController.renewAccessToken');
            }

            user.accessTokenVersion += 1;
            const newRefreshToken = createRefreshToken(user._id.toString(), user.role);
            user.refreshTokenHash = hashRefreshToken(newRefreshToken);
            await user.save();

            const newAccessToken = createAccessToken(
                user._id.toString(),
                user.role,
                user.accessTokenVersion
            );

            return successResponse(res, 200, {
                accessToken: newAccessToken,
                refreshToken: newRefreshToken,
            });
        } catch (error) {
            if (error.isOperational) {
                throw error;
            } 

            if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
                throw new AppError(401, errorCodes.AUTH_RENEW_TOKEN_INVALID, 'Invalid or expired refresh token', 'AuthController.renewAccessToken');
            }

            throw new AppError(500, errorCodes.AUTH_RENEW_FAILED, 'Unable to refresh token', 'AuthController.renewAccessToken');
        }
    },





















    logout: async (req, res) => {
        try {
            await User.findByIdAndUpdate(req.userId, {
                $set: { refreshTokenHash: null },
                $inc: { accessTokenVersion: 1 },
            });

            return successResponse(res, 200, undefined, 'Logged out successfully');
        } catch (error) {
            throw new AppError(500, errorCodes.AUTH_LOGOUT_FAILED, 'Unable to logout', 'AuthController.logout');
        }
    },




    getAll: async (req, res) => {
        try {
            const users = await User.find({}).lean();
            return successResponse(res, 200, users, 'Get all users successfully.');
        } catch (error) {
            throw new AppError(500, errorCodes.AUTH_GET_ALL_FAILED || 'AUTH_GET_ALL_FAILED', 'Unable to fetch users', 'AuthController.getAll');
        }
    },

    deleteAll: async (req, res) => {
        try {
            const result = await User.deleteMany({});
            return successResponse(res, 200, {
                deletedCount: result.deletedCount,
            }, 'Delete all users successfully.');
        } catch (error) {
            throw new AppError(500, errorCodes.AUTH_DELETE_ALL_FAILED || 'AUTH_DELETE_ALL_FAILED', 'Unable to delete users', 'AuthController.deleteAll');
        }
    },


};

module.exports = AuthController;