const jwt = require('jsonwebtoken');
const { User } = require('../models/Schemas');

const protect = async (req, res, next) => {
  let token;

  // Read token from Authorization header or cookies
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    return next(new Error('Not authorized to access this resource. Token missing.'));
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'edusync_secure_erp_token_secret_hash_key_2026');

    // Get user from database (omit password)
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      res.status(401);
      return next(new Error('User matching token was not found.'));
    }

    if (!req.user.isActive) {
      res.status(403);
      return next(new Error('Your account is deactivated. Contact Admin.'));
    }

    next();
  } catch (error) {
    res.status(401);
    next(new Error('Session validation failed. Invalid or expired token.'));
  }
};

// Restrict access to specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      return next(new Error(`Role [${req.user ? req.user.role : 'Guest'}] is not authorized to access this route.`));
    }
    next();
  };
};

module.exports = { protect, authorize };
