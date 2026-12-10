const Joi = require('joi');
require('dotenv').config();

const schema = Joi.object({
    NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
    PORT: Joi.number().default(5000),
    MONGO_URI: Joi.string().required(),
    JWT_SECRET: Joi.string().required(),
}).unknown(true);

const { value, error } = schema.validate(process.env, { abortEarly: false });

if (error) {
    throw new Error(`Configuration invalide : ${error.message}`);
}

/**
 * Expose la configuration technique validée au démarrage.
 */
module.exports = {
    nodeEnv: value.NODE_ENV,
    port: value.PORT,
    mongoUri: value.MONGO_URI,
    jwtSecret: value.JWT_SECRET,
};
