/**
 * Wraps an async route handler/controller and forwards any thrown error
 * to Express's next() so the global error handler can process it.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
