const Joi = require('joi');

const newFamilySchema = Joi.object({
    family_name: Joi.string().required(),
    ethnicity: Joi.string().required(),
    country: Joi.string().required(),
    village: Joi.string().required(),
    _id: Joi.string().allow('', null),
}).unknown(true);

const registerSchema = Joi.object({
    nom: Joi.string().required(),
    prenom: Joi.string().required(),
    email: Joi.string().email().required(),
    sexe: Joi.string().valid('Masculin', 'Feminin'),
    date_de_naissance: Joi.date().required(),
    mot_de_passe: Joi.string().min(6).required(),
    idFamille: Joi.string().allow('', null),
    newFamille: newFamilySchema,
    fam_exist: Joi.boolean(),
}).unknown(true);

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    mot_de_passe: Joi.string().required(),
});

module.exports = { registerSchema, loginSchema };
