const { invalidPassword } = require('../errors');

/**
 * Vérifie que le mot de passe fourni correspond au hash, sinon lève une erreur.
 */
exports.ensurePasswordMatches = (isMatch) => {
    if (!isMatch) {
        throw invalidPassword();
    }
    return true;
};
