/**
 * Réexporte toutes les erreurs de l'application.
 */

const appError = require('./app.error');
const authErrors = require('./auth.errors');

module.exports = {
    ...appError,
    ...authErrors,
};
