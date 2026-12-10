const { AppError } = require('./app.error');
const { HTTP_STATUS, MESSAGES } = require('../constants');

/**
 * Fabrique l'erreur « email invalide ».
 */
exports.invalidEmail = () =>
    new AppError(MESSAGES.AUTH.EMAIL_INVALID, HTTP_STATUS.UNAUTHORIZED, 'AUTH_INVALID_EMAIL');

/**
 * Fabrique l'erreur « mot de passe incorrect ».
 */
exports.invalidPassword = () =>
    new AppError(MESSAGES.AUTH.PASSWORD_INVALID, HTTP_STATUS.UNAUTHORIZED, 'AUTH_INVALID_PASSWORD');

/**
 * Fabrique l'erreur « email déjà utilisé ».
 */
exports.emailAlreadyExists = () =>
    new AppError(MESSAGES.AUTH.EMAIL_EXISTS, HTTP_STATUS.CONFLICT, 'AUTH_EMAIL_EXISTS');
