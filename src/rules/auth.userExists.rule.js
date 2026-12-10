const { invalidEmail } = require('../errors');

/**
 * Vérifie que l'utilisateur existe, sinon lève une erreur d'email invalide.
 */
const ensureUserExists = (user) => {
    if (!user) {
        throw invalidEmail();
    }
    return user;
};

module.exports = { ensureUserExists };
