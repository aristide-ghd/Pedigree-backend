const argon2 = require('argon2');

/**
 * Hache un mot de passe en clair avec Argon2id.
 */
exports.hashPassword = (plain) => argon2.hash(plain, { type: argon2.argon2id });

/**
 * Compare un mot de passe en clair à son hash Argon2id.
 */
exports.comparePassword = (plain, hash) => argon2.verify(hash, plain);
