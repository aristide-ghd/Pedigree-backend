const { invalidEmail } = require('../errors');

/**
 * Vérifie que l'utilisateur existe, sinon lève une erreur d'email invalide.
 */
exports.ensureUserExists = (user) => {
    if (!user) {
        throw invalidEmail();
    }
    return user;
};
