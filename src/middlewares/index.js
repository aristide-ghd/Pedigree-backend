/**
 * Réexporte tous les middlewares de l'application.
 */

const validateMiddleware = require('./validate.middleware');
const errorNormalizerMiddleware = require('./error-normalizer.middleware');
const errorHandlerMiddleware = require('./error-handler.middleware');
const notFoundMiddleware = require('./not-found.middleware');
const authMiddleware = require('./auth.middleware');

module.exports = {
    ...validateMiddleware,
    ...errorNormalizerMiddleware,
    ...errorHandlerMiddleware,
    ...notFoundMiddleware,
    ...authMiddleware,
};
