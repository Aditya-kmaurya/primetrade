const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const taskRoutes = require('./taskRoutes');
const adminRoutes = require('./adminRoutes');

// Mount specific resource routers
router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);
router.use('/admin', adminRoutes); // Admin management routes

module.exports = router;
