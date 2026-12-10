const jwt = require('jsonwebtoken');
const { AppError } = require('../errors');
const { HTTP_STATUS, MESSAGES } = require('../constants');

/**
 * Vérifie le jeton JWT et attache l'identité décodée à la requête.
 */
exports.authMiddleware = (req, res, next) => {
    const header = req.header('Authorization');

    if (!header || !header.startsWith('Bearer ')) {
        return next(
            new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED, 'AUTH_UNAUTHORIZED')
        );
    }

    try {
        const token = header.split(' ')[1];
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        return next();
    } catch (err) {
        return next(
            new AppError(
                MESSAGES.AUTH.INVALID_TOKEN,
                HTTP_STATUS.UNAUTHORIZED,
                'AUTH_INVALID_TOKEN'
            )
        );
    }
};
