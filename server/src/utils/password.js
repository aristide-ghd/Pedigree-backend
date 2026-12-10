const bcrypt = require('bcryptjs');

/**
 * Hache un mot de passe en clair.
 */
const hashPassword = (plain) => bcrypt.hash(plain, 10);

/**
 * Compare un mot de passe en clair à son hash.
 */
const comparePassword = (plain, hash) => bcrypt.compare(plain, hash);

module.exports = { hashPassword, comparePassword };
