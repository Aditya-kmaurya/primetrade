const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { BadRequestError, UnauthorizedError } = require('../utils/customErrors');
const logger = require('../config/logger');

// Helper to generate JWT token
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'mySuperSecretTokenValueThatIsVeryLong12345678!',
    { expiresIn: '24h' }
  );
};

// @desc    Register a new user
// @route   POST /api/v1/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      throw new BadRequestError('Email address is already in use.');
    }

    // Determine role (default to 'user' unless admin is explicitly set and permitted,
    // or just let them specify it for simplicity in development/recruiter testing)
    const userRole = role || 'user';

    // Create user (pre-save middleware in model will hash password)
    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
    });

    logger.info(`User registered successfully: ${user.email} (Role: ${user.role})`);

    // Generate JWT token
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      status: 'success',
      message: 'Registration successful',
      token,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/v1/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    // Check password match
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    logger.info(`User logged in successfully: ${user.email}`);

    // Generate JWT token
    const token = generateToken(user._id, user.role);

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      token,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
};
