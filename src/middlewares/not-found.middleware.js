const { AppError } = require('../errors');
const { HTTP_STATUS, MESSAGES } = require('../constants');

/**
 * Renvoie une erreur 404 pour toute route non reconnue.
 */
const notFound = (req, res, next) =>
    next(
        new AppError(
            `${MESSAGES.COMMON.NOT_FOUND} : ${req.originalUrl}`,
            HTTP_STATUS.NOT_FOUND,
            'NOT_FOUND'
        )
    );

module.exports = { notFound };
