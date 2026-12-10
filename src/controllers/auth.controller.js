const services = require('../services');
const { HTTP_STATUS } = require('../constants');

/**
 * Inscrit un utilisateur à partir du corps de la requête.
 */
const register = async (req, res, next) => {
    try {
        const result = await services.registerUser(req.body);
        res.status(HTTP_STATUS.CREATED).json(result);
    } catch (err) {
        next(err);
    }
};

/**
 * Connecte un utilisateur à partir du corps de la requête.
 */
const login = async (req, res, next) => {
    try {
        const result = await services.loginUser(req.body);
        res.status(HTTP_STATUS.OK).json(result);
    } catch (err) {
        next(err);
    }
};

module.exports = { register, login };
