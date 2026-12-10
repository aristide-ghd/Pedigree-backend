const router = require('express').Router();
const controllers = require('../controllers');
const validators = require('../validators');
const { validate } = require('../middlewares');

router.post('/enregistrer', validate(validators.registerSchema), controllers.register);
router.post('/connexion', validate(validators.loginSchema), controllers.login);

module.exports = router;
