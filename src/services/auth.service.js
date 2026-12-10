const { MESSAGES } = require('../constants');
const helpers = require('../helpers');
const repositories = require('../repositories');
const rules = require('../rules');
const utils = require('../utils');
const views = require('../views');

/**
 * Inscrit un utilisateur et renvoie le propriétaire de famille éventuel.
 */
const registerUser = async (data) => {
    const plan = await helpers.prepareRegistration(data);
    const user = await repositories.createUser(plan.userPayload, views.USER_PRIVATE_VIEW);
    await helpers.finalizeRegistration(plan, user);

    return { message: MESSAGES.AUTH.REGISTERED, fam_owner: plan.fam_owner, new_user: user };
};

/**
 * Authentifie un utilisateur et renvoie son jeton.
 */
const loginUser = async (credentials) => {
    const user = await repositories.findUserByEmail(credentials.email, views.USER_AUTH_VIEW);
    rules.ensureUserExists(user);

    const isPasswordValid = await utils.comparePassword(
        credentials.mot_de_passe,
        user.mot_de_passe
    );
    rules.ensurePasswordMatches(isPasswordValid);

    return helpers.buildAuthResponse(user);
};

module.exports = { registerUser, loginUser };
