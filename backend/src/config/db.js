
const mongoose = require('mongoose');
const dns = require('dns').promises;

const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI;

        if (!uri) {
            throw new Error('MONGO_URI is missing in environment variables');
        }

        console.log('Checking MongoDB URI...');
        console.log('URI exists:', !!uri);

        // Check Atlas DNS
        const hostname = new URL(uri).hostname;
        console.log('MongoDB hostname:', hostname);

        if (uri.startsWith('mongodb+srv://')) {
            const records = await dns.resolveSrv(
                `_mongodb._tcp.${hostname}`
            );
            console.log('MongoDB SRV records found:', records.length);
        }

        // Connect to Atlas
        const connection = await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 15000
        });

        console.log('MongoDB Atlas Connected:', connection.connection.host);

        return connection;

    } catch (error) {
        console.error('MongoDB Error Name:', error.name);
        console.error('MongoDB Error Code:', error.code);
        console.error('MongoDB Error Message:', error.message);

        throw error;
    }
};

module.exports = connectDB;

