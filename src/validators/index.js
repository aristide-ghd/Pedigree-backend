/**
 * Réexporte tous les validators de l'application.
 */

const authValidator = require('./auth.validator');

module.exports = {
    ...authValidator,
};
