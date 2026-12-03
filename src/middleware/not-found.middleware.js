const { AppError } = require('./error.middleware');

/**
 * Middleware for unmatched routes. Forwards a 404 AppError to the error handler.
 */
function notFoundMiddleware(req, _res, next) {
  next(new AppError(404, `Route ${req.method} ${req.originalUrl} not found`));
}

module.exports = notFoundMiddleware;
