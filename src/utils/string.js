/**
 * Met une chaîne en majuscules, sans modifier les valeurs non textuelles.
 */
exports.upper = (value) => (typeof value === 'string' ? value.toUpperCase() : value);
