require('dotenv').config();
const app = require('./app');
const { env, connectDB } = require('./config');

/**
 * Démarre le serveur après connexion à la base de données.
 */
const start = async () => {
    await connectDB();
    app.listen(env.port, () => console.log(`Server running on port ${env.port}`));
};

start();
