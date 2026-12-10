require('dotenv').config();
const app = require('./src/app');
const { env, connectDB } = require('./src/config');

/**
 * Démarre le serveur après connexion à la base de données.
 */
const start = async () => {
    await connectDB();
    app.listen(env.port, () => console.log(`Server running on port ${env.port}`));
};

start().catch((err) => {
    console.error('Échec du démarrage du serveur :', err);
    process.exit(1);
});
