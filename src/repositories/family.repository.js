const { Family } = require('../models');

/**
 * Rattache le propriétaire à une famille identifiée par son nom et sa localisation.
 */
const setFamilyCreator = (family, creatorId) =>
    Family.updateOne(
        {
            family_name: family.family_name,
            ethnicity: family.ethnicity,
            country: family.country,
            village: family.village,
        },
        { $set: { id_creator: creatorId } }
    );

module.exports = { setFamilyCreator };
