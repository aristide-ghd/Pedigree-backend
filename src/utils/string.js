/**
 * Met une chaîne en majuscules, sans modifier les valeurs non textuelles.
 */
const upper = (value) => (typeof value === 'string' ? value.toUpperCase() : value);

module.exports = { upper };
