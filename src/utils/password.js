const argon2 = require('argon2');

/** Hachage et vérification des mots de passe (argon2). */

exports.hash = (plainPassword) => argon2.hash(plainPassword);

exports.verify = (plainPassword, passwordHash) => argon2.verify(passwordHash, plainPassword);
