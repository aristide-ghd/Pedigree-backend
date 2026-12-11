/**
 * Réexporte tous les repositories de l'application.
 */

const userRepository = require('./user.repository');
const familyRepository = require('./family.repository');

module.exports = {
    ...userRepository,
    ...familyRepository,
};
