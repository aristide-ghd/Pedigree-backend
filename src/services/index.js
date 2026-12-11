/**
 * Réexporte tous les services de l'application.
 */

const authService = require('./auth.service');

module.exports = {
    ...authService,
};
