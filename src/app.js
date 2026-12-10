const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middlewares');

const app = express();

app.use(express.json());
app.use(cors());

// Nouvelle architecture (tranche auth)
app.use('/api', routes);

// Routes legacy des domaines pas encore refactorés
app.use('/api/admin/member', require('../routes/administrator'));
app.use('/api/user/member', require('../routes/utilisateur'));
app.use('/api/utils', require('../routes/utils'));
app.use('/api/tree', require('../routes/treefamilyRoutes'));
// Fournit encore /api/auth/create (famille) ; /enregistrer et /connexion sont
// déjà servis par la nouvelle tranche auth montée plus haut.
app.use('/api/auth', require('../routes/authorization'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
