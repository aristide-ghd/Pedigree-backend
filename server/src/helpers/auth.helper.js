const { ROLES, MESSAGES } = require('../constants');
const builders = require('../builders');
const repositories = require('../repositories');
const utils = require('../utils');

/**
 * Prépare les données d'inscription : normalisation, hash, rôle et famille.
 */
const prepareRegistration = async (data) => {
    const famOwner = !data.fam_exist;
    const idFamille = famOwner ? data.newFamille && data.newFamille._id : data.idFamille;

    const userPayload = builders.buildUserCreatePayload({
        nom: utils.upper(data.nom),
        prenom: utils.upper(data.prenom),
        email: data.email,
        role: famOwner ? ROLES.ADMIN : ROLES.USER,
        sexe: data.sexe,
        mot_de_passe: await utils.hashPassword(data.mot_de_passe),
        date_de_naissance: data.date_de_naissance,
        id_famille: idFamille,
    });

    const familyPayload =
        famOwner && data.newFamille ? builders.buildFamilyPayload(data.newFamille) : null;

    return { fam_owner: famOwner, userPayload, familyPayload };
};

/**
 * Rattache l'utilisateur créé comme propriétaire de sa famille si nécessaire.
 */
const finalizeRegistration = async (plan, user) => {
    if (plan.fam_owner && plan.familyPayload) {
        await repositories.setFamilyCreator(plan.familyPayload, user._id);
    }
    return user;
};

/**
 * Construit la réponse d'authentification à partir de l'utilisateur trouvé.
 */
const buildAuthResponse = (user) => {
    const publicUser = builders.buildPublicUser(user);
    const data = utils.generateToken(publicUser);

    return {
        message: MESSAGES.AUTH.LOGGED_IN,
        data,
        utilisateur: publicUser,
        fam_owner: user.role === ROLES.ADMIN,
    };
};

module.exports = { prepareRegistration, finalizeRegistration, buildAuthResponse };
