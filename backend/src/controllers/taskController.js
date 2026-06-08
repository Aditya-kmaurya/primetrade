const Task = require('../models/Task');
const { NotFoundError, ForbiddenError, BadRequestError } = require('../utils/customErrors');
const logger = require('../config/logger');

// @desc    Create a new task
// @route   POST /api/v1/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, status } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      createdBy: req.user._id, // Set the task creator
    });

    logger.info(`Task created: "${task.title}" by user ID ${req.user._id}`);

    res.status(201).json({
      status: 'success',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tasks (supports pagination & title search)
// @route   GET /api/v1/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    // Determine query filters based on role
    const query = {};
    if (req.user.role !== 'admin') {
      query.createdBy = req.user._id; // Regular users only see their own
    }

    // Title search filter (Bonus Feature)
    if (req.query.search) {
      query.title = { $regex: req.query.search, $options: 'i' };
    }

    // Status filter (Optional helper)
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Pagination configuration (Bonus Feature)
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // Fetch matching tasks count
    const total = await Task.countDocuments(query);

    // Fetch tasks
    const tasks = await Task.find(query)
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 }) // Newest first
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      status: 'success',
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
      results: tasks.length,
      data: { tasks },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single task by ID
// @route   GET /api/v1/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('createdBy', 'name email role');

    if (!task) {
      throw new NotFoundError(`Task not found with ID ${req.params.id}`);
    }

    // Access control: User can only access their own tasks (Admins can access all)
    if (req.user.role !== 'admin' && task.createdBy._id.toString() !== req.user._id.toString()) {
      throw new ForbiddenError('You are not authorized to view this task.');
    }

    res.status(200).json({
      status: 'success',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task
// @route   PUT /api/v1/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      throw new NotFoundError(`Task not found with ID ${req.params.id}`);
    }

    // Access control: User can only update their own tasks (Admins can update all)
    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user._id.toString()) {
      throw new ForbiddenError('You are not authorized to update this task.');
    }

    // Fields to update
    const { title, description, status } = req.body;
    
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;

    const updatedTask = await task.save();

    logger.info(`Task ID ${req.params.id} updated by user ID ${req.user._id}`);

    res.status(200).json({
      status: 'success',
      data: { task: updatedTask },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/v1/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      throw new NotFoundError(`Task not found with ID ${req.params.id}`);
    }

    // Access control: User can only delete their own tasks (Admins can delete all)
    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user._id.toString()) {
      throw new ForbiddenError('You are not authorized to delete this task.');
    }

    await Task.findByIdAndDelete(req.params.id);

    logger.info(`Task ID ${req.params.id} deleted by user ID ${req.user._id}`);

    res.status(200).json({
      status: 'success',
      message: 'Task deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
