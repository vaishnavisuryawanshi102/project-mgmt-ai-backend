const mongoose = require('mongoose');
require('dotenv').config();

async function connectDB() {
    try {
        await mongoose.connect(process.env.LOCAL_MONGO_URL);

        console.log(
            `MongoDB Connected: ${mongoose.connection.host}`
        );

    } catch (error) {
        console.log('Database Connection Failed:', error.message);
        throw error;
    }
}

module.exports = { connectDB };