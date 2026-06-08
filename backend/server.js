// Load environment variables first
require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/db');
const logger = require('./src/config/logger');

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB().then(() => {
  // Start server
  const server = app.listen(PORT, () => {
    logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    logger.info(`API Documentation available at: http://localhost:${PORT}/api-docs`);
  });

  // Handle Unhandled Promise Rejections (e.g. DB connection drops after startup)
  process.on('unhandledRejection', (err) => {
    logger.error('UNHANDLED REJECTION! Shutting down server gracefully...');
    logger.error(`${err.name}: ${err.message}`);
    if (err.stack) logger.error(err.stack);
    
    server.close(() => {
      process.exit(1);
    });
  });
});

// Handle Uncaught Exceptions (e.g. syntax/runtime errors not caught elsewhere)
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! Shutting down immediately...');
  logger.error(`${err.name}: ${err.message}`);
  if (err.stack) logger.error(err.stack);
  process.exit(1);
});
