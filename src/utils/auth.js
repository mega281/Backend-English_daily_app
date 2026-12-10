const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const BEARER_TOKEN_PATTERN = /^Bearer\s+(\S+)$/i;

function extractBearerToken(authorizationHeader) {
    return authorizationHeader?.match(BEARER_TOKEN_PATTERN)?.[1] ?? null;
}

function toPublicUser(user) {
    return {
        id: user._id.toString(),
        googleId: user.googleId,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
        // accessTokenVersion: user.accessTokenVersion,
    };
}

function hashRefreshToken(refreshToken) {
    return crypto
        .createHash('sha256')
        // Tôi muốn thêm chữ ký vào chổ này dùng JWT_HASH_SERECT_REFRESH
        .update(refreshToken + process.env.JWT_HASH_SECRET_REFRESH)
        .digest('hex');
}


function createAccessToken(userId, role, accessTokenVersion) {
    return jwt.sign(
                    {   userId: userId.toString(), 
                        role: role.toString(),
                        tokenType: 'access', 
                        accessTokenVersion,
                        
                    }, 
                    process.env.JWT_SECRET_ACCESS, 
                    { expiresIn: process.env.JWT_EXPIRES_IN_ACCESS || '15m' }
    );
}

function createRefreshToken(userId, role) {
    return jwt.sign(
                    {   userId: userId.toString(), 
                        role: role.toString(),
                        tokenType: 'refresh' 
                    }, 
                    process.env.JWT_SECRET_REFRESH, 
                    {
                        expiresIn: process.env.JWT_EXPIRES_IN_REFRESH || '7d',
                        algorithm: 'HS256',
                    }
    );
}

module.exports = {
    extractBearerToken,
    toPublicUser,
    createAccessToken,
    createRefreshToken,
    hashRefreshToken,
};
