const User = require('../models/User');
const Task = require('../models/Task');
const { NotFoundError, BadRequestError } = require('../utils/customErrors');
const logger = require('../config/logger');

// @desc    Get all users (Admin only)
// @route   GET /api/v1/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: users.length,
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role (Admin only)
// @route   PUT /api/v1/admin/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!role || !['user', 'admin'].includes(role)) {
      throw new BadRequestError('Please provide a valid role (user or admin).');
    }

    // Prevent changing your own role
    if (req.user._id.toString() === req.params.id) {
      throw new BadRequestError('Admins cannot change their own role.');
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      throw new NotFoundError(`User not found with ID ${req.params.id}`);
    }

    user.role = role;
    await user.save();

    logger.info(`User role for ${user.email} updated to "${role}" by admin ${req.user.email}`);

    res.status(200).json({
      status: 'success',
      message: `User role updated to ${role} successfully`,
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

// @desc    Delete a user and cascading delete their tasks (Admin only)
// @route   DELETE /api/v1/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    // Prevent self-deletion
    if (req.user._id.toString() === req.params.id) {
      throw new BadRequestError('Admins cannot delete their own accounts.');
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      throw new NotFoundError(`User not found with ID ${req.params.id}`);
    }

    // Delete all tasks associated with this user
    await Task.deleteMany({ createdBy: user._id });

    // Delete the user
    await User.findByIdAndDelete(req.params.id);

    logger.info(`User ${user.email} and all their tasks were deleted by admin ${req.user.email}`);

    res.status(200).json({
      status: 'success',
      message: 'User and all associated tasks deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  updateUserRole,
  deleteUser,
};
