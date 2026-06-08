const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { UnauthorizedError, ForbiddenError } = require('../utils/customErrors');

// Middleware to authenticate JWT token
const authenticateUser = async (req, res, next) => {
  try {
    let token;
    
    // Check Authorization header for Bearer token
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new UnauthorizedError('Access denied. No token provided.');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mySuperSecretTokenValueThatIsVeryLong12345678!');

    // Find user in DB to ensure they still exist
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      throw new UnauthorizedError('The user belonging to this token no longer exists.');
    }

    // Attach user information to request object
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

// Middleware to restrict access based on roles
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ForbiddenError('Access denied. You do not have permission to perform this action.')
      );
    }
    next();
  };
};

module.exports = {
  authenticateUser,
  authorizeRoles,
};
