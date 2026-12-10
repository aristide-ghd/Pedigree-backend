const bcrypt = require('bcryptjs');

/**
 * Hache un mot de passe en clair.
 */
exports.hashPassword = (plain) => bcrypt.hash(plain, 10);

/**
 * Compare un mot de passe en clair à son hash.
 */
exports.comparePassword = (plain, hash) => bcrypt.compare(plain, hash);
