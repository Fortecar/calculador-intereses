const mongoose = require('mongoose');

const mongodbConn = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_NAME_INTEREST_CALCULATOR || process.env.MONGODB_DB
    });

    console.log('MongoDB connection successful');
  } catch (error) {
    console.error(error);
    throw new Error('Error initializing the database');
  }
};

module.exports = {
  mongodbConn
};
