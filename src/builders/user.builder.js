/**
 * Assemble le payload de création d'un utilisateur.
 */
const buildUserCreatePayload = ({
    nom,
    prenom,
    email,
    role,
    sexe,
    mot_de_passe,
    date_de_naissance,
    id_famille,
}) => ({
    nom,
    prenom,
    email,
    role,
    sexe,
    mot_de_passe,
    date_de_naissance,
    id_famille,
});

/**
 * Assemble la représentation publique d'un utilisateur, sans mot de passe.
 */
const buildPublicUser = (user) => {
    const { mot_de_passe, __v, ...rest } = user;
    return rest;
};

module.exports = { buildUserCreatePayload, buildPublicUser };
