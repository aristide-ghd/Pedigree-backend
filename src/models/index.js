/**
 * Réexporte tous les modèles de l'application.
 */

const User = require('./user.model');
const Family = require('./family.model');

module.exports = {
    User,
    Family,
};
