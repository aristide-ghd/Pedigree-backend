const Joi = require('joi');
const { SEXES } = require('../constants');

const newFamilySchema = Joi.object({
    family_name: Joi.string().required().messages({
        'any.required': 'Veuillez renseigner votre nom de famille',
        'string.empty': 'Veuillez renseigner votre nom de famille',
        'string.base': 'Veuillez renseigner votre nom de famille',
    }),
    ethnicity: Joi.string().required().messages({
        'any.required': 'Votre origine ethnique est requise pour plus de précision',
        'string.empty': 'Votre origine ethnique est requise pour plus de précision',
        'string.base': 'Votre origine ethnique est requise pour plus de précision',
    }),
    country: Joi.string().required().messages({
        'any.required': 'Veuillez renseigner votre pays de provenance',
        'string.empty': 'Veuillez renseigner votre pays de provenance',
        'string.base': 'Veuillez renseigner votre pays de provenance',
    }),
    village: Joi.string().required().messages({
        'any.required': 'Votre village est requis pour plus de précision',
        'string.empty': 'Votre village est requis pour plus de précision',
        'string.base': 'Votre village est requis pour plus de précision',
    }),
    _id: Joi.string().allow('', null),
});

exports.registerSchema = Joi.object({
    nom: Joi.string().required().messages({
        'any.required': 'Le nom est requis',
        'string.empty': 'Le nom est requis',
        'string.base': 'Le nom est requis',
    }),
    prenom: Joi.string().required().messages({
        'any.required': 'Le prénom est requis',
        'string.empty': 'Le prénom est requis',
        'string.base': 'Le prénom est requis',
    }),
    email: Joi.string().email().required().messages({
        'string.email': "L'email est invalide",
        'any.required': "L'email est requis",
        'string.empty': "L'email est requis",
        'string.base': "L'email est requis",
    }),
    sexe: Joi.string()
        .valid(...SEXES)
        .messages({
            'any.only': `Le genre doit être ${SEXES.join(' ou ')}`,
            'string.base': `Le genre doit être ${SEXES.join(' ou ')}`,
        }),
    date_de_naissance: Joi.date().required().messages({
        'any.required': 'La date de naissance est requise',
        'date.base': 'La date de naissance est invalide',
        'date.empty': 'La date de naissance est requise',
    }),
    mot_de_passe: Joi.string().min(6).required().messages({
        'any.required': 'Le mot de passe est requis',
        'string.empty': 'Le mot de passe est requis',
        'string.base': 'Le mot de passe est requis',
        'string.min': 'Le mot de passe doit contenir au moins 6 caractères',
    }),
    idFamille: Joi.string().allow('', null),
    newFamille: newFamilySchema,
    fam_exist: Joi.boolean(),
});

exports.loginSchema = Joi.object({
    email: Joi.string().email().required().messages({
        'string.email': "L'email est invalide",
        'any.required': "L'email est requis",
        'string.empty': "L'email est requis",
        'string.base': "L'email est requis",
    }),
    mot_de_passe: Joi.string().required().messages({
        'any.required': 'Le mot de passe est requis',
        'string.empty': 'Le mot de passe est requis',
        'string.base': 'Le mot de passe est requis',
    }),
});
