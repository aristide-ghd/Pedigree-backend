const { AppError } = require('../errors');
const { HTTP_STATUS, MESSAGES } = require('../constants');

/**
 * Convertit les erreurs techniques connues en erreurs applicatives.
 */
exports.normalizeError = (err) => {
    if (err instanceof AppError) {
        return err;
    }

    if (err && err.code === 11000 && err.keyPattern && err.keyPattern.email) {
        return new AppError(MESSAGES.AUTH.EMAIL_EXISTS, HTTP_STATUS.CONFLICT, 'AUTH_EMAIL_EXISTS');
    }

    if (err && (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError')) {
        return new AppError(
            MESSAGES.AUTH.INVALID_TOKEN,
            HTTP_STATUS.UNAUTHORIZED,
            'AUTH_INVALID_TOKEN'
        );
    }

    return err;
};

/**
 * Middleware qui normalise l'erreur avant de la passer au handler.
 */
exports.errorNormalizer = (err, req, res, next) => next(exports.normalizeError(err));
