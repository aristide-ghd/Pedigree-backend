const jwt = require('jsonwebtoken');

/**
 * Génère un jeton JWT signé pour l'identité fournie.
 */
const generateToken = (identity) => {
    const token = jwt.sign({ identity }, process.env.JWT_SECRET, { expiresIn: '12h' });
    const expirationTime = new Date();
    expirationTime.setHours(expirationTime.getHours() + 12);

    return { token, expiresIn: '12h', expirationTime };
};

/**
 * Vérifie un jeton JWT et renvoie son contenu décodé.
 */
const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

module.exports = { generateToken, verifyToken };
