const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');
const apiRoutes = require('./routes');
const errorMiddleware = require('./middleware/errorMiddleware');
const logger = require('./config/logger');

const app = express();

// Enable CORS
app.use(cors({
  origin: '*', // Allows all origins for development (configure specifically in production)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Request body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP Request logging middleware using Winston
app.use((req, res, next) => {
  logger.http(`${req.method} ${req.originalUrl} - ${req.ip}`);
  next();
});

// Swagger UI Documentation Route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API version 1 Routes
app.use('/api/v1', apiRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'System is healthy',
    timestamp: new Date(),
  });
});

// Catch-all route for unmatched paths (404 Error handler)
app.use('*', (req, res, next) => {
  const { NotFoundError } = require('./utils/customErrors');
  next(new NotFoundError(`Cannot find path ${req.originalUrl} on this server`));
});

// Global Centralized Error Handling Middleware
app.use(errorMiddleware);

module.exports = app;
