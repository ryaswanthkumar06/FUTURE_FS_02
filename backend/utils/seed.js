require('dotenv').config();
const connectDB = require('../config/db');
const { seedDatabase } = require('./seedHelper');
const mongoose = require('mongoose');

const run = async () => {
  try {
    await connectDB();
    await seedDatabase();
    console.log('Seeding completed successfully.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seeding run failed:', err.message);
    process.exit(1);
  }
};

run();
