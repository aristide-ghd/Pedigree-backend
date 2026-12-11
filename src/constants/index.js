/**
 * Réexporte toutes les constantes de l'application.
 */

const httpStatus = require('./http-status');
const roles = require('./roles');
const messages = require('./messages');
const sexe = require('./sexe');

module.exports = {
    ...httpStatus,
    ...roles,
    ...messages,
    ...sexe,
};
