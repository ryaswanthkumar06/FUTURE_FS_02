require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const leadRoutes = require('./routes/leadRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const emailRoutes = require('./routes/emailRoutes');

const app = express();

// Connect to MongoDB & Auto-Seed if empty
const Admin = require('./models/Admin');
const { seedDatabase } = require('./utils/seedHelper');

connectDB().then(async () => {
  try {
    const adminCount = await Admin.countDocuments({});
    if (adminCount === 0) {
      console.log('No admin users found. Automatically seeding database with default records...');
      await seedDatabase();
    }
  } catch (err) {
    console.error('Error checking database status or seeding:', err.message);
  }
});

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });

// Middleware
app.use(helmet());
app.use(compression());
app.use(morgan('dev'));
app.use(limiter);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

// Basic sanity check route
app.get('/', (req, res) => {
  res.json({ status: 'healthy', message: 'Mini CRM API is active' });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/email', emailRoutes);

// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({ message: 'Requested resource not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
