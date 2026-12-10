const { HTTP_STATUS, MESSAGES } = require('../constants');
const { normalizeError } = require('./error-normalizer.middleware');

/**
 * Traduit une erreur en réponse HTTP JSON homogène.
 */
const errorHandler = (err, req, res, next) => {
    const normalized = normalizeError(err);
    const statusCode = normalized.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
    const message = normalized.message || MESSAGES.COMMON.INTERNAL_ERROR;

    res.status(statusCode).json({ success: false, statusCode, message, data: null });
};

module.exports = { errorHandler };
