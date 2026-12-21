const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const progressService = require('../../services/progress');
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
    if (!idToken) {
      throw new AppError(401, errorCodes.AUTH_LOGIN_TOKEN_REQUIRED, 'A Google ID token is required', 'AuthController.login');
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      throw new AppError(500, errorCodes.AUTH_LOGIN_NOT_CONFIGURED, 'Google authentication is not configured', 'AuthController.login');
    }

    let payload;
    try {
      const ticket = await new OAuth2Client(process.env.GOOGLE_CLIENT_ID).verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      throw new AppError(401, errorCodes.AUTH_LOGIN_INVALID_TOKEN, 'Invalid or expired Google ID token', 'AuthController.login');
    }

    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
      throw new AppError(401, errorCodes.AUTH_LOGIN_INVALID_ACCOUNT, 'Invalid Google account information', 'AuthController.login');
    }

    const user = await User.upsertGoogleProfile({
      googleId: payload.sub,
      name: payload.name || payload.email,
      email: payload.email,
      avatar: payload.picture || null,
    });
    await progressService.createProgress(user.id);

    const accessToken = createAccessToken(user.id, user.role, user.accessTokenVersion);
    const refreshToken = createRefreshToken(user.id, user.role);
    await User.setRefreshToken(user.id, hashRefreshToken(refreshToken));

    return successResponse(res, 200, {
      accessToken,
      refreshToken,
      user: toPublicUser(user),
    });
  },

  getMe: async (req, res) => {
    const user = await User.findPublicById(req.userId);
    if (!user) {
      throw new AppError(404, errorCodes.AUTH_USER_NOT_FOUND, 'User not found', 'AuthController.getMe');
    }
    const progress = await progressService.getUser(req.userId);
    return successResponse(res, 200, { user: toPublicUser(user), progress });
  },

  renewAccessToken: async (req, res) => {
    const refreshToken = req.body?.refreshToken;
    if (!refreshToken) {
      throw new AppError(401, errorCodes.AUTH_RENEW_TOKEN_REQUIRED, 'A refresh token is required', 'AuthController.renewAccessToken');
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_SECRET_REFRESH);
    } catch (error) {
      if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
        throw new AppError(401, errorCodes.AUTH_RENEW_TOKEN_INVALID, 'Invalid or expired refresh token', 'AuthController.renewAccessToken');
      }
      throw error;
    }

    if (typeof decoded !== 'object' || decoded.tokenType !== 'refresh' || !decoded.userId) {
      throw new AppError(401, errorCodes.AUTH_RENEW_TOKEN_INVALID, 'Invalid refresh token', 'AuthController.renewAccessToken');
    }

    const nextRefreshToken = createRefreshToken(decoded.userId, decoded.role);
    const user = await User.rotateRefreshToken(
      decoded.userId,
      hashRefreshToken(refreshToken),
      hashRefreshToken(nextRefreshToken),
    );
    if (!user) {
      throw new AppError(401, errorCodes.AUTH_RENEW_TOKEN_INVALID, 'Invalid refresh token', 'AuthController.renewAccessToken');
    }

    return successResponse(res, 200, {
      accessToken: createAccessToken(user.id, user.role, user.accessTokenVersion),
      refreshToken: nextRefreshToken,
    });
  },

  logout: async (req, res) => {
    await User.revokeRefreshToken(req.userId);
    return successResponse(res, 200, undefined, 'Logged out successfully');
  },
};

module.exports = AuthController;
