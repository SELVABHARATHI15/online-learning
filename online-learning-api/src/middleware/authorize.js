const ApiError = require('../utils/ApiError');

/**
 * Restricts access to a route based on req.user.role.
 * Usage: router.post('/', protect, authorize('instructor', 'admin'), handler)
 */
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized('Not authorized, please log in'));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(
      ApiError.forbidden(`Role '${req.user.role}' is not permitted to perform this action`)
    );
  }
  next();
};

module.exports = authorize;
