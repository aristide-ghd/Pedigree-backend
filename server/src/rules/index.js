module.exports = {
    ...require('./auth.userExists.rule'),
    ...require('./auth.passwordMatches.rule'),
};
