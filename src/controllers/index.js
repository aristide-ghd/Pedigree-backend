/**
 * Réexporte tous les contrôleurs de l'application.
 */

const authController = require('./auth.controller');

module.exports = {
    ...authController,
};
