const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log('Data-Base connected successfully')
    } catch (error) {
        console.error(`Connection failure to data base ${error.message}`);
        process.exit(1);
    }
}

module.exports = connectDB;