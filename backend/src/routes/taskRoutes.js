const express = require('express');
const router = express.Router();
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { authenticateUser } = require('../middleware/authMiddleware');
const { taskRules, validate } = require('../middleware/validationMiddleware');

// Secure all task routes by applying authentication middleware
router.use(authenticateUser);

// Routes for /api/v1/tasks
router.route('/')
  .post(taskRules, validate, createTask)
  .get(getTasks);

router.route('/:id')
  .get(getTaskById)
  .put(taskRules, validate, updateTask)
  .delete(deleteTask);

module.exports = router;
