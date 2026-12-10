const MESSAGES = {
    AUTH: {
        REGISTERED: 'Utilisateur enregistré avec succès',
        LOGGED_IN: 'Connexion réussie',
        EMAIL_INVALID: "L'email est invalide",
        PASSWORD_INVALID: 'Mot de passe incorrect',
        EMAIL_EXISTS: 'Cet e-mail existe déjà',
        INVALID_TOKEN: 'Jeton invalide',
        UNAUTHORIZED: "Accès refusé. Aucun jeton valide fourni",
    },
    COMMON: {
        INTERNAL_ERROR: 'Erreur interne du serveur',
        NOT_FOUND: 'Route introuvable',
        VALIDATION_ERROR: 'Données invalides',
    },
};

module.exports = { MESSAGES };
