/**
 * Réexporte tous les builders de l'application.
 */

const userBuilder = require('./user.builder');
const familyBuilder = require('./family.builder');

module.exports = {
    ...userBuilder,
    ...familyBuilder,
};
