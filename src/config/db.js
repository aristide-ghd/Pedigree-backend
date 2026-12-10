const mongoose = require('mongoose');
const env = require('./env');

/**
 * Ouvre la connexion Mongoose vers la base de données.
 */
const connectDB = async () => {
    try {
        await mongoose.connect(env.mongoUri);
        console.log('MongoDB connected successfully');
    } catch (err) {
        console.error('MongoDB connection failed:', err.message);
        process.exit(1);
    }
};

module.exports = { connectDB };
