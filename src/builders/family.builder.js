/**
 * Assemble les données de famille nécessaires au rattachement du propriétaire.
 */
const buildFamilyPayload = ({ family_name, ethnicity, country, village }) => ({
    family_name,
    ethnicity,
    country,
    village,
});

module.exports = { buildFamilyPayload };
