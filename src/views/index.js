/**
 * Réexporte toutes les vues de l'application.
 */

const userView = require('./user.view');

module.exports = {
    ...userView,
};
