const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { canManageLeads } = require('../utils/roleAccess');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkeyforanticrmdevelopment');

      // Get admin from the token
      req.admin = await Admin.findById(decoded.id).select('-password');

      if (!req.admin) {
        return res.status(401).json({ message: 'Not authorized, admin user not found' });
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token verification failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.admin) {
    return res.status(401).json({ message: 'Not authorized, user not found' });
  }

  if (!roles.includes(req.admin.role)) {
    return res.status(403).json({ message: 'Forbidden: you do not have access to this resource' });
  }

  next();
};

module.exports = { protect, authorize, canManageLeads };
