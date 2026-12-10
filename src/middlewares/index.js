module.exports = {
    ...require('./validate.middleware'),
    ...require('./error-normalizer.middleware'),
    ...require('./error-handler.middleware'),
    ...require('./not-found.middleware'),
    ...require('./auth.middleware'),
};
