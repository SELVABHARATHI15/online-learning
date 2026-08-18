const ApiError = require('../utils/ApiError');

/**
 * Catches requests to routes that don't exist and forwards a 404 ApiError.
 */
const notFound = (req, res, next) => {
  next(ApiError.notFound(`Route not found - ${req.method} ${req.originalUrl}`));
};

/**
 * Centralized error handler. Normalizes Mongoose errors (CastError,
 * ValidationError, duplicate key) into ApiError-shaped responses, then
 * sends a consistent JSON error payload.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    error = ApiError.badRequest(`Invalid value for field '${err.path}': ${err.value}`);
  }

  // Mongoose schema validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    error = ApiError.badRequest('Validation failed', messages);
  }

  // Duplicate key error (e.g. unique email, or duplicate enrollment)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {}).join(', ');
    error = ApiError.conflict(`Duplicate value for field(s): ${field}`);
  }

  // JWT errors (in case they bubble up outside the auth middleware)
  if (err.name === 'JsonWebTokenError') {
    error = ApiError.unauthorized('Invalid authentication token');
  }
  if (err.name === 'TokenExpiredError') {
    error = ApiError.unauthorized('Authentication token has expired');
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  if (statusCode === 500) {
    // Log full stack trace for unexpected/server errors
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: error.errors && error.errors.length ? error.errors : undefined,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = { notFound, errorHandler };
