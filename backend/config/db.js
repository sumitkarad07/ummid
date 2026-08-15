const mongoose = require('mongoose');

let cachedPromise = null;

const connectDB = async () => {
    const uri = process.env.MONGO_URI;

    if (!uri) {
        throw new Error('MONGO_URI is missing. Set your MongoDB connection string in environment variables.');
    }

    if (mongoose.connection.readyState >= 1) {
        global.dbConnected = true;
        return mongoose.connection;
    }

    if (!cachedPromise) {
        console.log('Attempting to connect to MongoDB...');
        cachedPromise = mongoose.connect(uri, {
            serverSelectionTimeoutMS: 15000,
        }).then((conn) => {
            console.log(`MongoDB Connected: ${conn.connection.host}`);
            global.dbConnected = true;
            return conn;
        }).catch((error) => {
            cachedPromise = null;
            console.error(`MongoDB Connection Error: ${error.message}`);
            global.dbConnected = false;
            throw error;
        });
    }

    return cachedPromise;
};

module.exports = connectDB;
