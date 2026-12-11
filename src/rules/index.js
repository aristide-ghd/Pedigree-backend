/**
 * Réexporte toutes les règles de l'application.
 */

const userExistsRule = require('./auth.userExists.rule');
const passwordMatchesRule = require('./auth.passwordMatches.rule');

module.exports = {
    ...userExistsRule,
    ...passwordMatchesRule,
};
