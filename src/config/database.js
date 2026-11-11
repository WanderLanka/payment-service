const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wanderlanka_payment';
    // strip accidental wrapping quotes
    mongoUri = mongoUri.replace(/^\"|\"$/g, '').replace(/^\'|\'$/g, '');
    console.log('Connecting to MongoDB');

    await mongoose.connect(mongoUri, {


    });

    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    throw error;
  }
};

module.exports = connectDB;
