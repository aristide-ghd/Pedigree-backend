const { User } = require('../models');

/**
 * Recherche un utilisateur par email avec la projection fournie.
 */
exports.findUserByEmail = (email, select = {}) =>
    User.findOne({ email }).select(select).lean();

/**
 * Recherche un utilisateur par identifiant avec la projection fournie.
 */
exports.findUserById = (id, select = {}) =>
    User.findById(id).select(select).lean();

/**
 * Crée un utilisateur puis le relit avec la projection fournie.
 */
exports.createUser = async (data, select = {}) => {
    const created = await User.create(data);
    return User.findById(created._id).select(select).lean();
};
