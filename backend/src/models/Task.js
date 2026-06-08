const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a task title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
      index: true, // Index for searching by title
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed'],
      default: 'pending',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'A task must belong to a user'],
      index: true, // Index for listing a user's tasks quickly
    },
  },
  {
    timestamps: true, // Manages createdAt and updatedAt
  }
);

// Compound index for querying tasks by user and title search
taskSchema.index({ createdBy: 1, title: 1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
