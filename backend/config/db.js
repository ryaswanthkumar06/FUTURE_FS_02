const mongoose = require('mongoose');

let mongoServer;

const connectDB = async () => {
  const dbUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mini-crm';
  try {
    // Attempt standard connection with a fast 3 second timeout
    const conn = await mongoose.connect(dbUri, { serverSelectionTimeoutMS: 3000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log(`Local MongoDB connection failed (${error.message}).`);
    console.log('Attempting to launch self-contained in-memory MongoDB fallback...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const inMemoryUri = mongoServer.getUri();
      
      const conn = await mongoose.connect(inMemoryUri);
      console.log(`Self-contained MongoDB Connected (In-Memory): ${conn.connection.host}`);
      process.env.MONGODB_URI = inMemoryUri;
    } catch (fallbackError) {
      console.error(`Dynamic database fallback also failed: ${fallbackError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
